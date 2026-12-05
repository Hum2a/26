import { DurableObject } from "cloudflare:workers";
import { joinCodeSchema, lobbyCreatedSchema, type LobbyCreated } from "@26/shared";
import { randomToken } from "./codes.ts";
import { digestMismatchMessage } from "./limits.ts";
import { ensureRegistrySchema } from "./schema.ts";
import { readBirthdayOrder, saveBirthdayOrder } from "../questions/birthday-order.ts";
import { saveBirthdayOrderSchema } from "@26/shared";
import { payloadDigest } from "./digest.ts";

type CreateResult = LobbyCreated & {
  control: { credentialId: string; secret: string; expiresAt: string };
  presentation: { credentialId: string; secret: string; expiresAt: string };
};

type StoredCreate =
  | { pending: true; gameId: string; joinCode: string; kind?: "party" | "kart" }
  | ({ pending: false; kind?: "party" | "kart" } & CreateResult);

/**
 * One SQLite object, addressed only as getByName("codes").
 * A join code maps to a game id after this isolate has slept.
 */
export class RoomCodeRegistry extends DurableObject<Env> {
  async birthdayOrder() {
    return readBirthdayOrder(this.ctx.storage.sql);
  }

  async updateBirthdayOrder(raw: unknown, now: number) {
    try {
      const input = saveBirthdayOrderSchema.parse(raw);
      const digest = await payloadDigest({
        action: "birthday-order",
        revision: input.expectedRevision,
        ids: input.ids.join(","),
      });
      return this.ctx.storage.transactionSync(() => {
        const sql = this.ctx.storage.sql;
        const prior = sql
          .exec<{ payload_digest: string; result_json: string }>(
            "SELECT payload_digest, result_json FROM receipt WHERE principal = 'pack-order' AND request_id = ?",
            input.requestId,
          )
          .toArray()[0];
        if (prior) {
          if (prior.payload_digest !== digest) throw new Error(digestMismatchMessage);
          return JSON.parse(prior.result_json) as Awaited<
            ReturnType<RoomCodeRegistry["birthdayOrder"]>
          >;
        }
        const result = saveBirthdayOrder(sql, input, now);
        sql.exec(
          "INSERT INTO receipt (principal, request_id, payload_digest, result_json) VALUES ('pack-order', ?, ?, ?)",
          input.requestId,
          digest,
          JSON.stringify(result),
        );
        return result;
      });
    } catch (error) {
      return {
        error: "invalid" as const,
        message:
          error instanceof Error
            ? error.message
            : "The running order could not be saved.",
      };
    }
  }
  constructor(ctx: DurableObjectState, env: Env) {
    super(ctx, env);
    ctx.blockConcurrencyWhile(async () => {
      ensureRegistrySchema(ctx.storage.sql);
    });
  }

  async claim(input: {
    joinCode: string;
    gameId: string;
    createdAt: string;
  }): Promise<{ ok: true } | { ok: false; reason: "code" | "id" }> {
    return this.claimSync(input.joinCode, input.gameId, input.createdAt);
  }

  async hasGame(gameId: string): Promise<boolean> {
    const row = this.ctx.storage.sql
      .exec<{ game_id: string }>(
        `SELECT game_id FROM code WHERE game_id = ?`,
        gameId.toUpperCase(),
      )
      .toArray()[0];
    return Boolean(row);
  }

  async listRooms(input: { before?: number; limit: number }) {
    const rows = this.ctx.storage.sql
      .exec<{
        cursor: number;
        game_id: string;
        join_code: string;
        created_at: string;
        saved_at: string | null;
      }>(
        `SELECT rowid AS cursor, game_id, join_code, created_at, saved_at FROM code
       WHERE rowid < ? ORDER BY rowid DESC LIMIT ?`,
        input.before ?? Number.MAX_SAFE_INTEGER,
        input.limit + 1,
      )
      .toArray();
    const page = rows.slice(0, input.limit);
    return {
      rooms: page.map((row) => ({
        gameId: row.game_id,
        joinCode: row.join_code,
        createdAt: row.created_at,
        savedAt: row.saved_at,
      })),
      nextCursor: rows.length > input.limit ? String(page.at(-1)!.cursor) : null,
    };
  }

  /**
   * Rejects a save request id that already sealed a different room, so the
   * HTTP route can refuse before calling saveCloseRoom.
   */
  async assertSaveRequestId(input: {
    gameId: string;
    requestId: string;
  }): Promise<{ ok: true } | { ok: false; error: "digest_mismatch"; message: string }> {
    const gameId = input.gameId.toUpperCase();
    const prior = this.ctx.storage.sql
      .exec<{ payload_digest: string }>(
        "SELECT payload_digest FROM receipt WHERE principal = 'save' AND request_id = ?",
        input.requestId,
      )
      .toArray()[0];
    if (prior && prior.payload_digest !== gameId) {
      return {
        ok: false,
        error: "digest_mismatch",
        message: digestMismatchMessage,
      };
    }
    return { ok: true };
  }

  /**
   * Records that a finished night was saved and closed. The join code stays
   * listed so Results and admin resume keep working; joining stays closed in
   * the room itself.
   */
  async markRoomSaved(input: {
    gameId: string;
    requestId: string;
    savedAt: string;
  }): Promise<
    | { ok: true; gameId: string; joinCode: string | null; savedAt: string }
    | { ok: false; error: "digest_mismatch" | "not_found"; message: string }
  > {
    const roomMissing = "This room could not be found.";
    try {
      return this.ctx.storage.transactionSync(() => {
        const sql = this.ctx.storage.sql;
        const gameId = input.gameId.toUpperCase();
        const prior = sql
          .exec<{ payload_digest: string; result_json: string }>(
            "SELECT payload_digest, result_json FROM receipt WHERE principal = 'save' AND request_id = ?",
            input.requestId,
          )
          .toArray()[0];
        if (prior) {
          if (prior.payload_digest !== gameId) {
            throw new Error(digestMismatchMessage);
          }
          return {
            ok: true as const,
            ...(JSON.parse(prior.result_json) as {
              gameId: string;
              joinCode: string | null;
              savedAt: string;
            }),
          };
        }
        const row = sql
          .exec<{ join_code: string; saved_at: string | null }>(
            "SELECT join_code, saved_at FROM code WHERE game_id = ?",
            gameId,
          )
          .toArray()[0];
        if (!row) {
          throw new Error(roomMissing);
        }
        const savedAt = row.saved_at ?? input.savedAt;
        if (!row.saved_at) {
          sql.exec("UPDATE code SET saved_at = ? WHERE game_id = ?", savedAt, gameId);
        }
        const result = { gameId, joinCode: row.join_code, savedAt };
        sql.exec(
          "INSERT INTO receipt (principal, request_id, payload_digest, result_json) VALUES ('save', ?, ?, ?)",
          input.requestId,
          gameId,
          JSON.stringify(result),
        );
        return { ok: true as const, ...result };
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : roomMissing;
      if (message === digestMismatchMessage) {
        return { ok: false, error: "digest_mismatch", message };
      }
      if (message === roomMissing) {
        return { ok: false, error: "not_found", message };
      }
      throw error;
    }
  }

  /**
   * Drops a destroyed room's join code and keeps a receipt, so a retried
   * destroy with the same request id is answered as already done.
   */
  async forgetRoom(input: {
    gameId: string;
    requestId: string;
  }): Promise<{ gameId: string; joinCode: string | null }> {
    return this.ctx.storage.transactionSync(() => {
      const sql = this.ctx.storage.sql;
      const gameId = input.gameId.toUpperCase();
      const prior = this.destroyedSync(gameId, input.requestId);
      if (prior) return prior;
      const row = sql
        .exec<{ join_code: string }>(
          "SELECT join_code FROM code WHERE game_id = ?",
          gameId,
        )
        .toArray()[0];
      sql.exec("DELETE FROM code WHERE game_id = ?", gameId);
      const result = { gameId, joinCode: row?.join_code ?? null };
      sql.exec(
        "INSERT INTO receipt (principal, request_id, payload_digest, result_json) VALUES ('destroy', ?, ?, ?)",
        input.requestId,
        gameId,
        JSON.stringify(result),
      );
      return result;
    });
  }

  async destroyedRoom(
    gameId: string,
    requestId: string,
  ): Promise<{ gameId: string; joinCode: string | null } | null> {
    return this.destroyedSync(gameId.toUpperCase(), requestId);
  }

  private destroyedSync(
    gameId: string,
    requestId: string,
  ): { gameId: string; joinCode: string | null } | null {
    const row = this.ctx.storage.sql
      .exec<{ result_json: string }>(
        "SELECT result_json FROM receipt WHERE principal = 'destroy' AND request_id = ? AND payload_digest = ?",
        requestId,
        gameId,
      )
      .toArray()[0];
    return row
      ? (JSON.parse(row.result_json) as { gameId: string; joinCode: string | null })
      : null;
  }

  async resolve(joinCode: string): Promise<{ gameId: string } | null> {
    const row = this.ctx.storage.sql
      .exec<{ game_id: string }>(
        "SELECT game_id FROM code WHERE join_code = ?",
        joinCode.toUpperCase(),
      )
      .toArray()[0];
    return row ? { gameId: row.game_id } : null;
  }

  async createLobby(input: {
    requestId: string;
    digest: string;
    now: string;
    kind?: "party" | "kart";
    joinCode?: string;
  }): Promise<
    | { ok: true; result: CreateResult }
    | { ok: false; error: "digest_mismatch" | "busy" | "invalid"; message: string }
  > {
    if (input.kind !== undefined && input.kind !== "party" && input.kind !== "kart")
      return { ok: false, error: "invalid", message: "Choose a valid lobby type." };
    const code =
      input.joinCode === undefined
        ? undefined
        : joinCodeSchema.safeParse(input.joinCode.trim().toUpperCase());
    if (code && !code.success)
      return {
        ok: false,
        error: "invalid",
        message: "Use exactly six letters or numbers for the lobby code.",
      };
    const customCode = code?.success ? code.data.toUpperCase() : undefined;
    const prior = this.readCreate(input.requestId);
    if (prior) {
      if (
        prior.digest !== input.digest ||
        (customCode !== undefined && prior.stored.joinCode !== customCode) ||
        (prior.stored.kind ?? "party") !== (input.kind ?? "party")
      ) {
        return { ok: false, error: "digest_mismatch", message: digestMismatchMessage };
      }
      if (prior.stored.pending) {
        return this.finish(input.requestId, prior.stored, input.now);
      }
      return { ok: true, result: this.withoutPending(prior.stored) };
    }

    const allocated = this.allocate(input.now, customCode);
    if (!allocated)
      return {
        ok: false,
        error: "invalid",
        message: "That lobby code is already in use. Choose another.",
      };
    const pending: StoredCreate = {
      pending: true,
      gameId: allocated.gameId,
      joinCode: allocated.joinCode,
      kind: input.kind ?? "party",
    };
    this.ctx.storage.sql.exec(
      `INSERT INTO receipt (principal, request_id, payload_digest, result_json)
       VALUES ('admin', ?, ?, ?)`,
      input.requestId,
      input.digest,
      JSON.stringify(pending),
    );
    return this.finish(input.requestId, pending, input.now);
  }

  private allocate(
    now: string,
    customCode?: string,
  ): { gameId: string; joinCode: string } | null {
    for (let attempt = 0; attempt < 8; attempt += 1) {
      const gameId = randomToken(12);
      const joinCode = customCode ?? randomToken(6);
      const claimed = this.claimSync(joinCode, gameId, now);
      if (claimed.ok) {
        return { gameId, joinCode };
      }
      if (!claimed.ok && claimed.reason === "code" && customCode) return null;
    }
    throw new Error("Could not allocate a room code.");
  }

  private claimSync(
    joinCode: string,
    gameId: string,
    createdAt: string,
  ): { ok: true } | { ok: false; reason: "code" | "id" } {
    try {
      this.ctx.storage.sql.exec(
        `INSERT INTO code (join_code, game_id, created_at) VALUES (?, ?, ?)`,
        joinCode.toUpperCase(),
        gameId.toUpperCase(),
        createdAt,
      );
      return { ok: true };
    } catch (error) {
      const message = String(error);
      if (!message.includes("UNIQUE")) {
        throw error;
      }
      if (message.includes("game_id")) {
        return { ok: false, reason: "id" };
      }
      return { ok: false, reason: "code" };
    }
  }

  private async finish(
    requestId: string,
    pending: Extract<StoredCreate, { pending: true }>,
    now: string,
  ): Promise<
    { ok: true; result: CreateResult } | { ok: false; error: "busy"; message: string }
  > {
    const roomId = this.env.PARTY_ROOM.idFromName(pending.gameId);
    const created = await this.env.PARTY_ROOM.get(roomId).ensureLobby({
      gameId: pending.gameId,
      joinCode: pending.joinCode,
      now,
      kind: pending.kind ?? "party",
    });
    const result: CreateResult = {
      ...lobbyCreatedSchema.parse({
        gameId: created.gameId,
        joinCode: created.joinCode,
        phase: created.phase,
        questionSetVersion: created.questionSetVersion,
        scoringVersion: created.scoringVersion,
        playerCount: created.playerCount,
      }),
      control: created.control,
      presentation: created.presentation,
    };
    this.ctx.storage.sql.exec(
      `UPDATE receipt SET result_json = ? WHERE principal = 'admin' AND request_id = ?`,
      JSON.stringify({ pending: false, kind: pending.kind ?? "party", ...result }),
      requestId,
    );
    return { ok: true, result };
  }

  private readCreate(
    requestId: string,
  ): { digest: string; stored: StoredCreate } | null {
    const row = this.ctx.storage.sql
      .exec<{ payload_digest: string; result_json: string }>(
        `SELECT payload_digest, result_json FROM receipt
         WHERE principal = 'admin' AND request_id = ?`,
        requestId,
      )
      .toArray()[0];
    if (!row) {
      return null;
    }
    return {
      digest: row.payload_digest,
      stored: JSON.parse(row.result_json) as StoredCreate,
    };
  }

  private withoutPending(
    stored: Extract<StoredCreate, { pending: false }>,
  ): CreateResult {
    return {
      gameId: stored.gameId,
      joinCode: stored.joinCode,
      phase: stored.phase,
      questionSetVersion: stored.questionSetVersion,
      scoringVersion: stored.scoringVersion,
      playerCount: stored.playerCount,
      control: stored.control,
      presentation: stored.presentation,
    };
  }
}

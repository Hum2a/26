import { env, evictDurableObject, runInDurableObject } from "cloudflare:test";
import { describe, expect, it } from "vitest";
import { sqliteMirror } from "../src/archive/mirror.ts";
import { withClientApiQuery } from "./client-api-key.ts";
import { digestMismatchMessage } from "../src/room/limits.ts";
import { payloadDigest } from "../src/room/digest.ts";
import { PartyRoom } from "../src/room/party-room.ts";
import {
  roomSavedClosedMessage,
  roomSaveNotReadyMessage,
} from "../src/room/saved-room.ts";

describe("saving and closing a finished night", () => {
  it("refuses before the archive is complete", async () => {
    const created = await createRoom();
    const stub = room(created.gameId);
    await join(stub, "Amina");
    const early = await stub.saveCloseRoom({
      ...control(created),
      requestId: crypto.randomUUID(),
      nowMs: Date.now(),
    });
    expect(early).toMatchObject({ ok: false, message: roomSaveNotReadyMessage });

    await useMirror(stub);
    await reachPodium(stub, created);
    // Alarms may settle the mirror export before this call; pin pending so the
    // readiness gate is what we exercise, not a race against auto-alarms.
    await runInDurableObject(stub, async (_instance, state) => {
      state.storage.sql.exec(
        `UPDATE room_archive SET status = 'pending', last_error = NULL WHERE id = 1`,
      );
      state.storage.sql.exec(
        `UPDATE schedule_job SET due_at = ?, status = 'pending'
         WHERE job_id = 'archive-export'`,
        Date.now() + 60_000,
      );
    });
    expect((await stub.snapshotFor("control")).archive?.status).toBe("pending");
    const pending = await stub.saveCloseRoom({
      ...control(created),
      requestId: crypto.randomUUID(),
      nowMs: Date.now(),
    });
    expect(pending).toMatchObject({ ok: false, message: roomSaveNotReadyMessage });
  });

  it("seals the night, keeps data, closes joining and replays", async () => {
    const created = await createRoom();
    const stub = room(created.gameId);
    const registry = env.ROOM_CODE_REGISTRY.getByName("codes");
    const joined = await join(stub, "Amina");
    await useMirror(stub);
    await reachPodium(stub, created);
    await pullExport(stub);
    await fireAlarm(stub);
    expect((await stub.snapshotFor("control")).archive?.status).toBe("completed");

    await runInDurableObject(stub, async (_instance, state) => {
      state.storage.sql.exec(
        `INSERT INTO schedule_job (
          job_id, job_type, due_at, remaining_ms, scope_generation, phase_generation,
          phase, status, retry_count, payload, created_at
        ) VALUES ('phase-advance', 'gameplay', ?, NULL, 1, 1, 'podium', 'pending', 0, 'phase-advance', ?)`,
        Date.now() - 1,
        Date.now(),
      );
    });

    const nowIso = new Date().toISOString();
    const issuedTransfer = await stub.issueTransfer({
      playerId: joined.playerId,
      requestId: crypto.randomUUID(),
      now: nowIso,
    });
    if (!issuedTransfer.ok) throw new Error("expected transfer");
    const issuedPairing = await stub.issueProjectorPairing({
      ...control(created),
      requestId: crypto.randomUUID(),
      nowMs: Date.now(),
    });
    if (!issuedPairing.ok) throw new Error("expected pairing");

    const socket = await connect(stub, created.gameId, guestCookie(joined));
    const goodbye = nextMatching(socket, (message) => message.kind === "replaced");
    const closedCode = new Promise<number>((resolve, reject) => {
      const timer = setTimeout(() => reject(new Error("Socket did not close.")), 5_000);
      socket.addEventListener("close", (event) => {
        clearTimeout(timer);
        resolve(event.code);
      });
    });

    const requestId = crypto.randomUUID();
    const saved = await stub.saveCloseRoom({
      ...control(created),
      requestId,
      nowMs: Date.now(),
    });
    expect(saved).toMatchObject({
      ok: true,
      gameId: created.gameId,
      joinCode: created.joinCode,
      phase: "podium",
    });
    if (!saved.ok) throw new Error("expected save");

    expect(await goodbye).toMatchObject({ message: roomSavedClosedMessage });
    expect(await closedCode).toBe(4000);

    expect(
      await registry.markRoomSaved({
        gameId: created.gameId,
        requestId,
        savedAt: saved.savedAt,
      }),
    ).toMatchObject({ ok: true, savedAt: saved.savedAt });

    const controlSnap = await stub.snapshotFor("control");
    expect(controlSnap.saved).toEqual({
      status: "saved",
      savedAt: expect.any(Number),
    });
    expect(controlSnap.admission?.open).toBe(false);
    expect((await stub.snapshotFor("stage")).saved).toBeUndefined();
    expect((await stub.snapshotFor("guest")).saved).toBeUndefined();

    await runInDurableObject(stub, async (_instance, state) => {
      const pending = state.storage.sql
        .exec<{ job_id: string; status: string }>(
          `SELECT job_id, status FROM schedule_job WHERE job_id = 'phase-advance'`,
        )
        .toArray()[0];
      expect(pending?.status).toBe("cancelled");
      const revoked = state.storage.sql
        .exec<{ count: number }>(
          `SELECT COUNT(*) AS count FROM credential
           WHERE principal IN ('guest', 'presentation', 'presenter')
             AND revoked_at IS NULL`,
        )
        .toArray()[0];
      expect(revoked?.count).toBe(0);
      const openPairing = state.storage.sql
        .exec<{ count: number }>(
          `SELECT COUNT(*) AS count FROM projector_pairing WHERE consumed_at IS NULL`,
        )
        .toArray()[0];
      expect(openPairing?.count).toBe(0);
    });

    await fireAlarm(stub);
    expect((await stub.snapshotFor("stage")).phase).toBe("podium");

    const late = await stub.joinPlayer({
      nickname: "Late",
      requestId: crypto.randomUUID(),
      now: new Date().toISOString(),
    });
    expect(late).toMatchObject({ ok: false, message: roomSavedClosedMessage });

    const resume = await stub.resumeGuest({
      playerId: joined.playerId,
      secret: joined.secret,
      now: new Date().toISOString(),
    });
    expect(resume).toMatchObject({ ok: false, message: roomSavedClosedMessage });

    const transfer = await stub.redeemTransfer({
      code: issuedTransfer.code,
      requestId: crypto.randomUUID(),
      now: new Date().toISOString(),
    });
    expect(transfer).toMatchObject({ ok: false, message: roomSavedClosedMessage });

    const pairing = await stub.redeemProjectorPairing({
      code: issuedPairing.code,
      requestId: crypto.randomUUID(),
      nowMs: Date.now(),
    });
    expect(pairing).toMatchObject({ ok: false, message: roomSavedClosedMessage });

    const presentation = await stub.verifyPresentation({
      credentialId: created.presentation.credentialId,
      secret: created.presentation.secret,
      now: new Date().toISOString(),
    });
    expect(presentation).toEqual({ ok: false });

    const refusedStart = await stub.startDemo({
      ...control(created),
      requestId: crypto.randomUUID(),
      nowMs: Date.now(),
    });
    expect(refusedStart.ok).toBe(false);

    const reconnect = await stub.fetch(
      new Request(
        withClientApiQuery(`http://example.com/ws/${created.gameId}?role=guest`),
        {
          headers: {
            Upgrade: "websocket",
            Connection: "Upgrade",
            Origin: "http://example.com",
            Cookie: guestCookie(joined),
          },
        },
      ),
    );
    expect(reconnect.status).toBe(401);

    const replayed = await stub.saveCloseRoom({
      ...control(created),
      requestId,
      nowMs: Date.now(),
    });
    expect(replayed).toEqual(saved);

    const listed = await registry.listRooms({ limit: 20 });
    const row = listed.rooms.find((roomRow) => roomRow.gameId === created.gameId);
    expect(row?.savedAt).toBe(saved.savedAt);
    expect(await registry.hasGame(created.gameId)).toBe(true);
    expect((await stub.publishedResults()).state).toBe("ready");
  });

  it("rejects a reused save receipt for a different room", async () => {
    const first = await createRoom();
    const second = await createRoom();
    const registry = env.ROOM_CODE_REGISTRY.getByName("codes");
    const requestId = crypto.randomUUID();
    const savedAt = new Date().toISOString();
    expect(
      await registry.markRoomSaved({
        gameId: first.gameId,
        requestId,
        savedAt,
      }),
    ).toMatchObject({ ok: true, gameId: first.gameId });
    expect(
      await registry.assertSaveRequestId({
        gameId: second.gameId,
        requestId,
      }),
    ).toEqual({
      ok: false,
      error: "digest_mismatch",
      message: digestMismatchMessage,
    });
    expect(
      await registry.markRoomSaved({
        gameId: second.gameId,
        requestId,
        savedAt,
      }),
    ).toEqual({
      ok: false,
      error: "digest_mismatch",
      message: digestMismatchMessage,
    });
  });

  it("upgrades registry schema v1 with saved_at", async () => {
    const registry = env.ROOM_CODE_REGISTRY.getByName("codes");
    await runInDurableObject(registry, (_instance, state) => {
      const sql = state.storage.sql;
      sql.exec("ALTER TABLE code DROP COLUMN saved_at");
      sql.exec("UPDATE schema_meta SET version = 1 WHERE id = 1");
    });
    await evictDurableObject(registry);
    await registry.listRooms({ limit: 1 });
    await runInDurableObject(registry, (_instance, state) => {
      const sql = state.storage.sql;
      expect(
        sql.exec<{ version: number }>("SELECT version FROM schema_meta").toArray()[0]
          ?.version,
      ).toBe(2);
      expect(
        sql
          .exec<{ name: string }>("PRAGMA table_info(code)")
          .toArray()
          .some((column) => column.name === "saved_at"),
      ).toBe(true);
    });
  });
});

async function useMirror(stub: ReturnType<typeof room>) {
  await runInDurableObject(stub, async (instance, state) => {
    (instance as PartyRoom).useArchiveWriter(sqliteMirror(state.storage));
  });
}

async function fireAlarm(stub: ReturnType<typeof room>) {
  await runInDurableObject(stub, async (instance) => {
    await (instance as PartyRoom).alarm();
  });
}

async function pullExport(stub: ReturnType<typeof room>) {
  await runInDurableObject(stub, async (_instance, state) => {
    state.storage.sql.exec(
      `UPDATE schedule_job SET due_at = ?, status = 'pending' WHERE job_id = 'archive-export'`,
      Date.now() - 1,
    );
  });
}

async function reachPodium(
  stub: ReturnType<typeof room>,
  created: Awaited<ReturnType<typeof createRoom>>,
) {
  const started = await stub.startDemo({
    ...control(created),
    requestId: crypto.randomUUID(),
    nowMs: Date.now(),
  });
  if (!started.ok) throw new Error(started.message);
  const finished = await stub.finishRound({
    ...control(created),
    requestId: crypto.randomUUID(),
    nowMs: Date.now(),
  });
  if (!finished.ok) throw new Error(finished.message);
  for (let step = 0; step < 32; step += 1) {
    if ((await stub.snapshotFor("stage")).phase === "podium") return;
    const moved = await stub.advanceRound({
      ...control(created),
      requestId: crypto.randomUUID(),
      nowMs: Date.now(),
    });
    if (!moved.ok) throw new Error(moved.message);
  }
  throw new Error("The room did not reach the podium.");
}

async function join(stub: ReturnType<typeof room>, nickname: string) {
  const joined = await stub.joinPlayer({
    nickname,
    requestId: crypto.randomUUID(),
    now: new Date().toISOString(),
  });
  if (!joined.ok) throw new Error(joined.message);
  return joined;
}

async function createRoom() {
  const created = await env.ROOM_CODE_REGISTRY.getByName("codes").createLobby({
    requestId: crypto.randomUUID(),
    digest: await payloadDigest({ action: "create" }),
    now: new Date().toISOString(),
  });
  if (!created.ok) throw new Error(created.message);
  return created.result;
}

function room(gameId: string) {
  return env.PARTY_ROOM.get(env.PARTY_ROOM.idFromName(gameId));
}

function control(created: Awaited<ReturnType<typeof createRoom>>) {
  return {
    credentialId: created.control.credentialId,
    secret: created.control.secret,
  };
}

function guestCookie(joined: { gameId: string; playerId: string; secret: string }) {
  return `26_guest=${joined.gameId}.${joined.playerId}.${joined.secret}`;
}

async function connect(stub: ReturnType<typeof room>, gameId: string, cookie: string) {
  const response = await stub.fetch(
    new Request(withClientApiQuery(`http://example.com/ws/${gameId}?role=guest`), {
      headers: {
        Upgrade: "websocket",
        Connection: "Upgrade",
        Origin: "http://example.com",
        Cookie: cookie,
      },
    }),
  );
  expect(response.status).toBe(101);
  const socket = response.webSocket;
  if (!socket) throw new Error("The room did not return a socket.");
  socket.accept();
  return socket;
}

function nextMatching(
  socket: WebSocket,
  match: (message: Record<string, unknown>) => boolean,
): Promise<Record<string, unknown>> {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error("No matching message.")), 5_000);
    socket.addEventListener("message", (event) => {
      const message = JSON.parse(String(event.data)) as Record<string, unknown>;
      if (match(message)) {
        clearTimeout(timer);
        resolve(message);
      }
    });
  });
}

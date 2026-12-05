import type { LobbySnapshot } from "@26/shared";
import { voidPairingCode } from "../credentials/pairing.ts";
import { readRoundState, writeRoundState } from "../questions/round-state.ts";
import { changeAdmission } from "./admission.ts";
import { readRoomArchive } from "../archive/schedule.ts";
import { archiveExportJobId, archiveRetainJobId } from "./lifecycle.ts";

export type SavedRoomState = NonNullable<LobbySnapshot["saved"]>;

/** Host commands that remain useful after a night is saved. */
export const savedRoomAllowedActions = new Set([
  "hide-media",
  "adjust",
  "retry-archive",
  "retry-delivery",
  "release-stuck-media",
]);

export const roomSavedMessage =
  "This night is already saved. Open Results for the archive, or Destroy only if you mean to delete it.";

export const roomSaveNotReadyMessage =
  "Save & close needs a finished game whose archive export has completed.";

export const roomAlreadySavedMessage = "This night is already saved and closed.";

export const roomSavedClosedMessage =
  "This night was saved. Results stay on the results page.";

function keepPendingJob(jobId: string, payload: string): boolean {
  return (
    jobId === archiveRetainJobId ||
    jobId === archiveExportJobId ||
    jobId === "telemetry-retention" ||
    payload === "telemetry-retention"
  );
}

export function readSavedRoom(sql: SqlStorage): SavedRoomState | null {
  return readRoundState<SavedRoomState>(sql, "__room", "saved") ?? null;
}

export function isRoomSaved(sql: SqlStorage): boolean {
  return readSavedRoom(sql)?.status === "saved";
}

/**
 * Marks a finished, archived night as saved: closes joining, cancels live
 * timers (keeping retention and archive jobs), and records when it was sealed.
 * Callers disconnect phones and update the registry after this commits.
 */
export function markRoomSaved(sql: SqlStorage, nowMs: number): SavedRoomState {
  const existing = readSavedRoom(sql);
  if (existing?.status === "saved") {
    return existing;
  }
  const archive = readRoomArchive(sql);
  const room = sql.exec<{ phase: string }>(`SELECT phase FROM room`).toArray()[0];
  if (!room || room.phase !== "podium" || archive?.status !== "completed") {
    throw new Error(roomSaveNotReadyMessage);
  }
  const saved: SavedRoomState = {
    status: "saved",
    savedAt: nowMs,
  };
  const sealedAt = new Date(nowMs).toISOString();
  writeRoundState(sql, "__room", "saved", saved);
  changeAdmission(sql, false, nowMs);
  for (const row of sql
    .exec<{ job_id: string; payload: string }>(
      `SELECT job_id, payload FROM schedule_job WHERE status = 'pending'`,
    )
    .toArray()) {
    if (keepPendingJob(row.job_id, row.payload)) continue;
    sql.exec(
      `UPDATE schedule_job SET status = 'cancelled', due_at = NULL WHERE job_id = ?`,
      row.job_id,
    );
  }
  // Guests and the stage cannot reconnect; control stays for admin resume.
  voidPairingCode(sql, sealedAt, "presentation");
  voidPairingCode(sql, sealedAt, "presenter");
  sql.exec(
    `UPDATE credential
     SET revoked_at = ?
     WHERE principal IN ('guest', 'presentation', 'presenter')
       AND revoked_at IS NULL`,
    sealedAt,
  );
  sql.exec(`UPDATE room SET state_version = state_version + 1`);
  sql.exec(
    `INSERT INTO audit (kind, principal, created_at, detail) VALUES (?, 'control', ?, ?)`,
    "room_saved",
    sealedAt,
    JSON.stringify({ savedAt: nowMs }),
  );
  return saved;
}

export function assertRoomNotSaved(sql: SqlStorage, action: string): void {
  if (!isRoomSaved(sql)) return;
  if (savedRoomAllowedActions.has(action)) return;
  throw new Error(roomSavedMessage);
}

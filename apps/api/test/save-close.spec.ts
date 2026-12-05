import { env, runInDurableObject } from "cloudflare:test";
import { describe, expect, it } from "vitest";
import { sqliteMirror } from "../src/archive/mirror.ts";
import { payloadDigest } from "../src/room/digest.ts";
import { PartyRoom } from "../src/room/party-room.ts";
import { roomSavedClosedMessage, roomSaveNotReadyMessage } from "../src/room/saved-room.ts";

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
    await join(stub, "Amina");
    await useMirror(stub);
    await reachPodium(stub, created);
    await pullExport(stub);
    await fireAlarm(stub);
    expect((await stub.snapshotFor("control")).archive?.status).toBe("completed");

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

    await registry.markRoomSaved({
      gameId: created.gameId,
      requestId,
      savedAt: saved.savedAt,
    });

    const controlSnap = await stub.snapshotFor("control");
    expect(controlSnap.saved).toEqual({
      status: "saved",
      savedAt: expect.any(Number),
    });
    expect(controlSnap.admission?.open).toBe(false);
    expect((await stub.snapshotFor("stage")).saved).toBeUndefined();
    expect((await stub.snapshotFor("guest")).saved).toBeUndefined();

    const late = await stub.joinPlayer({
      nickname: "Late",
      requestId: crypto.randomUUID(),
      now: new Date().toISOString(),
    });
    expect(late).toMatchObject({ ok: false, message: roomSavedClosedMessage });

    const refusedStart = await stub.startDemo({
      ...control(created),
      requestId: crypto.randomUUID(),
      nowMs: Date.now(),
    });
    expect(refusedStart.ok).toBe(false);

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

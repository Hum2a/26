import { fireEvent, screen, within } from "@testing-library/react";
import { beforeEach, expect, it, vi } from "vitest";
vi.mock("./rooms-api", () => ({
  listRooms: vi.fn(),
  readCurrentRoom: vi.fn(),
  readAdminRoom: vi.fn(),
}));
vi.mock("../live/room-socket", () => ({ openRoomSocket: vi.fn() }));
vi.mock("../live/room-api", () => ({
  createLobby: vi.fn(),
  seedSampleRoom: vi.fn(),
  playRoom: vi.fn(),
  issueTransfer: vi.fn(),
}));
import { RoomOverview } from "./rooms-page";
import { mountControls, setupControls } from "./controls.test-support";
import { roomFixture } from "./room-fixture.test-support";

beforeEach(() => setupControls(roomFixture));

it("opens and closes the guest join link modal", async () => {
  await mountControls(<RoomOverview />);

  expect(screen.queryByRole("dialog", { name: "Guest join link" })).toBeNull();

  fireEvent.click(screen.getByRole("button", { name: "Show guest QR code" }));

  const dialog = screen.getByRole("dialog", { name: "Guest join link" });
  expect(dialog.textContent).toContain(
    "Guests can scan this code or copy the link below.",
  );

  fireEvent.click(within(dialog).getByRole("button", { name: "Close" }));

  expect(screen.queryByRole("dialog", { name: "Guest join link" })).toBeNull();
});

it("hides live join and stage actions for a saved night", async () => {
  setupControls({
    ...roomFixture,
    phase: "podium",
    saved: { status: "saved", savedAt: 1_700_000_000_000 },
  });
  await mountControls(<RoomOverview />);

  expect(screen.getByText("This night is saved.")).toBeTruthy();
  expect(screen.getByText("Saved")).toBeTruthy();
  expect(screen.queryByRole("button", { name: "Show guest QR code" })).toBeNull();
  expect(screen.queryByRole("link", { name: "Guest join link ↗" })).toBeNull();
  expect(screen.queryByRole("link", { name: "Open the stage ↗" })).toBeNull();
  expect(screen.queryByRole("link", { name: "Open live controls" })).toBeNull();
  expect(screen.getByRole("link", { name: "Open results" })).toBeTruthy();
  expect(
    screen.getByText(
      "Joining is closed. Guests use the public results page, not this code.",
    ),
  ).toBeTruthy();
});

import type { RoomPhaseName } from "@26/shared";
import type { PlayAction } from "../live/room-api";

export function playNotice(action: PlayAction, phase: RoomPhaseName): string {
  if (action === "kart-item-rules") return "Kart item rules saved for the next start.";
  if (action === "kart-track") return "Course saved. It freezes when this race starts.";
  if (action === "kart-items-on") return "Kart item spawning resumed.";
  if (action === "kart-items-off")
    return "Kart item spawning stopped. Held personal boosts and shields remain usable.";
  if (action === "kart-items-clear") return "Active kart track items cleared.";
  if (action === "start-kart")
    return "The kart race has started. The starting grid is frozen.";
  if (action === "restart-kart")
    return "Back in the lobby with the same join code. Start kart race when ready.";
  if (action === "open-joining")
    return "New players can join, including during the game.";
  if (action === "close-joining")
    return "Joining is closed. Existing players can still reconnect and transfer phones.";
  if (action === "developer-configure") return "Rehearsal settings saved.";
  if (action === "developer-run")
    return "Automatic rehearsal started. Keep this tab open for bot traffic.";
  if (action === "developer-stop") return "Automatic rehearsal paused.";
  if (action === "developer-jump" || action === "developer-repeat")
    return "Question reset for a fresh attempt. Its rehearsal answers and points have been cleared.";
  if (action === "developer-scenario")
    return "Failure scenario armed. Watch the checks and timeline.";
  if (action === "developer-bots")
    return "Bot count saved. Keep Developer tools open to run their connections.";
  if (action === "photo-bias-on")
    return "Photo bias is on. iPhone uploads get the rough display treatment; clean copies are kept.";
  if (action === "photo-bias-off")
    return "Photo bias is off. Clean photos are shown again.";
  if (action === "start-birthday")
    return "The birthday game has started with its saved running order.";
  if (action === "kart-course-on") return "Floor boosts, ramps and sweepers are on.";
  if (action === "kart-opponents-on") return "Nearby racers are visible on phones.";
  if (action === "kart-effects-on") return "New kart effects are on.";
  if (action === "kart-effects-off") return "Kart decoration is off.";
  if (action === "kart-look")
    return "Kart look updated. Each screen keeps its graphics preference.";
  if (action === "kart-setting")
    return "Kart driving setting saved. Phones pick it up straight away.";
  if (action === "kart-handling")
    return "Kart handling saved for the next race. An open starting grid updates before racing.";
  if (action === "kart-opponents-off") return "Nearby racers are hidden on phones.";
  if (action === "kart-stage-map") return "Stage returned to the full-field map.";
  if (action === "kart-stage-overview") return "Stage is showing the 3D overview.";
  if (action === "kart-stage-follow")
    return "Stage is following the leading active racer.";
  if (action === "kart-stage-director")
    return "Stage director is following the leading active racers.";
  if (action === "kart-course-off")
    return "Course features are off. Airborne karts have landed.";
  if (action === "start") {
    return "The illustrative demo has started.";
  }
  if (action === "pause") {
    return "The quiz is paused.";
  }
  if (action === "troll-on") {
    return "That troll is switched on for this room.";
  }
  if (action === "troll-off") {
    return "That troll is switched off for this room.";
  }
  if (action === "wall-approve") {
    return "Approved. It joins the photo wall queue.";
  }
  if (action === "wall-decline") {
    return "Declined. The guest will see it was not shown.";
  }
  if (action === "wall-pull") {
    return "Pulled from the photo wall and hidden everywhere.";
  }
  if (action === "wall-skip") {
    return "Skipped to the next photo.";
  }
  if (action === "wall-next") {
    return "The next photo is on the wall.";
  }
  if (action === "wall-settings") {
    return "Photo wall settings saved.";
  }
  if (action === "wall-mute") {
    return "That guest can no longer send photos. Their waiting photos were declined.";
  }
  if (action === "wall-unmute") {
    return "That guest can send photos again.";
  }
  if (action === "resume") {
    return "The quiz has resumed.";
  }
  if (action === "presenter-revoke")
    return "Presenter access and open codes were revoked.";
  if (action === "skip") {
    return "The question was skipped.";
  }
  if (action === "advance" && phase === "facts") {
    return "The next fact is on the stage.";
  }
  if (action === "advance" && phase === "podium") {
    return "The podium is up.";
  }
  if (action === "end-now") {
    return "The game has ended. The podium is on the stage.";
  }
  if (action === "save-close") {
    return "This night is saved and closed. Results and photos stay available.";
  }
  if (action === "destroy") {
    return "The room was destroyed. Guests were told it has closed.";
  }
  if (action === "finish") {
    return phase === "podium"
      ? "The quiz is finished."
      : "The quiz will finish after this question.";
  }
  if (action === "reveal-names") {
    return "The nickname votes are on the stage. They do not change the scores.";
  }
  if (action === "hide") {
    return "The stage content is hidden.";
  }
  if (action === "hide-media") {
    return "That photo or voice clip is hidden from the stage and the gallery.";
  }
  if (action === "voters-question") {
    return "Picks show on the big screen again, as each question allows.";
  }
  if (action === "voters-hidden") {
    return "Picks are hidden on the big screen for every question. Phones are unchanged.";
  }
  if (action === "avatar-clear") {
    return "That profile photo was removed from every screen. The guest can take a new one.";
  }
  if (action === "trends-stage-shown") {
    return "Answer trends show on the big screen after each reveal.";
  }
  if (action === "trends-stage-hidden") {
    return "Answer trends are off the big screen. Phones are unchanged.";
  }
  if (action === "trends-phones-shown") {
    return "Phones show each guest how their answer compared with the room.";
  }
  if (action === "trends-phones-hidden") {
    return "Phones no longer show answer trends. The big screen is unchanged.";
  }
  if (action === "trends-card-hide") {
    return "That trend card is hidden. The next best card takes its place.";
  }
  if (action === "trends-card-restore") {
    return "That trend card can show again.";
  }
  if (action === "show") {
    return "The stage content is visible.";
  }
  if (action === "rereveal") {
    return "The reveal is showing again. Scores were not added again.";
  }
  if (action === "rename") {
    return "The nickname was changed. The player id is the same.";
  }
  if (action === "swap") {
    return "The nicknames were swapped. The player ids are the same.";
  }
  if (action === "kick") {
    return "That phone was removed. Its old session cannot reconnect.";
  }
  if (action === "recover") {
    return "Recovery code ready in the player details. Their old phone stays signed out.";
  }
  if (action === "adjust") {
    return "The score was adjusted. The reason stays on this screen.";
  }
  // Shortlist curation, all-answer ballots and commonness reveals share these.
  if (action === "include") {
    return "That answer is shown to guests and the stage.";
  }
  if (action === "exclude") {
    return "That answer is hidden from guests and the stage. It is still stored.";
  }
  if (action === "feature") {
    return "The stage selection changed. The vote tally did not.";
  }
  if (action === "retry-archive") {
    return "The archive export will try again. The podium stays up.";
  }
  if (action === "release-stuck-media") {
    return "Stuck photo and voice checks were released. Ask the guest to send the file again.";
  }
  if (action === "retry-delivery") {
    return "Waiting email jobs were tried again. Addresses stay on the delivery record.";
  }
  return `The room is on ${phase}.`;
}

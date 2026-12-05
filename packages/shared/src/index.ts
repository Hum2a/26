export * from "./kart/kart-rollback-schema.ts";
import { kartRaceSchema, kartLookHistorySchema } from "./kart/kart-race-schema.ts";
import { kartContactHistorySchema } from "./kart/kart-contacts.ts";
import { kartRecapSchema } from "./kart/kart-recap.ts";
import { kartItemsControlSchema } from "./kart/kart-item-rules.ts";
import {
  kartHandlingControlSchema,
  kartHandlingHistorySchema,
} from "./kart/kart-handling.ts";
import { lobbyDriverSchema } from "./kart/kart-driver.ts";
import { kartSettingsSchema, kartSettingHistorySchema } from "./kart/kart-settings.ts";
export * from "./kart/kart.ts";
export * from "./kart/kart-driver.ts";
export * from "./kart/kart-driving.ts";
export * from "./kart/kart-assets.ts";
export * from "./kart/kart-events.ts";
export * from "./kart/kart-contacts.ts";
export * from "./kart/kart-handling.ts";
export * from "./kart/kart-laps.ts";
export * from "./kart/kart-time-trial.ts";
export * from "./kart/kart-practice-bots.ts";
export * from "./kart/kart-slipstream.ts";
export * from "./kart/kart-recap.ts";
export { importedWalls, importedRoute } from "./kart/kart-track.ts";
export * from "./kart/kart-nearby.ts";
export * from "./kart/kart-settings.ts";
export * from "./moderation.ts";
export * from "./rate-limit.ts";
export * from "./troll-cooldown.ts";
export * from "./voters.ts";
import { voterDisplayModes } from "./voters.ts";
import { z } from "zod";
export const kartRehearsalBeatSchema = z.enum(["grid", "turn", "boost", "finish"]);
export const kartRehearsalSchema = z
  .object({
    label: z.literal("Stand-in drivers — isolated rendering rehearsal"),
    phone: kartRaceSchema,
    stage: kartRaceSchema,
  })
  .strict();

import { developerToolsSchema } from "./developer.ts";
export * from "./developer.ts";
import { mapPinSchema } from "./map-guess/map-guess.ts";
export { mapPinSchema, mapGuessPoints, pinDistanceKm } from "./map-guess/map-guess.ts";
export type { MapPin } from "./map-guess/map-guess.ts";
import { wordleBoardSchema } from "./wordle/wordle.ts";
export {
  wordleBoardSchema,
  emptyWordleBoard,
  markWordle,
  reduceWordle,
} from "./wordle/wordle.ts";
export type { WordleBoard, WordleMark } from "./wordle/wordle.ts";
import { funFactCardSchema, statCardSchema } from "./stats.ts";
import { wallSnapshotSchema } from "./wall.ts";
export {
  adminContentSchema,
  birthdayOrderSchema,
  saveBirthdayOrderSchema,
  adminMediaSchema,
  adminQuestionDetailSchema,
  adminTrollsSchema,
} from "./admin.ts";
export type {
  BirthdayOrder,
  AdminContent,
  AdminMedia,
  AdminQuestionDetail,
  AdminTrolls,
} from "./admin.ts";

export { clientApiKeyHeader, clientApiKeyQueryParam } from "./client-api-key.ts";
export {
  funFactCap,
  funFactCardSchema,
  minimumComparisonGroup,
  statCardSchema,
} from "./stats.ts";
export {
  cleanWallCaption,
  nextWall,
  wallQuestionPhases,
  wallRushQueue,
  wallRushShowMs,
  wallCaptionMax,
  wallFrameSchema,
  wallFrames,
  wallPostStatuses,
  wallQueueOrder,
  wallReactions,
  wallSnapshotSchema,
} from "./wall.ts";
export type {
  WallEvent,
  WallFrame,
  WallPostStatus,
  WallQueueState,
  WallReaction,
  WallSnapshot,
  WallStep,
} from "./wall.ts";
export type { FunFactCard, StatCard } from "./stats.ts";
export * from "./trends/trend-schema.ts";
export * from "./trends/trend-engine.ts";
export * from "./room-analytics.ts";
import {
  questionTrendsSchema,
  selfTrendsSchema,
  trendControlSchema,
} from "./trends/trend-schema.ts";
export { resultsStatusSchema } from "./archive.ts";
export type { ResultsStatus } from "./archive.ts";
export * from "./chess/chess-schemas.ts";
export * from "./chess/chess-params.ts";
export * from "./chess/chess-score.ts";
import {
  chessGuestSnapshotSchema,
  chessStageSnapshotSchema,
  chessControlSnapshotSchema,
} from "./chess/chess-schemas.ts";
export {
  emailVerifyTtlMs,
  galleryAttribution,
  galleryCacheSeconds,
  personalResultsSchema,
  publicResultRetention,
  publicResultsSchema,
  publicStandingSchema,
  recapLinkTtlMs,
  resultsEmailSchema,
} from "./results.ts";
export type { PersonalResults, PublicResults, ResultsEmailStatus } from "./results.ts";

export {
  collectorVersion,
  detailedTelemetryPolicy,
  detailedTelemetryRetentionDays,
  deviceContextGapMs,
  deviceClassifications,
  deviceFamilies,
  guarded,
  materialHash,
  maxDeviceContextsPerPlayer,
  normaliseDeviceReport,
  reconnectCap,
  reportedScreenGroup,
  retryCap,
  rttSampleCap,
  screenGroupVersion,
  telemetryRetentionJobId,
  widerScreenShortEdge,
} from "./device-context.ts";
export type {
  DeviceClassification,
  DeviceFamily,
  NetworkQuality,
  NormalisedDeviceReport,
} from "./device-context.ts";

/** Runtime configuration supplied as a Worker var, not a process environment. */
export const appEnvironmentSchema = z.enum(["local", "staging", "production"]);

export type AppEnvironment = z.infer<typeof appEnvironmentSchema>;

export const healthResponseSchema = z.object({
  ok: z.literal(true),
  service: z.literal("26-humza-website"),
  environment: appEnvironmentSchema,
  /** The release this Worker was built from, e.g. "0.0.1". See release.sh. */
  version: z.string().regex(/^\d+\.\d+\.\d+$/),
});

export { appVersion } from "./version.ts";

export type HealthResponse = z.infer<typeof healthResponseSchema>;

export const apiErrorSchema = z.object({
  error: z.literal("not_found"),
  message: z.string().min(1),
});

export type ApiErrorBody = z.infer<typeof apiErrorSchema>;

export const apiNotFoundMessage = "This API route is not available.";

export const liveConnectionNotFoundMessage =
  "Live connections are not available in this build.";

/**
 * Display-only shape for a game id. Excludes I, O, 0, and 1 so the id stays
 * unambiguous. This does not look up a room or an archive.
 */
export const gameIdSchema = z
  .string()
  .regex(/^[ABCDEFGHJKLMNPQRSTUVWXYZ23456789]{8,32}$/i);

export type GameId = z.infer<typeof gameIdSchema>;

/** Control may issue live commands later. Presentation is read-only. */
export const roomCredentialRoleSchema = z.enum([
  "control",
  "presentation",
  "presenter",
]);

export type RoomCredentialRole = z.infer<typeof roomCredentialRoleSchema>;

export const adminSessionSchema = z.object({
  signedIn: z.boolean(),
  email: z.email().optional(),
});

export type AdminSession = z.infer<typeof adminSessionSchema>;

export const magicLinkAcceptanceSchema = z.object({
  accepted: z.literal(true),
  delivery: z.enum(["local-inbox", "email"]),
});

export type MagicLinkAcceptance = z.infer<typeof magicLinkAcceptanceSchema>;

export const authFailureSchema = z.object({
  error: z.enum([
    "unauthenticated",
    "forbidden",
    "misconfigured",
    "invalid",
    "expired",
  ]),
  message: z.string().min(1),
});

export type AuthFailure = z.infer<typeof authFailureSchema>;

export const devInboxMessageSchema = z.object({
  html: z.string().optional(),
  id: z.string().min(1),
  recipient: z.email(),
  subject: z.string().min(1),
  text: z.string().min(1),
});

export const devInboxSchema = z.object({
  messages: z.array(devInboxMessageSchema),
});

export type DevInbox = z.infer<typeof devInboxSchema>;

/** A stub acknowledgement. It does not change a room. */
export const roomCommandStubSchema = z.object({
  accepted: z.literal(true),
  effect: z.literal("none"),
});

export const presentationStatusSchema = z.object({
  role: z.literal("presentation"),
  roomId: gameIdSchema,
});

export const issuedCredentialSchema = z.object({
  credentialId: z.string().min(1),
  role: roomCredentialRoleSchema,
  expiresAt: z.string().min(1),
});

export type IssuedCredential = z.infer<typeof issuedCredentialSchema>;

/** Six letters or digits; generated codes omit ambiguous characters. */
export const joinCodeSchema = z.string().regex(/^[A-Z0-9]{6}$/i);

export type JoinCode = z.infer<typeof joinCodeSchema>;

export const nicknameSchema = z.string().trim().min(1).max(24);

export const lobbyPhaseSchema = z.literal("lobby");

export const roomPhaseSchema = z.enum([
  "lobby",
  "intro",
  "prompt",
  "predict",
  "collect",
  "vote",
  "reveal",
  "scores",
  "final",
  "facts",
  "podium",
]);

export type RoomPhaseName = z.infer<typeof roomPhaseSchema>;

export const pinnedVersionSchema = z.literal("unreleased");

/** A pinned content version. `unreleased` is the lobby before a set is chosen. */
export const contentVersionSchema = z.string().regex(/^[a-z0-9-]{1,40}$/);

export const lobbyPlayerSchema = z
  .object({
    playerId: z.uuid(),
    nickname: z.string().min(1).max(24),
    // Optional so a phone on an older build still reads newer snapshots.
    driver: lobbyDriverSchema.optional(),
    /** The guest's own photo, shown beside their nickname all game. The host can remove it. */
    avatarMediaId: z.uuid().optional(),
  })
  .strict();

export type LobbyPlayer = z.infer<typeof lobbyPlayerSchema>;

/** Limits shared by authoring checks and the public question contract. */
export const contentLimits = {
  questionId: /^[a-z0-9-]{1,40}$/,
  optionId: /^[a-z0-9-]{1,16}$/,
  presentationId: /^[a-z0-9-]{1,40}$/,
  promptMax: 200,
  instructionsMax: 200,
  titleMax: 80,
  labelMax: 80,
  notesMax: 500,
  explanationMax: 400,
  pointsMin: 0,
  pointsMax: 1000,
  optionMin: 2,
  /** Raised from 6 on 18 November 2026 for the seven-option esports tag question. */
  optionMax: 8,
  /** A poll may list more options, such as every party on a ballot. */
  pollOptionMax: 16,
  rankMax: 8,
  bucketMax: 40,
  bucketLabelMax: 300,
  collectMinMs: 15_000,
  collectMaxMs: 45_000,
  packMax: 80,
  unitMax: 24,
  typedMax: 80,
} as const;

/**
 * Custom question designs. A question names one of these as its `presentation`.
 * The server accepts only these ids, and the web app must render every one.
 */
export const customPresentationIds = [
  "glyph",
  "who-said-it",
  "now-playing",
  "scripture",
  "number-plate",
  "rage-meter",
  "ballot-paper",
  "red-blue-pill",
  "trolley-lever",
  "bin-unmasked",
  "deed-poll",
  "redacted-file",
  "whos-that-pokemon",
  "executive-order",
  "where-are-we",
  "ed-or-humza",
] as const;

export type CustomPresentationId = (typeof customPresentationIds)[number];

const publicOptionIdSchema = z.string().regex(contentLimits.optionId);

/** Curated local PNGs only; no remote requests, traversal or executable URLs. */
export const questionOptionImageSchema = z
  .string()
  .regex(/^\/assets\/questions\/[a-z0-9/-]+\.png$/);

export const publicChoiceSchema = z
  .object({
    id: publicOptionIdSchema,
    label: z.string().min(1).max(contentLimits.labelMax),
    image: questionOptionImageSchema.optional(),
  })
  .strict();

const publicQuestionCore = {
  image: z
    .object({
      src: z
        .string()
        .regex(/^\/assets\/questions\/[a-z0-9-]+\/[a-z0-9-]+\.(?:png|jpg|webp)$/),
      credit: z.string().min(1).max(200),
      creditUrl: z
        .string()
        .regex(/^https:\/\/creativecommons\.org\/licenses\/[a-z-]+\/[0-9.]+\/?$/)
        .optional(),
      alt: z.string().min(1).max(120).optional(),
    })
    .strict()
    .optional(),
  id: z.string().regex(contentLimits.questionId),
  index: z.number().int().min(1).max(contentLimits.packMax),
  total: z.number().int().min(1).max(contentLimits.packMax),
  prompt: z.string().min(1).max(contentLimits.promptMax),
  instructions: z.string().min(1).max(contentLimits.instructionsMax).optional(),
  points: z.number().int().min(contentLimits.pointsMin).max(contentLimits.pointsMax),
  illustrative: z.boolean(),
  attribution: z.enum(["never", "after", "live"]),
  presentation: z.string().regex(contentLimits.presentationId),
};

const publicPlacementSchema = z
  .object({
    itemId: publicOptionIdSchema,
    tierId: publicOptionIdSchema,
  })
  .strict();

const publicCandidateIdSchema = z.string().regex(/^[A-Za-z0-9-]{1,36}$/);

const ballotCardSchema = z
  .object({
    id: publicCandidateIdSchema,
    label: z.string().min(1).max(80),
    own: z.boolean(),
    selectable: z.boolean(),
    author: z.string().min(1).max(24).nullable(),
  })
  .strict();

const revealCardSchema = z
  .object({
    id: publicCandidateIdSchema,
    label: z.string().min(1).max(80),
    votes: z.number().int().nonnegative(),
    winning: z.boolean(),
    author: z.string().min(1).max(24).nullable(),
    voters: z.array(z.string().min(1).max(24)).max(8).nullable(),
  })
  .strict();

const winnerSchema = z
  .object({
    id: publicCandidateIdSchema,
    label: z.string().min(1).max(80),
  })
  .strict();

/** The public side of a push-your-luck round. The Raid point stays on the server. */
export const pushPublicSchema = z
  .object({
    lines: z.array(z.string().min(1).max(120)).min(2).max(8),
    lineMs: z.number().int().min(2_000).max(15_000),
    banks: z.array(z.number().int().nonnegative().max(1000)).min(2).max(8),
    /** The answering window; line n shows from n × lineMs after it opens. */
    windowMs: z.number().int().positive().max(contentLimits.collectMaxMs),
  })
  .strict();

export const publicQuestionSchema = z.discriminatedUnion("kind", [
  z
    .object({
      ...publicQuestionCore,
      kind: z.literal("chess"),
      // 1+0 time control: 1 minute per player, no increment
      playerTimeMs: z.literal(60000),
      botTimeMs: z.literal(60000),
    })
    .strict(),
  z
    .object({
      ...publicQuestionCore,
      kind: z.literal("kart"),
      trackId: z.enum(["party-ring-v1", "mario-circuit-v1", "26-park-v1"]),
      // The course window × laps; three laps of a three-minute course at most.
      timeLimitMs: z.number().int().positive().max(540_000),
      laps: z.union([z.literal(2), z.literal(3)]).optional(),
    })
    .strict(),
  z
    .object({
      ...publicQuestionCore,
      kind: z.literal("map-guess"),
    })
    .strict(),
  z
    .object({
      ...publicQuestionCore,
      kind: z.literal("wordle"),
      wordLength: z.literal(5),
      maxGuesses: z.literal(6),
    })
    .strict(),
  z
    .object({
      ...publicQuestionCore,
      kind: z.literal("choice"),
      options: z.array(publicChoiceSchema).min(0).max(contentLimits.pollOptionMax),
      optionSequence: z
        .object({
          shown: z.number().int().min(0).max(16),
          total: z.number().int().min(2).max(16),
        })
        .strict()
        .optional(),
      /** Absent for an ordinary question with one right option. */
      outcome: z.enum(["poll", "threshold", "multiple", "push"]).optional(),
      /** Push-your-luck: the lines, their pace and the bank after each. Never the Raid. */
      push: pushPublicSchema.optional(),
      speedBonus: z.boolean(),
      modifiers: z.array(z.enum(["double", "steal", "robin-hood", "share"])).max(4),
      suppressSpeedBonus: z.boolean(),
    })
    .strict()
    .refine(
      (q) =>
        q.optionSequence
          ? q.optionSequence.shown === q.options.length &&
            q.optionSequence.shown <= q.optionSequence.total
          : q.options.length >= 2,
      "Provide at least two options, or a valid staged sequence.",
    ),
  z
    .object({
      ...publicQuestionCore,
      kind: z.literal("slider"),
      minimum: z.number().finite(),
      maximum: z.number().finite(),
      step: z.number().finite().positive(),
      unit: z.string().min(1).max(24),
      initial: z.number().finite(),
      scoring: z.enum(["under", "consensus"]).optional(),
      input: z.literal("number").optional(),
    })
    .strict(),
  z
    .object({
      ...publicQuestionCore,
      kind: z.literal("typed"),
      maxLength: z.number().int().min(1).max(contentLimits.typedMax),
      scoring: z.literal("commonness").optional(),
    })
    .strict(),
  z
    .object({
      ...publicQuestionCore,
      kind: z.literal("rank"),
      mode: z.enum(["complete", "partial"]),
      scoring: z.enum(["consensus", "placement"]).optional(),
      input: z.enum(["ordered", "buckets"]).optional(),
      ties: z.enum(["forbidden", "shared"]),
      items: z
        .array(
          z
            .object({
              id: publicOptionIdSchema,
              label: z.string().min(1).max(contentLimits.bucketLabelMax),
            })
            .strict(),
        )
        .min(2)
        .max(contentLimits.bucketMax),
      tiers: z.array(publicChoiceSchema).min(2).max(8),
    })
    .strict()
    .superRefine((question, context) => {
      if (question.input === "buckets") {
        if (
          question.scoring !== "placement" ||
          question.mode !== "complete" ||
          question.ties !== "shared"
        )
          context.addIssue({
            code: "custom",
            message:
              "Bucket sorting requires complete shared placements and placement scoring.",
          });
      } else if (
        question.scoring === "placement" ||
        question.items.length > contentLimits.rankMax ||
        question.items.some((item) => item.label.length > contentLimits.labelMax)
      ) {
        context.addIssue({
          code: "custom",
          message: "Ordinary rankings retain their item and label limits.",
        });
      }
    }),
  z
    .object({
      ...publicQuestionCore,
      kind: z.literal("vote"),
      candidateMode: z.enum(["all", "shortlist"]),
      flow: z.enum(["tournament", "awards"]).optional(),
      selfVote: z.enum(["forbidden", "allowed"]),
      votes: z.literal(1),
      tie: z.literal("shared"),
      award: z.enum(["authors", "voters"]),
      lateJoin: z.literal("ineligible"),
    })
    .strict(),
  z
    .object({
      ...publicQuestionCore,
      kind: z.literal("guess"),
      roster: z.enum(["room", "shortlist"]),
      selfVote: z.enum(["forbidden", "allowed"]),
      tie: z.literal("shared"),
      scoring: z.enum(["named", "majority", "none"]),
      award: z.enum(["voters", "nominees"]).optional(),
      lateJoin: z.literal("ineligible"),
      search: z.literal(true),
    })
    .strict(),
  z
    .object({
      ...publicQuestionCore,
      kind: z.literal("duel"),
      minimum: z.number().finite(),
      maximum: z.number().finite(),
      step: z.number().finite().positive(),
      target: z.number().finite(),
      within: z.number().finite().nonnegative(),
      odd: z.literal("solo"),
      tie: z.literal("shared"),
      absence: z.literal("forfeit"),
      lateJoin: z.literal("ineligible"),
      tieBreak: z.enum(["off", "tied"]),
    })
    .strict(),
  z
    .object({
      ...publicQuestionCore,
      kind: z.literal("finale"),
      minimum: z.number().finite(),
      maximum: z.number().finite(),
      step: z.number().finite().positive(),
      target: z.number().finite(),
      within: z.number().finite().nonnegative(),
      tie: z.literal("shared"),
      absence: z.literal("forfeit"),
      lateJoin: z.literal("ineligible"),
      tieBreak: z.enum(["off", "tied"]),
      contestants: z.array(z.string().min(1).max(24)).length(2),
      predictionPoints: z.number().int().min(0).max(1000),
    })
    .strict(),
]);

/** Admin-only design rehearsal: a public-field projection, never an answer key. */
export const adminQuestionPreviewSchema = z
  .object({
    question: publicQuestionSchema.nullable(),
    limitation: z.string().nullable(),
    interactive: z.boolean(),
  })
  .strict();
export const wordlePreviewInputSchema = z
  .object({
    history: z.array(z.string().regex(/^[A-Z]{5}$/)).max(5),
    word: z.string().max(80),
  })
  .strict();
export const wordlePreviewResultSchema = z.discriminatedUnion("ok", [
  z.object({ ok: z.literal(true), state: wordleBoardSchema }).strict(),
  z.object({ ok: z.literal(false), message: z.string() }).strict(),
]);
export type AdminQuestionPreview = z.infer<typeof adminQuestionPreviewSchema>;

export const voterDisplayModeSchema = z.enum(voterDisplayModes);

/** Each option's voters in arrival order. Stage and host only. */
export const optionVotersSchema = z
  .array(
    z
      .object({
        optionId: publicOptionIdSchema,
        playerIds: z.array(z.uuid()).max(100),
      })
      .strict(),
  )
  .max(contentLimits.pollOptionMax);

const selfAnswerSchema = z
  .discriminatedUnion("kind", [
    wordleBoardSchema,
    z.object({ kind: z.literal("map-guess"), pin: mapPinSchema }).strict(),
    z
      .object({
        kind: z.literal("multiple"),
        optionIds: z.array(publicOptionIdSchema).min(1).max(6),
      })
      .strict(),
    z
      .object({
        kind: z.literal("choice"),
        optionId: publicOptionIdSchema,
        /** Push-your-luck: the line showing when the room received the bail. */
        pushLine: z.number().int().nonnegative().max(7).optional(),
      })
      .strict(),
    z
      .object({
        kind: z.literal("slider"),
        value: z.number().finite(),
      })
      .strict(),
    z
      .object({
        kind: z.literal("rank"),
        placements: z.array(publicPlacementSchema).max(contentLimits.bucketMax),
      })
      .strict(),
    z
      .object({
        kind: z.literal("text"),
        body: z.string().min(1).max(80),
      })
      .strict(),
    z
      .object({
        kind: z.literal("duel"),
        value: z.number().finite(),
      })
      .strict(),
  ])
  .nullable();

const duelResultSchema = z
  .object({
    left: z.string().min(1).max(24),
    right: z.string().min(1).max(24).nullable(),
    leftValue: z.number().finite().nullable(),
    rightValue: z.number().finite().nullable(),
    result: z.enum(["left", "right", "tie", "solo", "none"]),
  })
  .strict();

const duelBackerSchema = z
  .object({
    nickname: z.string().min(1).max(24),
    contestant: z.string().min(1).max(24),
  })
  .strict();

const duelCardSchema = z
  .object({
    id: publicCandidateIdSchema,
    label: z.string().min(1).max(24),
    selectable: z.boolean(),
  })
  .strict();

const duelStateSchema = z
  .object({
    role: z.enum(["pair", "solo", "spectator", "late"]),
    opponentId: z.uuid().nullable(),
    opponent: z.string().min(1).max(24).nullable(),
    reason: z.enum(["open", "waiting", "closed", "late"]),
    board: z
      .object({
        total: z.number().int().nonnegative().max(100),
        rows: z
          .array(
            z
              .object({
                left: z.string().min(1).max(24),
                right: z.string().min(1).max(24).nullable(),
              })
              .strict(),
          )
          .max(8),
      })
      .strict()
      .nullable(),
    cards: z.array(duelCardSchema).max(2),
  })
  .strict();

const revealSchema = z
  .discriminatedUnion("kind", [
    z
      .object({
        kind: z.literal("map-guess"),
        target: mapPinSchema,
        label: z.string().min(1).max(100),
        pins: z.array(mapPinSchema).max(100),
        closest: z
          .array(
            z
              .object({
                nickname: z.string().min(1).max(24),
                distanceKm: z.number().nonnegative(),
              })
              .strict(),
          )
          .max(3),
      })
      .strict(),
    z
      .object({
        kind: z.literal("wordle"),
        answer: z.string().regex(/^[A-Z]{5}$/),
        solvedCount: z.number().int().nonnegative(),
        responseCount: z.number().int().nonnegative(),
      })
      .strict(),
    z
      .object({
        kind: z.literal("choice"),
        /** Null for a poll or a threshold outcome. */
        correctOptionId: publicOptionIdSchema.nullable(),
        correctOptionIds: z.array(publicOptionIdSchema).max(6).optional(),
        outcome: z.enum(["poll", "threshold", "multiple", "push"]).optional(),
        /** Push-your-luck: lines shown before the Raid, or null if it never came. */
        raidAfter: z.number().int().positive().max(8).nullable().optional(),
        tally: z
          .array(
            z
              .object({
                optionId: publicOptionIdSchema,
                count: z.number().int().nonnegative(),
              })
              .strict(),
          )
          .max(contentLimits.pollOptionMax)
          .optional(),
        winners: z
          .array(publicOptionIdSchema)
          .max(contentLimits.pollOptionMax)
          .optional(),
        everyone: z.boolean().optional(),
        met: z.boolean().nullable().optional(),
      })
      .strict(),
    z
      .object({
        kind: z.literal("typed"),
        answer: z.string().min(1).max(contentLimits.typedMax),
        correctCount: z.number().int().nonnegative(),
        responseCount: z.number().int().nonnegative(),
        correctNames: z.array(z.string().min(1).max(24)).max(100).nullable(),
        groups: z
          .array(
            z
              .object({
                body: z.string().min(1).max(80),
                count: z.number().int().positive(),
                rank: z.number().int().positive(),
                points: z.number().int().nonnegative(),
              })
              .strict(),
          )
          .max(100)
          .optional(),
      })
      .strict(),
    z
      .object({
        kind: z.literal("slider"),
        truth: z.number().finite().nullable(),
        unit: z.string().min(1).max(24),
        guesses: z
          .array(
            z
              .object({
                nickname: z.string().min(1).max(24).nullable(),
                value: z.number().finite(),
                points: z.number().int().nonnegative(),
              })
              .strict(),
          )
          .max(100),
      })
      .strict(),
    z
      .object({
        kind: z.literal("rank"),
        order: z
          .array(
            z
              .object({
                tierId: publicOptionIdSchema,
                label: z.string().min(1).max(80),
                itemIds: z
                  .array(publicOptionIdSchema)
                  .min(1)
                  .max(contentLimits.bucketMax),
              })
              .strict(),
          )
          .min(0)
          .max(8),
        rankings: z
          .array(
            z
              .object({
                nickname: z.string().min(1).max(24).nullable(),
                points: z.number().int().nonnegative(),
                placements: z.array(publicPlacementSchema).max(contentLimits.bucketMax),
              })
              .strict(),
          )
          .max(100),
      })
      .strict(),
    z
      .object({
        kind: z.literal("vote"),
        totalBallots: z.number().int().nonnegative(),
        awards: z
          .array(
            z
              .object({
                label: z.string().min(1).max(80),
                winners: z.array(winnerSchema).max(8),
                winnerCount: z.number().int().nonnegative(),
              })
              .strict(),
          )
          .max(3)
          .optional(),
        featured: z.boolean(),
        winnerCount: z.number().int().nonnegative(),
        winners: z.array(winnerSchema).max(8),
        cards: z.array(revealCardSchema).max(8),
      })
      .strict(),
    z
      .object({
        kind: z.literal("guess"),
        totalBallots: z.number().int().nonnegative(),
        featured: z.boolean(),
        winnerCount: z.number().int().nonnegative(),
        winners: z.array(winnerSchema).max(8),
        truthLabel: z.string().min(1).max(24).nullable(),
        cards: z.array(revealCardSchema).max(8),
      })
      .strict(),
    z
      .object({
        kind: z.literal("duel"),
        pairCount: z.number().int().nonnegative(),
        pairs: z.array(duelResultSchema).max(8),
      })
      .strict(),
    z
      .object({
        kind: z.literal("finale"),
        pairCount: z.number().int().nonnegative(),
        pairs: z.array(duelResultSchema).max(8),
        predictionCount: z.number().int().nonnegative(),
        backers: z.array(duelBackerSchema).max(8).nullable(),
      })
      .strict(),
  ])
  .nullable();

export const playSnapshotSchema = z
  .object({
    question: publicQuestionSchema,
    kart: kartRaceSchema.optional(),
    /** Chess: per-audience snapshot. See chess-schemas.ts. */
    chess: z
      .union([
        chessGuestSnapshotSchema,
        chessStageSnapshotSchema,
        chessControlSnapshotSchema,
      ])
      .optional(),
    submissionCount: z.number().int().nonnegative(),
    selfAnswer: selfAnswerSchema,
    selfBallot: z
      .object({
        candidateId: publicCandidateIdSchema,
      })
      .strict()
      .nullable(),
    ballot: z
      .object({
        total: z.number().int().nonnegative().max(100),
        epoch: z.number().int().nonnegative().optional(),
        label: z.string().max(120).optional(),
        instruction: z.string().max(200).optional(),
        /**
         * Phone round progress. A phone counts its own pairs; the stage and
         * host count every phone-round vote in the room.
         */
        heat: z
          .object({
            done: z.number().int().nonnegative().max(2000),
            total: z.number().int().nonnegative().max(2000),
            finalists: z.number().int().min(2).max(16),
          })
          .strict()
          .optional(),
        reason: z.enum(["open", "late", "empty", "closed"]),
        cards: z.array(ballotCardSchema).max(100),
      })
      .strict()
      .nullable(),
    duel: duelStateSchema.nullable(),
    reveal: revealSchema,
    selfAward: z.number().int().nonnegative().nullable(),
    selfStanding: z
      .object({
        place: z.number().int().positive(),
        points: z.number().int(),
        players: z.number().int().positive(),
      })
      .strict()
      .nullable(),
    standings: z
      .array(
        z
          .object({
            place: z.number().int().positive(),
            nickname: z.string().min(1).max(24),
            points: z.number().int(),
          })
          .strict(),
      )
      .max(100)
      .nullable(),
    liveSample: z.array(z.string().min(1).max(24)).max(8).nullable(),
    attributions: z
      .array(
        z
          .object({
            optionId: publicOptionIdSchema,
            nicknames: z.array(z.string().min(1).max(24)).max(100),
          })
          .strict(),
      )
      .max(contentLimits.pollOptionMax)
      .nullable(),
    /**
     * Stage and host only: who picked each option, for the live vote board.
     * Guest phones never receive it. Null when the question or the host keeps
     * picks off the screen.
     */
    voters: optionVotersSchema.nullable().optional(),
    hostAnswers: z
      .array(
        z
          .object({
            playerId: z.uuid(),
            nickname: z.string().min(1).max(24),
            optionId: publicOptionIdSchema,
          })
          .strict(),
      )
      .max(100)
      .optional(),
    hostResponses: z
      .array(
        z
          .object({
            playerId: z.uuid(),
            nickname: z.string().min(1).max(24),
            summary: z.string().min(1).max(200),
            candidateId: publicCandidateIdSchema.optional(),
            included: z.boolean().optional(),
            votes: z.number().int().nonnegative().optional(),
          })
          .strict(),
      )
      .max(100)
      .optional(),
    explanation: z.string().min(1).max(contentLimits.explanationMax).nullable(),
    presenterNotes: z.string().min(1).max(contentLimits.notesMax).optional(),
  })
  .strict();

export type PlaySnapshot = z.infer<typeof playSnapshotSchema>;

/** The stage zooms slowly into a troll cue photo with this asset label. */
export const trollZoomCueLabel = "Zoom and enhance";

/** Every troll the server can run. The API catalogue holds their rules. */
export const trollKinds = [
  "invasion",
  "netanyahu",
  "call",
  "crack",
  "yield",
  "swap",
  "hide-score",
  "double",
  "typing",
  "voice",
  "theme",
  "sponsor",
  "australia",
  "mirror",
  "jelly",
  "comic-sans",
  "lights-out",
  "bubble-wrap",
  "fake-crash",
  "forced-update",
  "captcha",
  "notification-storm",
  "confetti",
  "dvd",
  "screen-recording",
  "low-battery",
  "airdrop",
  "overheating",
  "answer-viewers",
  "typing-dots",
  "reshuffle",
  "translate",
  "slider-drift",
  "reverse-typing",
  "autocorrect",
  "char-limit",
  "haptic-storm",
  "temp-nickname",
  "guest-14",
  "fake-last",
  "replay",
  "speech",
  "fake-exit",
  "zoom-photo",
  "steal",
  "robin-hood",
  "share",
  "public-vote",
  "misattributed",
] as const;

export const trollKindSchema = z.enum(trollKinds);
export type TrollKindName = (typeof trollKinds)[number];

/** Control-only metadata for a deliberately created kart lobby. */
export const kartLobbySchema = z
  .object({
    createdAt: z.number().int().nonnegative(),
    trackId: z.enum(["party-ring-v1", "mario-circuit-v1", "26-park-v1"]).optional(),
    /** Absent means one lap. */
    laps: z.union([z.literal(2), z.literal(3)]).optional(),
    /** CPU racers added behind the guests; absent means none. */
    cpu: z.number().int().min(1).max(7).optional(),
    sourceVersion: z.string().min(1).max(120).optional(),
    history: z
      .array(
        z
          .object({
            atMs: z.number().int().nonnegative().max(Number.MAX_SAFE_INTEGER),
            trackId: z.enum(["party-ring-v1", "mario-circuit-v1", "26-park-v1"]),
            laps: z.union([z.literal(2), z.literal(3)]).optional(),
            cpu: z.number().int().min(1).max(7).optional(),
            source: z.literal("host"),
          })
          .strict(),
      )
      .max(20)
      .optional(),
  })
  .strict();

/** Audience projections omit private operator fields for guests and stage. */
export const lobbySnapshotSchema = z
  .object({
    developerTools: developerToolsSchema.optional(),
    /** Safe epoch only; no rehearsal settings or diagnostics reach guests. */
    rehearsalRevision: z.number().int().nonnegative().optional(),
    gameId: gameIdSchema,
    joinCode: joinCodeSchema,
    phase: roomPhaseSchema,
    paused: z.boolean(),
    held: z.boolean(),
    deadlineAt: z.number().int().nullable(),
    remainingMs: z.number().int().nullable(),
    serverNow: z.number().int(),
    stateVersion: z.number().int().nonnegative(),
    /** Operator intent guard; absent from guest and projector projections. */
    phaseGeneration: z
      .number()
      .int()
      .positive()
      .max(Number.MAX_SAFE_INTEGER)
      .optional(),
    presenterAccess: z
      .object({
        pairedAt: z.number().int().nonnegative().nullable(),
        connected: z.boolean(),
      })
      .strict()
      .optional(),
    questionSetVersion: contentVersionSchema,
    scoringVersion: contentVersionSchema,
    players: z.array(lobbyPlayerSchema),
    // Private operator projection. Never present on stage or guest snapshots.
    kartLobby: kartLobbySchema.optional(),
    admission: z
      .object({
        open: z.boolean(),
        history: z
          .array(z.object({ open: z.boolean(), at: z.number().nonnegative() }).strict())
          .max(20),
      })
      .strict()
      .optional(),
    adminPlayers: z
      .array(
        z
          .object({
            playerId: z.uuid(),
            nickname: nicknameSchema,
            points: z.number().int(),
            connected: z.boolean(),
            removed: z.boolean(),
            answered: z.boolean().nullable(),
          })
          .strict(),
      )
      .optional(),
    selfPlayerId: z.uuid().optional(),
    play: playSnapshotSchema.nullable(),
    cloud: z
      .array(
        z
          .object({
            playerId: z.uuid(),
            nickname: z.string().min(1).max(24),
            likes: z.number().int().nonnegative(),
            dislikes: z.number().int().nonnegative(),
          })
          .strict(),
      )
      .max(100),
    selfReactions: z
      .array(
        z
          .object({
            playerId: z.uuid(),
            reaction: z.enum(["like", "dislike"]),
          })
          .strict(),
      )
      .max(10)
      .optional(),
    namesReveal: z
      .object({
        liked: z
          .array(
            z
              .object({
                nickname: z.string().min(1).max(24),
                count: z.number().int().nonnegative(),
              })
              .strict(),
          )
          .max(3),
        disliked: z
          .array(
            z
              .object({
                nickname: z.string().min(1).max(24),
                count: z.number().int().nonnegative(),
              })
              .strict(),
          )
          .max(3),
      })
      .strict()
      .nullable(),
    stageHidden: z.boolean(),
    /** Public. "kart" for a kart-only lobby; absent for an ordinary party room. */
    mode: z.enum(["party", "kart"]).optional(),
    finishAfterRound: z.boolean(),
    revealNonce: z.number().int().nonnegative(),
    media: z
      .array(
        z
          .object({
            mediaId: z.uuid(),
            kind: z.enum(["photo", "voice"]),
            nickname: z.string().min(1).max(24),
            hidden: z.boolean().optional(),
          })
          .strict(),
      )
      .max(20),
    draft: z
      .object({
        nickname: z.string().min(1).max(24),
        text: z.string().min(1).max(80),
      })
      .strict()
      .optional(),
    trolls: z
      .object({
        /**
         * `cooling` while the guest's own cooldown runs. The phone counts down to
         * `cooldownUntil` (room clock) and treats a passed time as ready.
         */
        token: z.enum(["locked", "ready", "cooling"]),
        cooldownUntil: z.number().int().nonnegative().nullable(),
        offers: z.array(
          z
            .object({
              kind: trollKindSchema,
              label: z.string().min(1).max(40),
              enabled: z.boolean(),
            })
            .strict(),
        ),
        active: z
          .array(
            z
              .object({
                effectId: z.uuid(),
                kind: trollKindSchema,
                role: z.enum(["actor", "target"]),
                status: z.enum(["queued", "active"]),
                expiresAt: z.number().int().nullable(),
                label: z.string().min(1).max(40),
                escape: z.string().min(1).max(40).nullable(),
                assetLabel: z.string().min(1).max(40),
                /** Target's own view only: who sent it. */
                fromPlayerId: z.uuid().optional(),
              })
              .strict(),
          )
          .max(4),
        /** Control only: kinds switched off for this room. */
        disabled: z.array(trollKindSchema).optional(),
        announcement: z
          .object({
            cueId: z.uuid(),
            label: z.string().min(1).max(120),
            assetLabel: z.string().min(1).max(40),
            mediaId: z.uuid().optional(),
            mediaKind: z.enum(["photo", "voice"]).optional(),
            audioAsset: z.string().min(1).max(80).optional(),
          })
          .strict()
          .nullable(),
      })
      .strict(),
    /** Control only: every troll sent this game, newest first. */
    kartStageHistory: z
      .array(
        z
          .object({
            atMs: z.number().int().nonnegative().max(Number.MAX_SAFE_INTEGER),
            mode: z.enum(["map", "overview", "follow", "director"]),
          })
          .strict(),
      )
      .max(20)
      .optional(),
    kartOpponentHistory: z
      .array(
        z
          .object({
            atMs: z.number().int().nonnegative().max(Number.MAX_SAFE_INTEGER),
            enabled: z.boolean(),
          })
          .strict(),
      )
      .max(20)
      .optional(),
    kartEffectsHistory: z
      .array(
        z
          .object({
            atMs: z.number().int().nonnegative().max(Number.MAX_SAFE_INTEGER),
            enabled: z.boolean(),
          })
          .strict(),
      )
      .max(20)
      .optional(),
    /** Control only: bounded changes to the race's cosmetic look. */
    kartLookHistory: kartLookHistorySchema.optional(),
    /** Control only: at most20 accepted impact/recovery records. */
    kartContactHistory: kartContactHistorySchema.optional(),
    /** Control only while racing; public recap is delivered only after the finish. */
    kartRecap: kartRecapSchema.optional(),
    /** Control only: inventory, accepted item history and frozen choices. */
    kartItems: kartItemsControlSchema.optional(),
    /** Control only: next race choice, current frozen profile and host changes. */
    kartHandling: kartHandlingControlSchema.optional(),
    kartHandlingHistory: kartHandlingHistorySchema.optional(),
    /**
     * Host desk, presenter phone and projector: the round after this one.
     * Title and mechanic only. Never sent to guest phones.
     */
    nextQuestion: z
      .object({ title: z.string().max(200), kind: z.string().max(40) })
      .strict()
      .nullable()
      .optional(),
    /** Control only: driving-feel settings and who changed them when. */
    kartSettings: kartSettingsSchema.optional(),
    kartSettingsHistory: kartSettingHistorySchema.optional(),
    kartCourseHistory: z
      .array(
        z
          .object({ atMs: z.number().int().nonnegative(), enabled: z.boolean() })
          .strict(),
      )
      .max(20)
      .optional(),
    trollHistory: z
      .array(
        z
          .object({
            effectId: z.uuid(),
            label: z.string().min(1).max(40),
            actorNickname: z.string().min(1).max(24),
            targetNickname: z.string().min(1).max(24),
            status: z.enum(["queued", "active", "ended", "cancelled", "refunded"]),
            createdAt: z.number().int(),
          })
          .strict(),
      )
      .max(100)
      .optional(),
    /** Photo wall. Filled per audience; see `wallSnapshotSchema`. */
    wall: wallSnapshotSchema.optional(),
    /** Cache-buster only; no device diagnostics are sent to public screens. */
    mediaDisplayRevision: z
      .number()
      .int()
      .nonnegative()
      .max(Number.MAX_SAFE_INTEGER)
      .optional(),
    /** Host-only: whether picks may reach the projector, and when that changed. */
    voterDisplay: z
      .object({
        mode: voterDisplayModeSchema,
        history: z
          .array(
            z
              .object({
                atMs: z.number().int().nonnegative().max(Number.MAX_SAFE_INTEGER),
                mode: voterDisplayModeSchema,
              })
              .strict(),
          )
          .max(20),
        /** Players with a visible profile photo. */
        avatars: z.number().int().min(0).max(100),
      })
      .strict()
      .optional(),
    /** Host-only photo policy, counts and change history. */
    photoBias: z
      .object({
        enabled: z.boolean(),
        revision: z.number().int().nonnegative().max(Number.MAX_SAFE_INTEGER),
        iphonePhotos: z.number().int().min(0).max(5000),
        androidPhotos: z.number().int().min(0).max(5000),
        otherPhotos: z.number().int().min(0).max(5000),
        history: z
          .array(
            z
              .object({
                atMs: z.number().int().nonnegative().max(Number.MAX_SAFE_INTEGER),
                enabled: z.boolean(),
              })
              .strict(),
          )
          .max(20),
      })
      .strict()
      .optional(),
    connections: z
      .object({
        guests: z.number().int().nonnegative(),
        stage: z.number().int().nonnegative(),
        control: z.number().int().nonnegative(),
      })
      .strict()
      .optional(),
    hostEffects: z
      .array(
        z
          .object({
            effectId: z.uuid(),
            label: z.string().min(1).max(40),
            actorNickname: z.string().min(1).max(24),
            targetNickname: z.string().min(1).max(24),
            status: z.enum(["queued", "active"]),
          })
          .strict(),
      )
      .max(20)
      .optional(),
    adjustments: z
      .array(
        z
          .object({
            playerId: z.uuid(),
            nickname: z.string().min(1).max(24),
            points: z.number().int(),
            reason: z.string().min(3).max(80),
          })
          .strict(),
      )
      .max(20)
      .optional(),
    highlights: z.array(statCardSchema).max(8).optional(),
    recap: z.array(statCardSchema).max(6).optional(),
    /**
     * Stage only, during the reveal and scores: how groups in the room
     * answered the question just revealed. Absent when the host hides them.
     */
    trends: questionTrendsSchema.optional(),
    /** One guest's phone only: how their answer compared with the room. */
    selfTrends: selfTrendsSchema.optional(),
    /** Control only: trend switches, every candidate card and recent questions. */
    trendControl: trendControlSchema.optional(),
    /** The sentence currently on the projector. Guests may also learn whether it includes them. */
    funFact: z
      .object({
        index: z.number().int().nonnegative(),
        total: z.number().int().positive().max(10),
        card: funFactCardSchema,
        appliesToYou: z.boolean().optional(),
      })
      .strict()
      .optional(),
    /** Host preview of the whole list. It is not sent to the projector. */
    funFactList: z
      .object({
        index: z.number().int().nonnegative(),
        total: z.number().int().positive().max(10),
        cards: z.array(funFactCardSchema).max(10),
      })
      .strict()
      .optional(),
    archive: z
      .object({
        status: z.enum(["pending", "failed", "completed"]),
        revision: z.number().int().nonnegative(),
        attempts: z.number().int().nonnegative(),
      })
      .strict()
      .optional(),
    /**
     * Host-only. A saved night keeps its Durable Object, Neon archive and
     * photos, but live play and joining are closed.
     */
    saved: z
      .object({
        status: z.literal("saved"),
        savedAt: z.number().int().nonnegative(),
      })
      .strict()
      .optional(),
  })
  .strict();

export type LobbySnapshot = z.infer<typeof lobbySnapshotSchema>;

export const lobbyCreatedSchema = z
  .object({
    gameId: gameIdSchema,
    joinCode: joinCodeSchema,
    phase: lobbyPhaseSchema,
    questionSetVersion: pinnedVersionSchema,
    scoringVersion: pinnedVersionSchema,
    playerCount: z.number().int().nonnegative(),
  })
  .strict();

export type LobbyCreated = z.infer<typeof lobbyCreatedSchema>;

// Registry entries deliberately contain no live counts or phase: only the room
// can provide those authoritatively. Listing never wakes every game object.
export const adminRoomListSchema = z.object({
  rooms: z.array(
    z.object({
      gameId: gameIdSchema,
      joinCode: joinCodeSchema,
      createdAt: z.string().datetime(),
      /** ISO time when Save & close sealed the night; absent while the room is live. */
      savedAt: z.string().datetime().nullable().optional(),
    }),
  ),
  nextCursor: z.string().nullable(),
});
export type AdminRoomList = z.infer<typeof adminRoomListSchema>;

export const mediaSlotSchema = z
  .object({
    uploadId: z.uuid(),
    expiresAt: z.number().int(),
    uploadUrl: z.string().min(1).max(2000),
    contentType: z.enum(["image/jpeg", "audio/wav"]),
  })
  .strict();

export type MediaSlot = z.infer<typeof mediaSlotSchema>;

export const mediaFinalSchema = z
  .object({
    ok: z.literal(true),
    mediaId: z.uuid(),
    kind: z.enum(["photo", "voice"]),
    repeated: z.boolean(),
  })
  .strict();

export type MediaFinal = z.infer<typeof mediaFinalSchema>;

export const playCommandSchema = z
  .object({
    ok: z.literal(true),
    phase: roomPhaseSchema,
    paused: z.boolean(),
    held: z.boolean(),
    stateVersion: z.number().int().nonnegative(),
    transferCode: z.string().optional(),
    released: z.number().int().nonnegative().optional(),
    retried: z.number().int().nonnegative().optional(),
    /** The room was destroyed; its admin pages should leave it. */
    destroyed: z.literal(true).optional(),
    /** The night was saved and closed; live play stopped, archive kept. */
    saved: z.literal(true).optional(),
  })
  .strict();

export type PlayCommand = z.infer<typeof playCommandSchema>;

export const roomDiagnosticsSchema = z
  .object({
    gameId: gameIdSchema,
    phase: roomPhaseSchema,
    paused: z.boolean(),
    held: z.boolean(),
    questionId: z.string().min(1).max(40).nullable(),
    questionIndex: z.number().int().nonnegative(),
    questionSetVersion: z.string().min(1).max(80),
    scoringVersion: z.string().min(1).max(80),
    players: z.number().int().nonnegative(),
    connections: z
      .object({
        guests: z.number().int().nonnegative(),
        stage: z.number().int().nonnegative(),
        control: z.number().int().nonnegative(),
      })
      .strict(),
    scheduler: z
      .object({
        alarmAt: z.number().int().nullable(),
        pending: z.number().int().nonnegative(),
        failed: z.number().int().nonnegative(),
        jobs: z
          .array(
            z
              .object({
                jobType: z.string().min(1).max(40),
                status: z.string().min(1).max(40),
                dueAt: z.number().int().nullable(),
                phase: z.string().min(1).max(40).nullable(),
                retryCount: z.number().int().nonnegative(),
              })
              .strict(),
          )
          .max(12),
      })
      .strict(),
    media: z
      .object({
        open: z.number().int().nonnegative(),
        leased: z.number().int().nonnegative(),
        staged: z.number().int().nonnegative(),
        accepted: z.number().int().nonnegative(),
        rejected: z.number().int().nonnegative(),
        expired: z.number().int().nonnegative(),
        cancelled: z.number().int().nonnegative(),
        attention: z
          .array(
            z
              .object({
                status: z.string().min(1).max(40),
                nickname: z.string().min(1).max(24),
                failure: z.string().min(1).max(180),
              })
              .strict(),
          )
          .max(12),
      })
      .strict(),
    archive: z
      .object({
        status: z.enum(["pending", "failed", "completed"]),
        targetRevision: z.number().int().nonnegative(),
        verifiedRevision: z.number().int().nonnegative().nullable(),
        attempts: z.number().int().nonnegative(),
        lastError: z.string().min(1).max(180).nullable(),
      })
      .strict()
      .nullable(),
    delivery: z
      .object({
        available: z.boolean(),
        pending: z.number().int().nonnegative(),
        uncertain: z.number().int().nonnegative(),
        failed: z.number().int().nonnegative(),
        sent: z.number().int().nonnegative(),
        testRecipient: z.boolean(),
      })
      .strict(),
    // In-memory socket traffic since this room object last started.
    realtime: z
      .object({
        windowMs: z.number().int().positive(),
        series: z
          .array(
            z
              .object({
                name: z.string().min(1).max(40),
                total: z.number().int().nonnegative(),
                totalBytes: z.number().int().nonnegative(),
                windowCount: z.number().int().nonnegative(),
                windowBytes: z.number().int().nonnegative(),
              })
              .strict(),
          )
          .max(16),
      })
      .strict()
      .optional(),
    // Uncaught errors that phones reported, with a short redacted message.
    scriptErrors: z
      .object({
        total: z.number().int().nonnegative(),
        recent: z
          .array(
            z
              .object({
                nickname: z.string().min(1).max(24),
                message: z.string().min(1).max(120),
                count: z.number().int().nonnegative(),
              })
              .strict(),
          )
          .max(5),
      })
      .strict()
      .optional(),
  })
  .strict();

export type RoomDiagnostics = z.infer<typeof roomDiagnosticsSchema>;

export const guestSessionSchema = z
  .object({
    gameId: gameIdSchema,
    joinCode: joinCodeSchema,
    playerId: z.uuid(),
    nickname: z.string().min(1).max(24),
    stateVersion: z.number().int().nonnegative(),
  })
  .strict();

export type GuestSession = z.infer<typeof guestSessionSchema>;

export const transferCodeSchema = z
  .string()
  .regex(/^[ABCDEFGHJKLMNPQRSTUVWXYZ23456789]{8}$/i);

export const transferIssuedSchema = z
  .object({
    code: transferCodeSchema,
    expiresAt: z.string().min(1),
    playerId: z.uuid(),
  })
  .strict();

export type TransferIssued = z.infer<typeof transferIssuedSchema>;

/** One-time code that pairs a projector with a room's presentation role. */
export const projectorPairingCodeSchema = transferCodeSchema;

export const projectorPairingIssuedSchema = z
  .object({
    code: projectorPairingCodeSchema,
    expiresAt: z.string().min(1),
  })
  .strict();

export type ProjectorPairingIssued = z.infer<typeof projectorPairingIssuedSchema>;

export const projectorPairedSchema = z
  .object({
    gameId: gameIdSchema,
    joinCode: joinCodeSchema,
    expiresAt: z.string().min(1),
  })
  .strict();

export type ProjectorPaired = z.infer<typeof projectorPairedSchema>;

export const roomClientErrorSchema = z.object({
  error: z.enum([
    "unauthenticated",
    "forbidden",
    "invalid",
    "conflict",
    "full",
    "expired",
    "digest_mismatch",
    "not_found",
  ]),
  message: z.string().min(1),
});

export type RoomClientError = z.infer<typeof roomClientErrorSchema>;

export const newerTabMessage = "This game is open in a newer tab.";

export const movedSessionMessage = "This session was moved to another device.";

export const removedSessionMessage = "This phone was removed from the game.";

/**
 * Entertainment audio is not exactly-once across a crash.
 * A cue already on screen at load, already played, muted, or expired is dropped.
 * A locked browser waits until the stage unlocks sound, then plays the cue once.
 * Score and token rows stay exactly-once elsewhere.
 */
export function entertainmentCueDecision(input: {
  cueId: string | null;
  muted: boolean;
  unlocked: boolean;
  playedIds: readonly string[];
  presentBeforeListening: boolean;
}): "play" | "wait" | "drop" {
  if (input.cueId === null || input.playedIds.includes(input.cueId)) {
    return "drop";
  }
  if (input.presentBeforeListening || input.muted) {
    return "drop";
  }
  if (!input.unlocked) {
    return "wait";
  }
  return "play";
}

/** Local countdown. The server deadline is the clock; nothing ticks in storage. */
export function formatPhaseClock(remainingMs: number): string {
  const totalSeconds = Math.max(0, Math.ceil(remainingMs / 1000));
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${seconds.toString().padStart(2, "0")}`;
}

export function remainingUntil(
  deadlineAt: number,
  serverNow: number,
  observedAt: number,
  now: number,
): number {
  return deadlineAt - (serverNow + (now - observedAt));
}

export * from "./kart/kart-powers.ts";
export * from "./kart/kart-projectiles.ts";
export * from "./kart/kart-targeting.ts";
export * from "./kart/kart-item-rules.ts";
export * from "./kart/kart-course.ts";
export * from "./kart/kart-tracks.ts";
export * from "./kart/kart-track-compatibility.ts";
export * from "./kart/kart-park.ts";
export * from "./kart/kart-spectator.ts";
export * from "./kart/kart-vfx.ts";
export * from "./kart/kart-look.ts";

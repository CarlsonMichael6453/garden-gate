import type { Avatar } from "../data/catalog";

export type Stage = "empty" | "seed" | "sprout" | "bud" | "bloom";
export type Origin = "you" | "kes" | "wren" | "milo";

export interface Plot {
  flowerId: string | null;
  origin: Origin;
  stage: Stage;
  watered: boolean;
  weedy: boolean;
  stageReadyAt: number | null;
  matured: boolean;
}

export interface GateNote {
  id: string;
  fromId: string;
  phraseId: string;
  emoteId: string;
  at: number;
}

export interface HungTrinket {
  id: string;
  trinketId: string;
  fromId: string;
  at: number;
}

export interface FriendGarden {
  plots: Plot[];
  notes: GateNote[];
  trinkets: HungTrinket[];
}

export interface RecapCard {
  id: string;
  title: string;
  text: string;
  friendId?: string;
  at: number;
}

export interface GameState {
  version: 1;
  createdAt: number;
  lastActiveAt: number;
  lastSessionAt: number;
  hasPlayed: boolean;
  hadHomecoming: boolean;
  gardenerName: string;
  tipsSeen: number;
  coins: number;
  petalTokens: number;
  tokenMilestones: number[];
  seeds: Record<string, number>;
  bouquets: Record<string, number>;
  trinkets: Record<string, number>;
  plots: Plot[];
  journal: Record<string, "seen" | "grown">;
  avatar: Avatar;
  decorOwned: string[];
  decorPlaced: Record<string, string | null>;
  ownedPacks: string[];
  notes: GateNote[];
  hungTrinkets: HungTrinket[];
  friendGardens: Record<string, FriendGarden>;
  visitsMade: Record<string, string>;
  visitsReceived: Record<string, string>;
  pendingRecap: RecapCard[];
  stats: {
    planted: number;
    watered: number;
    weeded: number;
    clipped: number;
    sold: number;
    blooms: number;
    visits: number;
  };
}

export const PLOT_COUNT = 9;
export const COLS = 3;
export const STAGE_MS = 12_000;
export const AWAY_MS = 60_000;
export const SAVE_KEY = "koiflame.garden-gate.v1";

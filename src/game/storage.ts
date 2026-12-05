import { createState } from "./logic";
import { SAVE_KEY, type GameState } from "./types";

function mergeDefaults(saved: Partial<GameState>): GameState {
  const fresh = createState(saved.createdAt ?? Date.now());
  return {
    ...fresh,
    ...saved,
    version: 1,
    avatar: { ...fresh.avatar, ...saved.avatar },
    stats: { ...fresh.stats, ...saved.stats },
    seeds: saved.seeds ?? fresh.seeds,
    bouquets: saved.bouquets ?? {},
    trinkets: saved.trinkets ?? fresh.trinkets,
    plots: saved.plots && saved.plots.length === fresh.plots.length ? saved.plots : fresh.plots,
    journal: saved.journal ?? {},
    decorPlaced: { ...fresh.decorPlaced, ...saved.decorPlaced },
    decorOwned: saved.decorOwned ?? fresh.decorOwned,
    friendGardens: saved.friendGardens ?? fresh.friendGardens,
    notes: saved.notes ?? [],
    hungTrinkets: saved.hungTrinkets ?? [],
    pendingRecap: saved.pendingRecap ?? [],
    visitsMade: saved.visitsMade ?? {},
    visitsReceived: saved.visitsReceived ?? {},
    tokenMilestones: saved.tokenMilestones ?? [],
    ownedPacks: saved.ownedPacks ?? [],
  };
}

export function loadState(): GameState {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return createState();
    const parsed = JSON.parse(raw) as Partial<GameState>;
    if (!parsed || parsed.version !== 1) return createState();
    return mergeDefaults(parsed);
  } catch {
    return createState();
  }
}

export function persistState(state: GameState): void {
  state.lastActiveAt = Date.now();
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(state));
  } catch {
    // Private mode and full storage still leave the session playable in memory.
  }
}

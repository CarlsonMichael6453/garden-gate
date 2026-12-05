import { flowerById, friendById, phraseById, trinketById } from "../data/catalog";
import { dayKey, markSeen, uid } from "../game/logic";
import { STAGE_MS, type GameState } from "../game/types";

/**
 * SocialProvider is the seam for a future Supabase backend.
 *
 * MockSocial keeps friend gardens, notes, gifts, and trinkets inside the
 * player's local save. A SupabaseSocialProvider can implement the same
 * methods, writing one row per visit:
 *
 *   visit_events(id, garden_owner, visitor_id, action, payload jsonb, day, created_at)
 *   gate_notes(id, garden_owner, author_id, phrase_id, emote_id, created_at)
 *   gate_trinkets(id, garden_owner, author_id, trinket_id, created_at)
 *
 * Homecoming is "apply the visit_events I have not seen yet".
 * There is no realtime channel in this prototype.
 */
export interface VisitResult {
  ok: boolean;
  message: string;
}

export type VisitAction =
  | { type: "water" }
  | { type: "gift-seed"; flowerId: string }
  | { type: "note"; phraseId: string; emoteId: string }
  | { type: "trinket"; trinketId: string };

export interface SocialProvider {
  readonly mode: "mock";
  visit(state: GameState, friendId: string, action: VisitAction, now: number): VisitResult;
  seeGarden(state: GameState, friendId: string): void;
}

export function createSocial(): SocialProvider {
  return new MockSocial();
}

class MockSocial implements SocialProvider {
  readonly mode = "mock" as const;

  seeGarden(state: GameState, friendId: string): void {
    const garden = state.friendGardens[friendId];
    if (!garden) return;
    for (const plot of garden.plots) {
      if (plot.flowerId) markSeen(state, plot.flowerId);
    }
  }

  visit(state: GameState, friendId: string, action: VisitAction, now: number): VisitResult {
    const friend = friendById(friendId);
    const garden = state.friendGardens[friendId];
    if (!friend || !garden) return { ok: false, message: "That gate isn't on your list." };
    const today = dayKey(now);
    if (state.visitsMade[friendId] === today) {
      return { ok: false, message: `You already stopped by ${friend.name}'s gate today.` };
    }

    if (action.type === "water") {
      const plot = garden.plots.find((item) => item.flowerId && item.stage !== "bloom" && !item.watered);
      if (!plot?.flowerId) return { ok: false, message: "Everything here already looks watered." };
      plot.watered = true;
      plot.weedy = false;
      plot.stageReadyAt = now + STAGE_MS;
      this.finish(state, friendId, today);
      return { ok: true, message: `You watered the ${flowerById(plot.flowerId)?.name ?? "plant"}.` };
    }

    if (action.type === "gift-seed") {
      const flower = flowerById(action.flowerId);
      if (!flower || flower.source === "hybrid") return { ok: false, message: "That seed can't be gifted." };
      if ((state.seeds[action.flowerId] ?? 0) < 1) return { ok: false, message: "You don't have that seed." };
      const empty = garden.plots.findIndex((plot) => !plot.flowerId);
      if (empty < 0) return { ok: false, message: `${friend.name}'s beds are full today.` };
      state.seeds[action.flowerId] -= 1;
      if (state.seeds[action.flowerId] <= 0) delete state.seeds[action.flowerId];
      garden.plots[empty] = {
        flowerId: flower.id,
        origin: "you",
        stage: "sprout",
        watered: true,
        weedy: false,
        stageReadyAt: now + STAGE_MS,
        matured: false,
      };
      this.finish(state, friendId, today);
      return { ok: true, message: `You tucked ${flower.name} into an empty bed.` };
    }

    if (action.type === "note") {
      const phrase = phraseById(action.phraseId);
      if (!phrase) return { ok: false, message: "Pick one of the notes." };
      garden.notes.unshift({
        id: uid("note"),
        fromId: "you",
        phraseId: action.phraseId,
        emoteId: action.emoteId,
        at: now,
      });
      this.finish(state, friendId, today);
      return { ok: true, message: `Left on ${friend.name}'s gate.` };
    }

    if (action.type === "trinket") {
      if ((state.trinkets[action.trinketId] ?? 0) < 1) {
        return { ok: false, message: "Buy a trinket at the market first." };
      }
      state.trinkets[action.trinketId] -= 1;
      if (state.trinkets[action.trinketId] <= 0) delete state.trinkets[action.trinketId];
      garden.trinkets.push({
        id: uid("trinket"),
        trinketId: action.trinketId,
        fromId: "you",
        at: now,
      });
      const name = trinketById(action.trinketId)?.name ?? "trinket";
      this.finish(state, friendId, today);
      return { ok: true, message: `Hung a ${name.toLowerCase()} on ${friend.name}'s gate.` };
    }

    return { ok: false, message: "The gate didn't understand that." };
  }

  private finish(state: GameState, friendId: string, today: string): void {
    state.visitsMade[friendId] = today;
    state.stats.visits += 1;
  }
}

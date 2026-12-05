import {
  DECOR,
  DEFAULT_AVATAR,
  FLOWERS,
  FRIENDS,
  PACKS,
  type AvatarKey,
  type FlowerDef,
  decorById,
  flowerById,
  friendById,
  hybridFor,
  optionUnlocked,
  packById,
  phraseById,
  trinketById,
  type Season,
  AVATAR_GROUPS,
} from "../data/catalog";
import {
  AWAY_MS,
  COLS,
  PLOT_COUNT,
  STAGE_MS,
  type FriendGarden,
  type GameState,
  type Origin,
  type Plot,
  type RecapCard,
  type Stage,
} from "./types";

const NEXT: Partial<Record<Stage, Stage>> = {
  seed: "sprout",
  sprout: "bud",
  bud: "bloom",
};

let seq = 0;

export function uid(prefix = "id"): string {
  seq += 1;
  return `${prefix}-${Date.now().toString(36)}-${seq}`;
}

export function dayKey(now: number): string {
  const date = new Date(now);
  return `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}`;
}

export function currentSeason(now = Date.now()): Exclude<Season, "any"> {
  const month = new Date(now).getMonth();
  if (month >= 2 && month <= 4) return "spring";
  if (month >= 5 && month <= 7) return "summer";
  if (month >= 8 && month <= 10) return "autumn";
  return "winter";
}

export function timeOfDay(now = Date.now()): "morning" | "day" | "evening" | "night" {
  const hour = new Date(now).getHours();
  if (hour >= 5 && hour < 8) return "morning";
  if (hour >= 8 && hour < 17) return "day";
  if (hour >= 17 && hour < 20) return "evening";
  return "night";
}

export function seasonBonus(flower: FlowerDef, now = Date.now()): number {
  if (flower.season === "any" || flower.season === currentSeason(now)) return 3;
  return 0;
}

export function emptyPlot(): Plot {
  return {
    flowerId: null,
    origin: "you",
    stage: "empty",
    watered: false,
    weedy: false,
    stageReadyAt: null,
    matured: false,
  };
}

export function neighborIndexes(index: number): number[] {
  const row = Math.floor(index / COLS);
  const col = index % COLS;
  const out: number[] = [];
  if (col > 0) out.push(index - 1);
  if (col < COLS - 1) out.push(index + 1);
  if (row > 0) out.push(index - COLS);
  if (row < PLOT_COUNT / COLS - 1) out.push(index + COLS);
  return out;
}

function filledPlot(flowerId: string, origin: Origin, stage: Stage, extras: Partial<Plot> = {}): Plot {
  return {
    flowerId,
    origin,
    stage,
    watered: stage === "bloom",
    weedy: false,
    stageReadyAt: null,
    matured: stage === "bloom",
    ...extras,
  };
}

function friendTemplate(friendId: Origin, rows: (Plot | null)[]): Plot[] {
  const plots = rows.map((row) => row ?? emptyPlot());
  while (plots.length < PLOT_COUNT) plots.push(emptyPlot());
  return plots.slice(0, PLOT_COUNT).map((plot) => ({ ...plot, origin: plot.flowerId ? plot.origin || friendId : "you" }));
}

function makeFriendGardens(now: number): Record<string, FriendGarden> {
  return {
    kes: {
      plots: friendTemplate("kes", [
        filledPlot("blush-camellia", "kes", "bloom"),
        filledPlot("rose", "kes", "bloom"),
        filledPlot("hellebore", "kes", "bud", { watered: false, matured: false }),
        emptyPlot(),
        filledPlot("pansy", "kes", "bloom"),
        filledPlot("lily", "kes", "sprout", { watered: false, matured: false }),
        emptyPlot(),
        filledPlot("iris", "kes", "bloom"),
        emptyPlot(),
      ]),
      notes: [],
      trinkets: [{ id: "kes-gate-ribbon", trinketId: "ribbon", fromId: "kes", at: now }],
    },
    wren: {
      plots: friendTemplate("wren", [
        filledPlot("night-phlox", "wren", "bloom"),
        filledPlot("lavender", "wren", "bloom"),
        filledPlot("lily", "wren", "bud", { watered: false, matured: false }),
        filledPlot("bluebell", "wren", "bloom"),
        emptyPlot(),
        filledPlot("cosmos", "wren", "bloom"),
        emptyPlot(),
        filledPlot("poppy", "wren", "sprout", { watered: false, matured: false }),
        emptyPlot(),
      ]),
      notes: [],
      trinkets: [{ id: "wren-gate-lantern", trinketId: "lantern", fromId: "wren", at: now }],
    },
    milo: {
      plots: friendTemplate("milo", [
        filledPlot("buttercup", "milo", "bloom"),
        filledPlot("sunflower", "milo", "bloom"),
        filledPlot("daisy", "milo", "sprout", { watered: false, matured: false }),
        filledPlot("marigold", "milo", "bloom"),
        emptyPlot(),
        filledPlot("tulip", "milo", "bloom"),
        filledPlot("zinnia", "milo", "bud", { watered: false, matured: false }),
        emptyPlot(),
        emptyPlot(),
      ]),
      notes: [],
      trinkets: [{ id: "milo-gate-chime", trinketId: "wind-chime", fromId: "milo", at: now }],
    },
  };
}

export function createState(now = Date.now()): GameState {
  return {
    version: 1,
    createdAt: now,
    lastActiveAt: now,
    lastSessionAt: now,
    hasPlayed: false,
    hadHomecoming: false,
    gardenerName: "Gardener",
    tipsSeen: 0,
    coins: 40,
    petalTokens: 5,
    tokenMilestones: [],
    seeds: { daisy: 2, pansy: 1, snowdrop: 1, tulip: 1 },
    bouquets: {},
    trinkets: { ribbon: 1, "bird-bell": 1 },
    plots: Array.from({ length: PLOT_COUNT }, emptyPlot),
    journal: {},
    avatar: { ...DEFAULT_AVATAR },
    decorOwned: ["braided-rug", "wood-stool"],
    decorPlaced: {
      rug: "braided-rug",
      seat: "wood-stool",
      light: null,
      art: null,
      window: null,
      soft: null,
      sill: null,
    },
    ownedPacks: [],
    notes: [],
    hungTrinkets: [],
    friendGardens: makeFriendGardens(now),
    visitsMade: {},
    visitsReceived: {},
    pendingRecap: [],
    stats: { planted: 0, watered: 0, weeded: 0, clipped: 0, sold: 0, blooms: 0, visits: 0 },
  };
}

export function paintLevel(plot: Plot): number {
  if (!plot.flowerId || plot.stage === "empty") return 0;
  const base: Record<Stage, number> = { empty: 0, seed: 0.2, sprout: 0.46, bud: 0.72, bloom: 1 };
  let paint = plot.matured ? Math.max(base[plot.stage], 0.84) : base[plot.stage];
  if (plot.weedy) paint = Math.max(0.12, paint - 0.22);
  return paint;
}

export function activeHybrid(state: GameState, index: number): FlowerDef | null {
  const plot = state.plots[index];
  if (!plot?.flowerId || !plot.matured) return null;
  const flower = flowerById(plot.flowerId);
  if (!flower) return null;
  for (const neighbor of neighborIndexes(index)) {
    const other = state.plots[neighbor];
    if (!other?.flowerId || !other.matured) continue;
    const otherFlower = flowerById(other.flowerId);
    if (!otherFlower) continue;
    if (flower.source !== "friend" && otherFlower.source !== "friend") continue;
    const hybrid = hybridFor(flower, otherFlower);
    if (hybrid) return hybrid;
  }
  return null;
}

/** The bloom that shows on this bed: a hybrid replaces your flower, not the friend's seed. */
export function displayFlowerId(state: GameState, index: number): string | null {
  const plot = state.plots[index];
  if (!plot?.flowerId) return null;
  if (plot.stage === "bloom") {
    const hybrid = activeHybrid(state, index);
    const flower = flowerById(plot.flowerId);
    if (hybrid && flower && flower.source !== "friend") return hybrid.id;
  }
  return plot.flowerId;
}

export function refreshHybrids(state: GameState): string[] {
  const found: string[] = [];
  for (let index = 0; index < state.plots.length; index++) {
    const hybrid = activeHybrid(state, index);
    if (!hybrid) continue;
    if (state.journal[hybrid.id] !== "grown") {
      state.journal[hybrid.id] = "grown";
      found.push(hybrid.name);
    }
  }
  return found;
}

export function grantMilestones(state: GameState): string | null {
  const grown = Object.values(state.journal).filter((status) => status === "grown").length;
  let message: string | null = null;
  for (const mark of [5, 15]) {
    if (grown >= mark && !state.tokenMilestones.includes(mark)) {
      state.tokenMilestones.push(mark);
      state.petalTokens += 1;
      message = "Journal milestone: 1 petal token. Still not real money.";
    }
  }
  return message;
}

function card(title: string, text: string, now: number, friendId?: string): RecapCard {
  return { id: uid("recap"), title, text, friendId, at: now };
}

export function applyGrowth(state: GameState, now: number): RecapCard[] {
  const notes: RecapCard[] = [];

  const grow = (plot: Plot, report: boolean) => {
    if (!plot.flowerId || plot.stage === "empty" || plot.stage === "bloom") return;
    if (!plot.watered || plot.weedy || plot.stageReadyAt == null) return;
    if (now < plot.stageReadyAt) return;
    const next = NEXT[plot.stage];
    if (!next) return;
    plot.stage = next;
    plot.watered = false;
    plot.stageReadyAt = null;
    const flower = flowerById(plot.flowerId);
    const name = flower?.name ?? "A plant";
    if (next === "bloom") {
      plot.matured = true;
      plot.weedy = false;
      if (report) {
        state.stats.blooms += 1;
        if (flower && state.journal[flower.id] !== "grown") state.journal[flower.id] = "grown";
        notes.push(card(`${name} bloomed`, "The bed filled in a little more.", now));
      }
    } else if (report) {
      if (state.stats.blooms >= 1 && Math.random() < 0.42) plot.weedy = true;
      const line = next === "sprout" ? "A sprout pushed through the sketch." : "A bud is forming.";
      notes.push(card(name, plot.weedy ? `${line} Weeds came with it.` : line, now));
    }
  };

  state.plots.forEach((plot) => grow(plot, true));
  for (const garden of Object.values(state.friendGardens)) {
    garden.plots.forEach((plot) => grow(plot, false));
  }
  if (notes.length) {
    const bonus = grantMilestones(state);
    if (bonus) notes.push(card("Journal", bonus, now));
  }
  return notes;
}

export function plantSeed(state: GameState, index: number, flowerId: string): string | null {
  const plot = state.plots[index];
  const flower = flowerById(flowerId);
  if (!plot || !flower) return "That bed isn't ready.";
  if (plot.flowerId) return "Something is already growing here.";
  if ((state.seeds[flowerId] ?? 0) < 1) return "You don't have those seeds.";
  if (flower.source === "hybrid") return "Hybrids aren't sold as seeds. They happen beside a friend.";
  state.seeds[flowerId] -= 1;
  if (state.seeds[flowerId] <= 0) delete state.seeds[flowerId];
  const origin: Origin = flower.friend === "kes" || flower.friend === "wren" || flower.friend === "milo" ? flower.friend : "you";
  state.plots[index] = {
    flowerId,
    origin,
    stage: "seed",
    watered: false,
    weedy: false,
    stageReadyAt: null,
    matured: false,
  };
  state.stats.planted += 1;
  return `Planted ${flower.name}. It needs a drink.`;
}

export function waterPlot(state: GameState, index: number, now: number): string | null {
  const plot = state.plots[index];
  if (!plot?.flowerId) return "There's nothing to water.";
  if (plot.stage === "bloom") return "It's in bloom. Clip it, or leave it up.";
  if (plot.weedy) return "Pull the weeds first, so the water can reach it.";
  if (plot.watered) return "The soil is still damp.";
  plot.watered = true;
  plot.stageReadyAt = now + STAGE_MS;
  state.stats.watered += 1;
  return "Watered. It will grow while you wander.";
}

export function weedPlot(state: GameState, index: number): string | null {
  const plot = state.plots[index];
  if (!plot?.weedy) return "No weeds here.";
  plot.weedy = false;
  state.stats.weeded += 1;
  return "Weeds pulled. The sketch looks clearer.";
}

export function clipPlot(state: GameState, index: number): string | null {
  const plot = state.plots[index];
  if (!plot?.flowerId || plot.stage !== "bloom") return "Nothing is ready to clip.";
  const hybrid = activeHybrid(state, index);
  const flower = flowerById(plot.flowerId);
  const reward = hybrid && flower && flower.source !== "friend" ? hybrid : flower;
  if (!reward) return "That bloom slipped away.";
  state.bouquets[reward.id] = (state.bouquets[reward.id] ?? 0) + 1;
  state.journal[reward.id] = "grown";
  plot.stage = "bud";
  plot.watered = false;
  plot.weedy = false;
  plot.stageReadyAt = null;
  plot.matured = true;
  state.stats.clipped += 1;
  return `Clipped a ${reward.name}. Mara at the market will buy it.`;
}

export function buySeed(state: GameState, flowerId: string): string | null {
  const flower = flowerById(flowerId);
  if (!flower || flower.source !== "shop") return "Those seeds aren't for sale.";
  if (state.coins < flower.seedPrice) return "Not enough coins yet.";
  state.coins -= flower.seedPrice;
  state.seeds[flowerId] = (state.seeds[flowerId] ?? 0) + 1;
  return `Bought ${flower.name} seeds.`;
}

export function sellBouquets(state: GameState, flowerId: string, qty: number, now = Date.now()): string | null {
  const have = state.bouquets[flowerId] ?? 0;
  const flower = flowerById(flowerId);
  if (!flower || qty < 1 || have < qty) return "You don't have that many.";
  const each = flower.sellPrice + seasonBonus(flower, now);
  state.bouquets[flowerId] = have - qty;
  if (state.bouquets[flowerId] <= 0) delete state.bouquets[flowerId];
  state.coins += each * qty;
  state.stats.sold += qty;
  return `Mara paid ${each * qty} coins.`;
}

export function buyDecor(state: GameState, id: string): string | null {
  const item = decorById(id);
  if (!item || item.price <= 0 || item.pack) return "That isn't in the market.";
  if (state.decorOwned.includes(id)) return "You already have that.";
  if (state.coins < item.price) return "Not enough coins yet.";
  state.coins -= item.price;
  state.decorOwned.push(id);
  return `${item.name} is yours. Place it in the cottage.`;
}

export function buyTrinket(state: GameState, id: string): string | null {
  const item = trinketById(id);
  if (!item) return "Unknown trinket.";
  if (state.coins < item.price) return "Not enough coins yet.";
  state.coins -= item.price;
  state.trinkets[id] = (state.trinkets[id] ?? 0) + 1;
  return `${item.name} is in your pocket, ready for a friend's gate.`;
}

export function placeDecor(state: GameState, id: string): string | null {
  const item = decorById(id);
  if (!item) return "Unknown piece.";
  if (!state.decorOwned.includes(id)) return "You don't own that yet.";
  const previous = state.decorPlaced[item.slot];
  if (previous === id) return "It's already there.";
  state.decorPlaced[item.slot] = id;
  return `Placed the ${item.name}.`;
}

export function clearDecor(state: GameState, slot: string): string | null {
  if (!(slot in state.decorPlaced)) return "That spot isn't in the cottage.";
  state.decorPlaced[slot] = null;
  return "Set aside.";
}

export function buyPack(state: GameState, packId: string): string | null {
  const pack = packById(packId);
  if (!pack) return "Unknown pack.";
  if (state.ownedPacks.includes(packId)) return "You already unlocked this.";
  if (state.petalTokens < pack.cost) return "Not enough petal tokens.";
  state.petalTokens -= pack.cost;
  state.ownedPacks.push(packId);
  for (const decorId of pack.decor) {
    if (!state.decorOwned.includes(decorId)) state.decorOwned.push(decorId);
  }
  for (const trinketId of pack.trinkets) {
    state.trinkets[trinketId] = (state.trinkets[trinketId] ?? 0) + 1;
  }
  return `${pack.name} unlocked. Looks only, no faster flowers.`;
}

export function setAvatarPart(state: GameState, key: AvatarKey, value: string): string | null {
  const group = AVATAR_GROUPS.find((item) => item.key === key);
  const option = group?.options.find((item) => item.id === value);
  if (!option) return "That option isn't here.";
  if (!optionUnlocked(state.ownedPacks, option)) return "That look is in a cosmetic pack.";
  state.avatar = { ...state.avatar, [key]: value };
  return null;
}

export function setName(state: GameState, name: string): void {
  const clean = name.replace(/[<>]/g, "").trim().slice(0, 18);
  state.gardenerName = clean || "Gardener";
}

export function markSeen(state: GameState, flowerId: string): void {
  if (!state.journal[flowerId]) state.journal[flowerId] = "seen";
}

export function countSeeds(state: GameState): number {
  return Object.values(state.seeds).reduce((sum, qty) => sum + qty, 0);
}

export function grownCount(state: GameState): number {
  return Object.values(state.journal).filter((status) => status === "grown").length;
}

export function benchLine(now = Date.now()): string {
  const hour = new Date(now).getHours();
  if (hour < 8) return "The bench is cool. The sketch is still waking up.";
  if (hour < 17) return "You sit a minute. The beds look a little more painted than before.";
  if (hour < 20) return "Evening light sits on the gate. A good hour to leave someone a note.";
  return "The cottage window is gold. The flowers will wait. They always do.";
}

function bestEmpty(state: GameState): number {
  const empty = state.plots
    .map((plot, index) => (plot.flowerId ? -1 : index))
    .filter((index) => index >= 0);
  const besideYours = empty.find((index) =>
    neighborIndexes(index).some((neighbor) => {
      const plot = state.plots[neighbor];
      const flower = flowerById(plot.flowerId);
      return flower?.source === "shop";
    }),
  );
  return besideYours ?? empty[0] ?? -1;
}

function friendAction(state: GameState, friendId: string, now: number): RecapCard {
  const friend = friendById(friendId)!;
  const empty = bestEmpty(state);
  const thirsty = state.plots.findIndex(
    (plot) => plot.flowerId && plot.stage !== "bloom" && plot.stage !== "empty" && !plot.watered,
  );
  const alreadyHasSignature = state.plots.some((plot) => plot.flowerId === friend.signature);
  let action: "plant" | "water" | "trinket" | "note" = "note";
  if (!state.hadHomecoming && friendId === "kes") action = empty >= 0 && !alreadyHasSignature ? "plant" : "note";
  else if (!state.hadHomecoming && friendId === "milo") action = "trinket";
  else if (!state.hadHomecoming && friendId === "wren") action = thirsty >= 0 ? "water" : "note";
  else {
    const bag: Array<"plant" | "water" | "trinket" | "note"> = ["note"];
    if (empty >= 0 && !alreadyHasSignature) bag.push("plant", "plant");
    if (thirsty >= 0) bag.push("water", "water");
    if (state.hungTrinkets.filter((item) => item.fromId === friendId).length < 2) bag.push("trinket");
    action = bag[Math.floor(Math.random() * bag.length)] ?? "note";
  }

  if (action === "plant") {
    const signature = flowerById(friend.signature);
    const signatureName = signature?.name ?? "a seed";
    if (empty >= 0) {
      state.plots[empty] = {
        flowerId: friend.signature,
        origin: friend.id as Origin,
        stage: "seed",
        watered: true,
        weedy: false,
        stageReadyAt: now + STAGE_MS,
        matured: false,
      };
      return card(friend.name, `${friend.name} planted ${signatureName} beside your flowers and watered it in.`, now, friend.id);
    }
    state.seeds[friend.signature] = (state.seeds[friend.signature] ?? 0) + 1;
    return card(
      friend.name,
      `${friend.name} left a packet of ${signatureName}. Plant it beside one of yours.`,
      now,
      friend.id,
    );
  }
  if (action === "water" && thirsty >= 0) {
    const plot = state.plots[thirsty];
    plot.watered = true;
    plot.weedy = false;
    plot.stageReadyAt = now + STAGE_MS;
    const name = flowerById(plot.flowerId)?.name ?? "plant";
    return card(friend.name, `${friend.name} watered your ${name}.`, now, friend.id);
  }
  if (action === "trinket") {
    state.hungTrinkets.push({ id: uid("trinket"), trinketId: friend.trinketId, fromId: friend.id, at: now });
    const trinket = trinketById(friend.trinketId);
    return card(friend.name, `${friend.name} hung a ${trinket?.name.toLowerCase() ?? "trinket"} on your gate.`, now, friend.id);
  }
  state.notes.unshift({
    id: uid("note"),
    fromId: friend.id,
    phraseId: friend.phraseId,
    emoteId: friend.emoteId,
    at: now,
  });
  const phrase = phraseById(friend.phraseId)?.text ?? friend.quote;
  return card(friend.name, `${friend.name} left a note. “${phrase}”`, now, friend.id);
}

/** Friends who stopped by while the gate was shut. Once each, per local day. */
export function rollHomecoming(state: GameState, now: number): RecapCard[] {
  if (!state.hasPlayed) return [];
  if (now - state.lastSessionAt < AWAY_MS) return [];
  const today = dayKey(now);
  const due = FRIENDS.filter((friend) => state.visitsReceived[friend.id] !== today);
  if (due.length === 0) return [];
  let visitors = due;
  if (state.hadHomecoming) {
    visitors = due.filter(() => Math.random() < 0.6).slice(0, 2);
  } else {
    visitors = due.slice(0, 2);
  }
  const cards: RecapCard[] = [];
  for (const friend of visitors) {
    state.visitsReceived[friend.id] = today;
    cards.push(friendAction(state, friend.id, now));
  }
  if (cards.length) state.hadHomecoming = true;
  return cards;
}

export function prepareSession(state: GameState, now: number): void {
  const growth = applyGrowth(state, now);
  const visits = rollHomecoming(state, now);
  if (visits.length || growth.length) {
    state.pendingRecap.push(...visits, ...growth);
    if (state.pendingRecap.length > 8) {
      state.pendingRecap = state.pendingRecap.slice(-8);
    }
  }
  refreshHybrids(state);
  state.lastSessionAt = now;
  state.lastActiveAt = now;
}

export function shopFlowers(): FlowerDef[] {
  return FLOWERS.filter((flower) => flower.source === "shop");
}

export function journalFlowers(): FlowerDef[] {
  return FLOWERS;
}

export { PACKS, DECOR, FRIENDS };

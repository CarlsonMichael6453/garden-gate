import { flowerById } from "../data/catalog";
import { createSocial } from "../social/provider";
import {
  activeHybrid,
  applyGrowth,
  buySeed,
  clipPlot,
  createState,
  plantSeed,
  prepareSession,
  refreshHybrids,
  sellBouquets,
  waterPlot,
  weedPlot,
} from "./logic";
import { AWAY_MS, STAGE_MS } from "./types";

function assert(cond: unknown, message: string): void {
  if (!cond) throw new Error(message);
}

const start = 1_700_000_000_000;
const state = createState(start);
assert(state.plots.length === 9, "nine beds");
assert(plantSeed(state, 0, "daisy")?.startsWith("Planted"), "plant daisy");
assert(state.seeds.daisy === 1, "seed spent");
assert(waterPlot(state, 0, start)?.includes("Watered"), "water");

let notes = applyGrowth(state, start + STAGE_MS - 1);
assert(notes.length === 0 && state.plots[0].stage === "seed", "not early");
notes = applyGrowth(state, start + STAGE_MS);
assert(state.plots[0].stage === "sprout", "sprouted");
assert(!state.plots[0].weedy, "no weeds before the first bloom");
assert(state.plots[0].watered === false, "needs water again");

waterPlot(state, 0, start + STAGE_MS);
applyGrowth(state, start + STAGE_MS * 2);
assert(state.plots[0].stage === "bud", "bud");
waterPlot(state, 0, start + STAGE_MS * 2);
applyGrowth(state, start + STAGE_MS * 3);
assert(state.plots[0].stage === "bloom", "bloom");
assert(state.journal.daisy === "grown", "journal");
assert(state.plots[0].flowerId === "daisy", "did not die");

const clipped = clipPlot(state, 0);
assert(clipped?.includes("Daisy"), clipped ?? "clip");
assert(state.bouquets.daisy === 1, "bouquet");
assert(state.plots[0].stage === "bud" && state.plots[0].flowerId === "daisy", "perennial");
const before = state.coins;
const sold = sellBouquets(state, "daisy", 1, start);
assert(state.coins > before, sold ?? "sold");

assert(buySeed(state, "rose")?.startsWith("Bought"), "buy rose");
assert(plantSeed(state, 1, "rose")?.startsWith("Planted"), "plant rose");
state.plots[1].stage = "bloom";
state.plots[1].matured = true;
state.plots[2] = {
  flowerId: "blush-camellia",
  origin: "kes",
  stage: "bloom",
  watered: true,
  weedy: false,
  stageReadyAt: null,
  matured: true,
};
const found = refreshHybrids(state);
assert(found.includes("Painted Rose"), `hybrid ${found.join(",")}`);
assert(activeHybrid(state, 1)?.id === "painted-rose", "rose shows hybrid");
assert(activeHybrid(state, 2)?.id === "painted-rose", "camellia is the friend parent");
assert(flowerById("painted-rose")?.source === "hybrid", "catalog");

state.coins = 0;
assert(buySeed(state, "tulip")?.includes("Not enough"), "no coins");
state.coins = 40;

const social = createSocial();
const visit = social.visit(state, "milo", { type: "water" }, start);
assert(visit.ok, visit.message);
const again = social.visit(state, "milo", { type: "note", phraseId: "smile", emoteId: "sun" }, start);
assert(!again.ok, "one kindness a day");

state.hasPlayed = true;
state.lastSessionAt = start;
state.hadHomecoming = false;
const away = createState(start);
away.hasPlayed = true;
away.lastSessionAt = start;
away.plots[4] = {
  flowerId: "pansy",
  origin: "you",
  stage: "seed",
  watered: false,
  weedy: false,
  stageReadyAt: null,
  matured: false,
};
prepareSession(away, start + AWAY_MS + 5);
assert(away.pendingRecap.length > 0, "homecoming");
assert(away.hadHomecoming, "marked");
const titles = away.pendingRecap.map((card) => card.title).join(" ");
assert(/Kes|Wren|Milo/.test(titles), titles);

const weedy = createState(start);
plantSeed(weedy, 0, "pansy");
weedy.plots[0].weedy = true;
assert(waterPlot(weedy, 0, start)?.includes("weeds"), "weeds block water");
assert(weedPlot(weedy, 0)?.includes("clearer") || weedPlot(weedy, 0) === null, "weed once");

console.log("selfcheck ok");

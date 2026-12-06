import { flowerSvg, propSvg } from "../art/assets";
import { coinSvg, logoSvg, tokenSvg, trinketSvg, weedSvg } from "../art/bits";
import { characterSvg, petSvg } from "../art/character";
import {
  AVATAR_GROUPS,
  DECOR,
  EMOTES,
  FLOWERS,
  FRIENDS,
  PACKS,
  PHRASES,
  SEASON_LABEL,
  SLOT_LABEL,
  TRINKETS,
  type AvatarKey,
  type DecorSlot,
  decorById,
  emoteById,
  flowerById,
  friendById,
  optionUnlocked,
  phraseById,
  trinketById,
} from "../data/catalog";
import {
  activeHybrid,
  applyGrowth,
  benchLine,
  buyDecor,
  buyPack,
  buySeed,
  buyTrinket,
  clearDecor,
  clipPlot,
  countSeeds,
  currentSeason,
  dayKey,
  displayFlowerId,
  grantMilestones,
  grownCount,
  paintLevel,
  placeDecor,
  plantSeed,
  prepareSession,
  refreshHybrids,
  seasonBonus,
  sellBouquets,
  setAvatarPart,
  setName,
  shopFlowers,
  timeOfDay,
  waterPlot,
  weedPlot,
} from "../game/logic";
import { loadState, persistState } from "../game/storage";
import type { GameState, Plot } from "../game/types";
import { createSocial, type SocialProvider } from "../social/provider";
import { playSound, setSoundOn, soundOn } from "./sound";

type Screen =
  | "title"
  | "recap"
  | "garden"
  | "journal"
  | "market"
  | "gate"
  | "visit"
  | "cottage"
  | "avatar"
  | "shop"
  | "admire";

type JournalFilter = "all" | "grown" | "friends" | "hybrids" | "season";
type MarketTab = "seeds" | "sell" | "decor";
type Composer = "none" | "gift" | "note" | "trinket";

const TIPS = [
  "Tap an empty bed and plant a seed. Color arrives as you care for it.",
  "Water each stage, and pull weeds if they show. Flowers never die, and nothing here uses an energy timer.",
  "Clip blooms and sell them to Mara. A friend's seed, grown beside yours, can open a hybrid.",
];

const ui: {
  screen: Screen;
  stack: Screen[];
  sheet: "closed" | "actions" | "seeds";
  plot: number | null;
  marketTab: MarketTab;
  journalFilter: JournalFilter;
  avatarGroup: AvatarKey;
  visitFriend: string | null;
  composer: Composer;
  phraseId: string;
  emoteId: string;
  selectedDecor: string | null;
  focusFlower: string | null;
  acknowledged: number;
  toast: string;
  gardenNotes: string[];
} = {
  screen: "title",
  stack: [],
  sheet: "closed",
  plot: null,
  marketTab: "seeds",
  journalFilter: "all",
  avatarGroup: "skin",
  visitFriend: null,
  composer: "none",
  phraseId: PHRASES[0].id,
  emoteId: EMOTES[0].id,
  selectedDecor: null,
  focusFlower: null,
  acknowledged: 0,
  toast: "",
  gardenNotes: [],
};

let state: GameState;
let social: SocialProvider;
let toastTimer = 0;
let lastPersist = 0;
const app = () => document.querySelector<HTMLElement>("#app")!;

export function start(): void {
  state = loadState();
  social = createSocial();
  prepareSession(state, Date.now());
  persistState(state);
  render();
  window.setInterval(tick, 1000);
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") persistState(state);
  });
  window.addEventListener("pagehide", () => persistState(state));
  const root = app();
  root.addEventListener("click", onClick);
  root.addEventListener("input", onInput);
  if (import.meta.env.PROD && "serviceWorker" in navigator) {
    navigator.serviceWorker.register(`${import.meta.env.BASE_URL}sw.js`).catch(() => undefined);
  }
}

function tick(): void {
  const now = Date.now();
  const before = snapshot();
  const growth = growQuiet(now);
  state.lastSessionAt = now;
  const changed = snapshot() !== before;
  if (changed) {
    persistState(state);
    lastPersist = now;
    const typing = document.activeElement instanceof HTMLInputElement;
    if (!typing && ui.screen !== "title") render();
    if (growth.notes.length) toastGarden(growth.notes.slice(0, 2).join(" "));
    if (ui.screen !== "visit") {
      if (growth.bloomed) playSound("bloom");
      else if (growth.sprouted) playSound("sprout");
    }
  } else if (ui.screen === "garden") {
    patchBeds(now);
    if (now - lastPersist > 5000) {
      persistState(state);
      lastPersist = now;
    }
  }
}

function growQuiet(now: number): { notes: string[]; bloomed: boolean; sprouted: boolean } {
  const cards = applyGrowth(state, now);
  const notes = cards.map((card) => card.text);
  const bloomed = cards.some((card) => card.title.endsWith(" bloomed"));
  const sprouted = cards.some(
    (card) => card.text.includes("sprout pushed") || card.text.includes("bud is forming"),
  );
  const hybrids = refreshHybrids(state);
  hybrids.forEach((name) => notes.push(`${name} opened in your journal.`));
  const milestone = grantMilestones(state);
  if (milestone && !notes.includes(milestone)) notes.push(milestone);
  return { notes, bloomed, sprouted };
}

function snapshot(): string {
  return JSON.stringify({
    plots: state.plots,
    journal: state.journal,
    friends: state.friendGardens,
    coins: state.coins,
    tokens: state.petalTokens,
  });
}

function commit(message?: string | null): void {
  const hybrids = refreshHybrids(state);
  const milestone = grantMilestones(state);
  state.lastSessionAt = Date.now();
  persistState(state);
  render();
  if (message) toast(message);
  hybrids.forEach((name) => toast(`${name} opened in your journal.`));
  if (milestone) toast(milestone);
}

function toast(message: string): void {
  ui.toast = message;
  const el = document.querySelector(".toast");
  if (!el) return;
  el.textContent = message;
  el.classList.add("show");
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => {
    el.classList.remove("show");
    ui.toast = "";
  }, 2800);
}

/**
 * News from your own garden (a bloom, weeds arriving) waits politely while
 * you are visiting a friend's gate, instead of popping up over their beds.
 * It is delivered the moment you are back in your own garden.
 */
function toastGarden(message: string): void {
  if (ui.screen === "visit") {
    ui.gardenNotes.push(message);
    if (ui.gardenNotes.length > 4) ui.gardenNotes = ui.gardenNotes.slice(-4);
    return;
  }
  toast(message);
}

function flushGardenNotes(): void {
  if (ui.screen !== "garden" || !ui.gardenNotes.length) return;
  const message = ui.gardenNotes.join(" ");
  ui.gardenNotes = [];
  toast(message);
}

function render(): void {
  if (ui.screen === "journal") ui.acknowledged = grownCount(state);
  const scroller = document.querySelector(".scroll");
  const top = scroller?.scrollTop ?? 0;
  app().innerHTML = shell();
  const next = document.querySelector(".scroll");
  if (next) next.scrollTop = top;
  if (ui.toast) {
    const el = document.querySelector(".toast");
    el?.classList.add("show");
  }
  flushGardenNotes();
}

function onInput(event: Event): void {
  const input = event.target;
  if (!(input instanceof HTMLInputElement) || input.id !== "gardener-name") return;
  setName(state, input.value);
  persistState(state);
  const preview = document.querySelector("[data-avatar-preview]");
  if (preview) preview.innerHTML = personMarkup(state.avatar, false);
  const label = document.querySelector("[data-name-label]");
  if (label) label.textContent = state.gardenerName;
}

const TAP_ACTS = new Set([
  "tab",
  "go",
  "back",
  "close-sheet",
  "open-seeds",
  "select-plot",
  "market-tab",
  "journal-filter",
  "journal-card",
  "avatar-group",
  "composer",
  "pick-phrase",
  "pick-emote",
  "tip",
  "admire",
  "select-decor",
  "place-slot",
  "bench",
  "recap-done",
  "continue",
]);

function onClick(event: Event): void {
  const target = (event.target as HTMLElement | null)?.closest<HTMLElement>("[data-act]");
  if (!target) return;
  const act = target.dataset.act ?? "";
  const now = Date.now();

  if (TAP_ACTS.has(act)) playSound("tap");

  if (act === "sound") {
    setSoundOn(!soundOn());
    render();
    return;
  }

  if (act === "continue") {
    state.hasPlayed = true;
    persistState(state);
    ui.stack = [];
    ui.screen = state.pendingRecap.length ? "recap" : "garden";
    render();
    return;
  }
  if (act === "recap-done") {
    state.pendingRecap = [];
    persistState(state);
    ui.screen = "garden";
    ui.stack = [];
    render();
    return;
  }
  if (act === "tab") {
    ui.stack = [];
    ui.sheet = "closed";
    ui.composer = "none";
    ui.screen = (target.dataset.screen as Screen) ?? "garden";
    render();
    return;
  }
  if (act === "go") {
    const screen = target.dataset.screen as Screen;
    if (screen === "visit" && target.dataset.friend) {
      ui.visitFriend = target.dataset.friend;
      ui.composer = "none";
      social.seeGarden(state, ui.visitFriend);
      persistState(state);
    }
    ui.stack.push(ui.screen);
    ui.sheet = "closed";
    ui.screen = screen;
    render();
    return;
  }
  if (act === "back") {
    ui.screen = ui.stack.pop() ?? "garden";
    ui.sheet = "closed";
    ui.composer = "none";
    render();
    return;
  }
  if (act === "tip") {
    state.tipsSeen = Math.min(TIPS.length, state.tipsSeen + 1);
    commit(null);
    return;
  }
  if (act === "bench") {
    toast(benchLine(now));
    return;
  }
  if (act === "select-plot") {
    ui.plot = Number(target.dataset.plot);
    ui.sheet = "actions";
    render();
    return;
  }
  if (act === "close-sheet") {
    ui.sheet = "closed";
    render();
    return;
  }
  if (act === "open-seeds") {
    ui.sheet = "seeds";
    render();
    return;
  }
  if (act === "plant" && ui.plot != null) {
    const message = plantSeed(state, ui.plot, target.dataset.flower ?? "");
    if (message?.startsWith("Planted")) {
      ui.sheet = "actions";
      playSound("pop");
    }
    commit(message);
    return;
  }
  if (act === "water" && ui.plot != null) {
    const message = waterPlot(state, ui.plot, now);
    if (message?.startsWith("Watered")) playSound("droplet");
    commit(message);
    return;
  }
  if (act === "weed" && ui.plot != null) {
    const message = weedPlot(state, ui.plot);
    if (message?.includes("Weeds pulled")) playSound("rustle");
    commit(message);
    return;
  }
  if (act === "clip" && ui.plot != null) {
    const message = clipPlot(state, ui.plot);
    if (message?.startsWith("Clipped")) playSound("snip");
    commit(message);
    return;
  }
  if (act === "market-tab") {
    ui.marketTab = (target.dataset.tab as MarketTab) ?? "seeds";
    render();
    return;
  }
  if (act === "buy-seed") {
    const message = buySeed(state, target.dataset.flower ?? "");
    if (message?.startsWith("Bought")) playSound("coin");
    commit(message);
    return;
  }
  if (act === "sell") {
    const message = sellBouquets(state, target.dataset.flower ?? "", Number(target.dataset.qty ?? 1), now);
    if (message?.startsWith("Mara paid")) playSound("coin");
    commit(message);
    return;
  }
  if (act === "buy-decor") {
    const message = buyDecor(state, target.dataset.decor ?? "");
    if (message?.includes("is yours")) playSound("coin");
    commit(message);
    return;
  }
  if (act === "buy-trinket") {
    const message = buyTrinket(state, target.dataset.trinket ?? "");
    if (message?.includes("is in your pocket")) playSound("coin");
    commit(message);
    return;
  }
  if (act === "buy-pack") {
    const message = buyPack(state, target.dataset.pack ?? "");
    if (message?.includes("unlocked")) playSound("coin");
    commit(message);
    return;
  }
  if (act === "journal-filter") {
    ui.journalFilter = (target.dataset.filter as JournalFilter) ?? "all";
    render();
    return;
  }
  if (act === "journal-card") {
    const id = target.dataset.flower ?? "";
    const known = state.journal[id];
    if (!known) {
      toast("Still a blank page. Bloom it, or spot it in a friend's garden.");
      return;
    }
    ui.focusFlower = ui.focusFlower === id ? null : id;
    render();
    return;
  }
  if (act === "avatar-group") {
    ui.avatarGroup = (target.dataset.key as AvatarKey) ?? "skin";
    render();
    return;
  }
  if (act === "avatar") {
    const key = target.dataset.key as AvatarKey;
    const value = target.dataset.value ?? "";
    const message = setAvatarPart(state, key, value);
    if (message) {
      toast(message);
      ui.stack.push(ui.screen);
      ui.screen = "shop";
      render();
      return;
    }
    commit(null);
    return;
  }
  if (act === "select-decor") {
    ui.selectedDecor = target.dataset.decor ?? null;
    render();
    return;
  }
  if (act === "place-slot") {
    const slot = target.dataset.slot as DecorSlot;
    if (ui.selectedDecor) {
      const item = decorById(ui.selectedDecor);
      if (!item || item.slot !== slot) {
        toast("That piece belongs in a different spot.");
        return;
      }
      commit(placeDecor(state, ui.selectedDecor));
      ui.selectedDecor = null;
      return;
    }
    if (state.decorPlaced[slot]) commit(clearDecor(state, slot));
    return;
  }
  if (act === "admire") {
    ui.stack.push(ui.screen);
    ui.screen = "admire";
    ui.sheet = "closed";
    render();
    return;
  }
  if (act === "composer") {
    ui.composer = (target.dataset.composer as Composer) ?? "none";
    render();
    return;
  }
  if (act === "pick-phrase") {
    ui.phraseId = target.dataset.phrase ?? ui.phraseId;
    render();
    return;
  }
  if (act === "pick-emote") {
    ui.emoteId = target.dataset.emote ?? ui.emoteId;
    render();
    return;
  }
  if (act === "visit-water" && ui.visitFriend) {
    const result = social.visit(state, ui.visitFriend, { type: "water" }, now);
    if (result.ok) playSound("droplet");
    commit(result.message);
    return;
  }
  if (act === "visit-gift" && ui.visitFriend) {
    const result = social.visit(state, ui.visitFriend, { type: "gift-seed", flowerId: target.dataset.flower ?? "" }, now);
    if (result.ok) playSound("pop");
    ui.composer = "none";
    commit(result.message);
    return;
  }
  if (act === "visit-note" && ui.visitFriend) {
    const result = social.visit(state, ui.visitFriend, { type: "note", phraseId: ui.phraseId, emoteId: ui.emoteId }, now);
    ui.composer = "none";
    commit(result.message);
    return;
  }
  if (act === "visit-trinket" && ui.visitFriend) {
    const result = social.visit(state, ui.visitFriend, { type: "trinket", trinketId: target.dataset.trinket ?? "" }, now);
    ui.composer = "none";
    commit(result.message);
    return;
  }
}

function shell(): string {
  const bare = ui.screen === "title" || ui.screen === "recap" || ui.screen === "admire";
  return `
    ${bare ? "" : header()}
    <main class="scroll ${bare ? "bare" : ""}">${screen()}</main>
    ${!bare && ui.screen === "garden" ? sheet() : ""}
    ${bare ? "" : tabs()}
    <div class="toast" role="status">${esc(ui.toast)}</div>
  `;
}

function header(): string {
  const titles: Record<string, string> = {
    garden: "Your garden",
    journal: "Journal",
    market: "Market",
    gate: "Garden gate",
    visit: friendById(ui.visitFriend ?? "")?.name ?? "Visit",
    cottage: "Cottage",
    avatar: "You",
    shop: "Shop",
  };
  const back = ui.stack.length
    ? `<button type="button" class="icon-btn" data-act="back" aria-label="Back">‹</button>`
    : `<span class="header-logo">${logoSvg()}</span>`;
  return `<header class="top">
    ${back}
    <h1>${esc(titles[ui.screen] ?? "Garden Gate")}</h1>
    <button type="button" class="bust" data-act="go" data-screen="avatar" aria-label="Edit your character">${characterSvg(state.avatar, true)}</button>
    <button type="button" class="sound-btn" data-act="sound" aria-label="${soundOn() ? "Turn sound off" : "Turn sound on"}">${soundIcon(soundOn())}</button>
    <button type="button" class="coins" data-act="go" data-screen="market" aria-label="Coins">${coinSvg()}<span>${state.coins}</span></button>
    <button type="button" class="tokens" data-act="go" data-screen="shop" aria-label="Petal tokens">${tokenSvg()}<span>${state.petalTokens}</span></button>
  </header>`;
}

function soundIcon(on: boolean): string {
  const waves = on
    ? `<path d="M15.5 9.5 C17 11 17 13 15.5 14.5"/><path d="M18 7 C20.2 9.4 20.2 14.6 18 17"/>`
    : `<path d="M16 9.5 L21 14.5"/><path d="M21 9.5 L16 14.5"/>`;
  return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.5 V14.5 H7 L12 18.5 V5.5 L7 9.5 Z" fill="currentColor" stroke="none"/>${waves}</svg>`;
}

function tabs(): string {
  const items: Array<[Screen, string, string]> = [
    ["garden", "Garden", icon("sprout")],
    ["journal", "Journal", icon("book")],
    ["market", "Market", icon("coin")],
    ["gate", "Gate", icon("gate")],
    ["cottage", "Cottage", icon("home")],
  ];
  const fresh = grownCount(state) > ui.acknowledged;
  return `<nav class="tabs">${items
    .map(([id, label, glyph]) => {
      const current = ui.screen === id || (id === "gate" && ui.screen === "visit");
      const badge = id === "journal" && fresh ? `<i class="badge" aria-label="New flower"></i>` : "";
      return `<button type="button" data-act="tab" data-screen="${id}" ${current ? 'aria-current="page"' : ""}>${glyph}<span>${label}</span>${badge}</button>`;
    })
    .join("")}</nav>`;
}

function screen(): string {
  switch (ui.screen) {
    case "title":
      return titleScreen();
    case "recap":
      return recapScreen();
    case "garden":
      return gardenScreen();
    case "journal":
      return journalScreen();
    case "market":
      return marketScreen();
    case "gate":
      return gateScreen();
    case "visit":
      return visitScreen();
    case "cottage":
      return cottageScreen();
    case "avatar":
      return avatarScreen();
    case "shop":
      return shopScreen();
    case "admire":
      return admireScreen();
    default:
      return gardenScreen();
  }
}

function titleScreen(): string {
  const rose = flowerSvg("daisy");
  return `<section class="title">
    <p class="studio">${logoSvg()}<span>KoiFlame</span></p>
    <h1>Garden Gate</h1>
    <p class="lede">A cozy garden, painted as you tend it.</p>
    <div class="title-stack" aria-hidden="true">
      <div class="flower-art" data-stage="bloom" style="--paint:0">${rose}</div>
      <div class="flower-art cycle" data-stage="bloom" style="--paint:1">${rose}</div>
    </div>
    <button type="button" class="primary" data-act="continue">${state.hasPlayed ? "Return to the garden" : "Step through the gate"}</button>
    <p class="fine">Prototype by KoiFlame Studios. No energy timers. Flowers don't die.</p>
  </section>`;
}

function recapScreen(): string {
  const cards = state.pendingRecap
    .map((card) => {
      const friend = friendById(card.friendId);
      const bust = friend ? `<div class="recap-bust">${characterSvg(friend.avatar, true)}</div>` : `<div class="recap-bust quiet">${logoSvg()}</div>`;
      return `<article class="recap-card">${bust}<div><h2>${esc(card.title)}</h2><p>${esc(card.text)}</p></div></article>`;
    })
    .join("");
  return `<section class="recap">
    <p class="studio">${logoSvg()}<span>KoiFlame</span></p>
    <h1>While you were away</h1>
    <p class="lede">Like a note on the table.</p>
    <div class="recap-list">${cards || "<p>The gate was quiet.</p>"}</div>
    <button type="button" class="primary" data-act="recap-done">Come inside</button>
  </section>`;
}

function gardenScreen(): string {
  const season = currentSeason();
  const sky = timeOfDay();
  const tip =
    state.tipsSeen < TIPS.length
      ? `<aside class="tip"><p>${esc(TIPS[state.tipsSeen])}</p><span class="tip-count">Tip ${state.tipsSeen + 1} of ${TIPS.length}</span><button type="button" data-act="tip">${state.tipsSeen < TIPS.length - 1 ? "Next" : "Okay"}</button></aside>`
      : "";
  const beds = state.plots.map((_, index) => bedMarkup(state, index, true)).join("");
  return `<section class="garden">
    <div class="sky" data-time="${sky}">
      <div class="sun"></div>
      <div class="cloud c1"></div>
      <div class="cloud c2"></div>
      <div class="far-cottage" aria-hidden="true"><span class="glow"></span></div>
      <div class="hill"></div>
      <div class="people">
        <div class="person">${personMarkup(state.avatar, false)}</div>
      </div>
      <button type="button" class="bench" data-act="bench">Sit</button>
      <p class="season-line">${esc(SEASON_LABEL[season])} · ${esc(state.gardenerName)}</p>
    </div>
    ${tip}
    <div class="bed-tools">
      <p>${countSeeds(state)} seeds in your pocket</p>
      <button type="button" class="textish" data-act="admire">View the painting</button>
    </div>
    <div class="beds">${beds}</div>
  </section>`;
}

function bedMarkup(source: GameState | { plots: Plot[] }, index: number, selectable: boolean): string {
  const plot = source.plots[index];
  const home = "journal" in source;
  const display = home ? displayFlowerId(source as GameState, index) : plot.flowerId;
  const paint = paintLevel(plot);
  const tint = flowerById(display)?.colors.petal ?? "#d9cbb8";
  const label = bedLabel(plot, Date.now(), display);
  const art = display && plot.stage !== "empty" ? `<div class="flower-art" data-stage="${plot.stage}" style="--paint:${paint}">${flowerSvg(display)}</div>` : `<span class="empty-mark">${selectable ? "+" : ""}</span>`;
  const cls = `bed ${ui.plot === index && selectable ? "selected" : ""}`;
  const tag = selectable ? "button" : "div";
  const act = selectable ? ` type="button" data-act="select-plot" data-plot="${index}"` : "";
  return `<${tag} class="${cls}" style="--paint:${paint};--tint:${tint}"${act}>
    <span class="soil sketch"></span>
    <span class="soil paint"></span>
    ${art}
    ${plot.weedy ? weedSvg() : ""}
    ${plot.watered && plot.stage !== "bloom" ? `<span class="dew" aria-hidden="true"></span>` : ""}
    <span class="bed-label">${esc(label)}</span>
  </${tag}>`;
}

function bedLabel(plot: Plot, now: number, displayId?: string | null): string {
  if (!plot.flowerId || plot.stage === "empty") return "Empty";
  const name = flowerById(displayId || plot.flowerId)?.name ?? "Plant";
  if (plot.weedy) return "Weeds";
  if (plot.stage === "bloom") return name;
  if (!plot.watered) return "Thirsty";
  if (plot.stageReadyAt) {
    const secs = Math.max(0, Math.ceil((plot.stageReadyAt - now) / 1000));
    return `Growing · ${secs}s`;
  }
  return name;
}

function paintWord(paint: number): string {
  if (paint < 0.15) return "Still a pencil sketch.";
  if (paint < 0.5) return "A first wash of color.";
  if (paint < 0.84) return "The painting is filling in.";
  return "This bed looks painted.";
}

function sheet(): string {
  if (ui.sheet === "closed" || ui.plot == null) return "";
  const plot = state.plots[ui.plot];
  if (!plot) return "";
  if (ui.sheet === "seeds") {
    const seeds = Object.entries(state.seeds).filter(([, qty]) => qty > 0);
    const list = seeds.length
      ? seeds
          .map(([id, qty]) => {
            const flower = flowerById(id);
            if (!flower) return "";
            return `<button type="button" class="row" data-act="plant" data-flower="${id}">${thumb(id)}<span><strong>${esc(flower.name)}</strong><small>${flower.source === "friend" ? "A friend's seed" : esc(flower.blurb)}</small></span><em>×${qty}</em></button>`;
          })
          .join("")
      : `<p class="empty-copy">Your pockets are empty. Mara sells seeds at the market.</p><button type="button" class="primary" data-act="go" data-screen="market">Go to the market</button>`;
    return `<section class="sheet"><header><h2>Plant in this bed</h2><button type="button" data-act="close-sheet" aria-label="Close">×</button></header>${list}</section>`;
  }
  const flower = flowerById(plot.flowerId);
  const hybrid = activeHybrid(state, ui.plot);
  const title = !flower ? "Empty bed" : hybrid && flower.source !== "friend" && plot.stage === "bloom" ? hybrid.name : flower.name;
  const buttons: string[] = [];
  if (!plot.flowerId) buttons.push(`<button type="button" class="primary" data-act="open-seeds">Plant a seed</button>`);
  else {
    if (plot.weedy) buttons.push(`<button type="button" class="primary" data-act="weed">Pull weeds</button>`);
    else if (plot.stage !== "bloom" && !plot.watered) buttons.push(`<button type="button" class="primary" data-act="water">Water</button>`);
    if (plot.stage === "bloom") buttons.push(`<button type="button" class="primary" data-act="clip">Clip bloom</button>`);
  }
  const origin = plot.origin !== "you" && flower ? `<p class="from">From ${esc(friendById(plot.origin)?.name ?? "a friend")}.</p>` : "";
  const hybridLine =
    hybrid && flower && plot.matured
      ? `<p class="from">Beside a friend's seed, this became ${esc(hybrid.name)}.</p>`
      : "";
  const perennialLine =
    plot.flowerId && plot.matured && plot.stage !== "bloom"
      ? `<p class="from">You clipped this one before. It will bloom again after a drink — perennials keep coming back.</p>`
      : "";
  return `<section class="sheet">
    <header><h2>${esc(title)}</h2><button type="button" data-act="close-sheet" aria-label="Close">×</button></header>
    <p>${esc(flower ? paintWord(paintLevel(plot)) : "A penciled square, waiting.")}</p>
    ${origin}${hybridLine}${perennialLine}
    <div class="sheet-actions">${buttons.join("")}</div>
  </section>`;
}

function journalScreen(): string {
  const filters: Array<[JournalFilter, string]> = [
    ["all", "All"],
    ["grown", "Grown"],
    ["friends", "Friends"],
    ["hybrids", "Hybrids"],
    ["season", SEASON_LABEL[currentSeason()]],
  ];
  const season = currentSeason();
  const cards = FLOWERS.filter((flower) => {
    const status = state.journal[flower.id];
    if (ui.journalFilter === "grown") return status === "grown";
    if (ui.journalFilter === "friends") return flower.source === "friend";
    if (ui.journalFilter === "hybrids") return flower.source === "hybrid";
    if (ui.journalFilter === "season") return flower.season === season || flower.season === "any";
    return true;
  })
    .map((flower) => {
      const status = entryStatus(state.journal[flower.id]);
      const paint = status === "seen" ? 0.72 : 1;
      const name = status === "unknown" ? "Undiscovered" : flower.name;
      return `<button type="button" class="j-card ${status}" data-act="journal-card" data-flower="${flower.id}">
        <span class="flower-art" data-stage="bloom" style="--paint:${paint}">${flowerSvg(flower.id)}</span>
        <strong>${esc(name)}</strong>
        <small>${status === "grown" ? "In your garden" : status === "seen" ? "Seen at a gate" : " "}</small>
      </button>`;
    })
    .join("");
  const focus = ui.focusFlower ? flowerById(ui.focusFlower) : undefined;
  const detail =
    focus && state.journal[focus.id]
      ? `<article class="detail"><h2>${esc(focus.name)}</h2><p>${esc(focus.blurb)}</p><p class="fine">${esc(SEASON_LABEL[focus.season])}${focus.source === "hybrid" ? " · Hybrid" : ""}${focus.source === "friend" ? ` · ${esc(friendById(focus.friend)?.name ?? "Friend")}’s seed` : ""}</p></article>`
      : "";
  return `<section class="panel">
    <p class="kicker">${grownCount(state)} of ${FLOWERS.length} painted</p>
    <p class="fine">Grow a bloom, clip it, and sell it to Mara — every flower you grow paints itself into these pages.</p>
    <div class="chips">${filters
      .map(
        ([id, label]) =>
          `<button type="button" class="chip ${ui.journalFilter === id ? "on" : ""}" data-act="journal-filter" data-filter="${id}">${esc(label)}</button>`,
      )
      .join("")}</div>
    ${detail}
    <div class="journal-grid">${cards}</div>
  </section>`;
}

function marketScreen(): string {
  const tabs: Array<[MarketTab, string]> = [
    ["seeds", "Seeds"],
    ["sell", "Sell"],
    ["decor", "Decor"],
  ];
  let body = "";
  if (ui.marketTab === "seeds") {
    const season = currentSeason();
    body = shopFlowers()
      .map((flower) => {
        const inSeason = flower.season === season || flower.season === "any";
        return `<div class="shop-row">
          ${thumb(flower.id)}
          <span><strong>${esc(flower.name)}</strong><small>${esc(flower.blurb)}</small>${inSeason ? `<small class="season">In season</small>` : ""}</span>
          <button type="button" data-act="buy-seed" data-flower="${flower.id}" ${state.coins < flower.seedPrice ? "disabled" : ""}>${flower.seedPrice} c</button>
        </div>`;
      })
      .join("");
  } else if (ui.marketTab === "sell") {
    const entries = Object.entries(state.bouquets).filter(([, qty]) => qty > 0);
    body = entries.length
      ? entries
          .map(([id, qty]) => {
            const flower = flowerById(id);
            if (!flower) return "";
            const each = flower.sellPrice + seasonBonus(flower);
            return `<div class="shop-row">
              ${thumb(id)}
              <span><strong>${esc(flower.name)}</strong><small>×${qty} · ${each} coins each${seasonBonus(flower) ? " with the season" : ""}</small></span>
              <span class="pair">
                <button type="button" data-act="sell" data-flower="${id}" data-qty="1">Sell</button>
                ${qty > 1 ? `<button type="button" data-act="sell" data-flower="${id}" data-qty="${qty}">All</button>` : ""}
              </span>
            </div>`;
          })
          .join("")
      : `<p class="empty-copy">Nothing clipped yet. Blooms become bouquets, and Mara pays coins for them.</p>`;
  } else {
    const decor = DECOR.filter((item) => item.price > 0 && !item.pack)
      .map((item) => {
        const owned = state.decorOwned.includes(item.id);
        return `<div class="shop-row">
          <span class="prop">${propSvg(item.id)}</span>
          <span><strong>${esc(item.name)}</strong><small>${esc(item.blurb)} · ${esc(SLOT_LABEL[item.slot])}</small></span>
          ${owned ? `<em>Owned</em>` : `<button type="button" data-act="buy-decor" data-decor="${item.id}" ${state.coins < item.price ? "disabled" : ""}>${item.price} c</button>`}
        </div>`;
      })
      .join("");
    const trinkets = TRINKETS.map((item) => {
      const have = state.trinkets[item.id] ?? 0;
      return `<div class="shop-row">
        <span class="prop">${trinketSvg(item.id)}</span>
        <span><strong>${esc(item.name)}</strong><small>${esc(item.blurb)} · for a friend's gate${have ? ` · you have ${have}` : ""}</small></span>
        <button type="button" data-act="buy-trinket" data-trinket="${item.id}" ${state.coins < item.price ? "disabled" : ""}>${item.price} c</button>
      </div>`;
    }).join("");
    body = `<h2 class="section-label">Cottage</h2>${decor}<h2 class="section-label">Gate gifts</h2>${trinkets}`;
  }
  return `<section class="panel">
    <div class="mara"><div class="mara-face">${characterSvg({ ...state.avatar, hat: "bonnet", apron: "apron-cream", outfit: "linen-dress", accessory: "beads", pet: "none", hairStyle: "bun", hairColor: "auburn" }, true)}</div><p>“Bring me a bloom and I’ll trade you coins. Seeds and furniture only. Nothing that makes a plant hurry.”</p></div>
    <div class="chips">${tabs
      .map(
        ([id, label]) =>
          `<button type="button" class="chip ${ui.marketTab === id ? "on" : ""}" data-act="market-tab" data-tab="${id}">${label}</button>`,
      )
      .join("")}</div>
    <div class="shop-list">${body}</div>
  </section>`;
}

function gateScreen(): string {
  const notes = state.notes
    .map((note) => {
      const friend = friendById(note.fromId);
      const phrase = phraseById(note.phraseId);
      const emote = emoteById(note.emoteId);
      return `<article class="note"><div class="recap-bust">${friend ? characterSvg(friend.avatar, true) : logoSvg()}</div><p><strong>${esc(friend?.name ?? "Someone")}</strong> ${emote?.glyph ?? ""}<br>${esc(phrase?.text ?? "")}</p></article>`;
    })
    .join("");
  const trinkets = state.hungTrinkets
    .map((item) => {
      const friend = friendById(item.fromId);
      const trinket = trinketById(item.trinketId);
      return `<div class="hung" title="${esc(trinket?.name ?? "")}">${trinketSvg(item.trinketId)}<small>${esc(friend?.name ?? "You")}</small></div>`;
    })
    .join("");
  const friends = FRIENDS.map((friend) => {
    const today = state.visitsMade[friend.id] === dayKey(Date.now());
    return `<button type="button" class="friend" data-act="go" data-screen="visit" data-friend="${friend.id}">
      <span class="recap-bust">${characterSvg(friend.avatar, true)}</span>
      <span><strong>${esc(friend.name)}</strong><small>${esc(friend.role)}</small><small>${today ? "You stopped by today" : "The gate is open"}</small></span>
    </button>`;
  }).join("");
  return `<section class="panel">
    <div class="gate-hero">
      <div class="gate-arch"></div>
      <div class="gate-line">${trinkets || `<p class="fine">No trinkets yet. Friends hang them when they visit.</p>`}</div>
    </div>
    <h2 class="section-label">Notes on your gate</h2>
    ${notes || `<p class="empty-copy">Quiet for now. Step away and Kes, Wren, or Milo may leave something.</p>`}
    <h2 class="section-label">Friends</h2>
    <div class="friend-list">${friends}</div>
    <p class="fine">Strangers stay out. This prototype keeps three friends on this device, ready for a real server later. One kindness per friend each day.</p>
  </section>`;
}

function visitScreen(): string {
  const friend = friendById(ui.visitFriend ?? "");
  if (!friend) return `<section class="panel"><p>Pick a friend at the gate.</p></section>`;
  const garden = state.friendGardens[friend.id];
  const today = state.visitsMade[friend.id] === dayKey(Date.now());
  const beds = garden.plots.map((_, index) => bedMarkup(garden, index, false)).join("");
  const needy = garden.plots.some((plot) => plot.flowerId && plot.stage !== "bloom" && !plot.watered);
  const actions = today
    ? `<p class="banner">You already did one kind thing here today. The gate opens again tomorrow.</p>`
    : `<div class="action-grid">
        <button type="button" data-act="visit-water" ${needy ? "" : "disabled"}>Water</button>
        <button type="button" data-act="composer" data-composer="gift">Gift a seed</button>
        <button type="button" data-act="composer" data-composer="note">Leave a note</button>
        <button type="button" data-act="composer" data-composer="trinket">Hang a trinket</button>
      </div>`;
  return `<section class="panel">
    <div class="visit-head">
      <div class="person small">${personMarkup(friend.avatar, false)}</div>
      <div><h2>${esc(friend.name)}</h2><p>${esc(friend.quote)}</p></div>
    </div>
    <div class="beds tight">${beds}</div>
    ${actions}
    ${composer(friend.name)}
    <h2 class="section-label">On their gate</h2>
    ${gateBits(garden.notes, garden.trinkets)}
  </section>`;
}

function composer(friendName: string): string {
  if (ui.composer === "gift") {
    const seeds = Object.entries(state.seeds).filter(([, qty]) => qty > 0);
    if (!seeds.length) return `<p class="empty-copy">No seeds to gift. The market can help.</p>`;
    return `<div class="composer">${seeds
      .map(([id, qty]) => {
        const flower = flowerById(id);
        if (!flower || flower.source === "hybrid") return "";
        return `<button type="button" class="row" data-act="visit-gift" data-flower="${id}"><strong>${esc(flower.name)}</strong><em>×${qty}</em></button>`;
      })
      .join("")}</div>`;
  }
  if (ui.composer === "note") {
    return `<div class="composer">
      <p>Preset notes only, so the gate stays kind.</p>
      ${PHRASES.map(
        (phrase) =>
          `<button type="button" class="choice ${ui.phraseId === phrase.id ? "on" : ""}" data-act="pick-phrase" data-phrase="${phrase.id}">${esc(phrase.text)}</button>`,
      ).join("")}
      <div class="emotes">${EMOTES.map(
        (emote) =>
          `<button type="button" class="emote ${ui.emoteId === emote.id ? "on" : ""}" data-act="pick-emote" data-emote="${emote.id}" aria-label="${esc(emote.label)}">${emote.glyph}</button>`,
      ).join("")}</div>
      <button type="button" class="primary" data-act="visit-note">Leave it for ${esc(friendName)}</button>
    </div>`;
  }
  if (ui.composer === "trinket") {
    const owned = TRINKETS.filter((item) => (state.trinkets[item.id] ?? 0) > 0);
    if (!owned.length) return `<p class="empty-copy">Your pockets have no trinkets. Mara sells a few.</p>`;
    return `<div class="composer">${owned
      .map(
        (item) =>
          `<button type="button" class="row" data-act="visit-trinket" data-trinket="${item.id}">${trinketSvg(item.id)}<strong>${esc(item.name)}</strong><em>×${state.trinkets[item.id]}</em></button>`,
      )
      .join("")}</div>`;
  }
  return "";
}

function gateBits(
  notes: GameState["notes"],
  trinkets: GameState["hungTrinkets"],
): string {
  const noteHtml = notes
    .slice(0, 4)
    .map((note) => {
      const who = note.fromId === "you" ? state.gardenerName : friendById(note.fromId)?.name ?? "Someone";
      const phrase = phraseById(note.phraseId);
      const emote = emoteById(note.emoteId);
      return `<article class="note"><p><strong>${esc(who)}</strong> ${emote?.glyph ?? ""} ${esc(phrase?.text ?? "")}</p></article>`;
    })
    .join("");
  const trinketHtml = trinkets
    .map((item) => `<span class="hung">${trinketSvg(item.trinketId)}</span>`)
    .join("");
  return `${trinketHtml ? `<div class="gate-line">${trinketHtml}</div>` : ""}<div>${noteHtml || `<p class="fine">No notes yet.</p>`}</div>`;
}

function cottageScreen(): string {
  const placedCount = Object.values(state.decorPlaced).filter(Boolean).length;
  const fill = placedCount / 7;
  const slots = (Object.keys(SLOT_LABEL) as DecorSlot[])
    .map((slot) => {
      const id = state.decorPlaced[slot];
      const item = id ? decorById(id) : undefined;
      return `<button type="button" class="slot slot-${slot} ${id ? "filled" : ""} ${ui.selectedDecor && decorById(ui.selectedDecor)?.slot === slot ? "fit" : ""}" data-act="place-slot" data-slot="${slot}">
        ${id ? propSvg(id) : `<span>${esc(SLOT_LABEL[slot])}</span>`}
        ${item ? `<small>${esc(item.name)}</small>` : ""}
      </button>`;
    })
    .join("");
  const owned = state.decorOwned
    .filter((id) => !Object.values(state.decorPlaced).includes(id))
    .map((id) => {
      const item = decorById(id);
      if (!item) return "";
      return `<button type="button" class="chip ${ui.selectedDecor === id ? "on" : ""}" data-act="select-decor" data-decor="${id}">${esc(item.name)}</button>`;
    })
    .join("");
  return `<section class="panel">
    <p class="kicker">The room paints in as you furnish it. No story, just a place of your own.</p>
    <div class="room" style="--fill:${fill.toFixed(2)}">
      <div class="wall"></div>
      <div class="floor"></div>
      <div class="room-window"></div>
      ${slots}
    </div>
    <h2 class="section-label">In the cupboard</h2>
    <div class="chips">${owned || `<p class="fine">Everything you own is already out. The market has more.</p>`}</div>
    <p class="fine">${ui.selectedDecor ? "Tap the highlighted spot to place it. Tap a placed piece to put it away." : "Choose a piece, then tap its spot."}</p>
  </section>`;
}

function avatarScreen(): string {
  const group = AVATAR_GROUPS.find((item) => item.key === ui.avatarGroup) ?? AVATAR_GROUPS[0];
  const groups = AVATAR_GROUPS.map(
    (item) =>
      `<button type="button" class="chip ${item.key === group.key ? "on" : ""}" data-act="avatar-group" data-key="${item.key}">${esc(item.label)}</button>`,
  ).join("");
  const options = group.options
    .map((option) => {
      const unlocked = optionUnlocked(state.ownedPacks, option);
      const on = state.avatar[group.key] === option.id;
      const swatch = option.swatch ? `<i class="dot" style="background:${option.swatch}"></i>` : "";
      return `<button type="button" class="choice ${on ? "on" : ""} ${unlocked ? "" : "locked"}" data-act="avatar" data-key="${group.key}" data-value="${option.id}">${swatch}${esc(option.label)}${unlocked ? "" : " · pack"}</button>`;
    })
    .join("");
  return `<section class="panel">
    <div class="avatar-stage">
      <div data-avatar-preview>${personMarkup(state.avatar, false)}</div>
      <p data-name-label>${esc(state.gardenerName)}</p>
    </div>
    <label class="name-field">Your name
      <input id="gardener-name" maxlength="18" value="${esc(state.gardenerName)}" autocomplete="nickname">
    </label>
    <div class="chips scroll-chips">${groups}</div>
    <div class="choices">${options}</div>
  </section>`;
}

function shopScreen(): string {
  const packs = PACKS.map((pack) => {
    const owned = state.ownedPacks.includes(pack.id);
    const contents = pack.contents.map((line) => `<li>${esc(line)}</li>`).join("");
    return `<article class="pack">
      <p class="kicker">${esc(pack.artist)}</p>
      <h2>${esc(pack.name)}</h2>
      <p>${esc(pack.blurb)}</p>
      <ul>${contents}</ul>
      ${
        owned
          ? `<p class="banner">Unlocked</p>`
          : `<button type="button" class="primary" data-act="buy-pack" data-pack="${pack.id}" ${state.petalTokens < pack.cost ? "disabled" : ""}>${pack.cost} petal tokens</button>`
      }
    </article>`;
  }).join("");
  return `<section class="panel">
    <div class="shop-banner">
      <strong>Preview shop</strong>
      <p>Petal tokens are a fake currency for this prototype. No real payments, no loot boxes. Every pack lists exactly what is inside, and nothing here makes a plant grow faster.</p>
    </div>
    <p class="kicker">You have ${state.petalTokens} petal tokens. A few more arrive as the journal fills.</p>
    ${packs}
  </section>`;
}

function admireScreen(): string {
  const beds = state.plots.map((_, index) => bedMarkup(state, index, false)).join("");
  const paint = state.plots.reduce((sum, plot) => sum + paintLevel(plot), 0) / state.plots.length;
  return `<section class="admire">
    <button type="button" class="textish back-float" data-act="back">Close</button>
    <p class="studio">${logoSvg()}<span>KoiFlame</span></p>
    <h1>${esc(state.gardenerName)}'s plate</h1>
    <p class="lede">${paint > 0.65 ? "Far enough along to keep." : "Still more pencil than paint. Keep tending."}</p>
    <div class="plate"><div class="beds tight">${beds}</div></div>
    <p class="fine">Screenshot to keep it. A real wallpaper export can come later, when Kes and Addison’s paintings are in.</p>
  </section>`;
}

function personMarkup(avatar: GameState["avatar"], bust: boolean): string {
  const pet = avatar.pet !== "none" && !bust ? `<div class="pet">${petSvg(avatar.pet)}</div>` : "";
  return `<div class="person-row"><div class="avatar-bob">${characterSvg(avatar, bust)}</div>${pet}</div>`;
}

function patchBeds(now: number): void {
  document.querySelectorAll<HTMLElement>(".garden .bed").forEach((bed) => {
    const index = Number(bed.dataset.plot);
    const plot = state.plots[index];
    if (!plot) return;
    const label = bed.querySelector(".bed-label");
    if (label) label.textContent = bedLabel(plot, now, displayFlowerId(state, index));
  });
}

function entryStatus(value: "seen" | "grown" | undefined): "seen" | "grown" | "unknown" {
  return value ?? "unknown";
}

function thumb(id: string, paint = 1): string {
  return `<span class="swatch-flower"><span class="flower-art" data-stage="bloom" style="--paint:${paint}">${flowerSvg(id)}</span></span>`;
}

function icon(name: string): string {
  const paths: Record<string, string> = {
    sprout: `<path d="M12 20 V11"/><path d="M12 13 C8 12 7 8 9 6 C12 8 12 11 12 13 Z"/><path d="M12 14 C16 12 18 8 15 6 C13 9 12 12 12 14 Z"/>`,
    book: `<path d="M5 5 H11 C13 5 14 6 14 8 V19 C12 18 10 18 8 18 H5 Z"/><path d="M19 5 H13 C11 5 10 6 10 8 V19 C12 18 14 18 16 18 H19 Z"/>`,
    coin: `<circle cx="12" cy="12" r="7"/><path d="M12 8 V16"/>`,
    gate: `<path d="M5 20 V8 H19 V20"/><path d="M5 8 C8 4 16 4 19 8"/><path d="M12 20 V10"/>`,
    home: `<path d="M4 11 L12 5 L20 11 V20 H4 Z"/><path d="M10 20 V14 H14 V20"/>`,
  };
  return `<svg viewBox="0 0 24 24" class="tab-icon" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round">${paths[name] ?? ""}</svg>`;
}

function esc(value: string): string {
  return value.replace(/[&<>"']/g, (char) => {
    const map: Record<string, string> = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
    return map[char] ?? char;
  });
}

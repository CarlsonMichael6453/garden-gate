import raw from "../../assets/flowers/catalog.json";

export type Season = "spring" | "summer" | "autumn" | "winter" | "any";
export type FlowerSource = "shop" | "friend" | "hybrid";

export interface FlowerColors {
  petal: string;
  shade: string;
  center: string;
  centerShade: string;
  leaf: string;
  leafShade: string;
  stem: string;
  bud: string;
}

export interface FlowerDef {
  id: string;
  name: string;
  kind: string;
  season: Season;
  source: FlowerSource;
  friend?: string;
  parents?: string[];
  seedPrice: number;
  sellPrice: number;
  petals: number;
  blurb: string;
  colors: FlowerColors;
}

export const FLOWERS = raw.flowers as FlowerDef[];

const byId = new Map(FLOWERS.map((flower) => [flower.id, flower]));

export function flowerById(id: string | null | undefined): FlowerDef | undefined {
  if (!id) return undefined;
  return byId.get(id);
}

export function hybridFor(a: FlowerDef, b: FlowerDef): FlowerDef | undefined {
  return FLOWERS.find((flower) => {
    if (flower.source !== "hybrid" || !flower.parents || flower.parents.length !== 2) return false;
    const [p, q] = flower.parents;
    return (p === a.id && q === b.id) || (p === b.id && q === a.id);
  });
}

export const SEASON_LABEL: Record<Season, string> = {
  spring: "Spring",
  summer: "Summer",
  autumn: "Autumn",
  winter: "Winter",
  any: "Any season",
};

export interface AvatarOption {
  id: string;
  label: string;
  pack?: string;
  swatch?: string;
}

export const SKINS: AvatarOption[] = [
  { id: "porcelain", label: "Porcelain", swatch: "#f6e2d3" },
  { id: "warm", label: "Warm", swatch: "#e8c4a8" },
  { id: "tan", label: "Tan", swatch: "#d9a679" },
  { id: "golden", label: "Golden", swatch: "#c68642" },
  { id: "deep", label: "Deep", swatch: "#8d5524" },
  { id: "rich", label: "Rich", swatch: "#5c3317" },
];

export const HAIR_STYLES: AvatarOption[] = [
  { id: "short", label: "Short" },
  { id: "bob", label: "Bob" },
  { id: "waves", label: "Waves" },
  { id: "bun", label: "Bun" },
  { id: "braid", label: "Braid" },
];

export const HAIR_COLORS: AvatarOption[] = [
  { id: "ink", label: "Ink", swatch: "#2c3330" },
  { id: "brown", label: "Brown", swatch: "#6b442c" },
  { id: "auburn", label: "Auburn", swatch: "#8d3d2c" },
  { id: "honey", label: "Honey", swatch: "#c4923a" },
  { id: "black", label: "Black", swatch: "#1c1a18" },
  { id: "silver", label: "Silver", swatch: "#d5dbdf" },
  { id: "rose", label: "Rose", swatch: "#c46b84", pack: "kes-oil" },
];

export const OUTFITS: AvatarOption[] = [
  { id: "sage-jumper", label: "Sage jumper", swatch: "#7d9a78" },
  { id: "cream-set", label: "Cream set", swatch: "#f3eadc" },
  { id: "overalls", label: "Overalls", swatch: "#6f8eaa" },
  { id: "cardigan", label: "Cardigan", swatch: "#e0a898" },
  { id: "linen-dress", label: "Linen dress", swatch: "#e6d2b5" },
  { id: "painter-smock", label: "Painter smock", swatch: "#f7f4ef", pack: "kes-oil" },
];

export const HATS: AvatarOption[] = [
  { id: "none", label: "None" },
  { id: "straw", label: "Straw hat", swatch: "#e6c87a" },
  { id: "sunhat", label: "Sun hat", swatch: "#f3eadc" },
  { id: "beret", label: "Beret", swatch: "#8e5a6a" },
  { id: "bonnet", label: "Bonnet", swatch: "#f7f3ea" },
  { id: "painter-cap", label: "Painter cap", swatch: "#3f5c49", pack: "kes-oil" },
];

export const APRONS: AvatarOption[] = [
  { id: "none", label: "None" },
  { id: "apron-sage", label: "Sage apron", swatch: "#6d8f72" },
  { id: "apron-cream", label: "Cream apron", swatch: "#f4efe6" },
  { id: "gloves", label: "Gloves", swatch: "#e8c4a8" },
  { id: "apron-gloves", label: "Apron & gloves", swatch: "#c4a574" },
  { id: "apron-stitch", label: "Stitch apron", swatch: "#d9c4a4", pack: "addison-linen" },
];

export const BOOTS: AvatarOption[] = [
  { id: "bare", label: "Barefoot", swatch: "#e8c4a8" },
  { id: "ankle", label: "Ankle boots", swatch: "#6b4a32" },
  { id: "wellies", label: "Wellies", swatch: "#3f6b56" },
  { id: "clogs", label: "Clogs", swatch: "#d7b07a" },
];

export const ACCESSORIES: AvatarOption[] = [
  { id: "none", label: "None" },
  { id: "glasses", label: "Glasses" },
  { id: "scarf", label: "Scarf", swatch: "#c4785a" },
  { id: "beads", label: "Beads", swatch: "#e2b15a" },
  { id: "stripe-scarf", label: "Linen scarf", swatch: "#e6d2b5", pack: "addison-linen" },
  { id: "flower-crown", label: "Flower crown", swatch: "#e7a3c4", pack: "spring-companion" },
];

export const PETS: AvatarOption[] = [
  { id: "none", label: "No companion" },
  { id: "cat", label: "Orange cat", swatch: "#e0924a" },
  { id: "frog", label: "Frog", swatch: "#7ea868" },
  { id: "sparrow", label: "Sparrow", swatch: "#8d6a45" },
  { id: "bunny", label: "Bunny", swatch: "#f4efe6" },
  { id: "butterfly", label: "Butterfly", swatch: "#e7a3c4", pack: "spring-companion" },
];

export const AVATAR_GROUPS: { key: AvatarKey; label: string; options: AvatarOption[] }[] = [
  { key: "skin", label: "Skin", options: SKINS },
  { key: "hairStyle", label: "Hair", options: HAIR_STYLES },
  { key: "hairColor", label: "Hair color", options: HAIR_COLORS },
  { key: "outfit", label: "Outfit", options: OUTFITS },
  { key: "hat", label: "Hat", options: HATS },
  { key: "apron", label: "Apron & gloves", options: APRONS },
  { key: "boots", label: "Boots", options: BOOTS },
  { key: "accessory", label: "Accessory", options: ACCESSORIES },
  { key: "pet", label: "Companion", options: PETS },
];

export type AvatarKey =
  | "skin"
  | "hairStyle"
  | "hairColor"
  | "outfit"
  | "hat"
  | "apron"
  | "boots"
  | "accessory"
  | "pet";

export interface Avatar {
  skin: string;
  hairStyle: string;
  hairColor: string;
  outfit: string;
  hat: string;
  apron: string;
  boots: string;
  accessory: string;
  pet: string;
}

export const DEFAULT_AVATAR: Avatar = {
  skin: "warm",
  hairStyle: "waves",
  hairColor: "brown",
  outfit: "sage-jumper",
  hat: "straw",
  apron: "apron-sage",
  boots: "ankle",
  accessory: "none",
  pet: "none",
};

export type DecorSlot = "rug" | "seat" | "light" | "art" | "window" | "soft" | "sill";

export interface DecorDef {
  id: string;
  name: string;
  slot: DecorSlot;
  price: number;
  pack?: string;
  blurb: string;
}

export const DECOR: DecorDef[] = [
  { id: "braided-rug", name: "Braided rug", slot: "rug", price: 0, blurb: "A round rug for muddy boots." },
  { id: "wood-stool", name: "Wooden stool", slot: "seat", price: 0, blurb: "Something to sit on while you sort seeds." },
  { id: "clay-lamp", name: "Clay lamp", slot: "light", price: 28, blurb: "A warm pool of light." },
  { id: "bookshelf", name: "Low bookshelf", slot: "light", price: 60, blurb: "For pressed flowers and spare pots." },
  { id: "vase", name: "Flower vase", slot: "sill", price: 18, blurb: "A place for clipped blooms." },
  { id: "teacup", name: "Teacup", slot: "sill", price: 12, blurb: "Still warm, if you imagine it." },
  { id: "window-box", name: "Window box", slot: "sill", price: 22, blurb: "A little garden indoors." },
  { id: "curtain", name: "Linen curtain", slot: "window", price: 32, blurb: "Softens the afternoon." },
  { id: "wreath", name: "Door wreath", slot: "art", price: 24, blurb: "Hung inside, where the rain can't reach." },
  { id: "knitted-throw", name: "Knitted throw", slot: "soft", price: 26, blurb: "For the stool, or your knees." },
  { id: "kes-study", name: "Kes's study", slot: "art", price: 0, pack: "kes-oil", blurb: "A small oil study of the gate." },
  { id: "linen-chair", name: "Linen chair", slot: "seat", price: 0, pack: "addison-linen", blurb: "Addison's chair, in undyed linen." },
  { id: "candle-lamp", name: "Gate candle", slot: "light", price: 0, pack: "evening-gate", blurb: "The same glow as the lanterns outside." },
];

export const SLOT_LABEL: Record<DecorSlot, string> = {
  rug: "Floor",
  seat: "Seat",
  light: "Corner",
  art: "Wall",
  window: "Window",
  soft: "Throw",
  sill: "Sill",
};

export interface TrinketDef {
  id: string;
  name: string;
  price: number;
  blurb: string;
}

export const TRINKETS: TrinketDef[] = [
  { id: "ribbon", name: "Paint ribbon", price: 10, blurb: "A scrap of linen, the color of a brush rinse." },
  { id: "bird-bell", name: "Bird bell", price: 14, blurb: "A tiny bell the sparrows ignore." },
  { id: "wind-chime", name: "Wind chime", price: 16, blurb: "Soft notes when the gate moves." },
  { id: "lantern", name: "Lantern", price: 18, blurb: "For friends who come by at dusk." },
  { id: "wreath-charm", name: "Mini wreath", price: 12, blurb: "A wreath small enough to hang on the latch." },
];

export interface ShopPack {
  id: string;
  name: string;
  artist: string;
  cost: number;
  blurb: string;
  contents: string[];
  decor: string[];
  trinkets: string[];
}

export const PACKS: ShopPack[] = [
  {
    id: "kes-oil",
    name: "Oil-Light Kit",
    artist: "With Kes",
    cost: 3,
    blurb: "A painter's cap, a smock, rose-tinted hair, and a study of the gate. Looks only.",
    contents: ["Painter cap", "Painter smock", "Rose hair color", "Kes's study"],
    decor: ["kes-study"],
    trinkets: [],
  },
  {
    id: "addison-linen",
    name: "Linen Hour",
    artist: "With Addison",
    cost: 3,
    blurb: "Undyed linen for the cottage and the apron. Looks only.",
    contents: ["Stitch apron", "Linen scarf", "Linen chair"],
    decor: ["linen-chair"],
    trinkets: [],
  },
  {
    id: "spring-companion",
    name: "Spring Companion",
    artist: "Seasonal",
    cost: 2,
    blurb: "A butterfly and a flower crown. They do not change how anything grows.",
    contents: ["Butterfly companion", "Flower crown"],
    decor: [],
    trinkets: [],
  },
  {
    id: "evening-gate",
    name: "Evening Gate",
    artist: "Cottage",
    cost: 2,
    blurb: "A candle for the room and a lantern to hang for a friend.",
    contents: ["Gate candle", "Lantern trinket"],
    decor: ["candle-lamp"],
    trinkets: ["lantern"],
  },
];

export interface Phrase {
  id: string;
  text: string;
}

export const PHRASES: Phrase[] = [
  { id: "smile", text: "Your garden made me smile." },
  { id: "watered", text: "I watered while I was here." },
  { id: "seed", text: "I saved you a seed." },
  { id: "light", text: "The light looks lovely today." },
  { id: "thinking", text: "Thinking of you." },
  { id: "painting", text: "Your flowers are becoming a painting." },
  { id: "bench", text: "Come sit on the bench soon." },
  { id: "something", text: "I left a little something on the gate." },
];

export interface Emote {
  id: string;
  glyph: string;
  label: string;
}

export const EMOTES: Emote[] = [
  { id: "flower", glyph: "🌼", label: "Flower" },
  { id: "drop", glyph: "💧", label: "Drop" },
  { id: "spark", glyph: "✨", label: "Sparkle" },
  { id: "leaf", glyph: "🍃", label: "Leaf" },
  { id: "moon", glyph: "🌙", label: "Moon" },
  { id: "sun", glyph: "☀️", label: "Sun" },
  { id: "bee", glyph: "🐝", label: "Bee" },
  { id: "palette", glyph: "🎨", label: "Palette" },
];

export interface FriendDef {
  id: string;
  name: string;
  role: string;
  quote: string;
  signature: string;
  phraseId: string;
  emoteId: string;
  trinketId: string;
  avatar: Avatar;
}

export const FRIENDS: FriendDef[] = [
  {
    id: "kes",
    name: "Kes",
    role: "Paints the flowers",
    quote: "I left the sketch loose so the color can find it.",
    signature: "blush-camellia",
    phraseId: "painting",
    emoteId: "palette",
    trinketId: "ribbon",
    avatar: {
      skin: "porcelain",
      hairStyle: "bun",
      hairColor: "ink",
      outfit: "painter-smock",
      hat: "painter-cap",
      apron: "none",
      boots: "clogs",
      accessory: "none",
      pet: "none",
    },
  },
  {
    id: "wren",
    name: "Wren",
    role: "Out after dusk",
    quote: "Come by when it's quiet. The night flowers don't mind.",
    signature: "night-phlox",
    phraseId: "light",
    emoteId: "moon",
    trinketId: "lantern",
    avatar: {
      skin: "porcelain",
      hairStyle: "bob",
      hairColor: "silver",
      outfit: "linen-dress",
      hat: "none",
      apron: "none",
      boots: "ankle",
      accessory: "scarf",
      pet: "none",
    },
  },
  {
    id: "milo",
    name: "Milo",
    role: "Always brings buttercups",
    quote: "They looked like they wanted company, so I brought them over.",
    signature: "buttercup",
    phraseId: "smile",
    emoteId: "sun",
    trinketId: "wind-chime",
    avatar: {
      skin: "golden",
      hairStyle: "short",
      hairColor: "honey",
      outfit: "overalls",
      hat: "straw",
      apron: "none",
      boots: "wellies",
      accessory: "none",
      pet: "none",
    },
  },
];

export function friendById(id: string | undefined): FriendDef | undefined {
  return FRIENDS.find((friend) => friend.id === id);
}

export function phraseById(id: string): Phrase | undefined {
  return PHRASES.find((phrase) => phrase.id === id);
}

export function emoteById(id: string): Emote | undefined {
  return EMOTES.find((emote) => emote.id === id);
}

export function decorById(id: string): DecorDef | undefined {
  return DECOR.find((item) => item.id === id);
}

export function trinketById(id: string): TrinketDef | undefined {
  return TRINKETS.find((item) => item.id === id);
}

export function packById(id: string): ShopPack | undefined {
  return PACKS.find((pack) => pack.id === id);
}

export function optionUnlocked(ownedPacks: string[], option: AvatarOption): boolean {
  return !option.pack || ownedPacks.includes(option.pack);
}

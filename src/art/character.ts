import type { Avatar } from "../data/catalog";

const SKIN: Record<string, string> = {
  porcelain: "#f6e2d3",
  warm: "#e8c4a8",
  tan: "#d9a679",
  golden: "#c68642",
  deep: "#8d5524",
  rich: "#5c3317",
};

const HAIR: Record<string, string> = {
  ink: "#2c3330",
  brown: "#6b442c",
  auburn: "#8d3d2c",
  honey: "#c4923a",
  black: "#1c1a18",
  silver: "#d5dbdf",
  rose: "#c46b84",
};

const OUTFIT: Record<string, { main: string; second: string; kind: "dress" | "split" | "overalls" | "smock" }> = {
  "sage-jumper": { main: "#7d9a78", second: "#5f7d62", kind: "dress" },
  "cream-set": { main: "#f3eadc", second: "#cbb89a", kind: "split" },
  overalls: { main: "#6f8eaa", second: "#f3eadc", kind: "overalls" },
  cardigan: { main: "#e0a898", second: "#f6efe4", kind: "dress" },
  "linen-dress": { main: "#e6d2b5", second: "#d2b892", kind: "dress" },
  "painter-smock": { main: "#f7f4ef", second: "#c4785a", kind: "smock" },
};

function skinOf(avatar: Avatar): string {
  return SKIN[avatar.skin] ?? SKIN.warm;
}

function hairOf(avatar: Avatar): string {
  return HAIR[avatar.hairColor] ?? HAIR.brown;
}

function hairBack(style: string, color: string): string {
  if (style === "short") {
    return `<ellipse cx="70" cy="58" rx="30" ry="26" fill="${color}"/>`;
  }
  if (style === "bob" || style === "waves") {
    const waves =
      style === "waves"
        ? `<path d="M42 70 Q48 86 54 74 Q60 90 66 74 Q72 90 78 74 Q86 90 98 72" fill="${color}"/>`
        : "";
    return `<path d="M40 58 Q38 92 52 98 H88 Q104 90 100 56 Q90 34 70 34 Q50 34 40 58 Z" fill="${color}"/>${waves}`;
  }
  if (style === "bun") {
    return `<ellipse cx="70" cy="56" rx="30" ry="26" fill="${color}"/><circle cx="70" cy="24" r="12" fill="${color}"/>`;
  }
  if (style === "braid") {
    return `<ellipse cx="70" cy="56" rx="30" ry="24" fill="${color}"/><path d="M96 62 Q108 90 98 124" fill="none" stroke="${color}" stroke-width="8" stroke-linecap="round"/><circle cx="98" cy="128" r="4" fill="${color}"/>`;
  }
  return `<ellipse cx="70" cy="56" rx="30" ry="26" fill="${color}"/>`;
}

function hairFront(style: string, color: string): string {
  if (style === "waves") {
    return `<path d="M46 52 Q52 64 58 50 Q64 66 70 50 Q78 66 90 52" fill="none" stroke="${color}" stroke-width="4" stroke-linecap="round"/>`;
  }
  if (style === "bob") {
    return `<path d="M44 58 Q70 48 96 58" fill="none" stroke="${color}" stroke-width="5" stroke-linecap="round" opacity="0.35"/>`;
  }
  return "";
}

function outfit(avatar: Avatar): string {
  const spec = OUTFIT[avatar.outfit] ?? OUTFIT["sage-jumper"];
  if (spec.kind === "split") {
    return `<rect x="48" y="104" width="44" height="30" rx="10" fill="${spec.main}"/><rect x="52" y="128" width="16" height="40" rx="6" fill="${spec.second}"/><rect x="72" y="128" width="16" height="40" rx="6" fill="${spec.second}"/>`;
  }
  if (spec.kind === "overalls") {
    return `<rect x="50" y="108" width="40" height="18" rx="6" fill="${spec.second}"/><path d="M48 118 H92 L96 168 H76 L70 140 L64 168 H44 Z" fill="${spec.main}"/><rect x="58" y="124" width="6" height="16" rx="2" fill="${spec.second}"/><rect x="76" y="124" width="6" height="16" rx="2" fill="${spec.second}"/>`;
  }
  if (spec.kind === "smock") {
    return `<path d="M46 108 H94 L100 168 H40 Z" fill="${spec.main}" stroke="#e4d8c8" stroke-width="2"/><rect x="78" y="128" width="14" height="12" rx="2" fill="${spec.second}" opacity="0.85"/>`;
  }
  return `<path d="M46 106 H94 L102 170 H38 Z" fill="${spec.main}"/><path d="M46 106 H94 L90 120 H50 Z" fill="${spec.second}" opacity="0.45"/>`;
}

function apron(avatar: Avatar): string {
  const id = avatar.apron;
  if (id === "none" || id === "gloves") return "";
  const color = id === "apron-cream" || id === "apron-stitch" ? "#f7f3ea" : id === "apron-gloves" ? "#d7c4a4" : "#6d8f72";
  const stitch = id === "apron-stitch" ? `<path d="M58 128 H82 M58 136 H82" stroke="#c4785a" stroke-width="1.4"/>` : "";
  return `<path d="M54 112 H86 L90 162 H50 Z" fill="${color}" stroke="#cbb89a" stroke-width="1.2"/>${stitch}<rect x="66" y="130" width="10" height="8" rx="1" fill="#e7d3b0"/>`;
}

function gloves(avatar: Avatar, skin: string): string {
  const gloved = avatar.apron === "gloves" || avatar.apron === "apron-gloves" || avatar.apron === "apron-stitch";
  const color = gloved ? "#f4efe6" : skin;
  const stroke = gloved ? `stroke="#d9cbb8" stroke-width="1"` : "";
  return `<circle cx="40" cy="132" r="7" fill="${color}" ${stroke}/><circle cx="100" cy="132" r="7" fill="${color}" ${stroke}/>`;
}

function boots(avatar: Avatar, skin: string): string {
  if (avatar.boots === "bare") {
    return `<ellipse cx="58" cy="174" rx="10" ry="6" fill="${skin}"/><ellipse cx="82" cy="174" rx="10" ry="6" fill="${skin}"/>`;
  }
  const color = avatar.boots === "wellies" ? "#3f6b56" : avatar.boots === "clogs" ? "#d7b07a" : "#6b4a32";
  return `<ellipse cx="58" cy="174" rx="12" ry="7" fill="${color}"/><ellipse cx="82" cy="174" rx="12" ry="7" fill="${color}"/>`;
}

function hat(avatar: Avatar): string {
  if (avatar.hat === "none") return "";
  if (avatar.hat === "straw") {
    return `<ellipse cx="70" cy="40" rx="34" ry="8" fill="#e6c87a"/><ellipse cx="70" cy="32" rx="16" ry="12" fill="#f0d48a"/><rect x="54" y="30" width="32" height="4" fill="#c4a05a"/>`;
  }
  if (avatar.hat === "sunhat") {
    return `<ellipse cx="70" cy="42" rx="40" ry="9" fill="#f7f3ea"/><ellipse cx="70" cy="30" rx="18" ry="14" fill="#f3eadc"/><path d="M54 40 H86" stroke="#e7b7b0" stroke-width="3"/>`;
  }
  if (avatar.hat === "beret") {
    return `<ellipse cx="78" cy="30" rx="20" ry="10" fill="#8e5a6a" transform="rotate(-18 78 30)"/><circle cx="90" cy="26" r="3" fill="#2c3330"/>`;
  }
  if (avatar.hat === "bonnet") {
    return `<path d="M42 48 Q70 18 98 48 Q70 40 42 48 Z" fill="#f7f3ea" stroke="#e4d8c8"/><path d="M46 50 Q70 64 94 50" fill="none" stroke="#e7b7b0" stroke-width="2"/>`;
  }
  if (avatar.hat === "painter-cap") {
    return `<path d="M48 40 Q70 22 92 40 L96 46 H46 Z" fill="#3f5c49"/><rect x="46" y="44" width="52" height="6" rx="2" fill="#2f4638"/>`;
  }
  return "";
}

function accessory(avatar: Avatar): string {
  if (avatar.accessory === "glasses") {
    return `<circle cx="60" cy="64" r="7" fill="none" stroke="#2c3330" stroke-width="1.6"/><circle cx="80" cy="64" r="7" fill="none" stroke="#2c3330" stroke-width="1.6"/><path d="M67 64 H73" stroke="#2c3330" stroke-width="1.4"/>`;
  }
  if (avatar.accessory === "scarf" || avatar.accessory === "stripe-scarf") {
    const color = avatar.accessory === "stripe-scarf" ? "#e6d2b5" : "#c4785a";
    return `<path d="M52 96 Q70 108 88 96 L92 112 H80 L70 104 L60 114 H48 Z" fill="${color}"/>`;
  }
  if (avatar.accessory === "beads") {
    return `<circle cx="62" cy="112" r="2.2" fill="#e2b15a"/><circle cx="70" cy="114" r="2.2" fill="#f4efe6"/><circle cx="78" cy="112" r="2.2" fill="#e2b15a"/>`;
  }
  if (avatar.accessory === "flower-crown") {
    return `<circle cx="50" cy="40" r="4" fill="#e7a3c4"/><circle cx="62" cy="32" r="4" fill="#f0c14a"/><circle cx="76" cy="32" r="4" fill="#f7f3ea"/><circle cx="88" cy="40" r="4" fill="#d24b58"/>`;
  }
  return "";
}

export function characterSvg(avatar: Avatar, bust = false): string {
  const skin = skinOf(avatar);
  const hair = hairOf(avatar);
  const body = `
    <ellipse cx="70" cy="186" rx="28" ry="6" fill="#000" opacity="0.08"/>
    ${boots(avatar, skin)}
    ${outfit(avatar)}
    <rect x="36" y="112" width="10" height="28" rx="5" fill="${skin}"/>
    <rect x="94" y="112" width="10" height="28" rx="5" fill="${skin}"/>
    ${gloves(avatar, skin)}
    ${apron(avatar)}
    ${hairBack(avatar.hairStyle, hair)}
    <circle cx="70" cy="64" r="26" fill="${skin}"/>
    <ellipse cx="58" cy="72" rx="5" ry="3" fill="#e7a090" opacity="0.45"/>
    <ellipse cx="82" cy="72" rx="5" ry="3" fill="#e7a090" opacity="0.45"/>
    <circle cx="60" cy="64" r="2.1" fill="#2c3330"/>
    <circle cx="80" cy="64" r="2.1" fill="#2c3330"/>
    <path d="M64 76 Q70 80 76 76" fill="none" stroke="#8d4a42" stroke-width="1.4" stroke-linecap="round"/>
    ${hairFront(avatar.hairStyle, hair)}
    ${accessory(avatar)}
    ${hat(avatar)}
  `;
  const view = bust ? `viewBox="34 14 72 80"` : `viewBox="0 0 140 200"`;
  return `<svg xmlns="http://www.w3.org/2000/svg" ${view} class="avatar-svg" aria-hidden="true">${body}</svg>`;
}

export function petSvg(pet: string): string {
  if (pet === "cat") {
    return `<svg viewBox="0 0 70 50" class="pet-svg" aria-hidden="true"><ellipse cx="34" cy="36" rx="18" ry="10" fill="#e0924a"/><circle cx="48" cy="24" r="10" fill="#e0924a"/><path d="M40 16 L44 24 L36 22 Z" fill="#e0924a"/><path d="M52 14 L54 24 L46 20 Z" fill="#e0924a"/><circle cx="52" cy="23" r="1.3" fill="#2c3330"/><path d="M16 36 Q6 28 14 22" fill="none" stroke="#e0924a" stroke-width="3" stroke-linecap="round"/></svg>`;
  }
  if (pet === "frog") {
    return `<svg viewBox="0 0 64 40" class="pet-svg" aria-hidden="true"><ellipse cx="32" cy="26" rx="16" ry="10" fill="#7ea868"/><circle cx="22" cy="16" r="6" fill="#7ea868"/><circle cx="42" cy="16" r="6" fill="#7ea868"/><circle cx="22" cy="16" r="2" fill="#2c3330"/><circle cx="42" cy="16" r="2" fill="#2c3330"/></svg>`;
  }
  if (pet === "sparrow") {
    return `<svg viewBox="0 0 64 40" class="pet-svg" aria-hidden="true"><ellipse cx="30" cy="24" rx="14" ry="9" fill="#8d6a45"/><circle cx="44" cy="18" r="7" fill="#a67c52"/><path d="M50 18 L60 16 L50 22 Z" fill="#e2b15a"/><circle cx="46" cy="17" r="1.2" fill="#2c3330"/><path d="M18 20 Q8 10 16 16" fill="#6b4a32"/></svg>`;
  }
  if (pet === "bunny") {
    return `<svg viewBox="0 0 64 70" class="pet-svg" aria-hidden="true"><ellipse cx="24" cy="18" rx="6" ry="16" fill="#f7f3ea"/><ellipse cx="40" cy="18" rx="6" ry="16" fill="#f7f3ea"/><ellipse cx="32" cy="46" rx="16" ry="14" fill="#f7f3ea"/><circle cx="26" cy="44" r="1.6" fill="#2c3330"/><circle cx="38" cy="44" r="1.6" fill="#2c3330"/><ellipse cx="32" cy="50" rx="3" ry="2" fill="#e7b7b0"/></svg>`;
  }
  if (pet === "butterfly") {
    return `<svg viewBox="0 0 70 50" class="pet-svg" aria-hidden="true"><ellipse cx="24" cy="24" rx="14" ry="10" fill="#e7a3c4"/><ellipse cx="46" cy="24" rx="14" ry="10" fill="#f0c14a"/><ellipse cx="24" cy="34" rx="8" ry="6" fill="#d989b6"/><ellipse cx="46" cy="34" rx="8" ry="6" fill="#e2b15a"/><rect x="33" y="16" width="4" height="22" rx="2" fill="#2c3330"/></svg>`;
  }
  return "";
}

export function logoSvg(): string {
  return `<svg class="logo-mark" viewBox="0 0 64 64" aria-hidden="true">
    <circle cx="32" cy="32" r="30" fill="#6d8f72"/>
    <path d="M14 36 C18 22 30 18 36 26 C28 24 22 30 24 38 C28 34 34 36 36 42 C24 46 16 44 14 36 Z" fill="#f4efe6"/>
    <path d="M40 18 C46 22 44 30 40 32 C42 26 38 22 40 18 Z" fill="#e07a5f"/>
    <circle cx="30" cy="32" r="1.4" fill="#2c3330"/>
  </svg>`;
}

export function coinSvg(): string {
  return `<svg class="coin" viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="8" fill="#e2b15a"/><circle cx="10" cy="10" r="5" fill="none" stroke="#a8752a" stroke-width="1.2"/><text x="10" y="13" text-anchor="middle" font-size="8" fill="#6b4a20" font-family="Georgia, serif">c</text></svg>`;
}

export function tokenSvg(): string {
  return `<svg class="token" viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="8" fill="#e7b7b0"/><circle cx="10" cy="10" r="3" fill="#f7f3ea"/></svg>`;
}

export function weedSvg(): string {
  return `<svg class="weed" viewBox="0 0 80 36" aria-hidden="true">
    <path d="M10 32 Q16 14 14 8" fill="none" stroke="#5c6b52" stroke-width="2" stroke-linecap="round"/>
    <path d="M28 34 Q30 16 40 10" fill="none" stroke="#6d7d58" stroke-width="2"/>
    <path d="M52 32 Q48 18 58 12" fill="none" stroke="#5c6b52" stroke-width="2"/>
    <path d="M66 34 Q70 20 64 14" fill="none" stroke="#7d8a68" stroke-width="2"/>
  </svg>`;
}

export function trinketSvg(id: string): string {
  if (id === "ribbon") {
    return `<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M8 16 H32 L28 22 H12 Z" fill="#e07a5f"/><path d="M16 22 L12 36 L20 28 L28 36 L24 22" fill="#f0b7b0"/></svg>`;
  }
  if (id === "lantern") {
    return `<svg viewBox="0 0 40 40" aria-hidden="true"><rect x="14" y="10" width="12" height="16" rx="2" fill="#f6e7b8" stroke="#c4a574"/><path d="M20 8 V12" stroke="#8d6a45"/><rect x="16" y="26" width="8" height="4" fill="#6d8f72"/></svg>`;
  }
  if (id === "wind-chime") {
    return `<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M8 10 H32" stroke="#c4a574" stroke-width="2"/><path d="M14 10 V28 M20 10 V32 M26 10 V26" stroke="#e2b15a" stroke-width="2" stroke-linecap="round"/></svg>`;
  }
  if (id === "bird-bell") {
    return `<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M12 16 H28 L24 30 H16 Z" fill="#e2b15a"/><circle cx="20" cy="32" r="2" fill="#8d6a45"/><path d="M20 10 V16" stroke="#8d6a45"/></svg>`;
  }
  return `<svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="10" fill="none" stroke="#4f7a40" stroke-width="4"/><circle cx="14" cy="16" r="3" fill="#d24b58"/><circle cx="26" cy="18" r="3" fill="#f0c14a"/></svg>`;
}

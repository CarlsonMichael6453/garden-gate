const flowerFiles = import.meta.glob("../../assets/flowers/*.svg", {
  query: "?raw",
  import: "default",
  eager: true,
}) as Record<string, string>;

const propFiles = import.meta.glob("../../assets/props/*.svg", {
  query: "?raw",
  import: "default",
  eager: true,
}) as Record<string, string>;

function index(files: Record<string, string>): Map<string, string> {
  const map = new Map<string, string>();
  for (const [file, raw] of Object.entries(files)) {
    const id = file.split("/").pop()?.replace(/\.svg$/, "");
    if (id) map.set(id, raw);
  }
  return map;
}

const flowers = index(flowerFiles);
const props = index(propFiles);

export function flowerSvg(id: string): string {
  return flowers.get(id) ?? flowers.get("daisy") ?? "";
}

export function propSvg(id: string): string {
  return props.get(id) ?? "";
}

export const HAS_FLOWER_ART = flowers.size > 0;

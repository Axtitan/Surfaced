const ENTITIES: Record<string, string> = { amp: "&", quot: '"', "#39": "'", apos: "'", lt: "<", gt: ">", nbsp: " " };

/** Decodes the common HTML entities in one pass, so each is decoded once: "&amp;lt;" is the text "&lt;", not "<". */
export const decodeEntities = (s: string) => s.replace(/&(amp|quot|#39|apos|lt|gt|nbsp);/g, (_, name: string) => ENTITIES[name]);

import type { Destination } from "../src/lib/types";

export function cleanDestinations(raw: unknown): { source: string; syncedOn: string; destinations: Destination[] };

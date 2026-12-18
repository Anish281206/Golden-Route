import type { AvailabilityCategory, AvailabilityItem } from "./types";

const STORAGE_KEY = "carebridge.availability.v1";

const seedItems: AvailabilityItem[] = [];

function readItems(): AvailabilityItem[] {
  if (typeof window === "undefined") return seedItems;
  const stored = window.localStorage.getItem(STORAGE_KEY);
  if (!stored) {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(seedItems));
    return seedItems;
  }
  try {
    return JSON.parse(stored) as AvailabilityItem[];
  } catch {
    throw new Error("Saved availability could not be read. Clear this app's local storage and try again.");
  }
}

export const availabilityService = {
  async list(): Promise<AvailabilityItem[]> {
    return readItems();
  },

  async save(items: AvailabilityItem[]): Promise<void> {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  },

  createItem(category: AvailabilityCategory, name: string): AvailabilityItem {
    return {
      id: `availability-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      category,
      name,
      available: true,
      ...(category === "Wards & beds" ? { count: 0 } : {}),
    };
  },
};

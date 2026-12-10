import type { Story } from "../engine/types";
import { gardenStory } from "./garden";
import { jakeStory } from "./jake";
import { midnightStory } from "./midnight";
import { powersStory } from "./powers";
import { richestStory } from "./richest";

export const STORIES: Story[] = [midnightStory, richestStory, powersStory, gardenStory, jakeStory];

export const getStory = (id: string): Story => {
  const s = STORIES.find((x) => x.id === id);
  if (!s) throw new Error(`Unknown story ${id}`);
  return s;
};

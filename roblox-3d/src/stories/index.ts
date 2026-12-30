import { waitHereStory } from "./waithere";
import { tellMomStory } from "./tellmom";
import { permissionStory } from "./permission";
import { bumpStory } from "./bump";
import { shadowStory } from "./shadow";
import { dadWordsStory } from "./dadwords";
import { roomStory } from "./room";
import { dineStory } from "./dine";
import { madeOfMoneyStory } from "./madeofmoney";
import { turnAroundStory } from "./turnaround";
import { yourAgeStory } from "./yourage";
import { wordsStory } from "./words";
import { subscriptionStory } from "./subscription";
import { swapStory } from "./swap";
import { snitchStory } from "./snitch";
import { rewindStory } from "./rewind";
import { eggStory } from "./egg";
import { lemonadeStory } from "./lemonade";
import { touchStory } from "./touch";
import { fridgeStory } from "./fridge";
import type { Story } from "../engine/types";
import { bellsStory } from "./bells";
import { gardenStory } from "./garden";
import { momWordsStory } from "./momwords";
import { jakeStory } from "./jake";
import { midnightStory } from "./midnight";
import { chaseStory } from "./chase";
import { powersStory } from "./powers";
import { richestStory } from "./richest";
import { sunStory } from "./sun";
import { studioTestStory } from "./studiotest";

export const STORIES: Story[] = [chaseStory, waitHereStory, tellMomStory, permissionStory, midnightStory, richestStory, powersStory, gardenStory, jakeStory, studioTestStory, bellsStory, momWordsStory, sunStory, fridgeStory, swapStory, snitchStory, eggStory, rewindStory, lemonadeStory, touchStory, bumpStory, subscriptionStory, wordsStory, shadowStory, dadWordsStory, roomStory, dineStory, yourAgeStory, madeOfMoneyStory, turnAroundStory];

export const getStory = (id: string): Story => {
  const s = STORIES.find((x) => x.id === id);
  if (!s) throw new Error(`Unknown story ${id}`);
  return s;
};

import React from "react";
void React;
import { Composition, registerRoot } from "remotion";
import { StoryVideo } from "./engine/StoryVideo";
import { fpsOf, totalFrames } from "./engine/timing";
import { chaseStory as s } from "./stories/chase";
registerRoot(() => <Composition id="Chase" component={StoryVideo} width={1080} height={1920} fps={fpsOf(s)} durationInFrames={totalFrames(s)} defaultProps={{ storyId: s.id }} />);

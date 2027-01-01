import React from "react";
void React;
import { Composition, registerRoot } from "remotion";
import { StoryVideo } from "./engine/StoryVideo";
import { fpsOf, totalFrames } from "./engine/timing";
import { castleStory as s } from "./stories/castle";
registerRoot(() => <Composition id="Castle" component={StoryVideo} width={1080} height={1920} fps={fpsOf(s)} durationInFrames={totalFrames(s)} defaultProps={{ storyId: s.id }} />);

import React from "react";
import { Composition, Folder } from "remotion";
import { StoryVideo } from "./engine/StoryVideo";
import { FPS, fpsOf, totalFrames } from "./engine/timing";
import { STORIES } from "./stories";
import { VIKINGS_FPS, VIKINGS_SECONDS, VikingsVideo } from "./countryball/Vikings";
import { WW1_FPS, WW1_SECONDS, WW1Video } from "./countryball/WW1";

const W = 1080;
const H = 1920;

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="Test5s"
        component={StoryVideo}
        width={W}
        height={H}
        fps={FPS}
        durationInFrames={150}
        defaultProps={{ storyId: "Midnight" }}
      />
      <Folder name="Countryball">
        <Composition id="Vikings" component={VikingsVideo} width={W} height={H} fps={VIKINGS_FPS} durationInFrames={Math.ceil(VIKINGS_SECONDS * VIKINGS_FPS)} />
        <Composition id="WW1" component={WW1Video} width={W} height={H} fps={WW1_FPS} durationInFrames={Math.ceil(WW1_SECONDS * WW1_FPS)} />
      </Folder>
      <Folder name="Stories">
        {STORIES.map((s) => (
          <Composition
            key={s.id}
            id={s.id}
            component={StoryVideo}
            width={W}
            height={H}
            fps={fpsOf(s)}
            durationInFrames={totalFrames(s)}
            defaultProps={{ storyId: s.id }}
          />
        ))}
      </Folder>
    </>
  );
};

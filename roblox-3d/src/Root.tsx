import { SWEDEN_FPS, SWEDEN_SECONDS, SwedenVideo } from "./countryball/Sweden";
import { PRUSSIA_FPS, PRUSSIA_SECONDS, PrussiaVideo } from "./countryball/Prussia";
import { ARMADA_FPS, ARMADA_SECONDS, ArmadaVideo } from "./countryball/Armada";
import { PropLab } from "./countryball/PropLab";
import React from "react";
import { Composition, Folder } from "remotion";
import { StoryVideo } from "./engine/StoryVideo";
import { FPS, fpsOf, totalFrames } from "./engine/timing";
import { STORIES } from "./stories";
import { VIKINGS_FPS, VIKINGS_SECONDS, VikingsVideo } from "./countryball/Vikings";
import { WW1_FPS, WW1_SECONDS, WW1Video } from "./countryball/WW1";
import { OTTOMAN_FPS, OTTOMAN_SECONDS, OttomanVideo } from "./countryball/Ottoman";
import { NAPOLEON_FPS, NAPOLEON_SECONDS, NapoleonVideo } from "./countryball/Napoleon";
import { MONGOL_FPS, MONGOL_SECONDS, MongolVideo } from "./countryball/Mongol";
import { CARTHAGE_FPS, CARTHAGE_SECONDS, CarthageVideo } from "./countryball/Carthage";
import { WEST_FPS, WEST_FRAMES, WestVideo } from "./countryball/West";
import { CATS_FPS, CATS_FRAMES, CatsVideo } from "./countryball/Cats";
import { WW2_FPS, WW2_SECONDS, WW2Video } from "./countryball/WW2";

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
        <Composition id="PropLab" component={PropLab} width={W} height={H} fps={30} durationInFrames={90} />
        <Composition id="Vikings" component={VikingsVideo} width={W} height={H} fps={VIKINGS_FPS} durationInFrames={Math.ceil(VIKINGS_SECONDS * VIKINGS_FPS)} />
        <Composition id="WW1" component={WW1Video} width={W} height={H} fps={WW1_FPS} durationInFrames={Math.ceil(WW1_SECONDS * WW1_FPS)} />
        <Composition id="Ottoman" component={OttomanVideo} width={W} height={H} fps={OTTOMAN_FPS} durationInFrames={Math.ceil(OTTOMAN_SECONDS * OTTOMAN_FPS)} />
        <Composition id="Napoleon" component={NapoleonVideo} width={W} height={H} fps={NAPOLEON_FPS} durationInFrames={Math.ceil(NAPOLEON_SECONDS * NAPOLEON_FPS)} />
        <Composition id="Mongol" component={MongolVideo} width={W} height={H} fps={MONGOL_FPS} durationInFrames={Math.ceil(MONGOL_SECONDS * MONGOL_FPS)} />
        <Composition id="Carthage" component={CarthageVideo} width={W} height={H} fps={CARTHAGE_FPS} durationInFrames={Math.ceil(CARTHAGE_SECONDS * CARTHAGE_FPS)} />
        <Composition id="Sweden" component={SwedenVideo} width={W} height={H} fps={SWEDEN_FPS} durationInFrames={Math.ceil(SWEDEN_SECONDS * SWEDEN_FPS)} />
        <Composition id="Prussia" component={PrussiaVideo} width={W} height={H} fps={PRUSSIA_FPS} durationInFrames={Math.ceil(PRUSSIA_SECONDS * PRUSSIA_FPS)} />
        <Composition id="Armada" component={ArmadaVideo} width={W} height={H} fps={ARMADA_FPS} durationInFrames={Math.ceil(ARMADA_SECONDS * ARMADA_FPS)} />
        <Composition id="Cats" component={CatsVideo} width={W} height={H} fps={CATS_FPS} durationInFrames={CATS_FRAMES} />
        <Composition id="West" component={WestVideo} width={W} height={H} fps={WEST_FPS} durationInFrames={WEST_FRAMES} />
        <Composition id="WW2" component={WW2Video} width={W} height={H} fps={WW2_FPS} durationInFrames={Math.ceil(WW2_SECONDS * WW2_FPS)} />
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

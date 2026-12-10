import { Audio } from "@remotion/media";
import {
  AbsoluteFill,
  Easing,
  Img,
  interpolate,
  Sequence,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { Captions } from "./Captions";
import type { ShortProps } from "./types";

const BACKGROUNDS = ["#1b2a3a", "#3a1b24", "#1f3a1b", "#3a321b"];

export const Short: React.FC<ShortProps> = ({
  voiceover,
  captions,
  scenes,
}) => {
  const { fps, durationInFrames } = useVideoConfig();

  return (
    <AbsoluteFill style={{ backgroundColor: "black" }}>
      {scenes.map((scene, i) => {
        const from = Math.round(scene.startSeconds * fps);
        const next = scenes[i + 1];
        const end = next ? Math.round(next.startSeconds * fps) : durationInFrames;
        return (
          <Sequence
            key={i}
            name={`Scene ${i + 1}`}
            from={from}
            durationInFrames={Math.max(1, end - from)}
          >
            <SceneImage image={scene.image} index={i} />
          </Sequence>
        );
      })}
      <Captions captions={captions} />
      {voiceover ? <Audio src={staticFile(voiceover)} /> : null}
    </AbsoluteFill>
  );
};

/** Full-bleed image with a slow push-in, alternating direction per scene. */
const SceneImage: React.FC<{ image: string; index: number }> = ({
  image,
  index,
}) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const zoomIn = index % 2 === 0;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: BACKGROUNDS[index % BACKGROUNDS.length],
        scale: interpolate(
          frame,
          [0, durationInFrames],
          zoomIn ? [1, 1.12] : [1.12, 1],
          { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
        ),
        opacity: interpolate(frame, [0, 4], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: Easing.bezier(0.16, 1, 0.3, 1),
        }),
      }}
    >
      {image ? (
        <Img
          src={staticFile(image)}
          style={{ width: "100%", height: "100%", objectFit: "cover" }}
        />
      ) : null}
    </AbsoluteFill>
  );
};

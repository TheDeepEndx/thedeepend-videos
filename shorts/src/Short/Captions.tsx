import type { Caption } from "@remotion/captions";
import {
  AbsoluteFill,
  Easing,
  interpolate,
  Sequence,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

/** One word at a time, big and centred in the lower third. */
export const Captions: React.FC<{ captions: Caption[] }> = ({ captions }) => {
  const { fps } = useVideoConfig();

  return (
    <AbsoluteFill name="Captions">
      {captions.map((caption, i) => {
        const next = captions[i + 1];
        const from = Math.round((caption.startMs / 1000) * fps);
        const end = Math.round(
          ((next ? next.startMs : caption.endMs) / 1000) * fps,
        );
        const durationInFrames = Math.max(1, end - from);
        return (
          <Sequence
            key={`${caption.startMs}-${i}`}
            name={caption.text.trim()}
            from={from}
            durationInFrames={durationInFrames}
          >
            <Word text={caption.text.trim()} />
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};

const Word: React.FC<{ text: string }> = ({ text }) => {
  const frame = useCurrentFrame();

  return (
    <AbsoluteFill
      style={{
        justifyContent: "flex-end",
        alignItems: "center",
        paddingBottom: 560,
      }}
    >
      <div
        style={{
          fontFamily: "Arial Black, Arial, Helvetica, sans-serif",
          fontWeight: 900,
          fontSize: 124,
          color: "white",
          textTransform: "uppercase",
          textAlign: "center",
          padding: "0 80px",
          WebkitTextStroke: "10px black",
          paintOrder: "stroke fill",
          textShadow: "0 8px 0 rgba(0,0,0,0.6)",
          scale: interpolate(frame, [0, 4], [0.8, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: Easing.bezier(0.16, 1, 0.3, 1),
          }),
        }}
      >
        {text}
      </div>
    </AbsoluteFill>
  );
};

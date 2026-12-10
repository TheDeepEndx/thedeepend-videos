import { CalculateMetadataFunction, Composition } from "remotion";
import { Short } from "./Short/Short";
import type { ShortProps } from "./Short/types";
import demo from "../public/demo/short.json";

const FPS = 30;

// Length follows the last caption, plus a short tail.
const calculateMetadata: CalculateMetadataFunction<ShortProps> = ({
  props,
}) => {
  const lastMs = props.captions.reduce((max, c) => Math.max(max, c.endMs), 0);
  return {
    durationInFrames: Math.max(
      FPS,
      Math.ceil((lastMs / 1000 + props.tailSeconds) * FPS),
    ),
  };
};

export const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id="Short"
      component={Short}
      durationInFrames={FPS * 10}
      fps={FPS}
      width={1080}
      height={1920}
      defaultProps={demo as ShortProps}
      calculateMetadata={calculateMetadata}
    />
  );
};

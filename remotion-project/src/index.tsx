import { Composition, registerRoot } from "remotion";
import { TechVoiceoverComposition } from "./components/TechVoiceoverComposition";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="TechVoiceover"
        component={TechVoiceoverComposition}
        durationInFrames={30 * 30}
        fps={30}
        width={1920}
        height={1080}
      />
    </>
  );
};

registerRoot(RemotionRoot);
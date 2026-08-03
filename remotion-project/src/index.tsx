import { Composition, registerRoot } from "remotion";
import { TechVoiceoverComposition } from "./components/TechVoiceoverComposition";
import { BabyTechComposition } from "./components/BabyTechComposition";
import { BrainTechComposition } from "./components/BrainTechComposition";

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
      <Composition
        id="BabyTech"
        component={BabyTechComposition}
        durationInFrames={30 * 30}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="BrainTech"
        component={BrainTechComposition}
        durationInFrames={Math.ceil(77.485 * 30)}
        fps={30}
        width={1920}
        height={1080}
      />
    </>
  );
};

registerRoot(RemotionRoot);

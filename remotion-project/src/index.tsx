import React from "react";
import { Composition, registerRoot } from "remotion";
import { TechVoiceoverComposition } from "./components/TechVoiceoverComposition";
import { BabyTechComposition } from "./components/BabyTechComposition";
import { BrainTechComposition } from "./components/BrainTechComposition";
import { AITech2Composition } from "./components/AITech2Composition";
import { AITechHybridComposition } from "./components/AITechHybridComposition";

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
      <Composition
        id="AITech2"
        component={AITech2Composition}
        durationInFrames={Math.ceil(49.6 * 30)}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="AITechHybrid"
        component={AITechHybridComposition}
        durationInFrames={Math.ceil(49.6 * 30)}
        fps={30}
        width={1920}
        height={1080}
      />
    </>
  );
};

registerRoot(RemotionRoot);

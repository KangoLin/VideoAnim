import { Composition } from "remotion";
import { VoiceoverComposition } from "./components/VoiceoverComposition";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="Voiceover"
        component={VoiceoverComposition}
        durationInFrames={60 * 30}
        fps={30}
        width={1920}
        height={1080}
      />
    </>
  );
};
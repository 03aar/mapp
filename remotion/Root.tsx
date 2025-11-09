import { Composition } from 'remotion';
import { SceneComposition } from './SceneComposition';
import { Scene } from '@/lib/types';

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="Scene"
        component={SceneComposition}
        durationInFrames={300}
        fps={30}
        width={1920}
        height={1080}
        defaultProps={{
          scene: {
            title: "Example Scene",
            entities: [],
            arrows: [],
            beats: []
          } as Scene
        }}
      />
    </>
  );
};

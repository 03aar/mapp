import { create } from 'zustand';
import { Scene, Entity } from './types';

interface SceneStore {
  scene: Scene | null;
  isGenerating: boolean;
  isPlaying: boolean;
  currentBeat: number;
  showDSL: boolean;
  isExporting: boolean;

  setScene: (scene: Scene | null) => void;
  setIsGenerating: (isGenerating: boolean) => void;
  setIsPlaying: (isPlaying: boolean) => void;
  setCurrentBeat: (beat: number) => void;
  setShowDSL: (show: boolean) => void;
  setIsExporting: (isExporting: boolean) => void;
  updateEntity: (id: string, updates: Partial<Entity>) => void;
  addEntity: (entity: Entity) => void;
  removeEntity: (id: string) => void;
  reset: () => void;
}

export const useSceneStore = create<SceneStore>((set) => ({
  scene: null,
  isGenerating: false,
  isPlaying: false,
  currentBeat: 0,
  showDSL: false,
  isExporting: false,

  setScene: (scene) => set({ scene }),
  setIsGenerating: (isGenerating) => set({ isGenerating }),
  setIsPlaying: (isPlaying) => set({ isPlaying }),
  setCurrentBeat: (currentBeat) => set({ currentBeat }),
  setShowDSL: (showDSL) => set({ showDSL }),
  setIsExporting: (isExporting) => set({ isExporting }),

  updateEntity: (id, updates) => set((state) => {
    if (!state.scene) return state;
    return {
      scene: {
        ...state.scene,
        entities: state.scene.entities.map(e =>
          e.id === id ? { ...e, ...updates } : e
        )
      }
    };
  }),

  addEntity: (entity) => set((state) => {
    if (!state.scene) return state;
    return {
      scene: {
        ...state.scene,
        entities: [...state.scene.entities, entity]
      }
    };
  }),

  removeEntity: (id) => set((state) => {
    if (!state.scene) return state;
    return {
      scene: {
        ...state.scene,
        entities: state.scene.entities.filter(e => e.id !== id),
        arrows: state.scene.arrows.filter(a => a.from !== id && a.to !== id)
      }
    };
  }),

  reset: () => set({
    scene: null,
    isGenerating: false,
    isPlaying: false,
    currentBeat: 0,
    showDSL: false,
    isExporting: false
  })
}));

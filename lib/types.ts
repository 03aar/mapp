export interface Entity {
  id: string;
  label: string;
  emoji: string;
  x: number;
  y: number;
}

export interface Arrow {
  from: string;
  to: string;
  label: string;
}

export interface Beat {
  duration: number;
  show: string[];
  animate?: string;
  narration: string;
}

export interface Scene {
  title: string;
  entities: Entity[];
  arrows: Arrow[];
  beats: Beat[];
}

export interface GenerateSceneRequest {
  prompt: string;
}

export interface GenerateSceneResponse {
  scene: Scene;
  error?: string;
}

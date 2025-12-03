export enum AppMode {
  EXPLORE = 'EXPLORE',
  TECH_SPECS = 'TECH_SPECS',
}

export interface HotspotData {
  id: string;
  position: [number, number, number];
  title: string;
  description: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  isAudio?: boolean;
}

export interface SystemState {
  exploded: boolean;
  selectedHotspot: string | null;
  chatOpen: boolean;
}

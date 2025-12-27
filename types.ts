
export type ArtisticStyle = 
  | 'Cinematic Photorealistic'
  | 'Anime'
  | 'Cinematic'
  | 'Surreal'
  | 'Watercolor'
  | 'Moebius'
  | 'Hyper-realistic';

export type AspectRatio = '16:9' | '9:16';

export interface VideoGenerationParams {
  description: string;
  style: ArtisticStyle;
  aspectRatio: AspectRatio;
}

export interface GeneratedVideo {
  id: string;
  url: string;
  prompt: string;
  style: ArtisticStyle;
  aspectRatio: AspectRatio;
  timestamp: number;
}

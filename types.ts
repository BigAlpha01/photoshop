export interface StyleOption {
  id: string;
  name: string;
  description: string;
  prompt: string;
  icon: string;
}

export interface GenerationResult {
  imageUrl: string;
  timestamp: number;
}

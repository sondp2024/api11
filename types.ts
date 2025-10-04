export enum Resolution {
  STANDARD = 'Chuẩn',
  TWO_K = '2K',
  FOUR_K = '4K',
}

export interface GenerationOptions {
  characterDescription: string;
  backgroundContext: string;
  removeBackground: boolean;
  faceReference: boolean;
  resolution: Resolution;
  images: { file: File; preview: string }[];
  backgroundImage: { file: File; preview: string } | null;
}
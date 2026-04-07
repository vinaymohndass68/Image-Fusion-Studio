
export interface UploadedImage {
  data: string;
  mimeType: string;
}

export interface HistoryItem {
  id: string;
  timestamp: number;
  prompt: string;
  imageData: string;
}

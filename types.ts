export interface DetectedTechnique {
  technique: string;
  likelihood: 'High' | 'Medium' | 'Low';
  evidence: string;
  location?: string;
}

export interface AnalysisResult {
  isDeepfake: boolean;
  confidenceScore: number;
  analysisSummary: string;
  detectedTechniques: DetectedTechnique[];
}

export interface WatermarkOptions {
    opacity: number;
    size: 'Small' | 'Medium' | 'Large';
    placement: 'Tiled' | 'Center' | 'Top-Left' | 'Top-Right' | 'Bottom-Left' | 'Bottom-Right';
    style: 'Icon & Text' | 'Icon Only' | 'Text Only';
    customText: string;
    color: 'White' | 'Black';
}

export interface DetectionHistoryItem {
    id: string;
    timestamp: number;
    thumbnail: string; // base64 data URL
    fileName: string;
    result: AnalysisResult;
}

export interface WatermarkHistoryItem {
    id: string;
    timestamp: number;
    originalImage: string; // base64 data URL
    watermarkedImage: string; // base64 data URL
    fileName: string;
    settings: WatermarkOptions;
}
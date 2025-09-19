import { AnalysisResult, WatermarkOptions, DetectionHistoryItem, WatermarkHistoryItem } from '../types';

const DETECTION_HISTORY_KEY = 'aegis_detection_history';
const WATERMARK_HISTORY_KEY = 'aegis_watermark_history';

// Helper to safely get items from localStorage
function getHistory<T>(key: string): T[] {
    try {
        const items = localStorage.getItem(key);
        return items ? JSON.parse(items) : [];
    } catch (error) {
        console.error(`Error reading history from localStorage for key ${key}:`, error);
        return [];
    }
}

// Helper to safely set items in localStorage
function setHistory<T>(key:string, items: T[]): void {
    try {
        localStorage.setItem(key, JSON.stringify(items));
    } catch (error) {
        console.error(`Error saving history to localStorage for key ${key}:`, error);
    }
}

// Detection History
export function getDetectionHistory(): DetectionHistoryItem[] {
    return getHistory<DetectionHistoryItem>(DETECTION_HISTORY_KEY).sort((a, b) => b.timestamp - a.timestamp);
}

export function addDetectionHistory(item: Omit<DetectionHistoryItem, 'id' | 'timestamp'>): void {
    const history = getHistory<DetectionHistoryItem>(DETECTION_HISTORY_KEY);
    const newItem: DetectionHistoryItem = {
        ...item,
        id: Date.now().toString(),
        timestamp: Date.now(),
    };
    // Keep history from getting too large, e.g., max 50 items
    const updatedHistory = [newItem, ...history].slice(0, 50);
    setHistory(DETECTION_HISTORY_KEY, updatedHistory);
}

export function clearDetectionHistory(): void {
    setHistory(DETECTION_HISTORY_KEY, []);
}

// Watermark History
export function getWatermarkHistory(): WatermarkHistoryItem[] {
    return getHistory<WatermarkHistoryItem>(WATERMARK_HISTORY_KEY).sort((a, b) => b.timestamp - a.timestamp);
}

export function addWatermarkHistory(item: Omit<WatermarkHistoryItem, 'id' | 'timestamp'>): void {
    const history = getHistory<WatermarkHistoryItem>(WATERMARK_HISTORY_KEY);
    const newItem: WatermarkHistoryItem = {
        ...item,
        id: Date.now().toString(),
        timestamp: Date.now(),
    };
    const updatedHistory = [newItem, ...history].slice(0, 50);
    setHistory(WATERMARK_HISTORY_KEY, updatedHistory);
}

export function clearWatermarkHistory(): void {
    setHistory(WATERMARK_HISTORY_KEY, []);
}

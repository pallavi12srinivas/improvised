import React, { useState, useEffect } from 'react';
import { getDetectionHistory, clearDetectionHistory, getWatermarkHistory, clearWatermarkHistory } from '../services/historyService';
import { DetectionHistoryItem, WatermarkHistoryItem } from '../types';
import { ResultsDisplay } from './ResultsDisplay';
import { Trash2, X, Eye, ShieldAlert, ShieldCheck, Settings } from 'lucide-react';

type HistoryView = 'detection' | 'watermark';

const DetectionHistoryCard: React.FC<{ item: DetectionHistoryItem, onSelect: () => void }> = ({ item, onSelect }) => {
    const isDeepfake = item.result.confidenceScore > 50;
    return (
      <div className="flex items-center gap-4 p-4 bg-brand-dark-secondary rounded-lg border border-brand-light/10 hover:border-brand-accent/50 transition-colors">
        <img src={item.thumbnail} alt="thumbnail" className="w-20 h-20 object-cover rounded-md bg-brand-dark"/>
        <div className="flex-1 overflow-hidden">
          <p className="font-mono text-xs text-brand-light/50">{new Date(item.timestamp).toLocaleString()}</p>
          <p className="font-bold text-brand-light truncate">{item.fileName}</p>
          <div className={`flex items-center gap-2 text-sm font-semibold ${isDeepfake ? 'text-brand-danger' : 'text-brand-safe'}`}>
            {isDeepfake ? <ShieldAlert size={16}/> : <ShieldCheck size={16}/>}
            {isDeepfake ? 'Likely Deepfake' : 'Likely Authentic'} ({item.result.confidenceScore}%)
          </div>
        </div>
        <button onClick={onSelect} className="p-2 rounded-full hover:bg-brand-light/10 text-brand-light/70 hover:text-brand-accent" aria-label="View Details">
          <Eye size={20} />
        </button>
      </div>
    );
};

const WatermarkHistoryCard: React.FC<{ item: WatermarkHistoryItem, onSelect: () => void }> = ({ item, onSelect }) => (
    <div className="flex items-center gap-4 p-4 bg-brand-dark-secondary rounded-lg border border-brand-light/10 hover:border-brand-accent/50 transition-colors">
      <div className="flex -space-x-8">
          <img src={item.originalImage} alt="original" className="w-20 h-20 object-cover rounded-md bg-brand-dark border-2 border-brand-dark-secondary"/>
          <img src={item.watermarkedImage} alt="watermarked" className="w-20 h-20 object-cover rounded-md bg-brand-dark border-2 border-brand-dark-secondary"/>
      </div>
      <div className="flex-1 overflow-hidden">
        <p className="font-mono text-xs text-brand-light/50">{new Date(item.timestamp).toLocaleString()}</p>
        <p className="font-bold text-brand-light truncate">{item.fileName}</p>
        <p className="text-sm text-brand-light/70">Watermark applied</p>
      </div>
      <button onClick={onSelect} className="p-2 rounded-full hover:bg-brand-light/10 text-brand-light/70 hover:text-brand-accent" aria-label="View Details">
        <Eye size={20} />
      </button>
    </div>
);

const HistoryModal: React.FC<{ item: DetectionHistoryItem | WatermarkHistoryItem, onClose: () => void }> = ({ item, onClose }) => {
    const isDetectionItem = 'result' in item;

    return (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center p-4 z-50 animate-fade-in" onClick={onClose}>
            <div className="bg-brand-dark w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-xl border border-brand-light/20 shadow-lg relative" onClick={(e) => e.stopPropagation()}>
                <button onClick={onClose} className="absolute top-4 right-4 p-2 rounded-full bg-brand-dark-secondary hover:bg-brand-light/10 text-brand-light/70 hover:text-brand-light z-10" aria-label="Close modal">
                    <X size={24} />
                </button>

                {isDetectionItem ? (
                    <div className="p-2 sm:p-4 md:p-6">
                        <h3 className="text-xl font-bold text-brand-accent mb-4 pr-12">Analysis Report for <span className="font-mono text-brand-light">{item.fileName}</span></h3>
                        <ResultsDisplay result={(item as DetectionHistoryItem).result} />
                    </div>
                ) : (
                    <div className="p-2 sm:p-4 md:p-6 space-y-6">
                        <h3 className="text-xl font-bold text-brand-accent pr-12">Watermark Details for <span className="font-mono text-brand-light">{item.fileName}</span></h3>
                        <div className="flex flex-col md:flex-row gap-4">
                            <div className="flex-1">
                                <h4 className="font-bold text-brand-light/80 mb-2">Original</h4>
                                <img src={(item as WatermarkHistoryItem).originalImage} className="rounded-lg w-full"/>
                            </div>
                            <div className="flex-1">
                                <h4 className="font-bold text-brand-light/80 mb-2">Watermarked</h4>
                                <img src={(item as WatermarkHistoryItem).watermarkedImage} className="rounded-lg w-full"/>
                            </div>
                        </div>
                        <div>
                            <h4 className="font-bold text-brand-light/80 mb-2 flex items-center gap-2"><Settings size={18}/>Settings Used</h4>
                            <div className="grid grid-cols-2 md:grid-cols-3 gap-4 p-4 bg-brand-dark-secondary rounded-lg font-mono text-sm">
                                <p><strong className="text-brand-light/70 font-sans">Style:</strong> {(item as WatermarkHistoryItem).settings.style}</p>
                                {(item as WatermarkHistoryItem).settings.style !== 'Icon Only' && <p><strong className="text-brand-light/70 font-sans">Text:</strong> {(item as WatermarkHistoryItem).settings.customText}</p>}
                                <p><strong className="text-brand-light/70 font-sans">Color:</strong> {(item as WatermarkHistoryItem).settings.color}</p>
                                <p><strong className="text-brand-light/70 font-sans">Placement:</strong> {(item as WatermarkHistoryItem).settings.placement}</p>
                                <p><strong className="text-brand-light/70 font-sans">Size:</strong> {(item as WatermarkHistoryItem).settings.size}</p>
                                <p><strong className="text-brand-light/70 font-sans">Opacity:</strong> {(item as WatermarkHistoryItem).settings.opacity}%</p>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}

export const History: React.FC = () => {
    const [view, setView] = useState<HistoryView>('detection');
    const [detectionHistory, setDetectionHistory] = useState<DetectionHistoryItem[]>([]);
    const [watermarkHistory, setWatermarkHistory] = useState<WatermarkHistoryItem[]>([]);
    const [selectedItem, setSelectedItem] = useState<DetectionHistoryItem | WatermarkHistoryItem | null>(null);

    const loadHistory = () => {
        setDetectionHistory(getDetectionHistory());
        setWatermarkHistory(getWatermarkHistory());
    };

    useEffect(() => {
        loadHistory();
    }, []);

    const handleClearHistory = (type: HistoryView) => {
        if (window.confirm(`Are you sure you want to clear all ${type} history? This action cannot be undone.`)) {
            if (type === 'detection') {
                clearDetectionHistory();
            } else {
                clearWatermarkHistory();
            }
            loadHistory();
        }
    };

    const renderEmptyState = (type: string) => (
        <div className="text-center p-12 bg-brand-dark-secondary/50 rounded-lg">
            <p className="text-brand-light/60">No {type} history found.</p>
            <p className="text-sm text-brand-light/40 mt-2">Perform some analyses or generate watermarks to see them here.</p>
        </div>
    );

    return (
        <div className="space-y-8">
            <div>
                <h2 className="text-2xl font-bold text-brand-light">Activity History</h2>
                <p className="text-brand-light/60 mt-1">Review your past analyses and watermarking operations.</p>
            </div>

            <div className="flex border-b border-brand-light/10">
                <button onClick={() => setView('detection')} className={`px-4 py-2 font-semibold transition-colors ${view === 'detection' ? 'text-brand-accent border-b-2 border-brand-accent' : 'text-brand-light/70 hover:text-brand-light'}`}>
                    Detection History ({detectionHistory.length})
                </button>
                <button onClick={() => setView('watermark')} className={`px-4 py-2 font-semibold transition-colors ${view === 'watermark' ? 'text-brand-accent border-b-2 border-brand-accent' : 'text-brand-light/70 hover:text-brand-light'}`}>
                    Watermark History ({watermarkHistory.length})
                </button>
            </div>
            
            {view === 'detection' && (
                <div className="space-y-4">
                    <div className="flex justify-end">
                        <button onClick={() => handleClearHistory('detection')} disabled={detectionHistory.length === 0} className="flex items-center gap-2 text-sm text-brand-danger/80 hover:text-brand-danger disabled:opacity-50 disabled:cursor-not-allowed transition-colors">
                            <Trash2 size={16} /> Clear Detection History
                        </button>
                    </div>
                    {detectionHistory.length > 0 ? detectionHistory.map(item => (
                       <DetectionHistoryCard key={item.id} item={item} onSelect={() => setSelectedItem(item)} />
                    )) : renderEmptyState('detection')}
                </div>
            )}

            {view === 'watermark' && (
                <div className="space-y-4">
                     <div className="flex justify-end">
                        <button onClick={() => handleClearHistory('watermark')} disabled={watermarkHistory.length === 0} className="flex items-center gap-2 text-sm text-brand-danger/80 hover:text-brand-danger disabled:opacity-50 disabled:cursor-not-allowed transition-colors">
                            <Trash2 size={16} /> Clear Watermark History
                        </button>
                    </div>
                    {watermarkHistory.length > 0 ? watermarkHistory.map(item => (
                       <WatermarkHistoryCard key={item.id} item={item} onSelect={() => setSelectedItem(item)} />
                    )) : renderEmptyState('watermark')}
                </div>
            )}

            {selectedItem && (
                 <HistoryModal item={selectedItem} onClose={() => setSelectedItem(null)} />
            )}
        </div>
    );
};
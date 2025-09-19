import React, { useState, useCallback } from 'react';
import { FileUpload } from './FileUpload';
import { applyWatermark } from '../services/geminiService';
import { addWatermarkHistory } from '../services/historyService';
import { RefreshCw, Settings } from 'lucide-react';
import { WatermarkOptions } from '../types';

type WatermarkState = 'idle' | 'processing' | 'complete' | 'error';
type WatermarkSize = 'Small' | 'Medium' | 'Large';
type WatermarkPlacement = 'Tiled' | 'Center' | 'Top-Left' | 'Top-Right' | 'Bottom-Left' | 'Bottom-Right';
type WatermarkStyle = 'Icon & Text' | 'Icon Only' | 'Text Only';
type WatermarkColor = 'White' | 'Black';

export const WatermarkTool: React.FC = () => {
    const [originalFile, setOriginalFile] = useState<File | null>(null);
    const [originalPreview, setOriginalPreview] = useState<string | null>(null);
    const [watermarkedImage, setWatermarkedImage] = useState<string | null>(null);
    const [state, setState] = useState<WatermarkState>('idle');
    const [error, setError] = useState<string | null>(null);

    // Customization state
    const [opacity, setOpacity] = useState<number>(25);
    const [size, setSize] = useState<WatermarkSize>('Medium');
    const [placement, setPlacement] = useState<WatermarkPlacement>('Tiled');
    const [style, setStyle] = useState<WatermarkStyle>('Icon & Text');
    const [customText, setCustomText] = useState<string>('Aegis Verified');
    const [color, setColor] = useState<WatermarkColor>('White');


    const handleFileSelect = useCallback((selectedFile: File) => {
        setOriginalFile(selectedFile);
        setWatermarkedImage(null);
        setError(null);
        setState('idle');

        const reader = new FileReader();
        reader.onloadend = () => {
            setOriginalPreview(reader.result as string);
        };
        reader.readAsDataURL(selectedFile);
    }, []);

    const handleGenerateWatermark = async () => {
        if (!originalFile || !originalPreview) return;

        setState('processing');
        setError(null);
        setWatermarkedImage(null);

        try {
            const base64Data = (originalPreview as string).split(',')[1];
            const watermarkOptions: WatermarkOptions = {
                opacity,
                size,
                placement,
                style,
                customText,
                color,
            };
            const result = await applyWatermark(base64Data, originalFile.type, watermarkOptions);
            
            if(result.image) {
                const watermarkedImageDataUrl = `data:${originalFile.type};base64,${result.image}`;
                setWatermarkedImage(watermarkedImageDataUrl);
                setState('complete');

                // Save to history
                addWatermarkHistory({
                    fileName: originalFile.name,
                    originalImage: originalPreview,
                    watermarkedImage: watermarkedImageDataUrl,
                    settings: watermarkOptions,
                });

            } else {
                throw new Error("The AI service did not return a watermarked image.");
            }
        } catch (err) {
            const errorMessage = err instanceof Error ? err.message : 'An unknown error occurred.';
            setError(errorMessage);
            setState('error');
        }
    };
    
    const handleReset = () => {
        setOriginalFile(null);
        setOriginalPreview(null);
        setWatermarkedImage(null);
        setError(null);
        setState('idle');
    };

    return (
        <div className="space-y-8">
            <div>
                <h2 className="text-2xl font-bold text-brand-light">Prevention Watermark</h2>
                <p className="text-brand-light/60 mt-1">Apply a subtle, AI-generated tamper-evident watermark to your images.</p>
            </div>

            {!originalFile && <FileUpload onFileSelect={handleFileSelect} acceptedFileTypes="image/*" />}

            {state === 'processing' && (
                <div className="flex flex-col items-center justify-center p-12 bg-brand-dark-secondary rounded-lg text-center">
                    <RefreshCw className="w-12 h-12 text-brand-accent animate-spin mb-4" />
                    <h3 className="text-xl font-bold text-brand-light">Generating Watermark...</h3>
                    <p className="text-brand-light/60 mt-2">The AI is applying a complex digital watermark. This may take a moment.</p>
                </div>
            )}
            
            {originalFile && state !== 'processing' && (
                <>
                    <div className="flex flex-col md:flex-row gap-8 items-start">
                        <div className="w-full md:w-1/2">
                            <h3 className="font-bold text-lg mb-2 text-brand-light/80">Original Image</h3>
                            <img src={originalPreview!} alt="Original" className="rounded-lg w-full" />
                        </div>
                        <div className="w-full md:w-1/2">
                            <h3 className="font-bold text-lg mb-2 text-brand-light/80">Watermarked Image</h3>
                            <div className="aspect-square bg-brand-dark-secondary rounded-lg flex items-center justify-center overflow-hidden">
                                {watermarkedImage ? (
                                    <img src={watermarkedImage} alt="Watermarked" className="rounded-lg w-full h-full object-contain" />
                                ) : (
                                    <p className="text-brand-light/40 p-4 text-center">Your watermarked image will appear here.</p>
                                )}
                            </div>
                        </div>
                    </div>

                    <div className="p-6 bg-brand-dark-secondary rounded-lg border border-brand-light/10 space-y-6">
                        <h3 className="text-lg font-bold text-brand-light flex items-center gap-2"><Settings size={20}/>Watermark Customization</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-4">
                             <div>
                                <label htmlFor="style" className="block text-sm font-medium text-brand-light/70 mb-2">Style</label>
                                <select 
                                    id="style" 
                                    value={style} 
                                    onChange={(e) => setStyle(e.target.value as WatermarkStyle)}
                                    className="bg-brand-dark border border-brand-light/20 text-brand-light rounded-lg focus:ring-brand-accent focus:border-brand-accent block w-full p-2.5"
                                >
                                    <option value="Icon & Text">Icon & Text</option>
                                    <option value="Text Only">Text Only</option>
                                    <option value="Icon Only">Icon Only</option>
                                </select>
                            </div>
                            
                            {style !== 'Icon Only' && (
                                <div>
                                    <label htmlFor="customText" className="block text-sm font-medium text-brand-light/70 mb-2">Watermark Text</label>
                                    <input
                                        type="text"
                                        id="customText"
                                        value={customText}
                                        onChange={(e) => setCustomText(e.target.value)}
                                        className="bg-brand-dark border border-brand-light/20 text-brand-light rounded-lg focus:ring-brand-accent focus:border-brand-accent block w-full p-2.5"
                                    />
                                </div>
                            )}

                             <div>
                                <label htmlFor="color" className="block text-sm font-medium text-brand-light/70 mb-2">Color</label>
                                <select 
                                    id="color" 
                                    value={color} 
                                    onChange={(e) => setColor(e.target.value as WatermarkColor)}
                                    className="bg-brand-dark border border-brand-light/20 text-brand-light rounded-lg focus:ring-brand-accent focus:border-brand-accent block w-full p-2.5"
                                >
                                    <option value="White">White</option>
                                    <option value="Black">Black</option>
                                </select>
                            </div>

                            <div>
                                <label htmlFor="placement" className="block text-sm font-medium text-brand-light/70 mb-2">Placement</label>
                                <select 
                                    id="placement" 
                                    value={placement} 
                                    onChange={(e) => setPlacement(e.target.value as WatermarkPlacement)}
                                    className="bg-brand-dark border border-brand-light/20 text-brand-light rounded-lg focus:ring-brand-accent focus:border-brand-accent block w-full p-2.5"
                                >
                                    <option value="Tiled">Tiled</option>
                                    <option value="Center">Center</option>
                                    <option value="Top-Left">Top-Left</option>
                                    <option value="Top-Right">Top-Right</option>
                                    <option value="Bottom-Left">Bottom-Left</option>
                                    <option value="Bottom-Right">Bottom-Right</option>
                                </select>
                            </div>
                           
                            <div>
                                <label htmlFor="size" className="block text-sm font-medium text-brand-light/70 mb-2">Size</label>
                                <select 
                                    id="size" 
                                    value={size} 
                                    onChange={(e) => setSize(e.target.value as WatermarkSize)}
                                    className="bg-brand-dark border border-brand-light/20 text-brand-light rounded-lg focus:ring-brand-accent focus:border-brand-accent block w-full p-2.5"
                                >
                                    <option value="Small">Small</option>
                                    <option value="Medium">Medium</option>
                                    <option value="Large">Large</option>
                                </select>
                            </div>
                            
                            <div className="md:col-span-2 lg:col-span-3">
                                <label htmlFor="opacity" className="block text-sm font-medium text-brand-light/70 mb-2">Opacity ({opacity}%)</label>
                                <input 
                                    type="range" 
                                    id="opacity" 
                                    min="5" 
                                    max="100" 
                                    value={opacity} 
                                    onChange={(e) => setOpacity(parseInt(e.target.value, 10))}
                                    className="w-full h-2 bg-brand-light/20 rounded-lg appearance-none cursor-pointer accent-brand-accent"
                                />
                            </div>
                        </div>
                    </div>
                </>
            )}

            {originalFile && state !== 'processing' && (
                <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                    {state !== 'complete' && (
                        <button onClick={handleGenerateWatermark} className="w-full sm:w-auto bg-brand-accent hover:bg-brand-accent-secondary text-brand-dark font-bold py-3 px-8 rounded-lg transition-transform transform hover:scale-105">
                            Generate Watermark
                        </button>
                    )}
                    {state === 'complete' && (
                         <button onClick={handleGenerateWatermark} className="w-full sm:w-auto bg-brand-accent hover:bg-brand-accent-secondary text-brand-dark font-bold py-3 px-8 rounded-lg transition-transform transform hover:scale-105">
                            Regenerate with New Settings
                        </button>
                    )}
                    <button onClick={handleReset} className="w-full sm:w-auto bg-brand-dark-secondary hover:bg-brand-light/10 text-brand-light font-bold py-3 px-8 rounded-lg transition-colors">
                        {state === 'complete' ? 'Start Over' : 'Cancel'}
                    </button>
                </div>
            )}

            {state === 'error' && (
                <div className="text-center p-8 bg-brand-danger/20 rounded-lg">
                    <h3 className="text-xl font-bold text-brand-danger">Watermark Generation Failed</h3>
                    <p className="text-brand-light/80 mt-2">{error}</p>
                     <button onClick={handleReset} className="mt-4 bg-brand-dark-secondary hover:bg-brand-light/10 text-brand-light font-bold py-2 px-6 rounded-lg transition-colors">
                        Try Again
                    </button>
                </div>
            )}
        </div>
    );
};
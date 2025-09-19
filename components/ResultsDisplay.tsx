import React, { useState } from 'react';
import { AnalysisResult, DetectedTechnique } from '../types';
import { CheckCircle, AlertTriangle, Shield, Bot, MapPin } from 'lucide-react';

const Gauge: React.FC<{ score: number }> = ({ score }) => {
    const circumference = 2 * Math.PI * 45;
    const offset = circumference - (score / 100) * circumference;
    const scoreColor = score > 75 ? 'text-brand-danger' : score > 40 ? 'text-brand-warning' : 'text-brand-safe';
    
    return (
        <div className="relative w-48 h-48 flex items-center justify-center">
            <svg className="w-full h-full" viewBox="0 0 100 100">
                <circle cx="50" cy="50" r="45" strokeWidth="10" className="stroke-current text-brand-light/10" fill="none"/>
                <circle
                    cx="50"
                    cy="50"
                    r="45"
                    strokeWidth="10"
                    className={`stroke-current ${scoreColor} transition-all duration-1000 ease-out`}
                    fill="none"
                    strokeDasharray={circumference}
                    strokeDashoffset={offset}
                    strokeLinecap="round"
                    transform="rotate(-90 50 50)"
                />
            </svg>
            <div className={`absolute text-4xl font-bold ${scoreColor}`}>
                {score}<span className="text-2xl">%</span>
            </div>
        </div>
    );
};

const TechniqueCard: React.FC<{ technique: DetectedTechnique }> = ({ technique }) => {
    const likelihoodColor = {
        'High': 'border-brand-danger/80 bg-brand-danger/10 text-brand-danger',
        'Medium': 'border-brand-warning/80 bg-brand-warning/10 text-brand-warning',
        'Low': 'border-brand-safe/80 bg-brand-safe/10 text-brand-safe',
    }[technique.likelihood];

    return (
        <div className="bg-brand-dark-secondary/50 p-4 rounded-lg border border-brand-light/10 flex flex-col justify-between">
            <div>
                <div className="flex justify-between items-start mb-2">
                    <h4 className="font-bold text-brand-light flex items-center gap-2 pr-2"><Bot size={18}/>{technique.technique}</h4>
                    <span className={`flex-shrink-0 px-2 py-1 text-xs font-bold rounded-full ${likelihoodColor}`}>{technique.likelihood} Likelihood</span>
                </div>
                <p className="text-sm text-brand-light/70">{technique.evidence}</p>
            </div>
            {technique.location && (
                <div className="mt-3 pt-3 border-t border-brand-light/10 flex items-center gap-2 text-xs text-brand-accent/80 font-mono">
                   <MapPin size={14}/> Location: {technique.location}
                </div>
            )}
        </div>
    );
};

interface ResultsDisplayProps {
    result: AnalysisResult;
}

export const ResultsDisplay: React.FC<ResultsDisplayProps> = ({ result }) => {
    const [confidenceThreshold, setConfidenceThreshold] = useState(50);
    const isDeepfake = result.confidenceScore > confidenceThreshold;

    return (
        <div className="space-y-6">
            <div className="space-y-8 p-6 bg-brand-dark-secondary rounded-lg border border-brand-light/10">
                <div className="flex flex-col md:flex-row items-center gap-8">
                    <div className="flex flex-col items-center">
                        <Gauge score={result.confidenceScore} />
                        <p className="font-mono text-brand-light/70 mt-2">AI Confidence Score</p>
                    </div>
                    <div className="flex-1 text-center md:text-left">
                        <div className={`flex items-center justify-center md:justify-start gap-3 text-3xl font-bold ${isDeepfake ? 'text-brand-danger' : 'text-brand-safe'}`}>
                            {isDeepfake ? <AlertTriangle size={32} /> : <CheckCircle size={32} />}
                            <span>Assessment: {isDeepfake ? 'Likely Deepfake' : 'Likely Authentic'}</span>
                        </div>
                        <p className="mt-4 text-brand-light/80 leading-relaxed">{result.analysisSummary}</p>
                    </div>
                </div>

                 <div className="p-4 bg-brand-dark/40 rounded-lg">
                    <label htmlFor="threshold" className="block text-sm font-medium text-brand-light/70 mb-2">
                        Detection Threshold: <span className="font-bold text-brand-accent">{confidenceThreshold}%</span>
                    </label>
                    <input 
                        type="range" 
                        id="threshold" 
                        min="5" 
                        max="95" 
                        value={confidenceThreshold} 
                        onChange={(e) => setConfidenceThreshold(parseInt(e.target.value, 10))}
                        className="w-full h-2 bg-brand-light/20 rounded-lg appearance-none cursor-pointer accent-brand-accent"
                    />
                    <p className="text-xs text-brand-light/50 mt-2">Adjust this slider to change the sensitivity. A lower threshold is more strict and may flag subtle artifacts.</p>
                </div>

                <div>
                    <h3 className="text-xl font-bold mb-4 text-brand-light flex items-center gap-2"><Shield size={20} />Detected Manipulation Signatures</h3>
                    {result.detectedTechniques.length > 0 ? (
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                            {result.detectedTechniques.map((tech, index) => (
                                <TechniqueCard key={index} technique={tech} />
                            ))}
                        </div>
                    ) : (
                        <div className="text-center p-6 bg-brand-dark-secondary/30 rounded-lg">
                            <p className="text-brand-light/60">No significant manipulation signatures detected.</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};
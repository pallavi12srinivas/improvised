import React, { useState, useEffect } from 'react';
import { ANALYSIS_STEPS } from '../constants';

interface AnalysisInProgressProps {
    statusMessage?: string;
}

export const AnalysisInProgress: React.FC<AnalysisInProgressProps> = ({ statusMessage }) => {
    const [stepIndex, setStepIndex] = useState(0);

    useEffect(() => {
        if (!statusMessage) {
            const interval = setInterval(() => {
                setStepIndex(prev => (prev + 1) % ANALYSIS_STEPS.length);
            }, 1500);
            return () => clearInterval(interval);
        }
    }, [statusMessage]);

    const message = statusMessage || ANALYSIS_STEPS[stepIndex];

    return (
        <div className="p-8 bg-brand-dark-secondary rounded-lg flex flex-col items-center justify-center text-center">
            <div className="relative w-20 h-20 mb-6">
                <div className="absolute inset-0 border-4 border-brand-accent/20 rounded-full"></div>
                <div className="absolute inset-0 border-t-4 border-brand-accent rounded-full animate-spin"></div>
            </div>
            <h2 className="text-2xl font-bold text-brand-light mb-2">Analysis in Progress...</h2>
            <p className="text-brand-light/60 font-mono transition-opacity duration-500 min-h-[40px] flex items-center justify-center">
                {message}
            </p>
        </div>
    );
};
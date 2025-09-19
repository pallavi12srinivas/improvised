import React, { useState, useCallback } from 'react';
import { FileUpload } from './FileUpload';
import { AnalysisInProgress } from './AnalysisInProgress';
import { ResultsDisplay } from './ResultsDisplay';
import { analyzeMedia } from '../services/geminiService';
import { addDetectionHistory } from '../services/historyService';
import { AnalysisResult } from '../types';

type AnalysisState = 'idle' | 'analyzing' | 'complete' | 'error';

export const DeepfakeDetector: React.FC = () => {
  const [file, setFile] = useState<File | null>(null);
  const [filePreview, setFilePreview] = useState<string | null>(null);
  const [analysisState, setAnalysisState] = useState<AnalysisState>('idle');
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [analysisStatusMessage, setAnalysisStatusMessage] = useState('');

  const handleFileSelect = useCallback((selectedFile: File) => {
    setFile(selectedFile);
    setResult(null);
    setError(null);
    setAnalysisState('idle');

    if (selectedFile.type.startsWith('video/')) {
        setFilePreview(URL.createObjectURL(selectedFile));
    } else {
        const reader = new FileReader();
        reader.onloadend = () => {
            setFilePreview(reader.result as string);
        };
        reader.readAsDataURL(selectedFile);
    }
  }, []);

  const extractFrames = (fileToProcess: File): Promise<string[]> => {
    return new Promise((resolve, reject) => {
      if (fileToProcess.type.startsWith('image/')) {
        const reader = new FileReader();
        reader.readAsDataURL(fileToProcess);
        reader.onload = () => resolve([(reader.result as string).split(',')[1]]);
        reader.onerror = (err) => reject(err);
      } else if (fileToProcess.type.startsWith('video/')) {
        const video = document.createElement('video');
        video.src = URL.createObjectURL(fileToProcess);
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        const frames: string[] = [];
        const capturePoints = [0.1, 0.5, 0.9]; // 10%, 50%, 90%
        let capturedCount = 0;

        video.onloadeddata = () => {
          canvas.width = video.videoWidth;
          canvas.height = video.videoHeight;
          video.currentTime = video.duration * capturePoints[capturedCount];
        };

        video.onseeked = () => {
          if (ctx && capturedCount < capturePoints.length) {
            ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
            frames.push(canvas.toDataURL('image/jpeg').split(',')[1]);
            capturedCount++;
            if (capturedCount < capturePoints.length) {
              video.currentTime = video.duration * capturePoints[capturedCount];
            } else {
              URL.revokeObjectURL(video.src);
              resolve(frames);
            }
          } else {
             URL.revokeObjectURL(video.src);
             if(!ctx) reject(new Error('Could not get canvas context.'));
          }
        };

        video.onerror = (err) => {
          URL.revokeObjectURL(video.src);
          reject(err);
        };
      } else {
        reject(new Error('Unsupported file type.'));
      }
    });
  };

  const handleAnalyze = async () => {
    if (!file) return;

    setAnalysisState('analyzing');
    setError(null);
    setResult(null);

    try {
      setAnalysisStatusMessage('Extracting frames from media...');
      const frames = await extractFrames(file);
      const isVideo = file.type.startsWith('video/');
      const mimeType = 'image/jpeg';
      
      let finalResult: AnalysisResult | null = null;

      for (let i = 0; i < frames.length; i++) {
        if (isVideo) {
          setAnalysisStatusMessage(`Analyzing frame ${i + 1} of ${frames.length}...`);
        } else {
          setAnalysisStatusMessage('Analyzing image...');
        }
        
        const analysisResult = await analyzeMedia(frames[i], mimeType);
        
        if (!finalResult || analysisResult.confidenceScore > finalResult.confidenceScore) {
          finalResult = analysisResult;
        }
      }
      
      if (!finalResult) {
        throw new Error("Analysis did not produce a result.");
      }

      setResult(finalResult);
      setAnalysisState('complete');
      setAnalysisStatusMessage('');

      // Save to history using the first frame for the thumbnail
       const thumbnailDataUrl = `data:image/jpeg;base64,${frames[0]}`;
      
      if (thumbnailDataUrl) {
        addDetectionHistory({
            fileName: file.name,
            thumbnail: thumbnailDataUrl,
            result: finalResult,
        });
      }

    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'An unknown error occurred.';
      setError(errorMessage);
      setAnalysisState('error');
      setAnalysisStatusMessage('');
    }
  };
  
  const handleReset = () => {
    setFile(null);
    setFilePreview(null);
    setResult(null);
    setError(null);
    setAnalysisState('idle');
  };

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-bold text-brand-light">Deepfake Detector</h2>
        <p className="text-brand-light/60 mt-1">Upload an image or video to analyze for signs of AI-driven manipulation.</p>
        {file && file.type.startsWith('video/') && <p className="text-sm text-brand-warning mt-2 font-mono">Note: For videos, analysis is performed on multiple representative frames for higher accuracy.</p>}
      </div>

      {!file && <FileUpload onFileSelect={handleFileSelect} acceptedFileTypes="image/*,video/*" />}

      {filePreview && analysisState !== 'analyzing' && (
         <div className="p-4 bg-brand-dark-secondary rounded-lg">
          <div className="max-w-xl mx-auto">
             {file?.type.startsWith('image/') ? (
                <img src={filePreview} alt="Preview" className="w-full h-auto object-contain rounded-md max-h-[60vh]" />
             ) : (
                <video src={filePreview} controls className="w-full h-auto object-contain rounded-md max-h-[60vh]"></video>
             )}
          </div>
        </div>
      )}
      
      {file && analysisState !== 'analyzing' && (
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <button onClick={handleAnalyze} className="w-full sm:w-auto bg-brand-accent hover:bg-brand-accent-secondary text-brand-dark font-bold py-3 px-8 rounded-lg transition-transform transform hover:scale-105">
                Analyze Media
            </button>
            <button onClick={handleReset} className="w-full sm:w-auto bg-brand-dark-secondary hover:bg-brand-light/10 text-brand-light font-bold py-3 px-8 rounded-lg transition-colors">
                Upload New File
            </button>
        </div>
      )}

      {analysisState === 'analyzing' && <AnalysisInProgress statusMessage={analysisStatusMessage} />}
      {analysisState === 'complete' && result && <ResultsDisplay result={result} />}
      {analysisState === 'error' && (
        <div className="text-center p-8 bg-brand-danger/20 rounded-lg">
          <h3 className="text-xl font-bold text-brand-danger">Analysis Failed</h3>
          <p className="text-brand-light/80 mt-2">{error}</p>
          <button onClick={handleReset} className="mt-4 bg-brand-dark-secondary hover:bg-brand-light/10 text-brand-light font-bold py-2 px-6 rounded-lg transition-colors">
            Try Again
          </button>
        </div>
      )}
    </div>
  );
};
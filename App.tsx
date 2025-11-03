import React, { useState, useCallback, useEffect } from 'react';
import { LandingPage } from './components/LandingPage';
import { Header } from './components/Header';
import { FileUpload } from './components/FileUpload';
import { AnalysisResultComponent } from './components/AnalysisResult';
import { Loader } from './components/Loader';
import { HistoryPage } from './components/HistoryPage';
import { analyzeVideo } from './services/geminiService';
import type { AnalysisResult, SubmittedFIR, FIRData } from './types';

const App: React.FC = () => {
  const [view, setView] = useState<'landing' | 'analyzer' | 'history'>('landing');
  const [initialMode, setInitialMode] = useState<'upload' | 'record'>('upload');

  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [history, setHistory] = useState<SubmittedFIR[]>([]);

  useEffect(() => {
    try {
      const storedHistory = localStorage.getItem('firHistory');
      if (storedHistory) {
        setHistory(JSON.parse(storedHistory));
      }
    } catch (e) {
      console.error("Failed to parse history from localStorage", e);
      setHistory([]);
    }
  }, []);

  useEffect(() => {
    if (history.length > 0 || localStorage.getItem('firHistory')) {
        localStorage.setItem('firHistory', JSON.stringify(history));
    }
  }, [history]);
  
  const handleReset = useCallback(() => {
    setVideoFile(null);
    setAnalysisResult(null);
    setError(null);
    setIsAnalyzing(false);
  }, []);

  const handleFileSelect = (file: File) => {
    setVideoFile(file);
    setAnalysisResult(null);
    setError(null);
  };

  const handleAnalyze = useCallback(async () => {
    if (!videoFile) {
      setError('Please select a video file first.');
      return;
    }
    setIsAnalyzing(true);
    setError(null);
    setAnalysisResult(null);

    try {
      const result = await analyzeVideo(videoFile);
      setAnalysisResult(result);
    } catch (err) {
      console.error(err);
      setError(err instanceof Error ? err.message : 'An unknown error occurred during analysis.');
    } finally {
      setIsAnalyzing(false);
    }
  }, [videoFile]);
  
  const handleStart = (mode: 'upload' | 'record') => {
    setInitialMode(mode);
    handleReset();
    setView('analyzer');
  };

  const handleGoToHome = () => {
    handleReset();
    setView('landing');
  };
  
  const handleGoToHistory = () => {
    setView('history');
  };
  
  const handleSubmitFir = (finalFir: FIRData) => {
    if (!analysisResult) return;
    const newSubmission: SubmittedFIR = {
      id: Date.now().toString(),
      timestamp: new Date().toISOString(),
      analysisResult: analysisResult,
      finalFir: finalFir,
    };
    setHistory(prevHistory => [newSubmission, ...prevHistory]);
    setView('history');
  };

  if (view === 'landing') {
    return <LandingPage onStart={handleStart} onGoToHistory={handleGoToHistory} />;
  }

  return (
    <div className="min-h-screen bg-gray-50 text-gray-800 font-sans">
      <Header onGoToHome={handleGoToHome} />
      <main className="container mx-auto px-4 py-8">
        {view === 'analyzer' && (
          <>
            {isAnalyzing && <Loader />}
            
            {!isAnalyzing && !analysisResult && (
              <div className="max-w-3xl mx-auto">
                {error && (
                  <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg relative mb-6" role="alert">
                    <strong className="font-bold">Error: </strong>
                    <span className="block sm:inline">{error}</span>
                  </div>
                )}
                <FileUpload 
                  onFileSelect={handleFileSelect} 
                  onAnalyze={handleAnalyze} 
                  file={videoFile}
                  initialMode={initialMode}
                />
              </div>
            )}
            
            {!isAnalyzing && analysisResult && (
              <AnalysisResultComponent 
                result={analysisResult} 
                onStartOver={handleGoToHome}
                onSubmitFir={handleSubmitFir}
                videoFile={videoFile}
              />
            )}
          </>
        )}
        {view === 'history' && <HistoryPage history={history} />}
      </main>
      <footer className="text-center py-4 text-gray-500 text-sm">
        <p>AI-FIR Vision &copy; {new Date().getFullYear()}. For demonstration purposes only.</p>
      </footer>
    </div>
  );
};

export default App;
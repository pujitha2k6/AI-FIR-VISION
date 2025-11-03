import React from 'react';

interface LandingPageProps {
  onStart: (mode: 'upload' | 'record') => void;
  onGoToHistory: () => void;
}

const UploadIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16 text-gray-400 mb-6 stroke-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M12 15l-3-3m0 0l3-3m-3 3h12" />
    </svg>
);

const LiveCaptureIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16 text-gray-400 mb-6 stroke-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
    </svg>
);

const ClockIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
);


export const LandingPage: React.FC<LandingPageProps> = ({ onStart, onGoToHistory }) => {
  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-primary-blue shadow-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-20">
            <div className="flex items-center">
              <h1 className="text-3xl font-bold text-white">AI-FIR Vision</h1>
            </div>
            <button 
              onClick={onGoToHistory}
              className="flex items-center gap-2 bg-blue-500/50 hover:bg-blue-500/80 text-white font-semibold py-2 px-4 rounded-lg transition duration-300">
                <ClockIcon />
                View History
            </button>
          </div>
        </div>
      </nav>

      <main>
        <div className="max-w-7xl mx-auto py-16 sm:py-24 px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-4xl font-extrabold text-primary-blue sm:text-5xl">
            Welcome to AI-FIR Vision
          </h2>
          <p className="mt-4 text-xl text-gray-500">
            Automate FIR generation from video evidence with the power of AI.
          </p>
        </div>

        <div className="max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-8 px-4 pb-24">
            {/* Upload Card */}
            <div className="bg-white rounded-2xl shadow-lg p-8 flex flex-col items-center justify-between hover:shadow-2xl hover:-translate-y-2 transition-all duration-300">
                <div className='text-center'>
                    <UploadIcon />
                    <h3 className="text-2xl font-bold text-gray-800">Upload Video Evidence</h3>
                    <p className="mt-2 text-gray-500">Drag and drop or click to select a file</p>
                </div>
                <div className="mt-8 w-full text-center">
                    <button onClick={() => onStart('upload')} className="bg-primary-blue text-white font-bold py-3 px-8 rounded-lg w-full sm:w-auto hover:bg-blue-800 transition-colors duration-300">
                        Select File
                    </button>
                    <p className="text-xs text-gray-400 mt-4">Accepted formats: MP4, MOV, WEBM, AVI</p>
                </div>
            </div>

            {/* Live Capture Card */}
            <div className="bg-white rounded-2xl shadow-lg p-8 flex flex-col items-center justify-between hover:shadow-2xl hover:-translate-y-2 transition-all duration-300">
                <div className='text-center'>
                    <LiveCaptureIcon />
                    <h3 className="text-2xl font-bold text-gray-800">Live Video Capture</h3>
                    <p className="mt-2 text-gray-500">Record an incident as it happens</p>
                </div>
                <div className="mt-8 w-full text-center">
                    <button onClick={() => onStart('record')} className="bg-primary-green text-white font-bold py-3 px-8 rounded-lg w-full sm:w-auto hover:bg-green-700 transition-colors duration-300">
                        Start Recording
                    </button>
                    <p className="text-xs text-transparent mt-4">Placeholder</p> {/* Spacer */}
                </div>
            </div>
        </div>
      </main>
    </div>
  );
};
import React, { useState, useCallback, useRef, useEffect } from 'react';
import { ArrowUpTrayIcon } from './icons/ArrowUpTrayIcon';
import { VideoCameraIcon } from './icons/VideoCameraIcon';

interface FileUploadProps {
  onFileSelect: (file: File) => void;
  onAnalyze: () => void;
  file: File | null;
  initialMode: 'upload' | 'record';
}

export const FileUpload: React.FC<FileUploadProps> = ({ onFileSelect, onAnalyze, file, initialMode }) => {
  const [isDragging, setIsDragging] = useState(false);
  const [videoSrc, setVideoSrc] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Recording state
  const [isRecording, setIsRecording] = useState(false);
  const [isCameraReady, setIsCameraReady] = useState(false);
  const liveVideoRef = useRef<HTMLVideoElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const recordedChunksRef = useRef<Blob[]>([]);

  const handleFile = useCallback((selectedFile: File) => {
    if (selectedFile && selectedFile.type.startsWith('video/')) {
      onFileSelect(selectedFile);
      const url = URL.createObjectURL(selectedFile);
      setVideoSrc(url);
    } else {
      alert('Please select a valid video file.');
    }
  }, [onFileSelect]);

  useEffect(() => {
    const setupCamera = async () => {
      if (initialMode === 'record') {
        try {
          const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
          if (liveVideoRef.current) {
            liveVideoRef.current.srcObject = stream;
            setIsCameraReady(true);
          }
          mediaRecorderRef.current = new MediaRecorder(stream);
          mediaRecorderRef.current.ondataavailable = (event) => {
            if (event.data.size > 0) {
              recordedChunksRef.current.push(event.data);
            }
          };
          mediaRecorderRef.current.onstop = () => {
            const blob = new Blob(recordedChunksRef.current, { type: 'video/webm' });
            const recordedFile = new File([blob], `recording-${Date.now()}.webm`, { type: 'video/webm' });
            handleFile(recordedFile);
            recordedChunksRef.current = [];
          };
        } catch (error) {
          console.error("Error accessing camera:", error);
          alert("Could not access camera. Please ensure permissions are granted.");
        }
      } else {
        // Cleanup camera resources
        if (liveVideoRef.current?.srcObject) {
          const stream = liveVideoRef.current.srcObject as MediaStream;
          stream.getTracks().forEach(track => track.stop());
          liveVideoRef.current.srcObject = null;
          setIsCameraReady(false);
        }
      }
    };

    setupCamera();

    return () => {
      if (liveVideoRef.current?.srcObject) {
        const stream = liveVideoRef.current.srcObject as MediaStream;
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, [initialMode, handleFile]);

  const handleDragOver = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback(() => {
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  }, [handleFile]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleFile(e.target.files[0]);
    }
  };
  
  const handleStartRecording = () => {
    if (mediaRecorderRef.current) {
      recordedChunksRef.current = [];
      mediaRecorderRef.current.start();
      setIsRecording(true);
      setVideoSrc(null);
    }
  };

  const handleStopRecording = () => {
    if (mediaRecorderRef.current) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };
  
  const Title = () => (
      <div className="p-6 bg-gray-50 border-b border-gray-200 flex items-center gap-4">
        {initialMode === 'upload' ? <ArrowUpTrayIcon className="h-7 w-7 text-primary-blue" /> : <VideoCameraIcon className="h-7 w-7 text-primary-green" />}
        <h2 className="text-2xl font-bold text-gray-800">
            {initialMode === 'upload' ? 'Upload Video Evidence' : 'Live Video Capture'}
        </h2>
      </div>
  );

  return (
    <div className="bg-white border border-gray-200 rounded-xl shadow-lg overflow-hidden">
      <Title />

      <div className="p-8">
        {videoSrc && (
          <div className="mb-6">
            <h3 className="text-lg font-semibold text-gray-700 mb-2">Video Preview:</h3>
            <video src={videoSrc} controls className="w-full rounded-lg max-h-96" />
          </div>
        )}

        {initialMode === 'upload' && !videoSrc && (
           <div
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              className={`border-2 border-dashed rounded-lg p-12 text-center cursor-pointer transition-colors duration-300 ${
                isDragging ? 'border-blue-500 bg-blue-50' : 'border-gray-300 hover:border-gray-400'
              }`}
            >
            <input type="file" ref={fileInputRef} onChange={handleFileChange} accept="video/*" className="hidden" />
            <ArrowUpTrayIcon className="h-12 w-12 mx-auto text-gray-400 mb-4" />
            <p className="text-xl font-semibold text-gray-700">Drag & drop a video file here</p>
            <p className="text-gray-500 mt-1">or click to select a file</p>
            <p className="text-xs text-gray-400 mt-4">MP4, MOV, WEBM, AVI</p>
          </div>
        )}

        {initialMode === 'record' && !videoSrc && (
          <div className='text-center'>
            <div className="bg-black rounded-lg mb-4 w-full aspect-video flex items-center justify-center text-gray-400">
              <video ref={liveVideoRef} autoPlay muted className={`w-full h-full object-cover rounded-lg ${!isCameraReady && 'hidden'}`} />
              {!isCameraReady && <p>Waiting for camera...</p>}
            </div>
            {!isRecording ? (
                <button onClick={handleStartRecording} disabled={!isCameraReady} className="bg-primary-green hover:bg-green-700 disabled:bg-gray-400 text-white font-bold py-3 px-8 rounded-lg transition-colors duration-300">
                    Start Recording
                </button>
            ) : (
                <button onClick={handleStopRecording} className="bg-red-600 hover:bg-red-700 text-white font-bold py-3 px-8 rounded-lg transition-colors duration-300">
                    Stop Recording
                </button>
            )}
          </div>
        )}

        <div className="mt-8 text-center">
          <button
            onClick={onAnalyze}
            disabled={!file}
            className="w-full sm:w-auto bg-primary-blue hover:bg-blue-800 disabled:bg-gray-400 disabled:cursor-not-allowed text-white font-bold py-3 px-12 text-lg rounded-lg transition-all duration-300 transform hover:scale-105"
          >
            Analyze Video
          </button>
        </div>
      </div>
    </div>
  );
};
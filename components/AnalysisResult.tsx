import React, { useState, useEffect } from 'react';
import type { AnalysisResult, FIRData, IPCSection } from '../types';
import { DocumentTextIcon } from './icons/DocumentTextIcon';
import { ShieldCheckIcon } from './icons/ShieldCheckIcon';
import { TrashIcon } from './icons/TrashIcon';

interface AnalysisResultProps {
  result: AnalysisResult;
  onStartOver: () => void;
  onSubmitFir: (firData: FIRData) => void;
  videoFile: File | null;
}

const AnalysisCard: React.FC<{ title: string; children: React.ReactNode; className?: string }> = ({ title, children, className = '' }) => (
    <div className={`bg-white rounded-lg p-6 shadow-md border border-gray-200 ${className}`}>
        <h3 className="text-xl font-bold mb-3 text-gray-800 border-b pb-2">{title}</h3>
        <div className="text-gray-600 space-y-2">{children}</div>
    </div>
);


export const AnalysisResultComponent: React.FC<AnalysisResultProps> = ({ result, onStartOver, onSubmitFir, videoFile }) => {
  const [videoSrc, setVideoSrc] = useState<string | null>(null);
  const [firData, setFirData] = useState<FIRData>({
      complainantName: '',
      address: '',
      dateTime: new Date().toISOString().slice(0, 16),
      placeOfOccurrence: '',
      details: result.firDraft,
      ipcSections: result.ipcSections
  });

  useEffect(() => {
    if (videoFile) {
      const url = URL.createObjectURL(videoFile);
      setVideoSrc(url);

      return () => {
        URL.revokeObjectURL(url);
      };
    }
  }, [videoFile]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      const { name, value } = e.target;
      setFirData(prev => ({...prev, [name]: value}));
  }
  
  const removeIpcSection = (sectionToRemove: string) => {
      setFirData(prev => ({
          ...prev,
          ipcSections: prev.ipcSections.filter(sec => sec.section !== sectionToRemove)
      }));
  }

  const handleSubmit = () => {
      onSubmitFir(firData);
  }

  const getConfidenceColor = (confidence: string) => {
      switch (confidence.toLowerCase()) {
          case 'high': return 'text-primary-green font-semibold';
          case 'medium': return 'text-yellow-600 font-semibold';
          case 'low': return 'text-red-600 font-semibold';
          default: return 'text-gray-600';
      }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 animate-fade-in">
        {/* Left Column: Analysis Details */}
        <div className="space-y-6">
            <AnalysisCard title="Video Evidence">
                {videoSrc && (
                    <div className="bg-black rounded-lg overflow-hidden border border-gray-300">
                        <video src={videoSrc} controls className="w-full" />
                    </div>
                )}
            </AnalysisCard>
            
            {videoFile && (
                <AnalysisCard title="Evidence Metadata">
                    <p><strong>File Name:</strong> {videoFile.name}</p>
                    <p><strong>File Size:</strong> {(videoFile.size / (1024 * 1024)).toFixed(2)} MB</p>
                    <p><strong>File Type:</strong> {videoFile.type}</p>
                </AnalysisCard>
            )}

            <AnalysisCard title="Authenticity Check">
                 <div className="flex items-start p-3 bg-green-50 rounded-md">
                     <ShieldCheckIcon className="h-6 w-6 text-primary-green mr-3 mt-1 flex-shrink-0" />
                     <div>
                        <p>{result.authenticity.assessment}</p>
                        <p className="font-medium mt-1">
                            Confidence Score: <span className={getConfidenceColor(result.authenticity.confidence)}>{result.authenticity.confidence}</span>
                        </p>
                    </div>
                 </div>
            </AnalysisCard>

            <AnalysisCard title="Event Summary">
                <p>{result.summary}</p>
            </AnalysisCard>

            <AnalysisCard title="Detected Activities">
                <ul className="list-disc list-inside">
                    {result.detectedActivities.map((activity, index) => (
                        <li key={index} className="bg-blue-50 text-primary-blue font-medium px-2 py-1 rounded-full inline-block mr-2 mb-2">{activity}</li>
                    ))}
                </ul>
            </AnalysisCard>
            
            <AnalysisCard title="AI-Suggested IPC Sections">
                {result.ipcSections.map((ipc, index) => (
                    <div key={index} className="bg-gray-100 p-3 rounded-lg">
                        <h4 className="font-bold text-gray-700">Section {ipc.section}: {ipc.title}</h4>
                        <p className="text-sm text-gray-500 mt-1"><strong>Reasoning:</strong> {ipc.relevance}</p>
                    </div>
                ))}
            </AnalysisCard>
        </div>

        {/* Right Column: FIR Draft */}
        <div>
             <div className="sticky top-24"> {/* Make form sticky */}
                <div className="bg-white rounded-lg shadow-lg border border-gray-200">
                    <div className="bg-gray-700 p-4 rounded-t-lg">
                        <h2 className="text-2xl font-bold text-white">Draft First Information Report (F.I.R)</h2>
                    </div>

                    <div className="p-6 space-y-4 max-h-[calc(100vh-20rem)] overflow-y-auto">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Complainant Name</label>
                                <input type="text" name="complainantName" value={firData.complainantName} onChange={handleInputChange} className="w-full p-2 border border-gray-300 rounded-md shadow-sm bg-white text-gray-900" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Address</label>
                                <input type="text" name="address" value={firData.address} onChange={handleInputChange} className="w-full p-2 border border-gray-300 rounded-md shadow-sm bg-white text-gray-900" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Date & Time of Incident</label>
                                <input type="datetime-local" name="dateTime" value={firData.dateTime} onChange={handleInputChange} className="w-full p-2 border border-gray-300 rounded-md shadow-sm bg-white text-gray-900" />
                            </div>
                             <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Place of Occurrence</label>
                                <input type="text" name="placeOfOccurrence" value={firData.placeOfOccurrence} onChange={handleInputChange} className="w-full p-2 border border-gray-300 rounded-md shadow-sm bg-white text-gray-900" />
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Details of Incident (AI Generated)</label>
                            <textarea
                                name="details"
                                value={firData.details}
                                onChange={handleInputChange}
                                className="w-full h-48 p-2 border border-gray-300 rounded-md shadow-sm resize-y bg-white text-gray-900"
                            />
                        </div>
                        
                        <div>
                            <h3 className="text-md font-medium text-gray-700 mb-2">Applicable Indian Penal Code (IPC) Sections</h3>
                            <div className="space-y-2">
                                {firData.ipcSections.map((ipc, index) => (
                                    <div key={index} className="bg-gray-50 p-3 rounded-lg flex justify-between items-start border">
                                        <div>
                                            <h4 className="font-bold text-primary-blue">Section {ipc.section}: {ipc.title}</h4>
                                            <p className="text-xs text-gray-500 mt-1">{ipc.relevance}</p>
                                        </div>
                                        <button onClick={() => removeIpcSection(ipc.section)} className="text-gray-400 hover:text-red-500 p-1">
                                            <TrashIcon className="h-5 w-5" />
                                        </button>
                                    </div>
                                ))}
                            </div>
                            <button className="text-sm font-semibold text-primary-blue hover:underline mt-3">+ Add IPC Section</button>
                        </div>
                    </div>
                    <div className="p-4 bg-gray-50 rounded-b-lg flex flex-col sm:flex-row items-center justify-end gap-4 border-t">
                        <button
                            onClick={onStartOver}
                            className="w-full sm:w-auto bg-gray-200 hover:bg-gray-300 text-gray-700 font-bold py-2 px-6 rounded-lg transition duration-300"
                        >
                            Start Over
                        </button>
                        <button 
                            onClick={handleSubmit}
                            className="w-full sm:w-auto bg-primary-blue hover:bg-blue-800 text-white font-bold py-2 px-6 rounded-lg transition duration-300">
                            Submit FIR
                        </button>
                    </div>
                </div>
             </div>
        </div>
    </div>
  );
};
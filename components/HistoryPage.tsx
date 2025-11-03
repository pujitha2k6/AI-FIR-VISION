import React, { useState } from 'react';
import type { SubmittedFIR } from '../types';
import { InboxIcon } from './icons/InboxIcon';
import { ChevronDownIcon } from './icons/ChevronDownIcon';
import { DocumentTextIcon } from './icons/DocumentTextIcon';
import { ShieldCheckIcon } from './icons/ShieldCheckIcon';

const HistoryItem: React.FC<{ item: SubmittedFIR }> = ({ item }) => {
    const [isOpen, setIsOpen] = useState(false);
    const { timestamp, analysisResult, finalFir } = item;
    
    const getConfidenceColor = (confidence: string) => {
        switch (confidence.toLowerCase()) {
            case 'high': return 'text-primary-green';
            case 'medium': return 'text-yellow-600';
            case 'low': return 'text-red-600';
            default: return 'text-gray-500';
        }
    };

    return (
        <div className="bg-white border border-gray-200 rounded-lg shadow-sm overflow-hidden">
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="w-full text-left p-4 flex justify-between items-center bg-white hover:bg-gray-50 transition-colors"
            >
                <div>
                    <p className="font-semibold text-gray-800">
                        FIR Submitted: {new Date(timestamp).toLocaleString()}
                    </p>
                    <p className="text-sm text-gray-500 mt-1 truncate max-w-xl">
                        {analysisResult.summary}
                    </p>
                </div>
                <ChevronDownIcon className={`h-6 w-6 text-gray-400 transform transition-transform ${isOpen ? 'rotate-180' : ''}`} />
            </button>
            {isOpen && (
                <div className="p-6 bg-gray-50/50 border-t border-gray-200 space-y-6">
                    {/* Complainant Details */}
                    <div>
                         <h4 className="font-bold text-lg text-gray-800 mb-2">Complainant Details</h4>
                         <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-white p-4 rounded-lg border">
                             <p><strong>Name:</strong> {finalFir.complainantName || 'N/A'}</p>
                             <p><strong>Address:</strong> {finalFir.address || 'N/A'}</p>
                             <p><strong>Date & Time:</strong> {new Date(finalFir.dateTime).toLocaleString()}</p>
                             <p><strong>Place of Occurrence:</strong> {finalFir.placeOfOccurrence || 'N/A'}</p>
                         </div>
                    </div>
                    {/* Summary & Authenticity */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="bg-white p-4 rounded-lg border">
                            <div className="flex items-center mb-2"><DocumentTextIcon className="h-6 w-6 text-primary-blue mr-2" /><h4 className="font-bold text-lg text-gray-800">Event Summary</h4></div>
                            <p className="text-gray-600">{analysisResult.summary}</p>
                        </div>
                        <div className="bg-white p-4 rounded-lg border">
                             <div className="flex items-center mb-2"><ShieldCheckIcon className="h-6 w-6 text-primary-green mr-2" /><h4 className="font-bold text-lg text-gray-800">Authenticity Check</h4></div>
                             <p className="text-gray-600">{analysisResult.authenticity.assessment}</p>
                             <p className="font-semibold text-gray-700">
                                Confidence: <span className={getConfidenceColor(analysisResult.authenticity.confidence)}>{analysisResult.authenticity.confidence}</span>
                            </p>
                        </div>
                    </div>

                    {/* IPC Sections */}
                    <div>
                        <h4 className="font-bold text-lg text-gray-800 mb-2">Final IPC Sections</h4>
                        <div className="space-y-3">
                            {finalFir.ipcSections.map((ipc, index) => (
                                <div key={index} className="bg-white p-3 rounded-lg border">
                                    <h5 className="font-semibold text-primary-blue">Section {ipc.section}: {ipc.title}</h5>
                                    <p className="text-sm text-gray-500 mt-1">{ipc.relevance}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                    
                    {/* Final FIR Draft */}
                    <div>
                        <h4 className="font-bold text-lg text-gray-800 mb-2">Final FIR Details</h4>
                        <pre className="w-full bg-gray-800 text-gray-200 p-4 rounded-md whitespace-pre-wrap font-mono text-sm">{finalFir.details}</pre>
                    </div>
                </div>
            )}
        </div>
    );
};


export const HistoryPage: React.FC<{ history: SubmittedFIR[] }> = ({ history }) => {
  return (
    <div className="animate-fade-in max-w-5xl mx-auto">
      <div className="flex items-center gap-4 mb-8">
        <InboxIcon className="h-8 w-8 text-primary-blue" />
        <h2 className="text-3xl font-bold text-gray-800">Submission History</h2>
      </div>

      {history.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-lg border border-gray-200">
          <InboxIcon className="h-16 w-16 mx-auto text-gray-400 mb-4" />
          <p className="text-xl font-semibold text-gray-700">No FIRs Submitted Yet</p>
          <p className="text-gray-500 mt-1">Your submitted reports will appear here.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {history.map(item => (
            <HistoryItem key={item.id} item={item} />
          ))}
        </div>
      )}
    </div>
  );
};
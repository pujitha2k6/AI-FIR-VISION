
export interface IPCSection {
  section: string;
  title: string;
  relevance: string;
}

export interface Authenticity {
  assessment: string;
  confidence: string;
}

export interface AnalysisResult {
  summary: string;
  detectedActivities: string[];
  authenticity: Authenticity;
  ipcSections: IPCSection[];
  firDraft: string;
}

export interface FIRData {
    complainantName: string;
    address: string;
    dateTime: string;
    placeOfOccurrence: string;
    details: string;
    ipcSections: IPCSection[];
}

export interface SubmittedFIR {
  id: string;
  timestamp: string;
  analysisResult: AnalysisResult;
  finalFir: FIRData;
}
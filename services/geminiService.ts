
import { GoogleGenAI, Type } from "@google/genai";
import type { AnalysisResult } from '../types';
import { extractFrameFromVideo } from '../utils/video';

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });

const responseSchema = {
  type: Type.OBJECT,
  properties: {
    summary: {
      type: Type.STRING,
      description: "A concise, factual summary of the events in the video frame."
    },
    detectedActivities: {
        type: Type.ARRAY,
        description: "A list of specific, concise activities detected in the frame (e.g., 'Road Traffic Accident', 'Speeding').",
        items: {
            type: Type.STRING
        }
    },
    authenticity: {
      type: Type.OBJECT,
      properties: {
        assessment: {
          type: Type.STRING,
          description: "Assessment of whether the video appears authentic or potentially manipulated/AI-generated."
        },
        confidence: {
          type: Type.STRING,
          description: "Confidence level of the authenticity assessment (High, Medium, or Low)."
        }
      },
      required: ['assessment', 'confidence']
    },
    ipcSections: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          section: {
            type: Type.STRING,
            description: "The Indian Penal Code section number (e.g., '302')."
          },
          title: {
            type: Type.STRING,
            description: "The title of the IPC section (e.g., 'Punishment for murder')."
          },
          relevance: {
            type: Type.STRING,
            description: "A brief explanation of why this section might be relevant to the scene."
          }
        },
        required: ['section', 'title', 'relevance']
      }
    },
    firDraft: {
      type: Type.STRING,
      description: "A detailed, structured narrative for the 'Details of Incident' section of a First Information Report (FIR) based on the video frame. This text will be placed inside a larger form, so only include the incident description."
    }
  },
  required: ['summary', 'detectedActivities', 'authenticity', 'ipcSections', 'firDraft']
};


export const analyzeVideo = async (videoFile: File): Promise<AnalysisResult> => {
  try {
    console.log("Starting video analysis...");
    
    // As a workaround for direct video analysis, we extract one frame and analyze it.
    const frameData = await extractFrameFromVideo(videoFile);
    console.log("Frame extracted successfully.");

    const imagePart = {
      inlineData: {
        mimeType: 'image/jpeg',
        data: frameData.split(',')[1], // remove the base64 prefix
      },
    };

    const prompt = `
You are an expert legal AI assistant specializing in Indian law. Analyze this image, which is a single frame from a video of an incident. Based SOLELY on what you see in this single frame, perform the following tasks and provide the output in a valid JSON format.

1.  **Event Summary:** Provide a concise, factual summary of the events depicted in the frame. Describe the scene, people involved (if any), and actions taking place.
2.  **Detected Activities:** Provide a list of short, specific activities observed (e.g., "Road Traffic Accident", "Public Gathering", "Vandalism").
3.  **Authenticity Analysis:** Based on visual cues, artifacts, or inconsistencies in this frame, provide an assessment of whether the image appears authentic or potentially manipulated/AI-generated. State your confidence level.
4.  **Suggested IPC Sections:** Based on the actions observed, suggest relevant sections of the Indian Penal Code (IPC) that may apply. For each section, provide the section number, title, and a brief explanation of why it might be relevant to this specific scene. If no crime is apparent, state that.
5.  **FIR Draft:** Generate a narrative for the "Details of Incident" section of an FIR. The draft should be detailed, structured, and ready for review. The narrative must be based strictly on the events visible in this frame. Do not include placeholders like [Complainant Name] as they will be in separate form fields.
`;
    
    console.log("Sending request to Gemini API...");
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: { parts: [imagePart, { text: prompt }] },
      config: {
        responseMimeType: 'application/json',
        responseSchema: responseSchema,
      },
    });
    
    console.log("Received response from Gemini API.");
    const jsonString = response.text.trim();
    
    // Clean potential markdown code block fences
    const cleanedJsonString = jsonString.replace(/^```json\s*|```$/g, '');
    
    const parsedResult = JSON.parse(cleanedJsonString);
    
    // Basic validation to ensure the result matches the expected structure
    if (
        !parsedResult.summary ||
        !parsedResult.detectedActivities ||
        !parsedResult.authenticity ||
        !parsedResult.ipcSections ||
        !parsedResult.firDraft
    ) {
        throw new Error('Invalid response structure from AI.');
    }

    return parsedResult as AnalysisResult;

  } catch (error) {
    console.error('Error in Gemini Service:', error);
    throw new Error('Failed to analyze video. The AI model may be unavailable or the request failed.');
  }
};
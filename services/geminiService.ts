import { GoogleGenAI } from "@google/genai";
import { ConversationTurn } from "../App";

const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = () => {
            const result = reader.result as string;
            // remove "data:mime/type;base64," prefix
            resolve(result.split(',')[1]);
        };
        reader.onerror = (error) => reject(error);
    });
};


export const summarizeVideo = async (videoFile: File): Promise<string> => {
    if (!process.env.API_KEY) {
        throw new Error("The API_KEY environment variable is not set.");
    }

    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    
    try {
        const videoBase64 = await fileToBase64(videoFile);
        
        const videoPart = {
            inlineData: {
                mimeType: videoFile.type,
                data: videoBase64,
            },
        };

        const textPart = {
            text: "Summarize this video in bullet points. Focus on the key information, events, and objects shown.",
        };
        
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-pro',
            contents: { parts: [videoPart, textPart] },
        });

        return response.text;
    } catch (error) {
        console.error("Error summarizing video:", error);
        if (error instanceof Error) {
            throw new Error(`Failed to get summary from Gemini: ${error.message}`);
        }
        throw new Error("An unknown error occurred while summarizing the video.");
    }
};

export const continueChat = async (videoFile: File, history: ConversationTurn[]): Promise<string> => {
    if (!process.env.API_KEY) {
        throw new Error("The API_KEY environment variable is not set.");
    }

    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

    try {
        const videoBase64 = await fileToBase64(videoFile);
        const videoPart = {
            inlineData: {
                mimeType: videoFile.type,
                data: videoBase64,
            },
        };

        const contents = history.map((turn, index) => {
            // The first user turn must include the video
            if (index === 0) {
                return {
                    role: turn.role,
                    parts: [videoPart, { text: turn.text }]
                };
            }
            return {
                role: turn.role,
                parts: [{ text: turn.text }]
            };
        });

        const response = await ai.models.generateContent({
            model: 'gemini-2.5-pro',
            contents: contents,
        });

        return response.text;

    } catch (error) {
        console.error("Error continuing chat:", error);
        if (error instanceof Error) {
            throw new Error(`Failed to get response from Gemini: ${error.message}`);
        }
        throw new Error("An unknown error occurred while processing the request.");
    }
}
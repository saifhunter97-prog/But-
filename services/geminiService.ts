
import { GoogleGenAI } from "@google/genai";
import { VideoGenerationParams } from "../types";

export const generateVideo = async (params: VideoGenerationParams): Promise<string> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  const fullPrompt = `Style: ${params.style}. Description: ${params.description}`;
  
  try {
    let operation = await ai.models.generateVideos({
      model: 'veo-3.1-fast-generate-preview',
      prompt: fullPrompt,
      config: {
        numberOfVideos: 1,
        resolution: '1080p',
        aspectRatio: params.aspectRatio
      }
    });

    // Poll for completion
    while (!operation.done) {
      await new Promise(resolve => setTimeout(resolve, 10000));
      operation = await ai.operations.getVideosOperation({ operation: operation });
    }

    if (!operation.response?.generatedVideos?.[0]?.video?.uri) {
      throw new Error("Failed to extract video URI from the response.");
    }

    const downloadLink = operation.response.generatedVideos[0].video.uri;
    
    // Fetch the video bytes with the API key appended
    const fetchResponse = await fetch(`${downloadLink}&key=${process.env.API_KEY}`);
    if (!fetchResponse.ok) {
      throw new Error(`Failed to fetch video content: ${fetchResponse.statusText}`);
    }
    
    const videoBlob = await fetchResponse.blob();
    return URL.createObjectURL(videoBlob);
  } catch (error: any) {
    if (error?.message?.includes("Requested entity was not found")) {
      // This is a sign we might need to re-auth if using Aistudio keys
      throw new Error("AUTH_REQUIRED");
    }
    throw error;
  }
};

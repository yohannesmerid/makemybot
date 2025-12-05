import { GoogleGenAI } from "@google/genai";
import { DocumentFile } from '../types';

export const generateRAGResponse = async (
  query: string, 
  documents: DocumentFile[],
  history: { role: string; text: string }[],
  apiKey?: string
): Promise<string> => {
  try {
    // SECURITY: We intentionally do NOT use process.env.API_KEY here.
    // In a client-side open source project, using env vars can accidentally leak keys 
    // if the user builds the app and deploys it publicly. 
    // We force the key to be passed from the UI (memory only).
    const finalKey = apiKey;
    
    if (!finalKey) {
      return "⚠️ Configuration Error: No Google API Key provided. Please enter your key in the 'API Keys' tab to test the demo.";
    }

    // Initialize client dynamically with the specific key
    const ai = new GoogleGenAI({ apiKey: finalKey });
    const modelId = "gemini-2.5-flash";
    
    // 1. Construct the Context (Client-Side RAG Simulation)
    // Note: In production, this logic happens on the Python backend.
    const context = documents.map(doc => `--- DOCUMENT: ${doc.name} ---\n${doc.content}`).join("\n\n");

    const systemInstruction = `
      You are a specialized AI Support Agent. Your sole purpose is to assist users based ONLY on the provided Knowledge Base.

      STRICT GUIDELINES:
      1. Use the provided Context to answer the user's question.
      2. If the answer cannot be found in the context, politely say: "I don't have that information in my documentation." Do not make up facts.
      3. Format your response nicely using Markdown.
      4. Maintain a professional, helpful, and warm tone.
    `;

    // 2. Prepare the prompt with context
    const finalPrompt = `
      KNOWLEDGE BASE CONTEXT:
      ${context}

      USER QUERY:
      ${query}
    `;

    // 3. Sanitize History
    const validHistory = history.filter((msg, index) => {
      // Filter out empty messages or invalid roles if necessary
      if (!msg.text) return false;
      return true;
    });

    // 4. Call Gemini
    const response = await ai.models.generateContent({
      model: modelId,
      contents: [
        ...validHistory.map(h => ({
          role: h.role,
          parts: [{ text: h.text }]
        })),
        {
          role: 'user',
          parts: [{ text: finalPrompt }]
        }
      ],
      config: {
        systemInstruction: systemInstruction,
        temperature: 0.2, // Low temperature for high factual accuracy
      }
    });

    return response.text || "I apologize, I couldn't generate a response.";
  } catch (error: any) {
    console.error("Gemini API Error:", error);
    
    if (error.message?.includes("API key not valid") || error.status === 400) {
        return "Error: The provided API Key is invalid or expired. Please check your settings.";
    }
    
    return "I'm having trouble connecting to the knowledge base right now. Please try again later.";
  }
};
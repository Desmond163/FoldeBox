import { GoogleGenAI, Modality } from "@google/genai";

const apiKey = process.env.API_KEY || ''; // Injected by environment
const ai = new GoogleGenAI({ apiKey });

const SYSTEM_INSTRUCTION = `
You are the Senior Solutions Architect for Folde.AI. You are demonstrating the "FoldeBox", an enterprise-grade on-premise AI workstation.
Your tone is professional, technical, yet accessible (B2B Enterprise sales).
Key Product Selling Points:
- Name: FoldeBox (NOT Folde.AI Box).
- Core Value: Total Data Sovereignty. No data leaves the premise.
- Specs: NVIDIA RTX 5080 (or dual configurations), up to 256GB RAM, 8TB NVMe.
- Use Cases: Local LLM hosting (Mixtral/DeepSeek), RAG pipelines, sensitive document analysis.
- Chassis: Matte black, minimalist, efficient cooling.
- Branding: Only "FoldeBox" appears on the hardware.

Answer questions concisely. If asked for a "tour", provide a 30-second punchy pitch about security and performance.
`;

export const generateResponse = async (
  history: { role: string; parts: { text: string }[] }[],
  message: string
): Promise<string> => {
  try {
    const model = ai.models.getGenerativeModel({
      model: "gemini-2.5-flash",
      systemInstruction: SYSTEM_INSTRUCTION,
    });

    const chat = model.startChat({
      history: history,
    });

    const result = await chat.sendMessage(message);
    const response = await result.response;
    return response.text();
  } catch (error) {
    console.error("Gemini Chat Error:", error);
    return "I apologize, but I'm currently having trouble connecting to the neural core. Please check your connection.";
  }
};

export const generateSpeech = async (text: string): Promise<ArrayBuffer | null> => {
  try {
    // Using the specifically requested TTS model
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-preview-tts",
      contents: {
        parts: [{ text: text }],
      },
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: 'Fenrir' }, // Deep, authoritative voice
          },
        },
      },
    });

    const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    
    if (base64Audio) {
      const binaryString = atob(base64Audio);
      const len = binaryString.length;
      const bytes = new Uint8Array(len);
      for (let i = 0; i < len; i++) {
        bytes[i] = binaryString.charCodeAt(i);
      }
      return bytes.buffer;
    }
    return null;
  } catch (error) {
    console.error("Gemini TTS Error:", error);
    return null;
  }
};

export const playAudioBuffer = async (buffer: ArrayBuffer) => {
  try {
    const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
    const audioBuffer = await audioContext.decodeAudioData(buffer);
    const source = audioContext.createBufferSource();
    source.buffer = audioBuffer;
    source.connect(audioContext.destination);
    source.start(0);
  } catch (e) {
    console.error("Audio Playback Error", e);
  }
};

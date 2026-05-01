
import { GoogleGenAI, GenerateContentResponse, Type } from "@google/genai";
import { Message, MentorFeedback, ExampleData } from "../types";
import { MENTOR_SYSTEM_PROMPT, FEEDBACK_SYSTEM_PROMPT, EXAMPLE_PLAN_PROMPT, COMPILER_SYSTEM_PROMPT } from "../constants";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const MODEL_CHAT = 'gemini-3-flash-preview';
const MODEL_ANALYSIS = 'gemini-3-flash-preview'; 

export const sendMessageToMentor = async (
  history: Message[],
  currentIntent: string,
  currentCode: string
): Promise<string> => {
  try {
    // Contexto PASIVO: Le damos la información pero le prohibimos actuar sobre ella si no se le pide.
    const contextPrompt = `
[INFORMACIÓN DE FONDO - NO ANALIZAR]
El usuario está trabajando en este Plan:
"""${currentIntent || "(Vacío)"}"""

Y tiene este Código:
"""${currentCode || "(Vacío)"}"""

INSTRUCCIÓN PRIORITARIA:
Ignora la "Información de Fondo" a menos que el usuario pregunte específicamente por ella.
Responde SOLAMENTE a la última pregunta del historial de chat.
Sé breve y socrático.
`;
    
    const contents = history.map(msg => ({
      role: msg.role === 'user' ? 'user' : 'model',
      parts: [{ text: msg.content }]
    }));

    const chat = ai.chats.create({
      model: MODEL_CHAT,
      config: {
        systemInstruction: MENTOR_SYSTEM_PROMPT,
      },
      history: contents.slice(0, -1)
    });

    const lastMsg = history[history.length - 1];
    const fullMessage = `${contextPrompt}\n\nPREGUNTA DEL USUARIO: ${lastMsg.content}`;

    const result: GenerateContentResponse = await chat.sendMessage({
      message: fullMessage
    });

    return result.text || "Hubo un error al conectar con el Mentor.";
  } catch (error) {
    console.error("Error sending message to Gemini:", error);
    return "Lo siento, perdí la conexión.";
  }
};

export const analyzeStudentWork = async (intentText: string, codeText: string): Promise<MentorFeedback> => {
  try {
    const prompt = `
    [PROYECTO DEL ALUMNO]
    PLAN: "${intentText.substring(0, 1500)}"
    CÓDIGO: "${codeText.substring(0, 1000)}"

    [INSTRUCCIÓN]
    Ejecuta el Algoritmo de Validación por Fases definido en tu System Prompt.
    Recuerda: Si el Plan no es PERFECTO, checklist debe enfocarse solo en el plan y suggestionSnippet debe ser NULL.
    `;

    const response = await ai.models.generateContent({
      model: MODEL_ANALYSIS,
      contents: prompt,
      config: {
        systemInstruction: FEEDBACK_SYSTEM_PROMPT,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            status: { type: Type.STRING, enum: ["neutral", "success", "warning", "error"] },
            summary: { type: Type.STRING },
            checklist: { 
                type: Type.ARRAY,
                items: { type: Type.STRING }
            },
            suggestionSnippet: { type: Type.STRING },
            planAnalysis: {
                type: Type.OBJECT,
                properties: {
                    objective: { type: Type.STRING, enum: ["missing", "partial", "complete"] },
                    materials: { type: Type.STRING, enum: ["missing", "partial", "complete"] },
                    connections: { type: Type.STRING, enum: ["missing", "partial", "complete"] },
                    logic: { type: Type.STRING, enum: ["missing", "partial", "complete"] },
                    libraries: { type: Type.STRING, enum: ["missing", "partial", "complete"] },
                },
                required: ["objective", "materials", "connections", "logic", "libraries"]
            },
            codeAnalysis: {
                type: Type.OBJECT,
                properties: {
                    libraries: { type: Type.STRING, enum: ["missing", "partial", "complete"] },
                    definitions: { type: Type.STRING, enum: ["missing", "partial", "complete"] },
                    setup: { type: Type.STRING, enum: ["missing", "partial", "complete"] },
                    loop: { type: Type.STRING, enum: ["missing", "partial", "complete"] },
                    functions: { type: Type.STRING, enum: ["missing", "partial", "complete"] },
                },
                required: ["libraries", "definitions", "setup", "loop", "functions"]
            }
          },
          required: ["status", "summary", "checklist", "planAnalysis", "codeAnalysis"],
        }
      }
    });

    const text = response.text;
    if (!text) throw new Error("Empty response");
    
    return JSON.parse(text) as MentorFeedback;

  } catch (error) {
    console.error("Error analyzing work:", error);
    return {
      status: 'neutral',
      summary: 'Analizando...',
      checklist: ['Verificando completitud del plan...', 'Revisando coherencia...'],
      suggestionSnippet: '',
      planAnalysis: {
          objective: 'missing',
          materials: 'missing',
          connections: 'missing',
          logic: 'missing',
          libraries: 'missing'
      },
      codeAnalysis: {
          libraries: 'missing',
          definitions: 'missing',
          setup: 'missing',
          loop: 'missing',
          functions: 'missing'
      }
    };
  }
};

export const generateExamplePlan = async (): Promise<ExampleData> => {
  try {
    const response = await ai.models.generateContent({
      model: MODEL_CHAT,
      contents: EXAMPLE_PLAN_PROMPT,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
            type: Type.OBJECT,
            properties: {
                plan: { type: Type.STRING },
                code: { type: Type.STRING }
            },
            required: ["plan", "code"]
        }
      }
    });
    
    const text = response.text;
    if(!text) throw new Error("No data");
    return JSON.parse(text) as ExampleData;

  } catch (error) {
    console.error("Error generating example:", error);
    return {
        plan: "Error al cargar ejemplo.",
        code: "// Error al cargar ejemplo"
    };
  }
};

export const compileSketch = async (code: string): Promise<{ success: boolean; logs: string[] }> => {
  try {
    const response = await ai.models.generateContent({
      model: MODEL_ANALYSIS,
      contents: `CODE TO COMPILE:\n${code}`,
      config: {
        systemInstruction: COMPILER_SYSTEM_PROMPT,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            success: { type: Type.BOOLEAN },
            logs: { 
              type: Type.ARRAY,
              items: { type: Type.STRING }
            }
          },
          required: ["success", "logs"]
        }
      }
    });
    
    const text = response.text;
    if (!text) throw new Error("Empty compiler response");
    
    return JSON.parse(text);
  } catch (error) {
    console.error("Compiler error:", error);
    return {
      success: false,
      logs: ["Error crítico: No se pudo conectar con el compilador en la nube.", "Verifica tu conexión a internet."]
    };
  }
};

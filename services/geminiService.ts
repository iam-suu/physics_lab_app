import { GoogleGenAI, Type } from "@google/genai";
import { Language } from "../types";

// Initialize Gemini Client
// IMPORTANT: process.env.API_KEY is injected by the environment.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const MODEL_TEXT = 'gemini-3-flash-preview';
// Changed from image-preview (generation) to pro-preview (reasoning/vision) for accurate analysis
const MODEL_VISION = 'gemini-3-pro-preview'; 

/**
 * Analyzes an oscilloscope image based on specific lab stage criteria.
 */
export const analyzeOscilloscopeImage = async (
  base64Image: string,
  mimeType: string,
  stageContext: string,
  language: Language
): Promise<{ passed: boolean; feedback: string }> => {
  
  const langInstruction = language === 'zh' 
    ? "Respond in Chinese (Simplified). The feedback must be helpful to a student." 
    : "Respond in French. The feedback must be helpful to a student.";

  const systemPrompt = `
    You are a strict Physics Laboratory Teaching Assistant. 
    Your job is to verify if the student's oscilloscope screen matches the requirement.
    
    Output JSON format: { "passed": boolean, "feedback": "string" }
    
    Criteria for Stage 1 (Triangle Wave):
    - Shape: Triangle wave.
    - Amplitude: ~4V peak-to-peak (Vmax ~3V, Vmin ~-1V if offset is considered, or just check 4 squares vertical if scale is 1V).
    - Offset: ~1V DC offset.
    - Scale X: 100us.
    - Scale Y: 1.00V.
    - Trigger: Stable (Green lines/indicators visible).
    
    Criteria for Stage 3 (Step Response/RC Circuit):
    - Shape: Exponential decay (discharge) or rise (charge).
    - Signal: Should show the "Step" input vs the capacitor voltage (curved line).
    - Sync: Signal should be stable.

    ${langInstruction}
  `;

  const userPrompt = `Analyze this oscilloscope image for the following context: ${stageContext}. 
  Be specific about which parameter is wrong if any (e.g., "Timebase should be 100us but looks like 500us").
  If the image is blurry or unreadable, ask them to retake it.`;

  try {
    const response = await ai.models.generateContent({
      model: MODEL_VISION,
      contents: {
        parts: [
          { inlineData: { mimeType: mimeType, data: base64Image } },
          { text: userPrompt }
        ]
      },
      config: {
        systemInstruction: systemPrompt,
        responseMimeType: 'application/json',
        responseSchema: {
            type: Type.OBJECT,
            properties: {
                passed: { type: Type.BOOLEAN },
                feedback: { type: Type.STRING }
            },
            required: ['passed', 'feedback']
        }
      }
    });

    const result = JSON.parse(response.text || '{}');
    return result;
  } catch (error) {
    console.error("Gemini Vision Error:", error);
    const errFeedback = language === 'zh' ? "分析图片出错，请重试。" : "Erreur d'analyse de l'image. Veuillez réessayer.";
    return { passed: false, feedback: errFeedback };
  }
};

/**
 * Validates student answers to theoretical questions.
 */
export const validateAnswer = async (
  question: string,
  userAnswer: string,
  expectedConcept: string,
  language: Language
): Promise<{ correct: boolean; response: string }> => {

  const langInstruction = language === 'zh' 
    ? "Respond in Chinese (Simplified)." 
    : "Respond in French.";

  const prompt = `
    You are a Physics Tutor. The student is answering a question about an oscilloscope experiment.
    
    Question: "${question}"
    Student Answer: "${userAnswer}"
    Expected Concept/Keywords: "${expectedConcept}"
    
    Is the student's answer conceptually correct based on the expected keywords? 
    It doesn't have to be exact, but must capture the physics meaning.
    If it is correct, praise them briefly.
    If incorrect, explain the concept of "${expectedConcept}" briefly.
    
    ${langInstruction}
    
    Return JSON: { "correct": boolean, "response": "string" }
  `;

  try {
    const response = await ai.models.generateContent({
      model: MODEL_TEXT,
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
            type: Type.OBJECT,
            properties: {
                correct: { type: Type.BOOLEAN },
                response: { type: Type.STRING }
            },
            required: ['correct', 'response']
        }
      }
    });

    return JSON.parse(response.text || '{}');
  } catch (error) {
    console.error("Gemini Text Error:", error);
    const errResp = language === 'zh' ? "无法验证答案。" : "Impossible de valider la réponse.";
    return { correct: false, response: errResp };
  }
};

/**
 * Validates the math for the final uncertainty calculation.
 */
export const validateMeasurements = async (
  data: { dt: string; R: string; C: string },
  language: Language
): Promise<{ correct: boolean; feedback: string }> => {
  
  const langInstruction = language === 'zh' 
    ? "Respond in Chinese (Simplified)." 
    : "Respond in French.";

  const prompt = `
    Verify the student's calculation for an RC circuit.
    Student Data:
    - Delta t (time constant or rise time): ${data.dt}
    - Resistance R: ${data.R}
    - Calculated Capacitance C: ${data.C}
    
    Physics Formula approximation: tau = R * C. 
    So C should be roughly dt / R (or related depending on if dt is half-life etc, assume standard tau for this lab).
    
    Check if the math holds up (within 20% margin of error).
    Also check if units seem plausible (usually uF or nF).
    
    ${langInstruction}

    Return JSON: { "correct": boolean, "feedback": "string" }
  `;

  try {
    const response = await ai.models.generateContent({
      model: MODEL_TEXT,
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
            type: Type.OBJECT,
            properties: {
                correct: { type: Type.BOOLEAN },
                feedback: { type: Type.STRING }
            },
            required: ['correct', 'feedback']
        }
      }
    });

    return JSON.parse(response.text || '{}');
  } catch (error) {
    const errFeed = language === 'zh' ? "验证计算出错。" : "Erreur de validation des calculs.";
    return { correct: false, feedback: errFeed };
  }
};
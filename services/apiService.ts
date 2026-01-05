import { StageId, MeasurementData, StudentProfile } from "../types";

// Configuration for your backend server URL
// In production, this should point to your real server, e.g., "https://api.mylabschool.com"
const API_BASE_URL = process.env.REACT_APP_API_URL || "http://localhost:3000/api";

/**
 * Sends student data to the backend storage.
 * Note: Since we don't have a real backend running in this preview, 
 * this checks for connectivity and logs the payload.
 */
async function postData(endpoint: string, payload: any) {
  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    return await response.json();
  } catch (error) {
    console.warn(`[Mock Backend] Failed to send data to ${endpoint}. Is the backend running?`);
    console.log("Payload:", payload);
    // Return a mock success to allow the app to function in demo mode
    return { success: true, mock: true };
  }
}

export const apiService = {
  /**
   * Registers a student session.
   */
  login: async (student: StudentProfile) => {
    return postData("/students/login", student);
  },

  /**
   * Uploads an image submission and the AI verification result.
   */
  submitImage: async (studentId: string, stage: StageId, base64Image: string, passed: boolean, feedback: string) => {
    return postData("/submissions/image", {
      studentId,
      stage,
      image: base64Image, // Note: For production, consider uploading to S3/Object Storage and sending URL
      passed,
      feedback,
      timestamp: new Date().toISOString()
    });
  },

  /**
   * Submits answers to text questions.
   */
  submitAnswers: async (studentId: string, stage: StageId, answers: Record<string, string>) => {
    return postData("/submissions/answers", {
      studentId,
      stage,
      answers,
      timestamp: new Date().toISOString()
    });
  },

  /**
   * Submits final measurements.
   */
  submitMeasurements: async (studentId: string, measurements: MeasurementData, passed: boolean) => {
    return postData("/submissions/measurements", {
      studentId,
      measurements,
      passed,
      timestamp: new Date().toISOString()
    });
  }
};
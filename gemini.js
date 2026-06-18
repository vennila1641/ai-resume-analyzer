// Client-side service for interacting with the Google Gemini API directly via HTTP fetch.
// This avoids server-side requirements and NPM packages.

/**
 * Sends a request to the Gemini API.
 * @param {string} apiKey - The user's Gemini API key.
 * @param {string} prompt - The prompt to send.
 * @param {boolean} jsonMode - Whether to request JSON output.
 * @returns {Promise<any>}
 */
async function callGemini(apiKey, prompt, jsonMode = false) {
  const model = "gemini-1.5-flash"; // Highly reliable, fast, and cost-effective
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;
  
  const requestBody = {
    contents: [
      {
        parts: [
          { text: prompt }
        ]
      }
    ]
  };

  if (jsonMode) {
    requestBody.generationConfig = {
      responseMimeType: "application/json"
    };
  }

  try {
    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(requestBody)
    });

    if (!response.ok) {
      const errData = await response.json().catch(() => ({}));
      const message = errData?.error?.message || `HTTP error! status: ${response.status}`;
      throw new Error(message);
    }

    const data = await response.json();
    const responseText = data.candidates?.[0]?.content?.parts?.[0]?.text;
    
    if (!responseText) {
      throw new Error("Empty response received from Gemini API.");
    }

    if (jsonMode) {
      // Sometimes Gemini wraps JSON in markdown blocks even with responseMimeType
      let cleanText = responseText.trim();
      if (cleanText.startsWith("```json")) {
        cleanText = cleanText.substring(7, cleanText.length - 3).trim();
      } else if (cleanText.startsWith("```")) {
        cleanText = cleanText.substring(3, cleanText.length - 3).trim();
      }
      return JSON.parse(cleanText);
    }

    return responseText;
  } catch (error) {
    console.error("Gemini API Error:", error);
    throw error;
  }
}

/**
 * Analyzes the raw text of a resume and returns a structured analysis.
 */
export async function analyzeResume(apiKey, resumeText) {
  const prompt = `
You are an expert ATS (Applicant Tracking System) reviewer and hiring manager.
Analyze the following resume text and return a structured JSON report.
Strictly adhere to the following JSON structure:

{
  "personalInfo": {
    "name": "string",
    "email": "string",
    "phone": "string",
    "location": "string",
    "summary": "string"
  },
  "experience": [
    {
      "company": "string",
      "role": "string",
      "duration": "string",
      "location": "string",
      "bullets": ["string"]
    }
  ],
  "education": [
    {
      "degree": "string",
      "institution": "string",
      "duration": "string",
      "location": "string",
      "description": "string"
    }
  ],
  "skills": {
    "programming": ["string"],
    "databases": ["string"],
    "tools": ["string"],
    "core": ["string"],
    "soft": ["string"]
  },
  "languages": ["string"],
  "projects": [
    {
      "title": "string",
      "description": "string"
    }
  ],
  "atsAnalysis": {
    "score": number (0-100),
    "matchRate": number (0-100),
    "metrics": {
      "formatting": { "status": "good|warning|error", "label": "string", "score": number (0-100), "details": "string" },
      "keywords": { "status": "good|warning|error", "label": "string", "score": number (0-100), "details": "string" },
      "experience": { "status": "good|warning|error", "label": "string", "score": number (0-100), "details": "string" },
      "skillsDensity": { "status": "good|warning|error", "label": "string", "score": number (0-100), "details": "string" }
    },
    "strengths": ["string"],
    "weaknesses": ["string"],
    "recommendations": ["string"]
  }
}

Resume text:
${resumeText}
`;

  return callGemini(apiKey, prompt, true);
}

/**
 * Matches a resume against a job description.
 */
export async function matchJobDescription(apiKey, resumeText, jobTitle, jobDescription) {
  const prompt = `
You are an expert ATS recruiter. Analyze the following resume text against the target Job Title and Job Description.
Calculate an ATS compatibility score, extract matching skills, identify gaps (skills in job description missing from resume), and provide constructive feedback.

Return a structured JSON object strictly matching this format:
{
  "score": number (0-100),
  "jobTitle": "string",
  "matches": ["string"],
  "gaps": ["string"],
  "feedback": "string",
  "matchingSkills": ["string"],
  "missingSkills": ["string"]
}

Job Title: ${jobTitle}
Job Description:
${jobDescription}

Resume Text:
${resumeText}
`;

  return callGemini(apiKey, prompt, true);
}

/**
 * Generates custom interview questions based on the resume.
 */
export async function generateInterviewQuestions(apiKey, resumeText, targetRole) {
  const prompt = `
Based on the following resume text and the target role "${targetRole || 'Software Engineer'}", generate 4 custom interview questions (mix of Technical and HR/Behavioral questions).
For each question, provide a suggested model answer.

Return a structured JSON array strictly matching this format:
[
  {
    "id": number,
    "type": "Technical" | "HR / Behavior",
    "question": "string",
    "answer": "string"
  }
]

Resume Text:
${resumeText}
`;

  return callGemini(apiKey, prompt, true);
}

/**
 * Sends a chat message to Gemini with resume context.
 */
export async function chatAboutResume(apiKey, resumeText, chatHistory, userMessage) {
  // Format history for context
  const historyText = chatHistory
    .map(msg => `${msg.sender === 'user' ? 'User' : 'Assistant'}: ${msg.text}`)
    .join('\n');

  const prompt = `
You are an expert AI Career Coach. You have analyzed the user's resume below.
Answer the user's question about their resume professionally and constructively. Suggest edits, formatting, or project adjustments when appropriate. Keep your response friendly, clear, and actionable.

Resume Context:
${resumeText}

Conversation History:
${historyText}

User: ${userMessage}
Assistant:
`;

  return callGemini(apiKey, prompt, false);
}

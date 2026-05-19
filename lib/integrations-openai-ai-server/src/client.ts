import OpenAI from "openai";

// Support standard OpenAI, and Gemini API keys natively
let apiKey = process.env.GEMINI_API_KEY || process.env.AI_INTEGRATIONS_OPENAI_API_KEY || process.env.OPENAI_API_KEY || "";
let baseURL = process.env.AI_INTEGRATIONS_OPENAI_BASE_URL || "https://api.openai.com/v1";

// If a Gemini API key is provided, automatically route to Google's OpenAI-compatible endpoint
if (process.env.GEMINI_API_KEY && !process.env.AI_INTEGRATIONS_OPENAI_BASE_URL) {
  baseURL = "https://generativelanguage.googleapis.com/v1beta/openai/";
}

export const isAIConfigured = !!apiKey;

export const openai = new OpenAI({
  apiKey: apiKey || "mock-key",
  baseURL: baseURL,
});

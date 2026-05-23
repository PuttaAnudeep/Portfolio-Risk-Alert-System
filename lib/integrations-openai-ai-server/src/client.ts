import OpenAI from "openai";

// Exclusively support Google Gemini API
const apiKey = process.env.GEMINI_API_KEY || "";
const baseURL = "https://generativelanguage.googleapis.com/v1beta/openai/";

export const isAIConfigured = !!apiKey;

export const openai = new OpenAI({
  apiKey: apiKey || "mock-key",
  baseURL: baseURL,
});


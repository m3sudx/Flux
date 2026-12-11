import { GoogleGenAI } from "@google/genai";
import { env } from "./env";

const apiKey = env.GEMINI_API_KEY;

if (!apiKey) {
  throw new Error("Missing GEMINI_API_KEY environment variable");
}

export const gemini = new GoogleGenAI({ apiKey });

import { GoogleGenerativeAI } from '@google/generative-ai';

const apiKey = process.env.NEXT_PUBLIC_GEMINI_API_KEY || '';

if (!apiKey) {
    console.error('Gemini API Key is missing in environment variables');
}

export const genAI = new GoogleGenerativeAI(apiKey);

export const getGeminiModel = () => {
    return genAI.getGenerativeModel({
        model: "gemini-2.5-flash",
    }, { apiVersion: 'v1' });
};

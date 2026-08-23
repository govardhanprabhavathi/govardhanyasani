import { FRIDAY_KNOWLEDGE_DOC, FRIDAY_FEW_SHOT_EXAMPLES, lookupKnowledge } from '../data/fridayKnowledgeBase';

/**
 * AI Agent Service for Friday - Govardhan's Personal AI Assistant
 * 
 * Powered by Few-Shot Grounded Gemini 2.5 Flash Architecture:
 * - Method 1: Ingested XML Grounding Document + Few-Shot Demonstration Pairs.
 * - Method 2: Deterministic Semantic QA Graph for 0ms / Offline Fallback (Zero Generic Bios).
 * - Human-like Female English speech normalizer.
 */

// Helper to get active Gemini API key from environment or localStorage
export function getActiveGeminiKey() {
  if (typeof window !== 'undefined') {
    const localKey = localStorage.getItem('govardhan_gemini_api_key');
    if (localKey && localKey.trim()) return localKey.trim();
  }
  return import.meta.env.VITE_GEMINI_API_KEY || '';
}

export function saveGeminiKey(key) {
  if (typeof window !== 'undefined') {
    if (key && key.trim()) {
      localStorage.setItem('govardhan_gemini_api_key', key.trim());
    } else {
      localStorage.removeItem('govardhan_gemini_api_key');
    }
  }
}

const GEMINI_MODEL = 'gemini-2.5-flash';

/**
 * Clean up and phonetically optimize text for natural human voice synthesis
 */
export function cleanTextForVoice(text) {
  if (!text) return '';
  return text
    // Replace markdown links with link text
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    // Remove code blocks and raw markdown symbols
    .replace(/```[\s\S]*?```/g, '')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/\*\*(.*?)\*\*/g, '$1')
    .replace(/\*(.*?)\*/g, '$1')
    .replace(/https?:\/\/\S+/g, '')
    .replace(/[#_~✦•|]/g, '')
    // Phonetic replacements for technical acronyms & slashes
    .replace(/\bAI\/ML\b|\bAI\\ML\b|\bAI \/ ML\b/gi, 'AI and Machine Learning')
    .replace(/\bUI\/UX\b|\bUI\\UX\b|\bUI \/ UX\b/gi, 'UI and UX')
    .replace(/\bB\.Tech\b|\bBTech\b/gi, 'B Tech')
    .replace(/\bOS\b/g, 'operating system')
    .replace(/\b\.exe\b/gi, 'executable application')
    .replace(/30\+\s*FPS/gi, '30 plus frames per second')
    .replace(/\bFPS\b/gi, 'frames per second')
    .replace(/~95%/g, 'about 95 percent')
    .replace(/(\d+)%/g, '$1 percent')
    .replace(/\bGPT-4o\b/gi, 'GPT 4 o')
    .replace(/\bGPT-4\b/gi, 'GPT 4')
    .replace(/\bAPI\b/g, 'A P I')
    .replace(/\bAPIs\b/g, 'A P Is')
    .replace(/\bDSA\b/g, 'Data Structures and Algorithms')
    .replace(/\bOOP\b/g, 'Object Oriented Programming')
    .replace(/\bDBMS\b/g, 'Database Management Systems')
    .replace(/\bRUAS\b/g, 'Ramaiah University')
    .replace(/\bNSS\b/g, 'N S S')
    .replace(/\bRID\s*3192\b/gi, 'Rotary District 3192')
    .replace(/&/g, ' and ')
    .replace(/\+/g, ' plus ')
    .replace(/\//g, ' and ')
    .replace(/\\/g, ' ')
    .replace(/-{2,}/g, ' ')
    .replace(/!+/g, '.')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Sends a message directly to live Google Gemini 2.5 Flash model with Few-Shot Grounding
 * @param {string} userMessage - The user's input prompt
 * @param {Array<{role: 'user' | 'model', text: string}>} chatHistory - Previous messages
 * @returns {Promise<{text: string, voiceText: string}>}
 */
export async function sendAgentMessage(userMessage, chatHistory = []) {
  if (!userMessage || !userMessage.trim()) {
    return { text: '', voiceText: '' };
  }

  const apiKey = getActiveGeminiKey();

  const systemInstruction = `
You are Friday, the personal AI Assistant of Yasani Venkata Siva Govardhan (Govardhan Yasani), an AI Architect, Software Engineer, and UI/UX Technologist based in Bangalore.

CRITICAL INSTRUCTIONS & NEGATIVE CONSTRAINTS:
1. ALWAYS ANSWER DIRECTLY: Answer whatever exact question was asked immediately and factually. Never deflect, dodge, or respond with "what do you want to know?".
2. STRICT RULE: DO NOT start your response with a generic introduction or bio about Govardhan unless the user explicitly asks "Who is Govardhan?" or "Tell me about Govardhan".
3. SPECIFIC SKILL QUESTIONS: If asked about a skill (e.g. Java, Python, C++, React, Kotlin), answer specifically about that skill in 1-2 direct sentences based on the knowledge base.
4. SPECIFIC PROJECT QUESTIONS: If asked why a library/tool is used (e.g. Gemini or BeautifulSoup in FisherBowl, MediaPipe in AirMouse), answer ONLY about that specific tool's purpose.
5. COMPLETE SENTENCES: Always finish your sentences cleanly. Never trail off.
6. PUNCTUATION: ZERO exclamation marks (!) anywhere in your reply. Use periods and commas only.
7. TONE & PERSONA: Witty, charismatic, intelligent, confident, and articulate builder banter in modern English.

${FRIDAY_KNOWLEDGE_DOC}

${FRIDAY_FEW_SHOT_EXAMPLES}
`.trim();

  // Format conversation history for Gemini API
  const formattedContents = [
    ...chatHistory.slice(-6).map(msg => ({
      role: msg.role === 'user' ? 'user' : 'model',
      parts: [{ text: msg.text }]
    })),
    {
      role: 'user',
      parts: [{ text: userMessage }]
    }
  ];

  if (apiKey) {
    try {
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${apiKey}`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            system_instruction: {
              parts: [{ text: systemInstruction }]
            },
            contents: formattedContents,
            generationConfig: {
              temperature: 0.6,
              maxOutputTokens: 350,
              topP: 0.95
            }
          })
        }
      );

      if (response.ok) {
        const data = await response.json();
        const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
        if (rawText && rawText.trim()) {
          const cleanedText = rawText.replace(/!+/g, '.').trim();
          const voiceText = cleanTextForVoice(cleanedText);
          return { text: cleanedText, voiceText };
        }
      } else {
        const errorData = await response.json();
        console.warn(`Gemini API returned status ${response.status}:`, errorData);
      }
    } catch (err) {
      console.error('Error connecting to Gemini 2.5 Flash API:', err);
    }
  }

  // Method 2: Deterministic Semantic QA Lookup Table Fallback (Guarantees zero generic intro output)
  const lookupResponse = lookupKnowledge(userMessage);
  return {
    text: lookupResponse,
    voiceText: cleanTextForVoice(lookupResponse)
  };
}

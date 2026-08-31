import { GOVARDHAN_PROFILE, generateSystemPrompt } from '../data/govardhanProfile';

/**
 * AI Agent Service for Govardhan's Assistant (Friday)
 * 
 * Features:
 * - Multi-Key Load Balancing & Pool Rotation (Round-robin across multiple API keys)
 * - Automatic Failover on 429 (Rate Limit / Quota Exceeded)
 * - Sliding context window (limits history to last 4 messages to save tokens)
 * - Multi-model fallback (gemini-2.0-flash -> gemini-1.5-flash)
 * - Enriched offline fallback with zero downtime
 */

const GEMINI_MODELS = ['gemini-2.0-flash', 'gemini-2.0-flash-lite', 'gemini-1.5-flash'];
let currentKeyIndex = 0;

/**
 * Retrieves all configured Gemini API keys as an array
 * Supports comma-separated keys in VITE_GEMINI_API_KEYS, VITE_GEMINI_API_KEY, and localStorage.
 */
export function getAllGeminiKeys() {
  const keys = [];

  if (typeof window !== 'undefined') {
    const customKey = localStorage.getItem('govardhan_gemini_api_key');
    if (customKey && customKey.trim()) {
      customKey.split(',').forEach(k => {
        const trimmed = k.trim();
        if (trimmed) keys.push(trimmed);
      });
    }
  }

  // Environment variables
  const envMulti = import.meta.env.VITE_GEMINI_API_KEYS || '';
  if (envMulti) {
    envMulti.split(',').forEach(k => {
      const trimmed = k.trim();
      if (trimmed && !keys.includes(trimmed)) keys.push(trimmed);
    });
  }

  const envSingle = import.meta.env.VITE_GEMINI_API_KEY || '';
  if (envSingle && envSingle.trim() && !keys.includes(envSingle.trim())) {
    keys.push(envSingle.trim());
  }

  return keys;
}

export function getActiveGeminiKey() {
  const keys = getAllGeminiKeys();
  if (keys.length === 0) return '';
  return keys[currentKeyIndex % keys.length];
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

/**
 * Formats multi-turn chat history strictly matching Gemini API requirements:
 * 1. Must start with role: 'user' (filters out initial assistant greetings).
 * 2. Roles must strictly alternate: user -> model -> user -> model.
 * 3. Limits history to the last 4 turns to conserve token quota.
 */
function formatGeminiContents(chatHistory, userMessage) {
  const recentHistory = chatHistory.slice(-4); // Sliding window of recent 4 messages
  const contents = [];
  let lastRole = null;

  for (const msg of recentHistory) {
    if (!msg.text || !msg.text.trim()) continue;
    const role = (msg.role === 'user' || msg.sender === 'user') ? 'user' : 'model';

    // Gemini requires the conversation to START with a user message
    if (contents.length === 0 && role !== 'user') {
      continue;
    }

    if (role === lastRole) {
      contents[contents.length - 1].parts[0].text += `\n${msg.text}`;
    } else {
      contents.push({
        role,
        parts: [{ text: msg.text }]
      });
      lastRole = role;
    }
  }

  // Append current user query
  if (lastRole === 'user') {
    contents[contents.length - 1].parts[0].text += `\n${userMessage}`;
  } else {
    contents.push({
      role: 'user',
      parts: [{ text: userMessage }]
    });
  }

  return contents;
}

/**
 * Intelligent local fallback responses mapped from the knowledge base
 * Ensures rich, dynamic answers even when offline or before an API key is provided.
 */
function getOfflineFallbackResponse(userMessage) {
  const query = userMessage.toLowerCase();

  // 1. Introduction & About Govardhan
  if (
    query.includes('tell me about govardhan') ||
    query.includes('who is govardhan') ||
    query.includes('introduce') ||
    query.includes('introduction') ||
    query.includes('details') ||
    query.includes('about himself') ||
    query.includes('about you')
  ) {
    return "Yasani Venkata Siva Govardhan is an AI Architect, Software Engineer, and UI/UX Technologist based in Bangalore. He is pursuing his B.Tech in AI & Machine Learning at M. S. Ramaiah University (Class of 2027) and serves as President of the Rotaract Club of Bangalore Warriors. He specializes in building autonomous AI systems like FisherBowl, computer vision tools like AirMouse, developer tooling like PixInspect, and running his digital agency Pixcross.";
  }

  // 2. Projects & Work
  if (query.includes('project') || query.includes('built') || query.includes('work') || query.includes('portfolio') || query.includes('full stack') || query.includes('apps')) {
    return "Govardhan has architected several high-impact projects: FisherBowl (autonomous AI email triage with Gemini on GCP), PixInspect (Chrome extension for CSS isolation and GPT-4o component generation), AirMouse 2.0 (30+ FPS gesture OS interface via MediaPipe), VOYAGER (native Android flight booking app in Kotlin), and Pixcross (his design agency with 6+ live production web applications).";
  }

  // 3. AirMouse
  if (query.includes('airmouse') || query.includes('gesture')) {
    return "AirMouse is a zero-hardware gesture-controlled OS interface Govardhan built in Python with OpenCV and MediaPipe. It tracks 21 hand landmarks in real time at 30+ FPS with sub-100ms latency, enabling touchless clicks, scrolling, and window navigation. AirMouse 2.0 is packaged as a standalone Windows executable.";
  }

  // 4. PixInspect
  if (query.includes('pixinspect') || query.includes('css') || query.includes('extension')) {
    return "PixInspect is a developer tooling Chrome Extension Govardhan built to isolate user-authored CSS in sandboxed DOMs, cutting manual debugging time by about 95%. It also integrates an OpenAI GPT-4o pipeline that transforms live web elements directly into clean React and Tailwind CSS components.";
  }

  // 5. FisherBowl
  if (query.includes('fisherbowl') || query.includes('email') || query.includes('mail') || query.includes('triage')) {
    return "FisherBowl is an intelligent email management platform Govardhan developed using the Gmail API and Google Gemini on Google Cloud Platform. It autonomously categorizes inbox emails, prioritizes critical messages, and performs automatic spam and promotional cleanup.";
  }

  // 6. Skills & Tech Stack
  if (query.includes('skill') || query.includes('stack') || query.includes('tech') || query.includes('language') || query.includes('python') || query.includes('react')) {
    return "Govardhan's technical stack includes Python, JavaScript/React, Node.js, Express, MongoDB, MySQL, and SQL. In AI/ML, he specializes in Google Gemini, OpenAI GPT-4o, MediaPipe, OpenCV, TensorFlow, and PyTorch, backed by high-fidelity UI/UX design in Figma and Tailwind CSS.";
  }

  // 7. Contact & Hiring
  if (query.includes('contact') || query.includes('hire') || query.includes('email') || query.includes('reach') || query.includes('linkedin') || query.includes('github') || query.includes('phone')) {
    return "You can reach Govardhan directly via email at govardhanprabhavathi@gmail.com, on LinkedIn at linkedin.com/in/govardhan-yasani, or explore his repositories on GitHub at github.com/govardhanprabhavathi.";
  }

  // 8. Education & University
  if (query.includes('education') || query.includes('college') || query.includes('university') || query.includes('degree') || query.includes('ramaiah') || query.includes('ruas')) {
    return "Govardhan is pursuing his Bachelor of Technology (B.Tech) in Artificial Intelligence & Machine Learning at M. S. Ramaiah University of Applied Sciences (RUAS Technology Campus / Peenya Campus, Bangalore), graduating in 2027.";
  }

  // 9. Leadership & Rotaract / NSS
  if (query.includes('rotaract') || query.includes('leadership') || query.includes('club') || query.includes('nss') || query.includes('warriors')) {
    return "Govardhan is the President (2025–26) of the Rotaract Club of Bangalore Warriors (RID 3192), leading community initiatives like Project Warmth for All and international twin club pacts with Sri Lanka and Bangladesh. He is also the Student Lead Coordinator for NSS RUAS RTC.";
  }

  return "Hello. I am Friday, Govardhan's Assistant. I can tell you all about his AI projects (FisherBowl, AirMouse, PixInspect), his full-stack engineering stack, leadership roles, or how to get in touch with him. What would you like to explore?";
}

/**
 * Clean up text for natural voice synthesis (strip markdown, asterisks, urls)
 */
export function cleanTextForVoice(text) {
  return text
    .replace(/\*\*(.*?)\*\*/g, '$1') // remove bold asterisks
    .replace(/\*(.*?)\*/g, '$1')     // remove italics
    .replace(/`([^`]+)`/g, '$1')     // remove inline code backticks
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1') // markdown links -> link text
    .replace(/https?:\/\/\S+/g, '')  // remove raw URLs
    .replace(/[#!_~]/g, '')          // remove special symbols
    .replace(/✦/g, '')               // remove stars
    .replace(/!+/g, '.')             // replace exclamation marks with periods
    .replace(/\s+/g, ' ')            // normalize whitespace
    .trim();
}

/**
 * Streams a message response from Friday in real-time with Server-Sent Events (SSE),
 * fast timeouts, multi-key rotation, and graceful fallback.
 * 
 * @param {string} userMessage - The user's input prompt
 * @param {Array<{role: 'user' | 'model', text: string}>} chatHistory - Previous messages
 * @param {Function} onChunk - Callback receiving ({ delta: string, text: string }) on each token stream
 * @returns {Promise<{text: string, voiceText: string}>}
 */
export async function streamAgentMessage(userMessage, chatHistory = [], onChunk = null) {
  if (!userMessage || !userMessage.trim()) {
    return { text: '', voiceText: '' };
  }

  const allKeys = getAllGeminiKeys();

  // If no keys configured, use knowledge fallback
  if (allKeys.length === 0) {
    const fallbackText = getOfflineFallbackResponse(userMessage);
    if (onChunk) {
      onChunk({ delta: fallbackText, text: fallbackText });
    }
    return {
      text: fallbackText,
      voiceText: cleanTextForVoice(fallbackText)
    };
  }

  const systemInstruction = generateSystemPrompt();
  const formattedContents = formatGeminiContents(chatHistory, userMessage);
  const totalKeys = allKeys.length;

  for (let keyAttempt = 0; keyAttempt < totalKeys; keyAttempt++) {
    const currentKey = allKeys[(currentKeyIndex + keyAttempt) % totalKeys];

    for (const model of GEMINI_MODELS) {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 6000); // 6s fast-fail timeout

      try {
        const response = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/${model}:streamGenerateContent?alt=sse&key=${currentKey}`,
          {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json'
            },
            signal: controller.signal,
            body: JSON.stringify({
              system_instruction: {
                parts: [{ text: systemInstruction }]
              },
              contents: formattedContents,
              generationConfig: {
                temperature: 0.7,
                maxOutputTokens: 600,
                topP: 0.95
              }
            })
          }
        );

        clearTimeout(timeoutId);

        if (response.ok && response.body) {
          const reader = response.body.getReader();
          const decoder = new TextDecoder();
          let buffer = '';
          let accumulatedText = '';

          while (true) {
            const { done, value } = await reader.read();
            if (done) break;

            buffer += decoder.decode(value, { stream: true });
            const lines = buffer.split('\n');
            buffer = lines.pop() || '';

            for (const line of lines) {
              const trimmed = line.trim();
              if (trimmed.startsWith('data:')) {
                const jsonStr = trimmed.substring(5).trim();
                if (jsonStr) {
                  try {
                    const parsed = JSON.parse(jsonStr);
                    const chunkText = parsed?.candidates?.[0]?.content?.parts?.[0]?.text || '';
                    if (chunkText) {
                      accumulatedText += chunkText;
                      if (onChunk) {
                        onChunk({
                          delta: chunkText,
                          text: accumulatedText.replace(/!+/g, '.')
                        });
                      }
                    }
                  } catch {
                    // Ignore transient SSE JSON parsing fragments
                  }
                }
              }
            }
          }

          if (accumulatedText.trim()) {
            currentKeyIndex = (currentKeyIndex + 1) % totalKeys;
            const cleanedText = accumulatedText.replace(/!+/g, '.');
            return {
              text: cleanedText,
              voiceText: cleanTextForVoice(cleanedText)
            };
          }
        } else if (response.status === 429) {
          console.warn(`Gemini Key rate limit (429). Rotating to next key.`);
          break; // Switch to next key in pool
        } else if (response.status === 400 || response.status === 403) {
          console.warn(`Gemini API key error (${response.status}). Moving to next key.`);
          break; // Don't keep trying other models with a broken key
        } else {
          console.warn(`Gemini model ${model} status ${response.status}`);
        }
      } catch (err) {
        clearTimeout(timeoutId);
        console.warn(`Gemini stream attempt failed for ${model}:`, err.name === 'AbortError' ? 'Request Timeout (6s)' : err.message);
      }
    }
  }

  // If all live API attempts fail, provide rich fallback response
  console.warn('All API keys/models exhausted or rate limited. Using knowledge base response.');
  const fallbackText = getOfflineFallbackResponse(userMessage);
  if (onChunk) {
    onChunk({ delta: fallbackText, text: fallbackText });
  }
  return {
    text: fallbackText,
    voiceText: cleanTextForVoice(fallbackText)
  };
}

/**
 * Non-streaming wrapper for backwards compatibility
 */
export async function sendAgentMessage(userMessage, chatHistory = []) {
  return streamAgentMessage(userMessage, chatHistory);
}

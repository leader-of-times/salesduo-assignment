import { GoogleGenAI } from '@google/genai';

// Initialize Gemini AI client
let genAI;

function getGeminiClient() {
  if (!genAI) {
    const apiKey = process.env.GEMINI_API_KEY;
    
    if (!apiKey) {
      throw new Error('GEMINI_API_KEY is not configured in environment variables');
    }
    
    genAI = new GoogleGenAI({ apiKey });
  }
  
  return genAI;
}

/**
 * Create a structured prompt for meeting minutes extraction
 */
export function createPrompt(meetingText) {
  return `You are an AI assistant specialized in extracting structured information from meeting notes.

Analyze the following meeting notes and extract:
1. A 2-3 sentence summary of the meeting
2. A list of key decisions made
3. A structured list of action items with task, owner (if mentioned), and deadline (if mentioned)

Meeting Notes:
"""
${meetingText}
"""

Respond ONLY with valid JSON in this exact format (no markdown, no code blocks, just raw JSON):
{
  "summary": "2-3 sentence summary here",
  "decisions": ["decision 1", "decision 2"],
  "actionItems": [
    {
      "task": "task description",
      "owner": "person name or null",
      "due": "deadline or null"
    }
  ]
}

Important:
- Keep the summary concise (2-3 sentences maximum)
- Extract ALL decisions mentioned
- For action items without an owner or deadline, use null
- Ensure the response is valid JSON only`;
}

/**
 * Parse and validate AI response
 */
export function parseAIResponse(responseText) {
  try {
    // Remove any markdown code blocks if present
    let cleanedText = responseText.trim();
    
    // Remove ```json and ``` if present
    if (cleanedText.startsWith('```')) {
      cleanedText = cleanedText.replace(/```json?\s*/g, '').replace(/```\s*$/g, '');
    }
    
    const parsed = JSON.parse(cleanedText);
    
    // Validate structure
    if (!parsed.summary || !Array.isArray(parsed.decisions) || !Array.isArray(parsed.actionItems)) {
      throw new Error('Invalid response structure from AI');
    }
    
    // Validate action items structure
    for (const item of parsed.actionItems) {
      if (!item.task) {
        throw new Error('Action item missing required "task" field');
      }
    }
    
    return parsed;
  } catch (error) {
    throw new Error(`Failed to parse AI response: ${error.message}`);
  }
}

/**
 * Process meeting notes with Gemini AI
 */
export async function processMeetingNotes(meetingText, options = {}) {
  const { timeout = 30000 } = options; // 30 second default timeout
  
  try {
    const client = getGeminiClient();
    const prompt = createPrompt(meetingText);
    
    // Create timeout promise
    const timeoutPromise = new Promise((_, reject) => {
      setTimeout(() => reject(new Error('AI request timeout')), timeout);
    });
    
    // Race between AI request and timeout
    const response = await Promise.race([
      client.models.generateContent({
        model: 'gemini-2.0-flash-exp',
        contents: prompt,
        config: {
          temperature: 0.3,
          topP: 0.95,
          topK: 40,
          maxOutputTokens: 2048,
        }
      }),
      timeoutPromise
    ]);
    
    const text = response.text;
    
    return parseAIResponse(text);
  } catch (error) {
    // Enhance error messages
    if (error.message.includes('timeout')) {
      throw new Error('AI service timeout - please try again');
    }
    
    if (error.message.includes('API key')) {
      throw new Error('Invalid or missing API key');
    }
    
    if (error.message.includes('quota') || error.message.includes('rate limit')) {
      throw new Error('API rate limit exceeded - please try again later');
    }
    
    throw error;
  }
}

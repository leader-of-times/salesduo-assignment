import { NextResponse } from 'next/server';
import { processMeetingNotes } from '@/lib/gemini';

/**
 * POST /api/process-meeting
 * Accepts meeting notes as raw text or .txt file upload
 * Returns extracted summary, decisions, and action items
 */
export async function POST(request) {
  try {
    let meetingText = '';
    const contentType = request.headers.get('content-type') || '';
    
    // Handle different input formats
    if (contentType.includes('multipart/form-data')) {
      // File upload
      const formData = await request.formData();
      const file = formData.get('file');
      
      if (!file) {
        return NextResponse.json(
          { error: 'No file provided. Please upload a .txt file.' },
          { status: 400 }
        );
      }
      
      // Validate file type
      if (!file.name.endsWith('.txt')) {
        return NextResponse.json(
          { error: 'Invalid file type. Please upload a .txt file.' },
          { status: 400 }
        );
      }
      
      // Read file content
      meetingText = await file.text();
      
    } else if (contentType.includes('application/json')) {
      // Raw text in JSON body
      const body = await request.json();
      meetingText = body.text || body.meetingNotes || body.content || '';
      
    } else {
      // Plain text body
      meetingText = await request.text();
    }
    
    // Validate input
    if (!meetingText || meetingText.trim().length === 0) {
      return NextResponse.json(
        { error: 'Meeting notes are required. Please provide text content.' },
        { status: 400 }
      );
    }
    
    // Check minimum length
    if (meetingText.trim().length < 10) {
      return NextResponse.json(
        { error: 'Meeting notes are too short. Please provide meaningful content.' },
        { status: 400 }
      );
    }
    
    // Check maximum length (to avoid token limits)
    if (meetingText.length > 50000) {
      return NextResponse.json(
        { error: 'Meeting notes are too long. Maximum 50,000 characters allowed.' },
        { status: 400 }
      );
    }
    
    // Process with AI
    const result = await processMeetingNotes(meetingText, {
      timeout: 30000 // 30 seconds
    });
    
    // Return successful response
    return NextResponse.json(result, { status: 200 });
    
  } catch (error) {
    console.error('Error processing meeting notes:', error);
    
    // Handle specific error types
    if (error.message.includes('timeout')) {
      return NextResponse.json(
        { error: 'Request timeout. The AI service took too long to respond. Please try again.' },
        { status: 504 }
      );
    }
    
    if (error.message.includes('API key')) {
      return NextResponse.json(
        { error: 'API configuration error. Please contact the administrator.' },
        { status: 500 }
      );
    }
    
    if (error.message.includes('rate limit') || error.message.includes('quota')) {
      return NextResponse.json(
        { error: 'API rate limit exceeded. Please try again in a few moments.' },
        { status: 429 }
      );
    }
    
    if (error.message.includes('parse')) {
      return NextResponse.json(
        { error: 'Failed to parse AI response. Please try again.' },
        { status: 500 }
      );
    }
    
    // Generic error
    return NextResponse.json(
      { 
        error: 'An unexpected error occurred while processing your request.',
        details: process.env.NODE_ENV === 'development' ? error.message : undefined
      },
      { status: 500 }
    );
  }
}

/**
 * GET handler for API documentation
 */
export async function GET() {
  return NextResponse.json({
    endpoint: '/api/process-meeting',
    method: 'POST',
    description: 'Extract summary, decisions, and action items from meeting notes',
    inputFormats: {
      json: {
        contentType: 'application/json',
        body: {
          text: 'Your meeting notes here...'
        }
      },
      file: {
        contentType: 'multipart/form-data',
        formData: {
          file: 'meeting-notes.txt'
        }
      },
      plainText: {
        contentType: 'text/plain',
        body: 'Your meeting notes here...'
      }
    },
    outputFormat: {
      summary: 'string (2-3 sentences)',
      decisions: ['array of strings'],
      actionItems: [
        {
          task: 'string (required)',
          owner: 'string or null',
          due: 'string or null'
        }
      ]
    },
    errors: {
      400: 'Bad Request - Missing or invalid input',
      429: 'Too Many Requests - Rate limit exceeded',
      500: 'Internal Server Error',
      504: 'Gateway Timeout - AI service timeout'
    }
  });
}

import { NextRequest, NextResponse } from 'next/server';
import { API_CONFIG } from '@/config/api';
import { FeedbackCreate, FeedbackResponse } from '@/types/feedback';

export async function POST(request: NextRequest) {
  try {
    const body: FeedbackCreate = await request.json();
    
    if (!body.text || body.text.trim().length === 0) {
      return NextResponse.json(
        { detail: 'Feedback text is required' },
        { status: 400 }
      );
    }

    // Forward the request to the FastAPI backend
    const response = await fetch(`${API_CONFIG.FASTAPI_URL}/feedback`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
    });

    if (!response.ok) {
      const errorData = await response.json();
      return NextResponse.json(
        { detail: errorData.detail || 'Failed to submit feedback' },
        { status: response.status }
      );
    }

    const feedbackResponse: FeedbackResponse = await response.json();
    
    return NextResponse.json(feedbackResponse, { status: 201 });
  } catch (error) {
    console.error('Feedback API error:', error);
    return NextResponse.json(
      { detail: 'Internal server error' },
      { status: 500 }
    );
  }
}

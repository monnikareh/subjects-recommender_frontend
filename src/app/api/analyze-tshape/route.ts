import { NextRequest, NextResponse } from 'next/server';
import { API_CONFIG, TSHAPE_CONFIG } from '@/config/api';
import { TShapeRequest } from '@/types/t-shape';

export async function POST(request: NextRequest) {
  try {
    const { subjects, facultyFilter, minPercentage, completedCourses } = await request.json();

    if (!subjects || !Array.isArray(subjects)) {
      return NextResponse.json({ error: 'Invalid subjects data' }, { status: 400 });
    }

    const tshapeRequest: TShapeRequest = {
      subjects: subjects,
      faculty_filter: facultyFilter || null,
      min_percentage: minPercentage || null,
      completed_courses: completedCourses || null
    };

    try {
      const response = await fetch(`${API_CONFIG.FASTAPI_URL}/tshape/analyze`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(tshapeRequest),
        signal: AbortSignal.timeout(TSHAPE_CONFIG.TIMEOUT_MS),
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error('FastAPI error:', errorText);
        return NextResponse.json(
          {
            error: 'T-shape analysis failed',
            details: `FastAPI returned ${response.status}: ${errorText}`,
            success: false
          },
          { status: 500 }
        );
      }

      const analysisResult = await response.json();
      console.log('T-shape analysis successful:', analysisResult);

      // Return the backend response structure directly
      return NextResponse.json(analysisResult);
    } catch (error) {
      console.error('FastAPI connection error:', error);
      return NextResponse.json(
        { 
          error: 'T-shape analysis failed', 
          details: error instanceof Error ? error.message : 'Failed to connect to analysis service',
          success: false
        }, 
        { status: 500 }
      );
    }
  } catch (error) {
    console.error('T-shape analysis error:', error);
    return NextResponse.json(
      {
        error: 'T-shape analysis failed',
        details: error instanceof Error ? error.message : 'Unknown error',
        success: false
      },
      { status: 500 }
    );
  }
}

import { NextRequest, NextResponse } from 'next/server';
import { API_CONFIG, TSHAPE_CONFIG } from '@/config/api';

// Define the types based on the FastAPI models
interface SubjectData {
  subject: string;
  description?: string;
  credits: number;
}

interface TShapeRequest {
  subjects: SubjectData[];
  faculty_filter?: string;
  min_percentage?: number;
}

interface CategoryInfo {
  name: string;
  percentage: number;
  credits: number;
  is_depth: boolean;
}

interface TShapeResponse {
  depth: number;
  breadth: number;
  depth_categories: string[];
  breadth_categories: string[];
  category_percentages: Record<string, number>;
  all_categories: CategoryInfo[];
  threshold_used: number;
  matched_subjects: number;
  unmatched_subjects: number;
  total_subjects: number;
  total_credits: number;
  database_courses_used: number;
}

export async function POST(request: NextRequest) {
  try {
    const { subjects, facultyFilter, minPercentage } = await request.json();

    if (!subjects || !Array.isArray(subjects)) {
      return NextResponse.json({ error: 'Invalid subjects data' }, { status: 400 });
    }

    // Convert the subjects to the format expected by the FastAPI endpoint
    const subjectData: SubjectData[] = subjects.map((subject: any) => ({
      subject: subject.name,
      description: subject.description || '',
      credits: subject.credits || 0
    }));

    // Prepare the request body for the FastAPI endpoint
    const tshapeRequest: TShapeRequest = {
      subjects: subjectData,
      faculty_filter: facultyFilter || null,
      min_percentage: minPercentage || null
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

      // Transform the response to match our frontend expectations
      const transformedResponse = {
        success: true,
        message: 'T-shape analysis completed successfully',
        analysis: analysisResult,
        metadata: {
          analyzedAt: new Date().toISOString(),
          facultyFilter: facultyFilter || 'all',
          minPercentage: minPercentage || 'dynamic'
        }
      };
      return NextResponse.json(transformedResponse);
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

import { NextRequest, NextResponse } from 'next/server';
import { API_CONFIG } from '@/config/api';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    // Validate required fields
    if (!body.depth_categories || !body.breadth_categories) {
      return NextResponse.json(
        { error: 'depth_categories and breadth_categories are required' }, 
        { status: 400 }
      );
    }

    // Prepare the request for FastAPI
    const fastApiRequest = {
      depth_categories: body.depth_categories,
      breadth_categories: body.breadth_categories,
      max_credits: body.max_credits || 30,
      study_type: body.study_type || 'magisterský navazující',
      current_credits: body.current_credits || {},
      max_depth_cats: body.max_depth_cats || 4,
      fields_of_study: body.fields_of_study || null,
      completed_courses: body.completed_courses || [],
      faculty: body.faculty || 'FI'
    };

    console.log('Sending request to FastAPI:', fastApiRequest);

    // Call FastAPI endpoint
    const response = await fetch(`${API_CONFIG.FASTAPI_URL}/recommendations/simple`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(fastApiRequest),
    });

    if (!response.ok) {
      const errorData = await response.json();
      console.error('FastAPI error:', errorData);
      return NextResponse.json(
        { error: errorData.detail || 'FastAPI request failed' }, 
        { status: response.status }
      );
    }

    const data = await response.json();
    console.log('FastAPI response:', data);

    return NextResponse.json({
      success: true,
      data: data
    });

  } catch (error) {
    console.error('Simple recommendations error:', error);
    return NextResponse.json(
      { error: 'Failed to get recommendations' }, 
      { status: 500 }
    );
  }
}








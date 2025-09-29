import { NextRequest, NextResponse } from 'next/server';
import { API_CONFIG } from '@/config/api';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    // Validate required fields - now allow either categories or sentences
    if ((!body.depth_categories || body.depth_categories.length === 0) && (!body.depth_sentences || body.depth_sentences.length === 0)) {
      return NextResponse.json(
        { error: 'At least one depth category or depth sentence is required' }, 
        { status: 400 }
      );
    }
    
    if ((!body.breadth_categories || body.breadth_categories.length === 0) && (!body.breadth_sentences || body.breadth_sentences.length === 0)) {
      return NextResponse.json(
        { error: 'At least one breadth category or breadth sentence is required' }, 
        { status: 400 }
      );
    }

    let categoryTargetTexts = {};
    if (body.category_target_texts && typeof body.category_target_texts === 'object') {
      categoryTargetTexts = body.category_target_texts;
    } else if (body.category_target_texts && typeof body.category_target_texts === 'string') {
      try {
          const entries: [string, string][] = body.category_target_texts
              .split(';')
              .map((entry: string): [string, string] => {
                  const [key, ...valueParts] = entry.split(':');
                  return [key.trim(), valueParts.join(':').trim()];
              })
              .filter(([key, value]: [string, string]) => key && value);

      categoryTargetTexts = Object.fromEntries(entries);
      } catch (e) {
        console.warn('Failed to parse category_target_texts string:', body.category_target_texts);
        categoryTargetTexts = {};
      }
    }

    let currentCredits = {};
    if (body.current_credits && typeof body.current_credits === 'object') {
      currentCredits = body.current_credits;
    } else if (body.current_credits && typeof body.current_credits === 'string') {
      try {
        currentCredits = JSON.parse(body.current_credits);
      } catch (e) {
        console.warn('Failed to parse current_credits as JSON:', body.current_credits);
        currentCredits = {};
      }
    }

    // Prepare the request for FastAPI
    const fastApiRequest = {
      depth_categories: body.depth_categories || [],
      breadth_categories: body.breadth_categories || [],
      depth_sentences: body.depth_sentences || [],
      breadth_sentences: body.breadth_sentences || [],
      max_credits: body.max_credits || 30,
      study_type: body.study_type || '',
      current_credits: currentCredits,
      max_depth_cats: body.max_depth_cats || 4,
      fields_of_study: body.fields_of_study || null,
      completed_courses: body.completed_courses || [],
      faculty: body.faculty || '',
      category_target_texts: categoryTargetTexts,
    };

    console.log('Original category_target_texts:', body.category_target_texts);
    console.log('Processed category_target_texts object:', categoryTargetTexts);
    
    // Validate data types before sending
    console.log('Data type validation:');
    console.log('- depth_categories type:', typeof fastApiRequest.depth_categories, 'is array:', Array.isArray(fastApiRequest.depth_categories));
    console.log('- breadth_categories type:', typeof fastApiRequest.breadth_categories, 'is array:', Array.isArray(fastApiRequest.breadth_categories));
    console.log('- depth_sentences type:', typeof fastApiRequest.depth_sentences, 'is array:', Array.isArray(fastApiRequest.depth_sentences));
    console.log('- breadth_sentences type:', typeof fastApiRequest.breadth_sentences, 'is array:', Array.isArray(fastApiRequest.breadth_sentences));
    console.log('- category_target_texts type:', typeof fastApiRequest.category_target_texts, 'is object:', typeof fastApiRequest.category_target_texts === 'object');
    console.log('- completed_courses type:', typeof fastApiRequest.completed_courses, 'is array:', Array.isArray(fastApiRequest.completed_courses));
    console.log('- current_credits type:', typeof fastApiRequest.current_credits, 'is object:', typeof fastApiRequest.current_credits === 'object');
    
    console.log('Sending request to FastAPI:', fastApiRequest);

    const response = await fetch(`${API_CONFIG.FASTAPI_URL}/recommendations/simple`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(fastApiRequest),
    });

    if (!response.ok) {
      let errorData;
      try {
        errorData = await response.json();
        console.error('FastAPI error response:', errorData);
        console.error('FastAPI error status:', response.status);
        console.error('FastAPI error statusText:', response.statusText);
      } catch (parseError) {
        console.error('Failed to parse FastAPI error response:', parseError);
        const textResponse = await response.text();
        console.error('FastAPI raw error response:', textResponse);
        errorData = { detail: `FastAPI returned ${response.status}: ${textResponse}` };
      }
      
      return NextResponse.json(
        { error: `FastAPI request failed: ${errorData.detail || 'Unknown error'}` }, 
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








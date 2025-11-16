import { NextRequest, NextResponse } from 'next/server';
import { API_CONFIG } from '@/config/api';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const faculty = searchParams.get('faculty');

    // Build query parameters for FastAPI
    const queryParams = new URLSearchParams();
    if (faculty && faculty !== 'all') {
      queryParams.append('faculty', faculty);
    }

    const url = `${API_CONFIG.FASTAPI_URL}/categories${queryParams.toString() ? `?${queryParams.toString()}` : ''}`;
    
    console.log('Fetching categories from:', url);

    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      const errorData = await response.json();
      console.error('FastAPI categories error:', errorData);
      return NextResponse.json(
        { error: errorData.detail || 'Failed to fetch categories' }, 
        { status: response.status }
      );
    }

    const categories = await response.json();
    console.log('Categories fetched successfully:', categories.length, 'categories');

    return NextResponse.json({
      success: true,
      categories: categories
    });

  } catch (error) {
    console.error('Categories API error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch categories' }, 
      { status: 500 }
    );
  }
}




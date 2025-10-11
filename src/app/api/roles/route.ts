import { NextRequest, NextResponse } from 'next/server';
import { API_CONFIG } from '@/config/api';
import {RoleTemplate} from "@/types/t-shape";

export async function GET(request: NextRequest) {
  try {
    const backendUrl = `${API_CONFIG.FASTAPI_URL}/roles`;
    
    console.log(`Fetching role templates from: ${backendUrl}`);
    
    const response = await fetch(backendUrl, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
      signal: AbortSignal.timeout(10000),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error(`Backend API error: ${response.status} - ${errorText}`);
      
      return NextResponse.json(
        { 
          success: false, 
          error: `Backend API error: ${response.status} - ${errorText}` 
        },
        { status: response.status }
      );
    }

    const roleTemplates: RoleTemplate[] = await response.json();
    
    if (!Array.isArray(roleTemplates)) {
      return NextResponse.json(
        { success: false, error: 'Invalid response format from backend' },
        { status: 500 }
      );
    }
    
    if (roleTemplates.length === 0) {
      return NextResponse.json(
        { success: false, error: 'No role templates found' },
        { status: 404 }
      );
    }
    
    console.log(`Successfully loaded ${roleTemplates.length} role templates from backend`);
    
    return NextResponse.json({
      success: true,
      templates: roleTemplates
    });
    
  } catch (error) {
    console.error('Failed to fetch role templates from backend:', error);
    
    if (error instanceof Error) {
      if (error.name === 'AbortError') {
        return NextResponse.json(
          { success: false, error: 'Request timeout - backend server may be unavailable' },
          { status: 504 }
        );
      }
      
      if (error.message.includes('ECONNREFUSED') || error.message.includes('fetch failed')) {
        return NextResponse.json(
          { success: false, error: 'Cannot connect to backend server - please ensure it is running' },
          { status: 503 }
        );
      }
    }
    
    return NextResponse.json(
      { 
        success: false, 
        error: `Failed to fetch role templates: ${error instanceof Error ? error.message : 'Unknown error'}` 
      },
      { status: 500 }
    );
  }
}

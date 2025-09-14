import { NextRequest, NextResponse } from 'next/server';
import { parsePdfSyllabus } from '@/utils/pdf-parser';
import { API_CONFIG } from '@/config/api';

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get('file') as File;
    
    if (!file) {
      return NextResponse.json({ error: 'No file uploaded' }, { status: 400 });
    }

    if (file.type !== 'application/pdf') {
      return NextResponse.json({ error: 'Only PDF files are allowed' }, { status: 400 });
    }

    if (file.size > 10 * 1024 * 1024) { // 10MB limit
      return NextResponse.json({ error: 'File size too large' }, { status: 400 });
    }

    // Convert file to buffer for PDF parsing
    const fileBuffer = Buffer.from(await file.arrayBuffer());
    
    // Parse the PDF and extract syllabus information
    const parseResult = await parsePdfSyllabus(fileBuffer);
    
    if (!parseResult.success || !parseResult.data) {
      return NextResponse.json({ 
        error: parseResult.error || 'Failed to parse PDF' 
      }, { status: 400 });
    }

    // Call the analyze-tshape endpoint with the parsed data
    let tshapeAnalysis = null;
    try {
      const analysisResponse = await fetch(`${API_CONFIG.NEXT_PUBLIC_API_URL}/api/analyze-tshape`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          subjects: parseResult.data.subjects,
          facultyFilter: null, // Could be extracted from PDF or user input
          minPercentage: null // Use dynamic threshold
        }),
      });

      if (analysisResponse.ok) {
        tshapeAnalysis = await analysisResponse.json();
      } else {
        const errorData = await analysisResponse.json();
        console.error('T-shape analysis failed:', errorData);
        return NextResponse.json({ 
          error: 'T-shape analysis failed', 
          details: errorData.details || 'Analysis service returned an error',
          success: false
        }, { status: 500 });
      }
    } catch (error) {
      console.error('T-shape analysis error:', error);
      return NextResponse.json({ 
        error: 'T-shape analysis failed', 
        details: error instanceof Error ? error.message : 'Failed to connect to analysis service',
        success: false
      }, { status: 500 });
    }

    const response = {
      success: true,
      message: 'File uploaded and parsed successfully',
      fileInfo: {
        name: file.name,
        size: file.size,
        type: file.type
      },
      extractedData: parseResult.data,
      tshapeAnalysis: tshapeAnalysis
    };
    console.log(response.extractedData)
    return NextResponse.json(response);
  } catch (error) {
    console.error('Upload error:', error);
    return NextResponse.json({ error: 'Upload failed' }, { status: 500 });
  }
}


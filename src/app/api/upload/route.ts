import { NextRequest, NextResponse } from 'next/server';
import { parsePdfSyllabus } from '@/utils/pdf-parser';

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

    const fileBuffer = Buffer.from(await file.arrayBuffer());
    
    const parseResult = await parsePdfSyllabus(fileBuffer);
    
    if (!parseResult.success || !parseResult.data) {
      return NextResponse.json({ 
        error: parseResult.error || 'Failed to parse PDF' 
      }, { status: 400 });
    }

    const response = {
      success: true,
      message: 'File uploaded and parsed successfully',
      fileInfo: {
        name: file.name,
        size: file.size,
        type: file.type
      },
      extractedData: parseResult.data
    };
    
    console.log('PDF parsed successfully:', response.extractedData);
    return NextResponse.json(response);
  } catch (error) {
    console.error('Upload error:', error);
    return NextResponse.json({ error: 'Upload failed' }, { status: 500 });
  }
}


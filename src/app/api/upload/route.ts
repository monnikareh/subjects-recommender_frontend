import { NextRequest, NextResponse } from 'next/server';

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

    // Mock processing - in real implementation, you would:
    // 1. Save the file to storage
    // 2. Extract text from PDF
    // 3. Parse syllabus content
    // 4. Extract subject information

    const mockResponse = {
      success: true,
      message: 'File uploaded successfully',
      fileInfo: {
        name: file.name,
        size: file.size,
        type: file.type
      },
      extractedData: {
        subjects: [
          { name: 'Mathematics', category: 'Core', credits: 6 },
          { name: 'Physics', category: 'Core', credits: 6 },
          { name: 'Programming', category: 'Core', credits: 6 },
          { name: 'Data Structures', category: 'Core', credits: 6 },
          { name: 'Machine Learning', category: 'Specialization', credits: 4 },
          { name: 'Web Development', category: 'Specialization', credits: 4 },
          { name: 'Database Systems', category: 'Specialization', credits: 4 },
        ],
        totalCredits: 36,
        studyField: 'Computer Science',
        degreeLevel: 'Bachelor'
      }
    };

    return NextResponse.json(mockResponse);
  } catch (error) {
    console.error('Upload error:', error);
    return NextResponse.json({ error: 'Upload failed' }, { status: 500 });
  }
}


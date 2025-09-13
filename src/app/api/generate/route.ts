import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const { subjects, studyField } = await request.json();

    if (!subjects || !Array.isArray(subjects)) {
      return NextResponse.json({ error: 'Invalid subjects data' }, { status: 400 });
    }

    // Mock T-shape generation logic
    // In real implementation, this would use AI/ML to analyze subjects and categorize them
    
    const categorizedSubjects = subjects.map((subject: any, index: number) => {
      // Simple categorization logic based on subject name and category
      let position: 'top' | 'bottom' = 'top';
      let credits = subject.credits || 3;
      
      // Core subjects go to top (breadth)
      if (subject.category === 'Core' || 
          subject.name.toLowerCase().includes('math') ||
          subject.name.toLowerCase().includes('programming') ||
          subject.name.toLowerCase().includes('data structures') ||
          subject.name.toLowerCase().includes('algorithms')) {
        position = 'top';
        credits = Math.max(credits, 6); // Core subjects typically have more credits
      }
      // Specialization subjects go to bottom (depth)
      else if (subject.category === 'Specialization' ||
               subject.name.toLowerCase().includes('machine learning') ||
               subject.name.toLowerCase().includes('web development') ||
               subject.name.toLowerCase().includes('database') ||
               subject.name.toLowerCase().includes('artificial intelligence')) {
        position = 'bottom';
        credits = Math.max(credits, 4);
      }
      // Default to top for unknown subjects
      else {
        position = 'top';
      }

      return {
        id: index + 1,
        name: subject.name,
        category: subject.category,
        credits,
        position,
        x: Math.random() * 80 + 10, // Random position within the bar
        y: Math.random() * 60 + 20
      };
    });

    const topSubjects = categorizedSubjects.filter(s => s.position === 'top');
    const bottomSubjects = categorizedSubjects.filter(s => s.position === 'bottom');

    const mockResponse = {
      success: true,
      message: 'T-shape generated successfully',
      tShapeData: {
        topSubjects,
        bottomSubjects,
        metadata: {
          totalSubjects: subjects.length,
          breadthSubjects: topSubjects.length,
          depthSubjects: bottomSubjects.length,
          totalCredits: categorizedSubjects.reduce((sum, s) => sum + s.credits, 0),
          studyField: studyField || 'Computer Science',
          generatedAt: new Date().toISOString()
        }
      }
    };

    return NextResponse.json(mockResponse);
  } catch (error) {
    console.error('Generation error:', error);
    return NextResponse.json({ error: 'T-shape generation failed' }, { status: 500 });
  }
}


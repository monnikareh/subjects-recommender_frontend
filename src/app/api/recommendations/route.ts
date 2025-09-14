import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const { tShapeData, preferences } = await request.json();

    if (!tShapeData) {
      return NextResponse.json({ error: 'T-shape data required' }, { status: 400 });
    }

    // Mock recommendation engine
    // In real implementation, this would use ML algorithms to match subjects
    // based on the user's T-shape profile, career goals, and preferences

    const allRecommendations = [
      {
        id: 1,
        name: 'Advanced Machine Learning',
        category: 'Specialization',
        credits: 6,
        matchScore: 95,
        description: 'Deep dive into neural networks, deep learning algorithms, and advanced ML techniques.',
        prerequisites: ['Machine Learning', 'Linear Algebra', 'Statistics'],
        difficulty: 'Advanced',
        relevance: 'High',
        careerPaths: ['Data Scientist', 'ML Engineer', 'AI Researcher'],
        skills: ['Deep Learning', 'Neural Networks', 'TensorFlow', 'PyTorch']
      },
      {
        id: 2,
        name: 'Software Engineering',
        category: 'Core',
        credits: 6,
        matchScore: 88,
        description: 'Software development methodologies, design patterns, and project management.',
        prerequisites: ['Programming', 'Data Structures'],
        difficulty: 'Intermediate',
        relevance: 'High',
        careerPaths: ['Software Engineer', 'Tech Lead', 'Architect'],
        skills: ['Design Patterns', 'Agile', 'Testing', 'DevOps']
      },
      {
        id: 3,
        name: 'Computer Networks',
        category: 'Core',
        credits: 4,
        matchScore: 82,
        description: 'Network protocols, distributed systems, and network security fundamentals.',
        prerequisites: ['Programming', 'Mathematics'],
        difficulty: 'Intermediate',
        relevance: 'High',
        careerPaths: ['Network Engineer', 'DevOps Engineer', 'Security Engineer'],
        skills: ['TCP/IP', 'Network Security', 'Distributed Systems']
      },
      {
        id: 4,
        name: 'Artificial Intelligence',
        category: 'Specialization',
        credits: 6,
        matchScore: 90,
        description: 'AI algorithms, search techniques, knowledge representation, and expert systems.',
        prerequisites: ['Machine Learning', 'Algorithms', 'Logic'],
        difficulty: 'Advanced',
        relevance: 'High',
        careerPaths: ['AI Engineer', 'Research Scientist', 'AI Consultant'],
        skills: ['Search Algorithms', 'Knowledge Representation', 'Expert Systems']
      },
      {
        id: 5,
        name: 'Database Design',
        category: 'Core',
        credits: 4,
        matchScore: 85,
        description: 'Database modeling, SQL optimization, and database administration.',
        prerequisites: ['Database Systems', 'Programming'],
        difficulty: 'Intermediate',
        relevance: 'High',
        careerPaths: ['Database Administrator', 'Data Engineer', 'Backend Developer'],
        skills: ['SQL', 'Database Design', 'Performance Optimization']
      },
      {
        id: 6,
        name: 'Cybersecurity Fundamentals',
        category: 'Specialization',
        credits: 4,
        matchScore: 75,
        description: 'Security principles, cryptography, and network security practices.',
        prerequisites: ['Computer Networks', 'Programming'],
        difficulty: 'Intermediate',
        relevance: 'Medium',
        careerPaths: ['Security Analyst', 'Penetration Tester', 'Security Engineer'],
        skills: ['Cryptography', 'Security Analysis', 'Risk Assessment']
      },
      {
        id: 7,
        name: 'Mobile App Development',
        category: 'Specialization',
        credits: 4,
        matchScore: 70,
        description: 'Cross-platform mobile development using modern frameworks.',
        prerequisites: ['Web Development', 'Programming'],
        difficulty: 'Intermediate',
        relevance: 'Medium',
        careerPaths: ['Mobile Developer', 'Full-Stack Developer', 'App Developer'],
        skills: ['React Native', 'Flutter', 'iOS', 'Android']
      },
      {
        id: 8,
        name: 'Data Science',
        category: 'Specialization',
        credits: 6,
        matchScore: 92,
        description: 'Data analysis, visualization, and statistical modeling techniques.',
        prerequisites: ['Statistics', 'Programming', 'Mathematics'],
        difficulty: 'Advanced',
        relevance: 'High',
        careerPaths: ['Data Scientist', 'Data Analyst', 'Business Intelligence'],
        skills: ['Python', 'R', 'Statistics', 'Data Visualization']
      },
      {
        id: 9,
        name: 'Cloud Computing',
        category: 'Core',
        credits: 4,
        matchScore: 80,
        description: 'Cloud platforms, services, and deployment strategies.',
        prerequisites: ['Programming', 'Computer Networks'],
        difficulty: 'Intermediate',
        relevance: 'High',
        careerPaths: ['Cloud Engineer', 'DevOps Engineer', 'Solutions Architect'],
        skills: ['AWS', 'Azure', 'Docker', 'Kubernetes']
      },
      {
        id: 10,
        name: 'Human-Computer Interaction',
        category: 'Elective',
        credits: 3,
        matchScore: 65,
        description: 'User experience design, usability testing, and interface design principles.',
        prerequisites: ['Programming', 'Design'],
        difficulty: 'Beginner',
        relevance: 'Medium',
        careerPaths: ['UX Designer', 'UI Designer', 'Product Manager'],
        skills: ['User Research', 'Prototyping', 'Usability Testing']
      }
    ];

    // Simple matching algorithm based on T-shape data
    const scoredRecommendations = allRecommendations.map(rec => {
      let matchScore = 50; // Base score
      
      // Increase score based on existing subjects
      const hasCoreSkills = tShapeData.topSubjects?.some((s: any) => 
        s.category === 'Core' || s.category === 'Programming' || s.category === 'Mathematics'
      );
      const hasSpecialization = tShapeData.bottomSubjects?.some((s: any) => 
        s.category === 'Specialization' || s.category === 'Machine Learning'
      );

      if (rec.category === 'Core' && hasCoreSkills) matchScore += 20;
      if (rec.category === 'Specialization' && hasSpecialization) matchScore += 25;
      
      // Check for prerequisite matches
      const existingSubjectNames = [
        ...(tShapeData.topSubjects || []),
        ...(tShapeData.bottomSubjects || [])
      ].map(s => s.name.toLowerCase());
      
      const prerequisiteMatches = rec.prerequisites.filter(prereq => 
        existingSubjectNames.some(name => name.includes(prereq.toLowerCase()))
      ).length;
      
      matchScore += prerequisiteMatches * 10;
      
      // Add some randomness for variety
      matchScore += Math.random() * 10 - 5;
      
      return {
        ...rec,
        matchScore: Math.min(100, Math.max(0, Math.round(matchScore)))
      };
    });

    // Sort by match score and take top recommendations
    const sortedRecommendations = scoredRecommendations
      .sort((a, b) => b.matchScore - a.matchScore)
      .slice(0, 8);

    const mockResponse = {
      success: true,
      message: 'Recommendations generated successfully',
      recommendations: sortedRecommendations,
      metadata: {
        totalRecommendations: sortedRecommendations.length,
        averageMatchScore: Math.round(
          sortedRecommendations.reduce((sum, rec) => sum + rec.matchScore, 0) / sortedRecommendations.length
        ),
        generatedAt: new Date().toISOString(),
        basedOn: {
          breadthSkills: tShapeData.topSubjects?.length || 0,
          depthSkills: tShapeData.bottomSubjects?.length || 0,
          totalCredits: [
            ...(tShapeData.topSubjects || []),
            ...(tShapeData.bottomSubjects || [])
          ].reduce((sum, s) => sum + s.credits, 0)
        }
      }
    };

    return NextResponse.json(mockResponse);
  } catch (error) {
    console.error('Recommendation error:', error);
    return NextResponse.json({ error: 'Recommendation generation failed' }, { status: 500 });
  }
}


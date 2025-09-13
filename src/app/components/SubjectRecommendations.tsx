'use client';

import { useState, useEffect } from 'react';

interface Subject {
  id: number;
  name: string;
  category: string;
  credits: number;
  position: 'top' | 'bottom';
}

interface Recommendation {
  id: number;
  name: string;
  category: string;
  credits: number;
  matchScore: number;
  description: string;
  prerequisites: string[];
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  relevance: 'High' | 'Medium' | 'Low';
  faculty: string;
  careerPaths: string[];
  skills: string[];
}

interface SubjectRecommendationsProps {
  tShapeData: {
    topSubjects: Subject[];
    bottomSubjects: Subject[];
  } | null;
  facultyFilter?: string;
  difficultyFilter?: string;
  typeFilter?: string;
  creditRange?: { min: number; max: number };
}

export default function SubjectRecommendations({ 
  tShapeData, 
  facultyFilter = 'all', 
  difficultyFilter = 'all', 
  typeFilter = 'all', 
  creditRange = { min: 1, max: 10 } 
}: SubjectRecommendationsProps) {
  const [recommendations, setRecommendations] = useState<Recommendation[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedFilter, setSelectedFilter] = useState<'all' | 'high' | 'medium' | 'low'>('all');
  const [selectedDifficulty, setSelectedDifficulty] = useState<'all' | 'Beginner' | 'Intermediate' | 'Advanced'>('all');

    // Mock recommendations data
    const mockRecommendations: Recommendation[] = [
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
        faculty: 'computer-science',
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
      faculty: 'computer-science',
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
      faculty: 'computer-science',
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
      faculty: 'computer-science',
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
      faculty: 'computer-science',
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
      faculty: 'computer-science',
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
      faculty: 'computer-science',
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
      faculty: 'computer-science',
      careerPaths: ['Data Scientist', 'Data Analyst', 'Business Intelligence'],
      skills: ['Python', 'R', 'Statistics', 'Data Visualization']
    },
    {
      id: 9,
      name: 'Linear Algebra',
      category: 'Core',
      credits: 4,
      matchScore: 80,
      description: 'Vector spaces, linear transformations, and matrix operations.',
      prerequisites: ['Calculus', 'Mathematics'],
      difficulty: 'Intermediate',
      relevance: 'High',
      faculty: 'mathematics',
      careerPaths: ['Mathematician', 'Data Scientist', 'Engineer'],
      skills: ['Matrix Operations', 'Vector Spaces', 'Eigenvalues']
    },
    {
      id: 10,
      name: 'Business Strategy',
      category: 'Core',
      credits: 3,
      matchScore: 65,
      description: 'Strategic planning, competitive analysis, and business model development.',
      prerequisites: ['Economics', 'Management'],
      difficulty: 'Intermediate',
      relevance: 'Medium',
      faculty: 'business',
      careerPaths: ['Business Analyst', 'Strategy Consultant', 'Manager'],
      skills: ['Strategic Planning', 'Market Analysis', 'Business Modeling']
    }
  ];

  const generateRecommendations = async () => {
    setLoading(true);
    
    // Simulate API call delay
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    // Filter recommendations based on T-shape data
    const filteredRecommendations = mockRecommendations.filter(rec => {
      // Simple matching logic based on existing subjects
      const hasCoreSkills = tShapeData?.topSubjects.some(s => 
        s.category === 'Core' || s.category === 'Programming' || s.category === 'Mathematics'
      );
      const hasSpecialization = tShapeData?.bottomSubjects.some(s => 
        s.category === 'Specialization' || s.category === 'Machine Learning'
      );
      
      if (rec.category === 'Core' && hasCoreSkills) return true;
      if (rec.category === 'Specialization' && hasSpecialization) return true;
      return true; // Show all for demo
    });
    
    setRecommendations(filteredRecommendations);
    setLoading(false);
  };

  useEffect(() => {
    if (tShapeData) {
      generateRecommendations();
    }
  }, [tShapeData]);

  const filteredRecommendations = recommendations.filter(rec => {
    const relevanceMatch = selectedFilter === 'all' || 
      (selectedFilter === 'high' && rec.relevance === 'High') ||
      (selectedFilter === 'medium' && rec.relevance === 'Medium') ||
      (selectedFilter === 'low' && rec.relevance === 'Low');
    
    const difficultyMatch = selectedDifficulty === 'all' || rec.difficulty === selectedDifficulty;
    
    const facultyMatch = facultyFilter === 'all' || rec.faculty === facultyFilter;
    
    const typeMatch = typeFilter === 'all' || 
      (typeFilter === 'core' && rec.category === 'Core') ||
      (typeFilter === 'elective' && rec.category === 'Elective') ||
      (typeFilter === 'specialization' && rec.category === 'Specialization') ||
      (typeFilter === 'prerequisite' && rec.category === 'Prerequisite');
    
    const creditMatch = rec.credits >= creditRange.min && rec.credits <= creditRange.max;
    
    return relevanceMatch && difficultyMatch && facultyMatch && typeMatch && creditMatch;
  });

  const getMatchColor = (score: number) => {
    if (score >= 90) return 'text-green-600 bg-green-100';
    if (score >= 80) return 'text-yellow-600 bg-yellow-100';
    return 'text-red-600 bg-red-100';
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'Beginner': return 'text-green-600 bg-green-100';
      case 'Intermediate': return 'text-yellow-600 bg-yellow-100';
      case 'Advanced': return 'text-red-600 bg-red-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getRelevanceColor = (relevance: string) => {
    switch (relevance) {
      case 'High': return 'text-green-600 bg-green-100';
      case 'Medium': return 'text-yellow-600 bg-yellow-100';
      case 'Low': return 'text-red-600 bg-red-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  return (
    <div className="space-y-6">
      {/* T-Shape Summary */}
      {tShapeData && (
        <div className="bg-gray-50 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Your T-Shape Summary</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <h4 className="font-medium text-blue-700 mb-2">Breadth Skills ({tShapeData.topSubjects.length})</h4>
              <div className="flex flex-wrap gap-1">
                {tShapeData.topSubjects.map(subject => (
                  <span key={subject.id} className="bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded">
                    {subject.name}
                  </span>
                ))}
              </div>
            </div>
            <div>
              <h4 className="font-medium text-green-700 mb-2">Depth Skills ({tShapeData.bottomSubjects.length})</h4>
              <div className="flex flex-wrap gap-1">
                {tShapeData.bottomSubjects.map(subject => (
                  <span key={subject.id} className="bg-green-100 text-green-800 text-xs px-2 py-1 rounded">
                    {subject.name}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="bg-white rounded-lg p-4 border">
        <div className="flex flex-wrap gap-4 items-center">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Relevance</label>
            <select
              value={selectedFilter}
              onChange={(e) => setSelectedFilter(e.target.value as any)}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">All</option>
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Difficulty</label>
            <select
              value={selectedDifficulty}
              onChange={(e) => setSelectedDifficulty(e.target.value as any)}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">All</option>
              <option value="Beginner">Beginner</option>
              <option value="Intermediate">Intermediate</option>
              <option value="Advanced">Advanced</option>
            </select>
          </div>
          <div className="ml-auto">
            <button
              onClick={generateRecommendations}
              disabled={loading}
              className="bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white px-4 py-2 rounded-lg text-sm font-medium"
            >
              {loading ? 'Generating...' : 'Refresh Recommendations'}
            </button>
          </div>
        </div>
      </div>

      {/* Recommendations */}
      <div className="space-y-4">
        {loading ? (
          <div className="text-center py-8">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
            <p className="mt-4 text-gray-600">Generating personalized recommendations...</p>
          </div>
        ) : (
          filteredRecommendations.map(rec => (
            <div key={rec.id} className="bg-white rounded-lg border border-gray-200 p-6 hover:shadow-md transition-shadow">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">{rec.name}</h3>
                  <p className="text-gray-600">{rec.description}</p>
                </div>
                <div className="flex flex-col items-end space-y-2">
                  <span className={`px-3 py-1 rounded-full text-sm font-medium ${getMatchColor(rec.matchScore)}`}>
                    {rec.matchScore}% Match
                  </span>
                  <div className="flex space-x-2">
                    <span className={`px-2 py-1 rounded text-xs font-medium ${getDifficultyColor(rec.difficulty)}`}>
                      {rec.difficulty}
                    </span>
                    <span className={`px-2 py-1 rounded text-xs font-medium ${getRelevanceColor(rec.relevance)}`}>
                      {rec.relevance} Relevance
                    </span>
                  </div>
                </div>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                <div>
                  <span className="text-sm font-medium text-gray-700">Category:</span>
                  <span className="ml-2 text-sm text-gray-600">{rec.category}</span>
                </div>
                <div>
                  <span className="text-sm font-medium text-gray-700">Credits:</span>
                  <span className="ml-2 text-sm text-gray-600">{rec.credits}</span>
                </div>
                <div>
                  <span className="text-sm font-medium text-gray-700">Prerequisites:</span>
                  <span className="ml-2 text-sm text-gray-600">{rec.prerequisites.join(', ')}</span>
                </div>
              </div>
              
              <div className="flex justify-between items-center">
                <div className="flex space-x-2">
                  <button className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium">
                    Add to Plan
                  </button>
                  <button className="bg-gray-100 hover:bg-gray-200 text-gray-700 px-4 py-2 rounded-lg text-sm font-medium">
                    View Details
                  </button>
                </div>
                <div className="text-sm text-gray-500">
                  Based on your T-shape profile
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {!loading && filteredRecommendations.length === 0 && (
        <div className="text-center py-8">
          <p className="text-gray-500">No recommendations found with the current filters.</p>
        </div>
      )}
    </div>
  );
}

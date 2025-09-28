'use client';

import { useState, useEffect } from 'react';
import RecommendationDisplay from './RecommendationDisplay';
import { useTShape } from '@/contexts/TShapeContext';

interface RecommendationFormProps {
  onRecommendationsGenerated: (recommendations: any) => void;
}

interface RecommendationData {
  recommended_courses: any[];
  targets: Record<string, number>;
  total_credits: number;
  total_recommended_credits: number;
  depth_categories: string[];
  breadth_categories: string[];
  max_credits: number;
}

export default function RecommendationForm({ onRecommendationsGenerated }: RecommendationFormProps) {
  const {
    tshapeAnalysis,
    breadthCategories,
    depthCategories,
    categoryTargetTexts,
    originalSubjects
  } = useTShape();
  const [isLoading, setIsLoading] = useState(false);
  const [recommendations, setRecommendations] = useState<RecommendationData | null>(null);
  const [formData, setFormData] = useState({
    depth_categories: [] as string[],
    breadth_categories: [] as string[],
    max_credits: 30,
    study_type: '',
    max_depth_cats: 4,
    faculty: '',
      category_target_texts: {} as Record<string, string>
  });

  // Available study types
  const studyTypes = [
    'magisterský navazující',
    'bakalářský',
    'doktorský',
  ];

  // Available faculties
  const faculties = [
    { value: 'FI', label: 'FI (Faculty of Informatics)' },
    { value: 'PřF', label: 'PřF (Faculty of Science)' },
    { value: 'FF', label: 'FF (Faculty of Arts)' },
    { value: 'FSS', label: 'FSS (Faculty of Social Studies)' },
    { value: 'LF', label: 'LF (Faculty of Medicine)' },
    { value: 'PrF', label: 'PrF (Faculty of Law)' },
    { value: 'PdF', label: 'PdF (Faculty of Education)' },
    { value: 'ESF', label: 'ESF (Faculty of Economics and Administration)' }
  ];


  // Update form data when categories from T-shape change
  useEffect(() => {
    if (breadthCategories.length > 0 || depthCategories.length > 0) {
      setFormData(prev => ({
        ...prev,
        breadth_categories: breadthCategories,
        depth_categories: depthCategories
      }));
    }
  }, [breadthCategories, depthCategories]);

  // Update form data when category target texts change
  useEffect(() => {
    if (Object.keys(categoryTargetTexts).length > 0) {
      setFormData(prev => ({
        ...prev,
        category_target_texts: {
          ...prev.category_target_texts,
          ...categoryTargetTexts
        }
      }));
    }
  }, [categoryTargetTexts]);

    const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (formData.depth_categories.length === 0 || formData.breadth_categories.length === 0) {
      alert('Please select at least one depth category and one breadth category');
      return;
    }

    setIsLoading(true);
    
    const completedCourses: string[] = [];

    console.log('T-shape analysis for completed courses:', tshapeAnalysis);
    console.log('Submitted subjects for completed courses:', completedCourses);

    // Extract course codes from original subjects
    if (originalSubjects && Array.isArray(originalSubjects)) {
      originalSubjects.forEach((subject: any) => {
        if (subject.name && subject.name !== "Uncategorized") {
          // Extract course code from subject name (e.g., "PA212 Advanced Search..." -> "PA212")
          const courseCode = subject.name.split(' ')[0];
          if (courseCode && courseCode.length > 0) {
            completedCourses.push(courseCode);
          }
        }
      });
    }

    console.log('Extracted course codes:', completedCourses);

    // Merge category target texts from both sources
    const mergedCategoryTargetTexts = {
      ...categoryTargetTexts,
      ...formData.category_target_texts
    };

    const requestData = {
      ...formData,
      completed_courses: completedCourses,
      category_target_texts: mergedCategoryTargetTexts,
      database_courses_used: tshapeAnalysis?.database_courses_used || 0
    };
    
    console.log('Sending recommendation request with completed courses:', completedCourses);
    console.log('Category target texts being sent:', mergedCategoryTargetTexts);
    console.log('Full request data:', requestData);
    
    try {
      const response = await fetch('/api/recommendations/simple', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestData),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to get recommendations');
      }

      const result = await response.json();
      setRecommendations(result.data);
      onRecommendationsGenerated(result.data);
    } catch (error) {
      console.error('Recommendation error:', error);
      alert(`Failed to get recommendations: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      setIsLoading(false);
    }
  };

  const resetForm = () => {
    setFormData({
      depth_categories: [],
      breadth_categories: [],
      max_credits: 30,
      study_type: '',
      max_depth_cats: 4,
      faculty: '',
        category_target_texts: {} as Record<string, string>,
    });
    setRecommendations(null);
  };

  return (
    <div className="space-y-6">
      {/* Current T-Shape Categories */}
      {(breadthCategories.length > 0 || depthCategories.length > 0) && (
        <div className="bg-gradient-to-r from-blue-50 to-green-50 border border-blue-200 rounded-lg p-4">
          <h3 className="text-lg font-semibold text-gray-900 mb-3">Current T-Shape Categories</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <h4 className="text-sm font-medium text-blue-700 mb-2">Breadth Categories ({breadthCategories.length})</h4>
              <div className="flex flex-wrap gap-1">
                {breadthCategories.map(category => (
                  <span key={category} className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded">
                    {category}
                  </span>
                ))}
              </div>
            </div>
            <div>
              <h4 className="text-sm font-medium text-green-700 mb-2">Depth Categories ({depthCategories.length})</h4>
              <div className="flex flex-wrap gap-1">
                {depthCategories.map(category => (
                  <span key={category} className="text-xs bg-green-100 text-green-800 px-2 py-1 rounded">
                    {category}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Category Selection Notice */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <div className="flex items-center space-x-2">
            <div className="text-blue-600">ℹ️</div>
            <div>
              <h4 className="text-sm font-medium text-blue-800">Category Selection</h4>
              <p className="text-sm text-blue-700 mt-1">
                Please select your depth and breadth categories using the T-Shape visualizer above. 
                The selected categories will automatically appear here.
              </p>
            </div>
          </div>
        </div>

        {/* Form Controls */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Max Credits
            </label>
            <input
              type="number"
              min="1"
              max="360"
              value={formData.max_credits}
              onChange={(e) => setFormData(prev => ({ ...prev, max_credits: parseInt(e.target.value) || 30 }))}
              className="w-full px-3 py-2 border text-gray-600 border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Study Type
            </label>
              <select
                  value={formData.study_type}
                  onChange={(e) => setFormData(prev => ({ ...prev, study_type: e.target.value }))}
                  className="w-full px-3 py-2 border text-gray-600 border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                  {/* Empty option for "no study type" */}
                  <option value="">-- None --</option>

                  {studyTypes.map(type => (
                      <option key={type} value={type}>
                          {type}
                      </option>
                  ))}
              </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Faculty
            </label>
            <select
              value={formData.faculty}
              onChange={(e) => setFormData(prev => ({ ...prev, faculty: e.target.value }))}
              className="w-full px-3 py-2 border text-gray-600 border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {faculties.map(faculty => (
                <option key={faculty.value} value={faculty.value}>{faculty.label}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex space-x-3">
          <button
            type="submit"
            disabled={isLoading || formData.depth_categories.length === 0 || formData.breadth_categories.length === 0}
            className="flex-1 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white font-semibold py-3 px-4 rounded-lg transition-colors"
          >
            {isLoading ? '⏳ Getting Recommendations...' : '🔍 Get Recommendations'}
          </button>
          <button
            type="button"
            onClick={resetForm}
            className="px-4 py-3 bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold rounded-lg transition-colors"
          >
            🔄 Reset
          </button>
        </div>
      </form>

      {/* Recommendations Display */}
      {recommendations && (
        <div className="mt-6">
          <RecommendationDisplay recommendations={recommendations} />
        </div>
      )}
    </div>
  );
}



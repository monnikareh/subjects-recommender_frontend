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
    breadthSentences,
    depthSentences,
    categoryTargetTexts,
    originalSubjects
  } = useTShape();
  const [isLoading, setIsLoading] = useState(false);
  const [recommendations, setRecommendations] = useState<RecommendationData | null>(null);
  const [formData, setFormData] = useState({
    depth_categories: [] as string[],
    breadth_categories: [] as string[],
    depth_sentences: {} as Record<number, string>,
    breadth_sentences: {} as Record<number, string>,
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


  // Update form data when sentences change
  useEffect(() => {
    // Convert sentences to indexed format
    const breadthSentencesObj: Record<number, string> = {};
    breadthSentences.forEach((sentence, index) => {
      breadthSentencesObj[index] = sentence;
    });
    
    const depthSentencesObj: Record<number, string> = {};
    depthSentences.forEach((sentence, index) => {
      depthSentencesObj[index] = sentence;
    });
    
    setFormData(prev => ({
      ...prev,
      breadth_sentences: breadthSentencesObj,
      depth_sentences: depthSentencesObj
    }));
  }, [breadthSentences, depthSentences]);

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
    
    if ((formData.depth_categories.length === 0 && Object.keys(formData.depth_sentences).length === 0) || 
        (formData.breadth_categories.length === 0 && Object.keys(formData.breadth_sentences).length === 0)) {
      alert('Please select at least one depth category/sentence and one breadth category/sentence');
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
      completed_courses: [],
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
      depth_sentences: {},
      breadth_sentences: {},
      max_credits: 0,
      study_type: '',
      max_depth_cats: 4,
      faculty: '',
        category_target_texts: {} as Record<string, string>,
    });
    setRecommendations(null);
  };

  return (
    <div className="space-y-6">
      {/* Current T-Shape Categories and Sentences */}
      {(breadthCategories.length > 0 || depthCategories.length > 0 || breadthSentences.length > 0 || depthSentences.length > 0) && (
        <div className="bg-gradient-to-r from-blue-50 to-green-50 border border-blue-200 rounded-lg p-4">
          <h3 className="text-lg font-semibold text-gray-900 mb-3">Current T-Shape Configuration</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <h4 className="text-sm font-medium text-blue-700 mb-2">Breadth ({breadthCategories.length + breadthSentences.length})</h4>
              <div className="space-y-2">
                {breadthCategories.length > 0 && (
                  <div>
                    <div className="text-xs text-blue-600 font-medium mb-1">Categories:</div>
                    <div className="flex flex-wrap gap-1">
                      {breadthCategories.map(category => (
                        <span key={category} className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded">
                          {category}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
                {breadthSentences.length > 0 && (
                  <div>
                    <div className="text-xs text-purple-600 font-medium mb-1">Custom Descriptions & Categories:</div>
                    <div className="space-y-1">
                      {breadthSentences.map((sentence, index) => (
                        <div key={index} className="text-xs bg-purple-100 text-purple-800 px-2 py-1 rounded">
                          &#34;{sentence}&#34;
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
            <div>
              <h4 className="text-sm font-medium text-green-700 mb-2">Depth ({depthCategories.length + depthSentences.length})</h4>
              <div className="space-y-2">
                {depthCategories.length > 0 && (
                  <div>
                    <div className="text-xs text-green-600 font-medium mb-1">Categories:</div>
                    <div className="flex flex-wrap gap-1">
                      {depthCategories.map(category => (
                        <span key={category} className="text-xs bg-green-100 text-green-800 px-2 py-1 rounded">
                          {category}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
                {depthSentences.length > 0 && (
                  <div>
                    <div className="text-xs text-purple-600 font-medium mb-1">Custom Descriptions & Categories:</div>
                    <div className="space-y-1">
                      {depthSentences.map((sentence, index) => (
                        <div key={index} className="text-xs bg-purple-100 text-purple-800 px-2 py-1 rounded">
                          &#34;{sentence}&#34;
                        </div>
                      ))}
                    </div>
                  </div>
                )}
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
                You can use traditional categories or add custom descriptions. The selected items will automatically appear here.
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
              max="500"
              value={formData.max_credits}
              onChange={(e) => setFormData(prev => ({ ...prev, max_credits: parseInt(e.target.value) || 0 }))}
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
            disabled={isLoading || ((formData.depth_categories.length === 0 && Object.keys(formData.depth_sentences).length === 0) || (formData.breadth_categories.length === 0 && Object.keys(formData.breadth_sentences).length === 0))}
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



'use client';

import { useState, useEffect } from 'react';

interface RecommendationFormProps {
  tshapeAnalysis: any;
  breadthCategories?: string[];
  depthCategories?: string[];
  onRecommendationsGenerated: (recommendations: any) => void;
}

interface RecommendationData {
  recommended_courses: any[];
  targets: Record<string, number>;
  total_credits: number;
  total_recommended_credits: number;
  depth_categories: string[];
  breadth_categories: string[];
  depth_ratio: number;
  max_credits: number;
}

export default function RecommendationForm({ tshapeAnalysis, breadthCategories = [], depthCategories = [], onRecommendationsGenerated }: RecommendationFormProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [recommendations, setRecommendations] = useState<RecommendationData | null>(null);
  const [formData, setFormData] = useState({
    depth_categories: [] as string[],
    breadth_categories: [] as string[],
    max_credits: 30,
    study_type: 'magisterský navazující',
    depth_ratio: 0.7,
    max_depth_cats: 4,
    faculty: 'FI'
  });

  // Available study types
  const studyTypes = [
    'magisterský navazující',
    'bakalářský',
    'doktorský',
    'magisterský'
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

  // Get available categories from T-shape analysis or from props
  const availableCategories = tshapeAnalysis?.all_categories?.map((cat: any) => cat.name) || [];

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

  const handleCategoryToggle = (category: string, type: 'depth' | 'breadth') => {
    setFormData(prev => ({
      ...prev,
      [type === 'depth' ? 'depth_categories' : 'breadth_categories']: 
        prev[type === 'depth' ? 'depth_categories' : 'breadth_categories'].includes(category)
          ? prev[type === 'depth' ? 'depth_categories' : 'breadth_categories'].filter(c => c !== category)
          : [...prev[type === 'depth' ? 'depth_categories' : 'breadth_categories'], category]
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (formData.depth_categories.length === 0 || formData.breadth_categories.length === 0) {
      alert('Please select at least one depth category and one breadth category');
      return;
    }

    setIsLoading(true);
    
    try {
      const response = await fetch('/api/recommendations/simple', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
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
      study_type: 'magisterský navazující',
      depth_ratio: 0.7,
      max_depth_cats: 4,
      faculty: 'FI'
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
        {/* Depth Categories */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-3">
            Depth Categories (Specialization Areas) - Select {formData.max_depth_cats} or fewer
          </label>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-2 max-h-40 overflow-y-auto border border-gray-200 rounded-lg p-3">
            {availableCategories.map((category: string) => (
              <label key={category} className="flex items-center space-x-2 text-sm">
                <input
                  type="checkbox"
                  checked={formData.depth_categories.includes(category)}
                  onChange={() => handleCategoryToggle(category, 'depth')}
                  disabled={!formData.depth_categories.includes(category) && formData.depth_categories.length >= formData.max_depth_cats}
                  className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                />
                <span className="text-gray-700">{category}</span>
              </label>
            ))}
          </div>
          <p className="text-xs text-gray-500 mt-1">
            Selected: {formData.depth_categories.length}/{formData.max_depth_cats}
          </p>
        </div>

        {/* Breadth Categories */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-3">
            Breadth Categories (General Knowledge Areas)
          </label>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-2 max-h-40 overflow-y-auto border border-gray-200 rounded-lg p-3">
            {availableCategories.map((category: string) => (
              <label key={category} className="flex items-center space-x-2 text-sm">
                <input
                  type="checkbox"
                  checked={formData.breadth_categories.includes(category)}
                  onChange={() => handleCategoryToggle(category, 'breadth')}
                  className="rounded border-gray-300 text-green-600 focus:ring-green-500"
                />
                <span className="text-gray-700">{category}</span>
              </label>
            ))}
          </div>
          <p className="text-xs text-gray-500 mt-1">
            Selected: {formData.breadth_categories.length}
          </p>
        </div>

        {/* Form Controls */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Max Credits
            </label>
            <input
              type="number"
              min="1"
              max="120"
              value={formData.max_credits}
              onChange={(e) => setFormData(prev => ({ ...prev, max_credits: parseInt(e.target.value) || 30 }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Study Type
            </label>
            <select
              value={formData.study_type}
              onChange={(e) => setFormData(prev => ({ ...prev, study_type: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {studyTypes.map(type => (
                <option key={type} value={type}>{type}</option>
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
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {faculties.map(faculty => (
                <option key={faculty.value} value={faculty.value}>{faculty.label}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Depth Ratio ({Math.round(formData.depth_ratio * 100)}%)
            </label>
            <input
              type="range"
              min="0.1"
              max="0.9"
              step="0.1"
              value={formData.depth_ratio}
              onChange={(e) => setFormData(prev => ({ ...prev, depth_ratio: parseFloat(e.target.value) }))}
              className="w-full"
            />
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
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            📚 Recommended Courses ({recommendations.recommended_courses.length})
          </h3>
          
          <div className="mb-4 p-4 bg-blue-50 rounded-lg">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
              <div>
                <span className="font-medium text-blue-700">Total Credits:</span>
                <span className="ml-2 text-gray-600">{recommendations.total_recommended_credits}</span>
              </div>
              <div>
                <span className="font-medium text-blue-700">Max Credits:</span>
                <span className="ml-2 text-gray-600">{recommendations.max_credits}</span>
              </div>
              <div>
                <span className="font-medium text-blue-700">Depth Ratio:</span>
                <span className="ml-2 text-gray-600">{Math.round(recommendations.depth_ratio * 100)}%</span>
              </div>
              <div>
                <span className="font-medium text-blue-700">Depth Categories:</span>
                <span className="ml-2 text-gray-600">{recommendations.depth_categories.length}</span>
              </div>
            </div>
          </div>

          <div className="space-y-3">
            {recommendations.recommended_courses.map((course: any, index: number) => (
              <div key={course.id || index} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                <div className="flex justify-between items-start mb-2">
                  <h4 className="font-semibold text-gray-900">{course.course_name}</h4>
                  <span className="text-sm font-medium text-blue-600">{course.credits} credits</span>
                </div>
                
                <div className="text-sm text-gray-600 mb-2">
                  <span className="font-medium">Code:</span> {course.course_code}
                  {course.faculty && (
                    <>
                      <span className="mx-2">•</span>
                      <span className="font-medium">Faculty:</span> {course.faculty}
                    </>
                  )}
                </div>

                {course.course_name_en && (
                  <p className="text-sm text-gray-500 mb-2 italic">{course.course_name_en}</p>
                )}

                {course.goals && (
                  <p className="text-sm text-gray-600 mb-2">{course.goals.substring(0, 200)}...</p>
                )}

                <div className="flex flex-wrap gap-2 text-xs">
                  {course.category && (
                    <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded">
                      {course.category}
                    </span>
                  )}
                  {course.study_type && (
                    <span className="px-2 py-1 bg-green-100 text-green-800 rounded">
                      {course.study_type}
                    </span>
                  )}
                  {course.semester && (
                    <span className="px-2 py-1 bg-purple-100 text-purple-800 rounded">
                      {course.semester}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}



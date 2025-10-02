'use client';

import { useState, useMemo } from 'react';
import { useTShape } from '@/contexts/TShapeContext';
import { RequestSubject } from '@/types/t-shape';

interface Course {
  id: number;
  course_code: string;
  course_name: string;
  course_name_en?: string;
  credits: number;
  category: string;
  faculty: string;
  semester: string;
  study_type: string;
  goals?: string;
  teaching_language: string;
  guarantor: string;
  teachers?: string;
  completion: string;
  scope: string;
  schedule?: string;
  schedule_details?: string;
  prerequisites_text?: string;
  evaluation_methods?: string;
  teaching_methods?: string;
  learning_outcomes?: string;
  keywords?: string;
  description?: string; // Add this field in case it exists
}

interface RecommendationData {
  recommended_courses: Course[];
  targets: Record<string, number>;
  total_credits: number;
  total_recommended_credits: number;
  depth_categories: string[];
  breadth_categories: string[];
  max_credits: number;
}

interface RecommendationDisplayProps {
  recommendations: RecommendationData;
}

const COURSES_PER_PAGE = 5;

export default function RecommendationDisplay({ recommendations }: RecommendationDisplayProps) {
  const [activeTab, setActiveTab] = useState<string>('');
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [isGeneratingTShape, setIsGeneratingTShape] = useState(false);
  
  const {
    setRecommendedTshapeAnalysis,
    clearRecommendedTShape
  } = useTShape();

  // Group courses by category
  const coursesByCategory = useMemo(() => {
    if (!recommendations?.recommended_courses || !Array.isArray(recommendations.recommended_courses)) {
      return {};
    }

    const grouped = recommendations.recommended_courses.reduce((acc, course) => {
      const category = course.category || 'Uncategorized';
      if (!acc[category]) {
        acc[category] = [];
      }
      acc[category].push(course);
      return acc;
    }, {} as Record<string, Course[]>);

    // Add missing categories with target credits
    const allExpectedCategories = [
      ...(recommendations.depth_categories || []),
      ...(recommendations.breadth_categories || [])
    ];
    
    allExpectedCategories.forEach(category => {
      if (!grouped[category] && recommendations.targets?.[category]) {
        grouped[category] = []; // Empty array for missing courses
      }
    });

    return grouped;
  }, [recommendations?.recommended_courses, recommendations?.depth_categories, recommendations?.breadth_categories, recommendations?.targets]);

  // Calculate credits per category
  const creditsByCategory = useMemo(() => {
    return Object.entries(coursesByCategory).reduce((acc, [category, courses]) => {
      acc[category] = courses.reduce((sum, course) => sum + course.credits, 0);
      return acc;
    }, {} as Record<string, number>);
  }, [coursesByCategory]);

  // Create ordered categories: depth first, then breadth
  const orderedCategories = useMemo(() => {
    if (!recommendations?.depth_categories || !recommendations?.breadth_categories) {
      return [];
    }

    const depthCategories = recommendations.depth_categories
      .filter(cat => coursesByCategory[cat])
      .sort((a, b) => creditsByCategory[b] - creditsByCategory[a]);
    
    const breadthCategories = recommendations.breadth_categories
      .filter(cat => coursesByCategory[cat])
      .sort((a, b) => creditsByCategory[b] - creditsByCategory[a]);
    
    return [...depthCategories, ...breadthCategories];
  }, [recommendations?.depth_categories, recommendations?.breadth_categories, coursesByCategory, creditsByCategory]);

  // Helper functions
  const isDepthCategory = (category: string) => 
    recommendations?.depth_categories?.includes(category) || false;
  
  const isBreadthCategory = (category: string) => 
    recommendations?.breadth_categories?.includes(category) || false;

  // Reset page when changing tabs
  const handleTabChange = (category: string) => {
    setActiveTab(category);
    setCurrentPage(1);
  };

  // Convert recommended courses to subjects for T-shape analysis
  // This must match the RequestSubject interface exactly: { name: string, description: string, credits: number }
  const convertCoursesToSubjects = (courses: Course[]): RequestSubject[] => {
    console.log('Converting courses to subjects (RequestSubject format):', courses);
    return courses.map(course => {
      // Create a comprehensive description from available fields
      const descriptionParts = [];
      if (course.goals) descriptionParts.push(course.goals);
      if (course.learning_outcomes) descriptionParts.push(course.learning_outcomes);
      if (course.prerequisites_text) descriptionParts.push(`Prerequisites: ${course.prerequisites_text}`);
      if (course.teaching_methods) descriptionParts.push(`Methods: ${course.teaching_methods}`);
      
      const description = descriptionParts.length > 0 
        ? descriptionParts.join(' | ')
        : course.course_name;

      // Use the full course name as the name field (not course code)
      // This matches how the original T-shape analysis works
      const subject = {
        name: course.course_name,  // Use full course name, not course code
        description: description,
        credits: course.credits
      };
      console.log('Converted course to RequestSubject:', course.course_name, '->', subject);
      return subject;
    });
  };

  // Generate T-shape from recommended courses
  const generateTShapeFromRecommendations = async () => {
    if (!recommendations?.recommended_courses || recommendations.recommended_courses.length === 0) {
      alert('No recommended courses available to generate T-shape');
      return;
    }

    console.log('Raw recommendations data:', recommendations);
    console.log('Recommended courses:', recommendations.recommended_courses);
    console.log('First course structure:', recommendations.recommended_courses[0]);
    console.log('Sample course codes:', recommendations.recommended_courses.slice(0, 5).map(c => ({ code: c.course_code, name: c.course_name })));

    setIsGeneratingTShape(true);
    clearRecommendedTShape();

    try {
      // First try the T-shape analysis API
      const subjects = convertCoursesToSubjects(recommendations.recommended_courses);
      console.log('Converted subjects for T-shape analysis:', subjects);
      
      const requestData = {
        subjects: subjects,
        facultyFilter: null,
        minPercentage: null,
      };
      console.log('Sending request to analyze-tshape API (matching original format):', requestData);
      
      const response = await fetch('/api/analyze-tshape', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(requestData),
      });

      if (response.ok) {
        const result = await response.json();
        console.log('T-shape analysis result:', result);
        
        // Check if we got meaningful results (not all uncategorized)
        if (result.matched_subjects > 0 && result.all_categories.some((cat: { name: string }) => cat.name !== 'Uncategorized')) {
          console.log('Using T-shape analysis results');
          setRecommendedTshapeAnalysis(result);
        } else {
          console.log('T-shape analysis returned mostly uncategorized, using fallback approach');
          // Fallback: create T-shape directly from recommendation categories
          const fallbackResult = createFallbackTShapeAnalysis();
          setRecommendedTshapeAnalysis(fallbackResult);
        }
        
        alert('T-shape generated successfully from recommendations!');
      } else {
        const errorData = await response.json();
        console.log('T-shape analysis failed, using fallback approach:', errorData);
        // Fallback: create T-shape directly from recommendation categories
        const fallbackResult = createFallbackTShapeAnalysis();
        setRecommendedTshapeAnalysis(fallbackResult);
        alert('T-shape generated using fallback method!');
      }
    } catch (error) {
      console.error('T-shape generation error, using fallback approach:', error);
      // Fallback: create T-shape directly from recommendation categories
      const fallbackResult = createFallbackTShapeAnalysis();
      setRecommendedTshapeAnalysis(fallbackResult);
      alert('T-shape generated using fallback method!');
    } finally {
      setIsGeneratingTShape(false);
    }
  };

  // Fallback method to create T-shape analysis directly from recommendation categories
  const createFallbackTShapeAnalysis = () => {
    console.log('Creating fallback T-shape analysis from recommendation categories');
    
    // Use the total recommended credits from the recommendations data, not calculated from individual courses
    const totalCredits = recommendations.total_recommended_credits || recommendations.total_credits;
    console.log('Using total credits from recommendations:', totalCredits);
    console.log('Target credits per category:', recommendations.targets);
    
    // Create all_categories array from depth and breadth categories
    const allCategories: Array<{
      name: string;
      percentage: number;
      credits: number;
      is_depth: boolean;
    }> = [];
    
    // Add breadth categories
    recommendations.breadth_categories.forEach((category) => {
      // Use target credits from recommendations instead of calculating from individual courses
      const categoryCredits = recommendations.targets?.[category] || 0;
      
      allCategories.push({
        name: category,
        percentage: totalCredits > 0 ? categoryCredits / totalCredits : 0,
        credits: categoryCredits,
        is_depth: false
      });
    });
    
    // Add depth categories
    recommendations.depth_categories.forEach((category) => {
      // Use target credits from recommendations instead of calculating from individual courses
      const categoryCredits = recommendations.targets?.[category] || 0;
      
      allCategories.push({
        name: category,
        percentage: totalCredits > 0 ? categoryCredits / totalCredits : 0,
        credits: categoryCredits,
        is_depth: true
      });
    });
    
    const fallbackResult = {
      depth: recommendations.depth_categories.length,
      breadth: recommendations.breadth_categories.length,
      depth_categories: recommendations.depth_categories,
      breadth_categories: recommendations.breadth_categories,
      category_percentages: allCategories.reduce((acc: Record<string, number>, cat) => {
        acc[cat.name] = cat.percentage;
        return acc;
      }, {}),
      all_categories: allCategories,
      threshold_used: 0.15,
      matched_subjects: recommendations.recommended_courses.length,
      unmatched_subjects: 0,
      total_subjects: recommendations.recommended_courses.length,
      total_credits: totalCredits,
      database_courses_used: 0
    };
    
    console.log('Fallback T-shape analysis result:', fallbackResult);
    return fallbackResult;
  };

  // Check if recommendations is null or undefined
  if (!recommendations) {
    return <div className="text-center text-gray-500">No recommendations available</div>;
  }
  
  // Check if recommendations has the expected structure
  if (!recommendations.recommended_courses || !Array.isArray(recommendations.recommended_courses)) {
    console.error('Invalid recommendations structure:', recommendations);
    return <div className="text-center text-red-500">Invalid recommendations data structure</div>;
  }

  // Set initial active tab
  if (!activeTab && orderedCategories.length > 0) {
    setActiveTab(orderedCategories[0]);
  }

  // Get current category courses and pagination
  const currentCourses = activeTab ? coursesByCategory[activeTab] || [] : [];
  const totalPages = Math.ceil(currentCourses.length / COURSES_PER_PAGE);
  const startIndex = (currentPage - 1) * COURSES_PER_PAGE;
  const endIndex = startIndex + COURSES_PER_PAGE;
  const paginatedCourses = currentCourses.slice(startIndex, endIndex);

  return (
    <div className="space-y-6">
      {/* Summary Statistics */}
      <div className="bg-gradient-to-r from-blue-50 to-green-50 border border-blue-200 rounded-lg p-6">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-xl font-semibold text-gray-900">📊 Recommendation Summary</h3>
          <button
            onClick={generateTShapeFromRecommendations}
            disabled={isGeneratingTShape}
            className="bg-purple-600 hover:bg-purple-700 disabled:bg-gray-400 text-white font-semibold py-2 px-4 rounded-lg transition-colors flex items-center space-x-2"
          >
            {isGeneratingTShape ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                <span>Generating T-Shape...</span>
              </>
            ) : (
              <>
                <span>🎯</span>
                <span>Generate T-Shape from Recommendations</span>
              </>
            )}
          </button>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
          <div className="text-center">
            <div className="text-2xl font-bold text-blue-600">{recommendations.recommended_courses.length}</div>
            <div className="text-gray-600">Total Courses</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-green-600">{recommendations.total_recommended_credits}</div>
            <div className="text-gray-600">Total Credits</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-purple-600">{recommendations.depth_categories.length}</div>
            <div className="text-gray-600">Depth Categories</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-orange-600">{recommendations.breadth_categories.length}</div>
            <div className="text-gray-600">Breadth Categories</div>
          </div>
        </div>
      </div>

      {/* Category Tabs */}
      <div className="bg-white border border-gray-200 rounded-lg shadow-sm">
        <div className="border-b border-gray-200">
          <nav className="flex space-x-8 px-6 overflow-x-auto" aria-label="Tabs">
            {orderedCategories.map((category) => {
              const isDepth = isDepthCategory(category);
              const isBreadth = isBreadthCategory(category);
              const isActive = activeTab === category;
              const courseCount = coursesByCategory[category]?.length || 0;
              const totalCredits = creditsByCategory[category] || 0;

              return (
                <button
                  key={category}
                  onClick={() => handleTabChange(category)}
                  className={`py-4 px-1 border-b-2 font-medium text-sm whitespace-nowrap ${
                    isActive
                      ? isDepth
                        ? 'border-green-500 text-green-600'
                        : isBreadth
                        ? 'border-blue-500 text-blue-600'
                        : 'border-gray-500 text-gray-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  <div className="flex items-center space-x-2 min-w-0">
                    <span className="truncate">{category}</span>
                    <div className="flex space-x-1 flex-shrink-0">
                      {isDepth && (
                        <span className="px-2 py-1 text-xs font-medium bg-green-100 text-green-800 rounded-full">
                          Depth
                        </span>
                      )}
                      {isBreadth && (
                        <span className="px-2 py-1 text-xs font-medium bg-blue-100 text-blue-800 rounded-full">
                          Breadth
                        </span>
                      )}
                    </div>
                    <span className="text-xs text-gray-500 flex-shrink-0">
                      ({courseCount} courses, {totalCredits} credits)
                    </span>
                  </div>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Tab Content */}
        <div className="p-6">
          {activeTab && (
            <>
              {/* Category Header */}
              <div className="mb-6">
                <div className="flex justify-between items-center mb-2">
                  <h3 className="text-xl font-semibold text-gray-900">
                    {activeTab}
                  </h3>
                  <div className="text-right">
                    <div className="text-2xl font-bold text-gray-900">
                      {creditsByCategory[activeTab] || 0}
                    </div>
                    <div className="text-sm text-gray-600">credits</div>
                  </div>
                </div>
                <div className="text-sm text-gray-600">
                  {currentCourses.length} course{currentCourses.length !== 1 ? 's' : ''}
                </div>
              </div>

              {/* Courses List */}
              {currentCourses.length === 0 ? (
                <div className="text-center text-gray-500 italic py-8">
                  No specific courses recommended for this category.
                  {creditsByCategory[activeTab] > 0 && (
                    <div className="mt-2">
                      Target credits: {creditsByCategory[activeTab]}
                    </div>
                  )}
                </div>
              ) : (
                <>
                  <div className="space-y-4">
                    {paginatedCourses.map((course, index) => (
                      <div key={course.id || index} className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50 transition-colors">
                        <div className="flex justify-between items-start mb-3">
                          <div className="flex-1">
                            <h4 className="font-semibold text-gray-900 text-lg">{course.course_name}</h4>
                            {course.course_name_en && (
                              <p className="text-sm text-gray-600 italic mt-1">{course.course_name_en}</p>
                            )}
                          </div>
                          <div className="text-right ml-4">
                            <div className="text-lg font-bold text-blue-600">{course.credits}</div>
                            <div className="text-xs text-gray-500">credits</div>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm text-gray-600 mb-3">
                          <div>
                            <span className="font-medium">Code:</span> {course.course_code}
                          </div>
                          <div>
                            <span className="font-medium">Faculty:</span> {course.faculty}
                          </div>
                          <div>
                            <span className="font-medium">Semester:</span> {course.semester}
                          </div>
                          <div>
                            <span className="font-medium">Language:</span> {course.teaching_language}
                          </div>
                          <div>
                            <span className="font-medium">Completion:</span> {course.completion}
                          </div>
                          <div>
                            <span className="font-medium">Scope:</span> {course.scope}
                          </div>
                        </div>

                        {course.goals && (
                          <p className="text-sm text-gray-600 mb-3 line-clamp-2">
                            {course.goals.substring(0, 200)}...
                          </p>
                        )}

                        <div className="flex flex-wrap gap-2 text-xs mb-3">
                          <span className="px-2 py-1 bg-gray-100 text-gray-800 rounded">
                            {course.study_type}
                          </span>
                          {course.schedule && (
                            <span className="px-2 py-1 bg-purple-100 text-purple-800 rounded">
                              {course.schedule}
                            </span>
                          )}
                          {course.guarantor && (
                            <span className="px-2 py-1 bg-yellow-100 text-yellow-800 rounded">
                              {course.guarantor}
                            </span>
                          )}
                        </div>

                        {course.prerequisites_text && (
                          <details className="mt-3">
                            <summary className="text-sm font-medium text-gray-700 cursor-pointer hover:text-gray-900">
                              Prerequisites
                            </summary>
                            <p className="text-sm text-gray-600 mt-1 pl-4">
                              {course.prerequisites_text.substring(0, 300)}...
                            </p>
                          </details>
                        )}
                      </div>
                    ))}
                  </div>

                  {/* Pagination */}
                  {totalPages > 1 && (
                    <div className="mt-6 flex items-center justify-between">
                      <div className="text-sm text-gray-700">
                        Showing {startIndex + 1} to {Math.min(endIndex, currentCourses.length)} of {currentCourses.length} courses
                      </div>
                      <div className="flex space-x-2">
                        <button
                          onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                          disabled={currentPage === 1}
                          className="px-3 py-2 text-sm font-medium text-gray-500 bg-white border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          Previous
                        </button>
                        
                        {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                          <button
                            key={page}
                            onClick={() => setCurrentPage(page)}
                            className={`px-3 py-2 text-sm font-medium rounded-md ${
                              page === currentPage
                                ? 'bg-blue-600 text-white'
                                : 'text-gray-700 bg-white border border-gray-300 hover:bg-gray-50'
                            }`}
                          >
                            {page}
                          </button>
                        ))}
                        
                        <button
                          onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                          disabled={currentPage === totalPages}
                          className="px-3 py-2 text-sm font-medium text-gray-500 bg-white border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          Next
                        </button>
                      </div>
                    </div>
                  )}
                </>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}


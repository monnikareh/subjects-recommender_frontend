'use client';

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

export default function RecommendationDisplay({ recommendations }: RecommendationDisplayProps) {
  // Check if recommendations is null or undefined
  if (!recommendations) {
    return <div className="text-center text-gray-500">No recommendations available</div>;
  }
  
  // Check if recommendations has the expected structure
  if (!recommendations.recommended_courses || !Array.isArray(recommendations.recommended_courses)) {
    console.error('Invalid recommendations structure:', recommendations);
    return <div className="text-center text-red-500">Invalid recommendations data structure</div>;
  }
  
  // Debug: Log the recommended courses to see their categories
  console.log('=== RECOMMENDATION DISPLAY DEBUG ===');
  console.log('Total courses:', recommendations.recommended_courses.length);
  console.log('Expected depth categories:', recommendations.depth_categories);
  console.log('Expected breadth categories:', recommendations.breadth_categories);
  console.log('Targets:', recommendations.targets);
  
  // Log unique categories found in courses
  const uniqueCategories = [...new Set(recommendations.recommended_courses.map(course => course.category))];
  console.log('Unique categories in courses:', uniqueCategories);

  // Group courses by category
  const coursesByCategory = recommendations.recommended_courses.reduce((acc, course) => {
    const category = course.category || 'Uncategorized';
    if (!acc[category]) {
      acc[category] = [];
    }
    acc[category].push(course);
    return acc;
  }, {} as Record<string, Course[]>);

  // Calculate credits per category from actual courses
  const creditsByCategory = Object.entries(coursesByCategory).reduce((acc, [category, courses]) => {
    acc[category] = courses.reduce((sum, course) => sum + course.credits, 0);
    return acc;
  }, {} as Record<string, number>);

  // Merge with targets data to show expected credits for missing categories
  const allExpectedCategories = [
    ...recommendations.depth_categories,
    ...recommendations.breadth_categories
  ];
  
  // Add missing categories with target credits
  allExpectedCategories.forEach(category => {
    if (!creditsByCategory[category] && recommendations.targets[category]) {
      creditsByCategory[category] = recommendations.targets[category];
      coursesByCategory[category] = []; // Empty array for missing courses
    }
  });

  console.log('Courses grouped by category:', coursesByCategory);
  console.log('Credits calculated per category:', creditsByCategory);


  // Sort categories by credits (descending)
  const sortedCategories = Object.entries(coursesByCategory).sort(
    ([a], [b]) => creditsByCategory[b] - creditsByCategory[a]
  );

  // Determine if a category is depth or breadth
  const isDepthCategory = (category: string) => 
    recommendations.depth_categories.includes(category);
  
  const isBreadthCategory = (category: string) => 
    recommendations.breadth_categories.includes(category);

  return (
    <div className="space-y-6">
      {/* Summary Statistics */}
      <div className="bg-gradient-to-r from-blue-50 to-green-50 border border-blue-200 rounded-lg p-6">
        <h3 className="text-xl font-semibold text-gray-900 mb-4">📊 Recommendation Summary</h3>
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

      {/* Courses Grouped by Category */}
      <div className="space-y-6">
        <h3 className="text-xl font-semibold text-gray-900">📚 Recommended Courses by Category</h3>
        
        {sortedCategories.map(([category, courses]) => {
          const totalCredits = creditsByCategory[category];
          const isDepth = isDepthCategory(category);
          const isBreadth = isBreadthCategory(category);
          
          return (
            <div key={category} className="bg-white border border-gray-200 rounded-lg shadow-sm">
              {/* Category Header */}
              <div className={`px-6 py-4 border-b border-gray-200 ${
                isDepth ? 'bg-green-50 border-green-200' : 
                isBreadth ? 'bg-blue-50 border-blue-200' : 
                'bg-gray-50 border-gray-200'
              }`}>
                <div className="flex justify-between items-center">
                  <div className="flex items-center space-x-3">
                    <h4 className="text-lg font-semibold text-gray-900">{category}</h4>
                    <div className="flex space-x-2">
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
                  </div>
                  <div className="text-right">
                    <div className="text-2xl font-bold text-gray-900">{totalCredits}</div>
                    <div className="text-sm text-gray-600">credits</div>
                  </div>
                </div>
                <div className="mt-2 text-sm text-gray-600">
                  {courses.length} course{courses.length !== 1 ? 's' : ''}
                </div>
              </div>

              {/* Courses List */}
              <div className="divide-y divide-gray-200">
                {courses.length === 0 ? (
                  <div className="px-6 py-4 text-center text-gray-500 italic">
                    No specific courses recommended for this category. 
                    Target credits: {totalCredits}
                  </div>
                ) : (
                  courses.map((course, index) => (
                  <div key={course.id || index} className="px-6 py-4 hover:bg-gray-50 transition-colors">
                    <div className="flex justify-between items-start mb-2">
                      <div className="flex-1">
                        <h5 className="font-semibold text-gray-900 text-lg">{course.course_name}</h5>
                        {course.course_name_en && (
                          <p className="text-sm text-gray-600 italic mt-1">{course.course_name_en}</p>
                        )}
                      </div>
                      <div className="text-right ml-4">
                        <div className="text-lg font-bold text-blue-600">{course.credits}</div>
                        <div className="text-xs text-gray-500">credits</div>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-gray-600 mb-3">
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

                    <div className="flex flex-wrap gap-2 text-xs">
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
                ))
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Category Credits Summary */}
      <div className="bg-white border border-gray-200 rounded-lg p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">📈 Credits by Category</h3>
        <div className="space-y-3">
          {sortedCategories.map(([category, courses]) => {
            const totalCredits = creditsByCategory[category];
            const isDepth = isDepthCategory(category);
            const isBreadth = isBreadthCategory(category);
            
            return (
              <div key={category} className="flex justify-between items-center py-2 px-3 rounded-lg bg-gray-50">
                <div className="flex items-center space-x-3">
                  <span className="font-medium text-gray-900">{category}</span>
                  <div className="flex space-x-1">
                    {isDepth && (
                      <span className="px-2 py-1 text-xs font-medium bg-green-100 text-green-800 rounded">
                        Depth
                      </span>
                    )}
                    {isBreadth && (
                      <span className="px-2 py-1 text-xs font-medium bg-blue-100 text-blue-800 rounded">
                        Breadth
                      </span>
                    )}
                  </div>
                </div>
                <div className="text-right">
                  <span className="font-bold text-gray-900">{totalCredits} credits</span>
                  <span className="text-sm text-gray-500 ml-2">({courses.length} courses)</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}


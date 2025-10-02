'use client';

import { useState, useEffect, useCallback } from 'react';
import { Subject } from "@/types/t-shape";
import { useTShape } from '@/contexts/TShapeContext';

interface RecommendedTShapeVisualizerProps {
  showCompleteButton?: boolean;
}

export default function RecommendedTShapeVisualizer({ showCompleteButton = true }: RecommendedTShapeVisualizerProps) {
  const {
    recommendedTshapeAnalysis,
    recommendedTopSubjects,
    recommendedBottomSubjects,
    setRecommendedTopSubjects,
    setRecommendedBottomSubjects,
    addSubjectToRecommendedTShape,
    removeSubjectFromRecommendedTShape
  } = useTShape();

  const [draggedCategory, setDraggedCategory] = useState<string | null>(null);

  console.log('RecommendedTShapeVisualizer render with recommendedTshapeAnalysis:', recommendedTshapeAnalysis);

  // Debug effect to log when recommendedTshapeAnalysis changes
  useEffect(() => {
    console.log('RecommendedTShapeVisualizer: recommendedTshapeAnalysis prop changed:', recommendedTshapeAnalysis);
  }, [recommendedTshapeAnalysis]);

  // Effect to generate T-shape from analysis categories
  useEffect(() => {
    console.log('RecommendedTShapeVisualizer useEffect triggered with:', recommendedTshapeAnalysis);
    
    if (recommendedTshapeAnalysis) {
      console.log('RecommendedTShapeVisualizer: Processing recommendedTshapeAnalysis', recommendedTshapeAnalysis);
      
      // Check if we have all_categories
      if (recommendedTshapeAnalysis.all_categories && Array.isArray(recommendedTshapeAnalysis.all_categories)) {
        const categories = recommendedTshapeAnalysis.all_categories;
        console.log('Categories to process:', categories);
        
        // Convert categories to subjects for T-shape display
        const topSubjectsFromAnalysis: Subject[] = [];
        const bottomSubjectsFromAnalysis: Subject[] = [];
        
        categories.forEach((category: { name: string; credits: number; is_depth: boolean }, index: number) => {
          console.log('Processing category:', category);
          const subject: Subject = {
            id: Date.now() + index,
            name: category.name,
            category: category.name,
            credits: category.credits
          };

          if (category.name !== "Uncategorized" && category.is_depth) {
            console.log('Adding to depth:', category.name);
            bottomSubjectsFromAnalysis.push(subject);
          } else if (category.name !== "Uncategorized" && !category.is_depth) {
            console.log('Adding to breadth:', category.name);
            topSubjectsFromAnalysis.push(subject);
          }
        });
        
        console.log('RecommendedTShapeVisualizer: Generated subjects', { topSubjectsFromAnalysis, bottomSubjectsFromAnalysis });
        
        // Update the T-shape with analysis data
        setRecommendedTopSubjects(topSubjectsFromAnalysis);
        setRecommendedBottomSubjects(bottomSubjectsFromAnalysis);
        
        console.log('RecommendedTShapeVisualizer: State updated with analysis data');
      } else {
        // Fallback: try to create subjects from depth_categories and breadth_categories
        console.log('No all_categories found, trying fallback with depth_categories and breadth_categories');
        console.log('Depth categories:', recommendedTshapeAnalysis.depth_categories);
        console.log('Breadth categories:', recommendedTshapeAnalysis.breadth_categories);
        
        const topSubjectsFromAnalysis: Subject[] = [];
        const bottomSubjectsFromAnalysis: Subject[] = [];
        
        // Process breadth categories
        if (recommendedTshapeAnalysis.breadth_categories && Array.isArray(recommendedTshapeAnalysis.breadth_categories)) {
          recommendedTshapeAnalysis.breadth_categories.forEach((categoryName: string, index: number) => {
            const subject: Subject = {
              id: Date.now() + index + 1000, // Use different ID range
              name: categoryName,
              category: categoryName,
              credits: 3 // Default credits
            };
            topSubjectsFromAnalysis.push(subject);
            console.log('Added breadth category:', categoryName);
          });
        }
        
        // Process depth categories
        if (recommendedTshapeAnalysis.depth_categories && Array.isArray(recommendedTshapeAnalysis.depth_categories)) {
          recommendedTshapeAnalysis.depth_categories.forEach((categoryName: string, index: number) => {
            const subject: Subject = {
              id: Date.now() + index + 2000, // Use different ID range
              name: categoryName,
              category: categoryName,
              credits: 6 // Default credits for depth
            };
            bottomSubjectsFromAnalysis.push(subject);
            console.log('Added depth category:', categoryName);
          });
        }
        
        console.log('Fallback: Generated subjects', { topSubjectsFromAnalysis, bottomSubjectsFromAnalysis });
        
        // Update the T-shape with fallback data
        setRecommendedTopSubjects(topSubjectsFromAnalysis);
        setRecommendedBottomSubjects(bottomSubjectsFromAnalysis);
      }
    } else {
      console.log('No recommendedTshapeAnalysis, clearing subjects');
      // If no analysis data, clear T-shape
      setRecommendedTopSubjects([]);
      setRecommendedBottomSubjects([]);
    }
  }, [recommendedTshapeAnalysis, setRecommendedTopSubjects, setRecommendedBottomSubjects]);

  const handleCategoryDragStart = (category: string) => {
    setDraggedCategory(category);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent, position: 'top' | 'bottom') => {
    e.preventDefault();
    if (!draggedCategory) return;

    // Check if category already exists in the target position
    const targetSubjects = position === 'top' ? recommendedTopSubjects : recommendedBottomSubjects;
    const categoryExists = targetSubjects.some(subject => subject.category === draggedCategory);
    
    if (categoryExists) {
      console.log('Category already exists in recommended T-shape:', draggedCategory);
      setDraggedCategory(null);
      return;
    }

    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    // Calculate credits based on distance from center (closer = more credits)
    const centerX = rect.width / 2;
    const distanceFromCenter = Math.abs(x - centerX);
    const maxDistance = rect.width / 2;
    const creditMultiplier = 1 - (distanceFromCenter / maxDistance);
    const credits = Math.max(1, Math.round(6 * creditMultiplier));

    const newSubject: Subject = {
      id: Date.now(),
      name: draggedCategory,
      category: draggedCategory,
      credits,
      position,
      x: x / rect.width * 100, // Store as percentage
      y: y / rect.height * 100
    };

    addSubjectToRecommendedTShape(newSubject, position);
    setDraggedCategory(null);
  };

  const removeSubject = (subjectId: number, position: 'top' | 'bottom') => {
    removeSubjectFromRecommendedTShape(subjectId, position);
  };

  const handleComplete = () => {
    // Categories are automatically updated via context
    // No need to call onUpdate as context handles state management
  };

  return (
    <div className="space-y-6">
      {/* Recommended T-Shape Visualization */}
      <div className="bg-white rounded-lg p-6 md:p-8 border-2 border-purple-200">
        <div className="mb-4">
          <h3 className="text-lg font-semibold text-purple-900 mb-2">🎯 Recommended T-Shape</h3>
          <p className="text-sm text-purple-700">Generated from your course recommendations</p>
        </div>

        <div className="relative flex flex-col items-center">
          {/* T-Shape Container */}
          <div className="relative">
            {/* Top Horizontal Bar (Breadth) */}
            <div
              className="bg-gradient-to-r from-purple-100 to-purple-200 border-2 border-purple-300 rounded-lg p-8 w-full max-w-[800px] h-48 transition-colors hover:from-purple-200 hover:to-purple-300 relative z-20"
              onDragOver={handleDragOver}
              onDrop={(e) => handleDrop(e, 'top')}
            >
              <div className="text-center mb-0">
                <span className="text-lg font-semibold text-purple-700">📚 Breadth (Core Skills)</span>
                <p className="text-sm text-purple-600 mt-1">Recommended broad knowledge areas</p>
              </div>
              <div className="flex gap-3 items-center h-full overflow-x-auto scrollbar-thin scrollbar-thumb-purple-300 scrollbar-track-purple-100 px-2">
                {console.log('Rendering recommendedTopSubjects:', recommendedTopSubjects)}
                {recommendedTopSubjects.length === 0 ? (
                  <div className="text-purple-600 text-sm italic">No breadth subjects yet</div>
                ) : (
                  recommendedTopSubjects.map((subject) => {
                    const width = Math.max(100, Math.min(180, subject.credits * 18));
                    return (
                      <div
                        key={subject.id}
                        className="bg-purple-500 text-white px-4 py-3 rounded-lg text-sm relative group shadow-sm transition-all flex-shrink-0"
                        style={{ minWidth: `${width}px` }}
                      >
                        <div className="font-medium truncate">{subject.name}</div>
                        <div className="text-purple-100 text-xs">{subject.credits}cr</div>
                        <button
                          onClick={() => subject.id && removeSubject(subject.id, 'top')}
                          className="absolute -top-1 -right-1 bg-red-500 text-white rounded-full w-4 h-4 text-xs hover:bg-red-600 flex items-center justify-center"
                        >
                          ×
                        </button>
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            {/* Vertical Stem (Depth) */}
            <div className="flex justify-center mt-8">
              <div
                className="bg-gradient-to-b from-orange-100 to-orange-200 border-2 border-orange-300 rounded-lg p-6 w-56 min-h-[400px] max-w-[200px] transition-colors hover:from-orange-200 hover:to-orange-300 relative"
                onDragOver={handleDragOver}
                onDrop={(e) => handleDrop(e, 'bottom')}
              >
                <div className="text-center mb-4">
                  <span className="text-lg font-semibold text-orange-700" style={{writingMode: 'vertical-rl', textOrientation: 'mixed'}}>🎯 Depth</span>
                  <p className="text-sm text-orange-600 mt-1">Specialization</p>
                </div>
                <div className="flex flex-col gap-2 justify-start items-center h-full">
                  {console.log('Rendering recommendedBottomSubjects:', recommendedBottomSubjects)}
                  {recommendedBottomSubjects.length === 0 ? (
                    <div className="text-orange-600 text-sm italic">No depth subjects yet</div>
                  ) : (
                    recommendedBottomSubjects.map((subject) => {
                      // Calculate width based on credits (more credits = wider)
                      const width = Math.max(80, Math.min(150, subject.credits * 15));
                      return (
                        <div
                          key={subject.id}
                          className="bg-orange-500 text-white px-3 py-2 rounded-lg text-sm relative group shadow-sm hover:shadow-md transition-all"
                          style={{ minWidth: `${width}px` }}
                        >
                          <div className="font-medium truncate">{subject.name}</div>
                          <div className="text-orange-100 text-xs">{subject.credits}cr</div>
                          <button
                            onClick={() => subject.id && removeSubject(subject.id, 'bottom')}
                            className="absolute -top-1 -right-1 bg-red-500 text-white rounded-full w-4 h-4 text-xs hover:bg-red-600 flex items-center justify-center"
                          >
                            ×
                          </button>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Recommended T-Shape Analysis Results */}
      {recommendedTshapeAnalysis && (
        <div className="mt-6 bg-gradient-to-r from-purple-50 to-orange-50 border border-purple-200 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-purple-900 mb-4 flex items-center">
            📊 Recommended T-Shape Analysis
          </h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Analysis Metrics */}
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="text-center p-4 bg-orange-100 rounded-lg">
                  <div className="text-2xl font-bold text-orange-700">
                    {recommendedTshapeAnalysis.depth?.toFixed(2) || 'N/A'}
                  </div>
                  <div className="text-sm text-orange-600">Depth Score</div>
                </div>
                <div className="text-center p-4 bg-purple-100 rounded-lg">
                  <div className="text-2xl font-bold text-purple-700">
                    {recommendedTshapeAnalysis.breadth?.toFixed(2) || 'N/A'}
                  </div>
                  <div className="text-sm text-purple-600">Breadth Count</div>
                </div>
              </div>
              
              <div className="space-y-2 text-sm">
                <div className="flex justify-between items-center">
                  <span className="font-medium text-gray-700">Matched Subjects:</span>
                  <span className="text-gray-600">
                    {recommendedTshapeAnalysis.matched_subjects || 0} / {recommendedTshapeAnalysis.total_subjects || 0}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="font-medium text-gray-700">Threshold Used:</span>
                  <span className="text-gray-600">
                    {(recommendedTshapeAnalysis.threshold_used * 100).toFixed(1)}%
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="font-medium text-gray-700">Database Courses:</span>
                  <span className="text-gray-600">{recommendedTshapeAnalysis.database_courses_used || 0}</span>
                </div>
              </div>
            </div>

            {/* Category Breakdown */}
            {recommendedTshapeAnalysis.all_categories && recommendedTshapeAnalysis.all_categories.length > 0 && (
              <div>
                <h4 className="text-sm font-semibold text-gray-800 mb-3">Category Breakdown</h4>
                <div className="space-y-2 max-h-48 overflow-y-auto">
                  {recommendedTshapeAnalysis.all_categories.slice(0, 8).map((category: { name: string; percentage: number; credits: number; is_depth: boolean }, index: number) => (
                    <div key={index} className="flex items-center justify-between p-2 bg-white rounded-lg border">
                      <div className="flex items-center space-x-2">
                        <div className={`w-3 h-3 rounded-full ${category.is_depth ? 'bg-orange-500' : 'bg-purple-500'}`}></div>
                        <span className="text-sm font-medium text-gray-800">{category.name}</span>
                      </div>
                      <div className="text-right">
                        <div className="text-sm font-semibold text-gray-700">
                          {(category.percentage * 100).toFixed(1)}%
                        </div>
                        <div className="text-xs text-gray-500">{category.credits}cr</div>
                      </div>
                    </div>
                  ))}
                  {recommendedTshapeAnalysis.all_categories.length > 8 && (
                    <div className="text-center text-xs text-gray-500 py-2">
                      +{recommendedTshapeAnalysis.all_categories.length - 8} more categories
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Depth vs Breadth Categories */}
          {(recommendedTshapeAnalysis.depth_categories?.length > 0 || recommendedTshapeAnalysis.breadth_categories?.length > 0) && (
            <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <h5 className="text-sm font-semibold text-orange-700 mb-2">🎯 Depth Categories</h5>
                <div className="flex flex-wrap gap-1">
                  {recommendedTshapeAnalysis.depth_categories?.map((cat: string, index: number) => (
                    <span key={index} className="text-xs bg-orange-100 text-orange-700 px-2 py-1 rounded-full">
                      {cat}
                    </span>
                  ))}
                </div>
              </div>
              <div>
                <h5 className="text-sm font-semibold text-purple-700 mb-2">📚 Breadth Categories</h5>
                <div className="flex flex-wrap gap-1">
                  {recommendedTshapeAnalysis.breadth_categories?.map((cat: string, index: number) => (
                    <span key={index} className="text-xs bg-purple-100 text-purple-700 px-2 py-1 rounded-full">
                      {cat}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Complete Button */}
      {showCompleteButton && (
        <div className="text-center">
          <button
            onClick={handleComplete}
            className="bg-purple-600 hover:bg-purple-700 text-white font-semibold py-3 px-8 rounded-lg transition-colors"
          >
            Complete Recommended T-Shape
          </button>
        </div>
      )}
    </div>
  );
}

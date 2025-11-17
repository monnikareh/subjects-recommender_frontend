'use client';

import { useState, useEffect } from 'react';
import { SelectedCategory } from "@/types/t-shape";
import { useTShape } from '@/contexts/TShapeContext';


type RecommendedTShapeVisualizer = {
    isComparisonMode?: boolean;
}

export default function RecommendedTShapeVisualizer({ isComparisonMode = false }: RecommendedTShapeVisualizer) {
    const {
    recommendedTshapeAnalysis,
    recommendedTopCategories,
    recommendedBottomCategories,
    setRecommendedTopCategories,
    setRecommendedBottomCategories,
    addCategoryToRecommendedTShape,
    removeCategoryFromRecommendedTShape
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
        const topSubjectsFromAnalysis: SelectedCategory[] = [];
        const bottomSubjectsFromAnalysis: SelectedCategory[] = [];
        
        categories.forEach((category: { name: string; credits: number; is_depth: boolean }, index: number) => {
          console.log('Processing category:', category);
          const subject: SelectedCategory = {
            id: Date.now() + index,
            name: category.name,
            category: category.name,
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
        setRecommendedTopCategories(topSubjectsFromAnalysis);
        setRecommendedBottomCategories(bottomSubjectsFromAnalysis);
        
        console.log('RecommendedTShapeVisualizer: State updated with analysis data');
      } else {
        // Fallback: try to create subjects from depth_categories and breadth_categories
        console.log('No all_categories found, trying fallback with depth_categories and breadth_categories');
        console.log('Depth categories:', recommendedTshapeAnalysis.depth_categories);
        console.log('Breadth categories:', recommendedTshapeAnalysis.breadth_categories);
        
        const topSubjectsFromAnalysis: SelectedCategory[] = [];
        const bottomSubjectsFromAnalysis: SelectedCategory[] = [];
        
        // Process breadth categories
        if (recommendedTshapeAnalysis.breadth_categories && Array.isArray(recommendedTshapeAnalysis.breadth_categories)) {
          recommendedTshapeAnalysis.breadth_categories.forEach((categoryName: string, index: number) => {
            const subject: SelectedCategory = {
              id: Date.now() + index + 1000, // Use different ID range
              name: categoryName,
              category: categoryName,
            };
            topSubjectsFromAnalysis.push(subject);
            console.log('Added breadth category:', categoryName);
          });
        }
        
        // Process depth categories
        if (recommendedTshapeAnalysis.depth_categories && Array.isArray(recommendedTshapeAnalysis.depth_categories)) {
          recommendedTshapeAnalysis.depth_categories.forEach((categoryName: string, index: number) => {
            const subject: SelectedCategory = {
              id: Date.now() + index + 2000, // Use different ID range
              name: categoryName,
              category: categoryName,
            };
            bottomSubjectsFromAnalysis.push(subject);
            console.log('Added depth category:', categoryName);
          });
        }
        
        console.log('Fallback: Generated subjects', { topSubjectsFromAnalysis, bottomSubjectsFromAnalysis });
        
        // Update the T-shape with fallback data
        setRecommendedTopCategories(topSubjectsFromAnalysis);
        setRecommendedBottomCategories(bottomSubjectsFromAnalysis);
      }
    } else {
      console.log('No recommendedTshapeAnalysis, clearing subjects');
      // If no analysis data, clear T-shape
      setRecommendedTopCategories([]);
      setRecommendedBottomCategories([]);
    }
  }, [recommendedTshapeAnalysis, setRecommendedTopCategories, setRecommendedBottomCategories]);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent, position: 'top' | 'bottom') => {
    e.preventDefault();
    if (!draggedCategory) return;

    // Check if category already exists in the target position
    const targetSubjects = position === 'top' ? recommendedTopCategories : recommendedBottomCategories;
    const categoryExists = targetSubjects.some(subject => subject.category === draggedCategory);
    
    if (categoryExists) {
      console.log('Category already exists in recommended T-shape:', draggedCategory);
      setDraggedCategory(null);
      return;
    }

    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const newSubject: SelectedCategory = {
      id: Date.now(),
      name: draggedCategory,
      category: draggedCategory,
      position,
      x: x / rect.width * 100,
      y: y / rect.height * 100
    };

    addCategoryToRecommendedTShape(newSubject, position);
    setDraggedCategory(null);
  };

  const removeSubject = (subjectId: number, position: 'top' | 'bottom') => {
    removeCategoryFromRecommendedTShape(subjectId, position);
  };

  return (
      <div>
          <div className="relative flex flex-col items-center">
              {/* T-Shape Container */}
              <div className="relative w-full">
                  {/* Top Horizontal Bar (Breadth) */}
                  <div
                      className={`
    bg-slate-200 rounded-md p-2 relative z-20 
    w-11/12 h-36 min-w-0 mx-auto
    ${isComparisonMode
                          ? 'max-w-[90vw]'
                          : 'max-w-[90vw] sm:max-w-[80vw] lg:max-w-[70vw] xl:max-w-[50vw]'
                      }
  `}
                      onDragOver={handleDragOver}
                      onDrop={(e) => handleDrop(e, 'top')}
                  >
                      <div className="flex gap-3 items-center h-full overflow-x-auto scrollbar-thin scrollbar-thumb-blue-300 scrollbar-track-blue-100 px-2">
                          {recommendedTopCategories.map((subject, index) => {
                              return (
                                  <div
                                      key={subject.id}
                                      className="bg-white border-2 border-black text-black rounded-lg shadow-sm flex-shrink-0 w-32 md:w-40 h-24 p-2 text-xs md:text-sm relative group flex flex-col break-words transition-all duration-200 cursor-move hover:shadow-md"
                                  >
                                      {/* Subject Name */}
                                      <div className="font-medium text-black text-center break-words overflow-auto">
                                          {subject.name}
                                      </div>

                                      {/* Remove Button */}
                                      <button
                                          onClick={() => subject.id && removeSubject(subject.id, 'top')}
                                          className="absolute -top-1 -right-1 bg-red-500 text-white rounded-full w-4 h-4 text-xs hover:bg-red-600 flex items-center justify-center"
                                      >
                                          ×
                                      </button>
                                  </div>
                              );
                          })}
                      </div>
                  </div>

                  {/* Vertical Stem (Depth) */}
                  <div className="flex justify-center mt-6">
                      <div
                          className="bg-slate-200 rounded-md p-4 h-[600px] w-54 transition-colors relative"
                          onDragOver={handleDragOver}
                          onDrop={(e) => handleDrop(e, 'bottom')}
                      >
                          <div className="flex flex-col gap-2 justify-start items-center h-full overflow-y-auto scrollbar-thin scrollbar-thumb-blue-300 scrollbar-track-blue-100">
                              {recommendedBottomCategories.map((subject, index) => {
                                  return (
                                      <div
                                          key={subject.id}
                                          className="bg-white border-2 border-black text-black rounded-lg shadow-sm flex-shrink-0 w-32 md:w-40 h-24 p-2 text-xs md:text-sm relative group flex flex-col break-words transition-all duration-200 cursor-move hover:shadow-md"
                                      >
                                          {/* Subject Name */}
                                          <div className="font-medium text-black text-center break-words overflow-auto">
                                              {subject.name}
                                          </div>

                                          {/* Remove Button */}
                                          <button
                                              onClick={() => subject.id && removeSubject(subject.id, 'bottom')}
                                              className="absolute -top-1 -right-1 bg-red-500 text-white rounded-full w-4 h-4 text-xs hover:bg-red-600 flex items-center justify-center"
                                          >
                                              ×
                                          </button>
                                      </div>
                                  );
                              })}
                          </div>
                      </div>
                  </div>

                  <div className="max-w-2xl mx-auto mt-4 mb-2 px-4 text-sm text-gray-700 text-center">
                      The order of categories in Recommended T-Shape can differ because no efficient number of courses in that category could be found.
                  </div>
              </div>
          </div>
      </div>
  );
}

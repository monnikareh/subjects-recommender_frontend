'use client';

import { useState, useEffect, useCallback } from 'react';
import { Subject } from "@/types/t-shape";
import CategorySelector from './CategorySelector';
import { useTShape } from '@/contexts/TShapeContext';

interface TShapeVisualizerProps {
  showCompleteButton?: boolean;
}

// Removed predefined categories - now using only API categories

export default function TShapeVisualizer({ showCompleteButton = true }: TShapeVisualizerProps) {
  const {
    tshapeAnalysis,
    topSubjects,
    bottomSubjects,
    setTopSubjects,
    setBottomSubjects,
    setBreadthCategories,
    setDepthCategories,
    breadthSentences,
    depthSentences,
    setBreadthSentences,
    setDepthSentences,
    categoryTargetTexts,
    updateCategoryTargetText,
    facultyFilter,
    setFacultyFilter,
    addSubjectToTShape,
    removeSubjectFromTShape
  } = useTShape();

  const [availableCategories, setAvailableCategories] = useState<string[]>([]);
  const [draggedCategory, setDraggedCategory] = useState<string | null>(null);
  const [selectedCategoryFromAPI, setSelectedCategoryFromAPI] = useState('');
  const [isLoadingCategories, setIsLoadingCategories] = useState(false);
  const [customBreadthInput, setCustomBreadthInput] = useState('');
  const [customDepthInput, setCustomDepthInput] = useState('');
  const [showCustomBreadthInput, setShowCustomBreadthInput] = useState(false);
  const [showCustomDepthInput, setShowCustomDepthInput] = useState(false);
  const [customCategories, setCustomCategories] = useState<string[]>([]);


    console.log('TShapeVisualizer render with tshapeAnalysis:', tshapeAnalysis);

  // Fetch categories from API
  const fetchCategories = useCallback(async () => {
    setIsLoadingCategories(true);
    try {
      const queryParams = new URLSearchParams();
      if (facultyFilter && facultyFilter !== 'all') {
        queryParams.append('faculty', facultyFilter);
      }
      
      const response = await fetch(`/api/categories?${queryParams.toString()}`);
      const data = await response.json();
      
      if (data.success && data.categories) {
        setAvailableCategories(data.categories);
      } else {
        console.error('Failed to fetch categories:', data.error);
      }
    } catch (error) {
      console.error('Error fetching categories:', error);
    } finally {
      setIsLoadingCategories(false);
    }
  }, [facultyFilter]);

  // Fetch categories when faculty filter changes
  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  // Debug effect to log when tshapeAnalysis changes
  useEffect(() => {
    console.log('TShapeVisualizer: tshapeAnalysis prop changed:', tshapeAnalysis);
  }, [tshapeAnalysis]);

  // Effect to generate T-shape from analysis categories
  useEffect(() => {
    if (tshapeAnalysis && tshapeAnalysis.all_categories) {
      console.log('TShapeVisualizer: Processing tshapeAnalysis', tshapeAnalysis);
      const categories = tshapeAnalysis.all_categories;
      
      // Convert categories to subjects for T-shape display
      const topSubjectsFromAnalysis: Subject[] = [];
      const bottomSubjectsFromAnalysis: Subject[] = [];
      
      categories.forEach((category: { name: string; credits: number; is_depth: boolean }, index: number) => {
        const subject: Subject = {
          id: Date.now() + index,
          name: category.name,
          category: category.name,
          credits: category.credits
        };

        if (category.name != "Uncategorized" && category.is_depth) {
          bottomSubjectsFromAnalysis.push(subject);
        } else if (category.name != "Uncategorized" && !category.is_depth) {
          topSubjectsFromAnalysis.push(subject);
        }
      });
      
      console.log('TShapeVisualizer: Generated subjects', { topSubjectsFromAnalysis, bottomSubjectsFromAnalysis });
      
      // Update the T-shape with analysis data
      setTopSubjects(topSubjectsFromAnalysis);
      setBottomSubjects(bottomSubjectsFromAnalysis);
      
      console.log('TShapeVisualizer: State updated with analysis data');
    } else if (!tshapeAnalysis) {
      // If no analysis data, clear T-shape
      setTopSubjects([]);
      setBottomSubjects([]);
    }
  }, [tshapeAnalysis, setTopSubjects, setBottomSubjects]);

  const handleCategorySelect = (category: string) => {
    setSelectedCategoryFromAPI(category);
  };

  const addCategoryToTShape = (category: string, position: 'top' | 'bottom') => {
    // Check if category already exists in the target position
    const targetSubjects = position === 'top' ? topSubjects : bottomSubjects;
    const categoryExists = targetSubjects.some(subject => subject.category === category);
    
    if (categoryExists) {
      console.log('Category already exists in T-shape:', category);
      return;
    }

    const newSubject: Subject = {
      id: Date.now(),
      name: category,
      category: category,
      credits: 3
    };

    addSubjectToTShape(newSubject, position);

    // Remove from available categories
    setAvailableCategories(availableCategories.filter(cat => cat !== category));
  };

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
    const targetSubjects = position === 'top' ? topSubjects : bottomSubjects;
    const categoryExists = targetSubjects.some(subject => subject.category === draggedCategory);
    
    if (categoryExists) {
      console.log('Category already exists in T-shape:', draggedCategory);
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
      category: draggedCategory, // Always provide category when creating from drag
      credits,
      position,
      x: x / rect.width * 100, // Store as percentage
      y: y / rect.height * 100
    };

    addSubjectToTShape(newSubject, position);

    // Remove from available categories
    setAvailableCategories(availableCategories.filter(cat => cat !== draggedCategory));
    setDraggedCategory(null);
  };

  const removeSubject = (subjectId: number, position: 'top' | 'bottom') => {
    const subjects = position === 'top' ? topSubjects : bottomSubjects;
    const subject = subjects.find(s => s.id === subjectId);
    if (subject && subject.category) {
      // Only add back to available categories if it's not a custom category
      if (!customCategories.includes(subject.category)) {
        setAvailableCategories([...availableCategories, subject.category]);
      } else {
        // If it's a custom category, remove it from customCategories array
        setCustomCategories(customCategories.filter(cat => cat !== subject.category));
      }
      
      removeSubjectFromTShape(subjectId, position);
    }
  };

  const addCustomBreadthSentence = () => {
    if (customBreadthInput.trim()) {
      setBreadthSentences([...breadthSentences, customBreadthInput.trim()]);
      setCustomBreadthInput('');
      setShowCustomBreadthInput(false);
    }
  };

  const addCustomDepthSentence = () => {
    if (customDepthInput.trim()) {
      setDepthSentences([...depthSentences, customDepthInput.trim()]);
      setCustomDepthInput('');
      setShowCustomDepthInput(false);
    }
  };

  const removeBreadthSentence = (index: number) => {
    setBreadthSentences(breadthSentences.filter((_, i) => i !== index));
  };

  const removeDepthSentence = (index: number) => {
    setDepthSentences(depthSentences.filter((_, i) => i !== index));
  };

  const handleCustomCategoryAdd = (category: string) => {
    if (!customCategories.includes(category)) {
      setCustomCategories([...customCategories, category]);
      setAvailableCategories([...availableCategories, category]);
    }
  };


  const handleComplete = () => {
    // Categories are automatically updated via context
    // No need to call onUpdate as context handles state management
  };

  // Update categories in context whenever T-shape changes
  useEffect(() => {
    console.log('TShapeVisualizer: Current state', { topSubjects, bottomSubjects, availableCategories });
    
    // Extract categories for recommendations API
    const newBreadthCategories = topSubjects.map(subject => subject.category).filter((category): category is string => Boolean(category));
    const newDepthCategories = bottomSubjects.map(subject => subject.category).filter((category): category is string => Boolean(category));
    
    // Separate custom categories from regular categories
    const newRegularBreadthCategories: string[] = [];
    const newRegularDepthCategories: string[] = [];
    const newBreadthSentences: string[] = [];
    const newDepthSentences: string[] = [];
    
    // Process breadth categories
    newBreadthCategories.forEach((category) => {
      if (customCategories.includes(category)) {
        newBreadthSentences.push(category);
      } else {
        newRegularBreadthCategories.push(category);
      }
    });
    
    // Process depth categories
    newDepthCategories.forEach((category) => {
      if (customCategories.includes(category)) {
        newDepthSentences.push(category);
      } else {
        newRegularDepthCategories.push(category);
      }
    });
    
    // Update context with new categories and sentences
    setBreadthCategories(newRegularBreadthCategories);
    setDepthCategories(newRegularDepthCategories);
    setBreadthSentences(newBreadthSentences);
    setDepthSentences(newDepthSentences);
  }, [topSubjects, bottomSubjects, customCategories, setBreadthCategories, setDepthCategories, setBreadthSentences, setDepthSentences, availableCategories]);

  return (
    <div className="space-y-6">

      {/* T-Shape Visualization */}
      <div className="bg-white rounded-lg p-6 md:p-8 border-2 border-gray-200">

        <div className="relative flex flex-col items-center">
          {/* T-Shape Container */}
          <div className="relative">
            {/* Top Horizontal Bar (Breadth) */}
            <div
              className="bg-gradient-to-r from-blue-100 to-blue-200 border-2 border-blue-300 rounded-lg p-8 w-full max-w-[800px] h-48 transition-colors hover:from-blue-200 hover:to-blue-300 relative z-20"
              onDragOver={handleDragOver}
              onDrop={(e) => handleDrop(e, 'top')}
            >
              <div className="text-center mb-0">
                <span className="text-lg font-semibold text-blue-700">📚 Breadth (Core Skills)</span>
                <p className="text-sm text-blue-600 mt-1">Drag subjects here for broad knowledge</p>
              </div>
              <div className="flex gap-3 items-center h-full overflow-x-auto scrollbar-thin scrollbar-thumb-blue-300 scrollbar-track-blue-100 px-2">
                {topSubjects.map((subject) => {
                  const width = Math.max(100, Math.min(180, subject.credits * 18));
                  const isCustomCategory = customCategories.includes(subject.category);
                  return (
                    <div
                      key={subject.id}
                      className="bg-blue-500 text-white px-4 py-3 rounded-lg text-sm relative group shadow-sm transition-all flex-shrink-0"
                      style={{ minWidth: `${width}px` }}
                    >
                      <div className="font-medium truncate">{subject.name}</div>
                      <div className="text-blue-100 text-xs">{subject.credits}cr</div>
                        {/* 🔹 Input for extra target text - only for regular categories */}
                        {!isCustomCategory && (
                          <input
                              type="text"
                              value={categoryTargetTexts[subject.category] || ""}
                              onChange={(e) =>
                                  updateCategoryTargetText(subject.category, e.target.value)
                              }
                              placeholder="Add target text..."
                              className="mt-2 w-full px-2 py-1 rounded text-black text-xs border focus:ring focus:ring-blue-300"
                          />
                        )}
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
            <div className="flex justify-center mt-8">
              <div
                className="bg-gradient-to-b from-green-100 to-green-200 border-2 border-green-300 rounded-lg p-6 w-56 min-h-[400px] max-w-[200px] transition-colors hover:from-green-200 hover:to-green-300 relative"
                onDragOver={handleDragOver}
                onDrop={(e) => handleDrop(e, 'bottom')}
              >
                <div className="text-center mb-4">
                  <span className="text-lg font-semibold text-green-700" style={{writingMode: 'vertical-rl', textOrientation: 'mixed'}}>🎯 Depth</span>
                  <p className="text-sm text-green-600 mt-1">Specialization</p>
                </div>
                <div className="flex flex-col gap-2 justify-start items-center h-full">
                  {bottomSubjects.map((subject) => {
                    // Calculate width based on credits (more credits = wider)
                    const width = Math.max(80, Math.min(150, subject.credits * 15));
                    const isCustomCategory = customCategories.includes(subject.category);
                    return (
                      <div
                        key={subject.id}
                        className="bg-green-500 text-white px-3 py-2 rounded-lg text-sm relative group shadow-sm hover:shadow-md transition-all"
                        style={{ minWidth: `${width}px` }}
                      >
                        <div className="font-medium truncate">{subject.name}</div>
                        <div className="text-green-100 text-xs">{subject.credits}cr</div>
                          {/* 🔹 Input for extra target text - only for regular categories */}
                          {!isCustomCategory && (
                            <input
                                type="text"
                                value={categoryTargetTexts[subject.category] || ""}
                                onChange={(e) =>
                                    updateCategoryTargetText(subject.category, e.target.value)
                                }
                                placeholder="Add target text..."
                                className="mt-2 w-full px-2 py-1 rounded text-black text-xs border focus:ring focus:ring-blue-300"
                            />
                          )}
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
          </div>
        </div>

          {/* Available Categories */}
          <div className="bg-gray-50 rounded-lg p-4">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">Category Selection</h3>
              <p className="text-sm text-gray-600 mb-4">
                  Search and select categories to add to your T-shape profile. Use the faculty filter to narrow down categories.
                  {isLoadingCategories && <span className="text-blue-600 ml-2">(Loading...)</span>}
              </p>

              {/* Category Selection */}
              <div className="mb-4 p-4 bg-white rounded-lg border text-gray-800">
                  <div className="space-y-3">
                      <div className="flex items-center justify-between">
                          <span className="text-sm font-medium text-gray-700">Add Category to T-Shape:</span>
                          <div className="flex items-center gap-2">
                              <label className="text-xs text-gray-600">Filter by Faculty:</label>
                              {facultyFilter !== 'all' && (
                                  <span className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded">
                    {facultyFilter}
                  </span>
                              )}
                              <select
                                  value={facultyFilter}
                                  onChange={(e) => {
                                      const newFaculty = e.target.value;
                                      setFacultyFilter(newFaculty);
                                  }}
                                  className="text-xs px-2 py-1 border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-blue-500"
                              >
                                  <option value="all">All Faculties</option>
                                  <option value="LF">LF (Medicine)</option>
                                  <option value="FF">FF (Arts)</option>
                                  <option value="FSS">FSS (Social Studies)</option>
                                  <option value="FI">FI (Informatics)</option>
                                  <option value="PřF">PřF (Science)</option>
                                  <option value="PrF">PrF (Law)</option>
                                  <option value="PdF">PdF (Education)</option>
                                  <option value="ESF">ESF (Economics)</option>
                              </select>
                          </div>
                      </div>

                      <CategorySelector
                          onCategorySelect={handleCategorySelect}
                          facultyFilter={facultyFilter}
                          onCategoryDragStart={handleCategoryDragStart}
                          onCustomCategoryAdd={handleCustomCategoryAdd}
                          customCategories={customCategories}
                      />

                      {selectedCategoryFromAPI && (
                          <div className="flex gap-2">
                              <button
                                  onClick={() => addCategoryToTShape(selectedCategoryFromAPI, 'top')}
                                  className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-2 rounded-lg text-sm font-medium"
                              >
                                  Add to Breadth (Top)
                              </button>
                              <button
                                  onClick={() => addCategoryToTShape(selectedCategoryFromAPI, 'bottom')}
                                  className="bg-green-600 hover:bg-green-700 text-white px-3 py-2 rounded-lg text-sm font-medium"
                              >
                                  Add to Depth (Bottom)
                              </button>
                              <button
                                  onClick={() => setSelectedCategoryFromAPI('')}
                                  className="bg-gray-500 hover:bg-gray-600 text-white px-3 py-2 rounded-lg text-sm font-medium"
                              >
                                  Clear
                              </button>
                          </div>
                      )}
                  </div>
              </div>

              {/* Custom Category Inputs */}
              <div className="mt-4 p-4 bg-purple-50 rounded-lg border border-purple-200">
                  <h4 className="text-sm font-semibold text-purple-800 mb-3">✨ Custom Category Descriptions</h4>
                  <p className="text-xs text-purple-700 mb-4">
                      Add custom descriptions for areas you want to focus on. These will be processed by AI to find relevant courses.
                  </p>
                  
                  {/* Breadth Custom Input */}
                  <div className="mb-4">
                      <div className="flex items-center justify-between mb-2">
                          <label className="text-sm font-medium text-purple-700">Breadth (General Knowledge) Descriptions:</label>
                          <button
                              onClick={() => setShowCustomBreadthInput(!showCustomBreadthInput)}
                              className="text-xs bg-purple-600 hover:bg-purple-700 text-white px-2 py-1 rounded"
                          >
                              {showCustomBreadthInput ? 'Cancel' : '+ Add Custom'}
                          </button>
                      </div>
                      
                      {showCustomBreadthInput && (
                          <div className="flex gap-2 mb-2">
                              <input
                                  type="text"
                                  value={customBreadthInput}
                                  onChange={(e) => setCustomBreadthInput(e.target.value)}
                                  placeholder="e.g., 'I want to learn about data analysis and statistics'"
                                  className="flex-1 px-3 py-2 border border-purple-300 rounded text-sm focus:outline-none focus:ring-1 focus:ring-purple-500"
                              />
                              <button
                                  onClick={addCustomBreadthSentence}
                                  className="bg-purple-600 hover:bg-purple-700 text-white px-3 py-2 rounded text-sm"
                              >
                                  Add
                              </button>
                          </div>
                      )}
                      
                      {breadthSentences.length > 0 && (
                          <div className="space-y-1">
                              {breadthSentences.map((sentence, index) => (
                                  <div key={index} className="flex items-center justify-between bg-white border border-purple-200 rounded px-3 py-2">
                                      <span className="text-sm text-gray-700 flex-1">{sentence}</span>
                                      <button
                                          onClick={() => removeBreadthSentence(index)}
                                          className="text-red-500 hover:text-red-700 ml-2"
                                      >
                                          ×
                                      </button>
                                  </div>
                              ))}
                          </div>
                      )}
                  </div>
                  
                  {/* Depth Custom Input */}
                  <div>
                      <div className="flex items-center justify-between mb-2">
                          <label className="text-sm font-medium text-purple-700">Depth (Specialization) Descriptions:</label>
                          <button
                              onClick={() => setShowCustomDepthInput(!showCustomDepthInput)}
                              className="text-xs bg-purple-600 hover:bg-purple-700 text-white px-2 py-1 rounded"
                          >
                              {showCustomDepthInput ? 'Cancel' : '+ Add Custom'}
                          </button>
                      </div>
                      
                      {showCustomDepthInput && (
                          <div className="flex gap-2 mb-2">
                              <input
                                  type="text"
                                  value={customDepthInput}
                                  onChange={(e) => setCustomDepthInput(e.target.value)}
                                  placeholder="e.g., 'I want to become an expert in machine learning and AI'"
                                  className="flex-1 px-3 py-2 border border-purple-300 rounded text-sm focus:outline-none focus:ring-1 focus:ring-purple-500"
                              />
                              <button
                                  onClick={addCustomDepthSentence}
                                  className="bg-purple-600 hover:bg-purple-700 text-white px-3 py-2 rounded text-sm"
                              >
                                  Add
                              </button>
                          </div>
                      )}
                      
                      {depthSentences.length > 0 && (
                          <div className="space-y-1">
                              {depthSentences.map((sentence, index) => (
                                  <div key={index} className="flex items-center justify-between bg-white border border-purple-200 rounded px-3 py-2">
                                      <span className="text-sm text-gray-700 flex-1">{sentence}</span>
                                      <button
                                          onClick={() => removeDepthSentence(index)}
                                          className="text-red-500 hover:text-red-700 ml-2"
                                      >
                                          ×
                                      </button>
                                  </div>
                              ))}
                          </div>
                      )}
                  </div>
              </div>

              {/* Category Selection Info */}
              <div className="text-sm text-gray-600 bg-gray-100 rounded-lg p-3">
                  <div className="flex items-center space-x-2">
                      <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                      <span>
              {isLoadingCategories
                  ? "Loading categories..."
                  : `${availableCategories.length} categories available${facultyFilter !== 'all' ? ` for ${facultyFilter}` : ''}`
              }
            </span>
                  </div>
                  <p className="text-xs text-gray-500 mt-1">
                      Use the search above to find and select categories. You can also drag categories from the search results directly to the T-shape below.
                  </p>
              </div>
          </div>
        {/* Instructions */}
        <div className="mt-8 bg-yellow-50 border border-yellow-200 rounded-lg p-4">
          <div className="text-center text-sm text-yellow-800">
            <p className="font-semibold mb-3">💡 How to build your T-shape:</p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
              <div className="flex items-center justify-center space-x-2">
                <div className="w-3 h-3 bg-blue-500 rounded"></div>
                <span><strong>Top bar (Breadth):</strong> Drag categories here for broad knowledge</span>
              </div>
              <div className="flex items-center justify-center space-x-2">
                <div className="w-3 h-3 bg-green-500 rounded"></div>
                <span><strong>Vertical stem (Depth):</strong> Drag categories here for deep expertise</span>
              </div>
              <div className="flex items-center justify-center space-x-2">
                <div className="w-3 h-3 bg-purple-500 rounded"></div>
                <span>Search and select from real university course categories</span>
              </div>
              <div className="flex items-center justify-center space-x-2">
                <div className="w-3 h-3 bg-gray-500 rounded"></div>
                <span>Use buttons or drag from search results to add categories</span>
              </div>
              <div className="flex items-center justify-center space-x-2">
                <div className="w-3 h-3 bg-purple-400 rounded"></div>
                <span><strong>Custom descriptions:</strong> Add natural language descriptions for AI processing</span>
              </div>
              <div className="flex items-center justify-center space-x-2">
                <div className="w-3 h-3 bg-orange-500 rounded"></div>
                <span><strong>Custom categories:</strong> Add your own categories (no target text needed)</span>
              </div>
              <div className="flex items-center justify-center space-x-2">
                <div className="w-3 h-3 bg-yellow-500 rounded"></div>
                <span>Mix traditional categories with custom descriptions for best results</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* T-Shape Analysis Results */}
      {tshapeAnalysis && (
        <div className="mt-6 bg-gradient-to-r from-purple-50 to-blue-50 border border-purple-200 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-purple-900 mb-4 flex items-center">
            📊 T-Shape Analysis
          </h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Analysis Metrics */}
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="text-center p-4 bg-blue-100 rounded-lg">
                  <div className="text-2xl font-bold text-blue-700">
                    {tshapeAnalysis.depth?.toFixed(2) || 'N/A'}
                  </div>
                  <div className="text-sm text-blue-600">Depth Score</div>
                </div>
                <div className="text-center p-4 bg-green-100 rounded-lg">
                  <div className="text-2xl font-bold text-green-700">
                      {tshapeAnalysis.breadth?.toFixed(2) || 'N/A'}
                  </div>
                  <div className="text-sm text-green-600">Breadth Count</div>
                </div>
              </div>
              
              <div className="space-y-2 text-sm">
                <div className="flex justify-between items-center">
                  <span className="font-medium text-gray-700">Matched Subjects:</span>
                  <span className="text-gray-600">
                    {tshapeAnalysis.matched_subjects || 0} / {tshapeAnalysis.total_subjects || 0}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="font-medium text-gray-700">Threshold Used:</span>
                  <span className="text-gray-600">
                    {(tshapeAnalysis.threshold_used * 100).toFixed(1)}%
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="font-medium text-gray-700">Database Courses:</span>
                  <span className="text-gray-600">{tshapeAnalysis.database_courses_used || 0}</span>
                </div>
              </div>
            </div>

            {/* Category Breakdown */}
            {tshapeAnalysis.all_categories && tshapeAnalysis.all_categories.length > 0 && (
              <div>
                <h4 className="text-sm font-semibold text-gray-800 mb-3">Category Breakdown</h4>
                <div className="space-y-2 max-h-48 overflow-y-auto">
                  {tshapeAnalysis.all_categories.slice(0, 8).map((category: { name: string; percentage: number; credits: number; is_depth: boolean }, index: number) => (
                    <div key={index} className="flex items-center justify-between p-2 bg-white rounded-lg border">
                      <div className="flex items-center space-x-2">
                        <div className={`w-3 h-3 rounded-full ${category.is_depth ? 'bg-green-500' : 'bg-blue-500'}`}></div>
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
                  {tshapeAnalysis.all_categories.length > 8 && (
                    <div className="text-center text-xs text-gray-500 py-2">
                      +{tshapeAnalysis.all_categories.length - 8} more categories
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Depth vs Breadth Categories */}
          {(tshapeAnalysis.depth_categories?.length > 0 || tshapeAnalysis.breadth_categories?.length > 0) && (
            <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <h5 className="text-sm font-semibold text-green-700 mb-2">🎯 Depth Categories</h5>
                <div className="flex flex-wrap gap-1">
                  {tshapeAnalysis.depth_categories?.map((cat: string, index: number) => (
                    <span key={index} className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded-full">
                      {cat}
                    </span>
                  ))}
                </div>
              </div>
              <div>
                <h5 className="text-sm font-semibold text-blue-700 mb-2">📚 Breadth Categories</h5>
                <div className="flex flex-wrap gap-1">
                  {tshapeAnalysis.breadth_categories?.map((cat: string, index: number) => (
                    <span key={index} className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded-full">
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
            className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-8 rounded-lg transition-colors"
          >
            Complete T-Shape
          </button>
        </div>
      )}
    </div>
  );
}

'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { SelectedCategory } from "@/types/t-shape";
import CategorySelector from './CategorySelector';
import { useTShape } from '@/contexts/TShapeContext';

type TShapeVisualizerProps = {
    isComparisonMode?: boolean;
}

export default function TShapeVisualizer({ isComparisonMode = false }: TShapeVisualizerProps) {
    const {
        tshapeAnalysis,
        topCategories,
        bottomCategories,
        setTopCategories,
        setBottomCategories,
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
        addCategoryToTShape,
        removeCategoryFromTShape,
        reorderCategoryInTShape
    } = useTShape();

    const MAX_DEPTH = 4;

    const [availableCategories, setAvailableCategories] = useState<string[]>([]);
    const [draggedCategory, setDraggedCategory] = useState<string | null>(null);
    const [draggedSubject, setDraggedSubject] = useState<SelectedCategory | null>(null);
    const [draggedSubjectSourcePosition, setDraggedSubjectSourcePosition] = useState<'top' | 'bottom' | null>(null);
    const [selectedCategoryFromAPI, setSelectedCategoryFromAPI] = useState('');
    const [customCategories, setCustomCategories] = useState<string[]>([]);
    const [showInput, setShowInput] = useState<{ [key: number]: boolean }>({});

    const [isDepthOverLimit, setIsDepthOverLimit] = useState(false);

    const breadthSentencesRef = useRef(breadthSentences);
    const depthSentencesRef = useRef(depthSentences);

    useEffect(() => {
        breadthSentencesRef.current = breadthSentences;
        depthSentencesRef.current = depthSentences;
    }, [breadthSentences, depthSentences]);

    console.log('TShapeVisualizer render with tshapeAnalysis:', tshapeAnalysis);

    const fetchCategories = useCallback(async () => {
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
        }
    }, [facultyFilter]);

    // Fetch categories when faculty filter changes
    useEffect(() => {
        fetchCategories();
    }, [fetchCategories]);

    useEffect(() => {
        console.log('TShapeVisualizer: tshapeAnalysis prop changed:', tshapeAnalysis);
    }, [tshapeAnalysis]);

    useEffect(() => {
        if (tshapeAnalysis && tshapeAnalysis.all_categories) {
            console.log('TShapeVisualizer: Processing tshapeAnalysis', tshapeAnalysis);
            const categories = tshapeAnalysis.all_categories;

            const topSubjectsFromAnalysis: SelectedCategory[] = [];
            const bottomSubjectsFromAnalysis: SelectedCategory[] = [];
            const newCustomCategories: string[] = [];

            categories.forEach((category: { name: string; credits: number; is_depth: boolean }, index: number) => {
                const subject: SelectedCategory = {
                    id: Date.now() + index,
                    name: category.name,
                    category: category.name
                };

                // Check if this category matches any custom sentences
                const isCustom = breadthSentencesRef.current.includes(category.name) ||
                                 depthSentencesRef.current.includes(category.name) ||
                                 category.name.startsWith('TEMPLATE_');
                
                if (isCustom && !newCustomCategories.includes(category.name)) {
                    newCustomCategories.push(category.name);
                }

                if (category.name !== "Uncategorized" && category.is_depth) {
                    bottomSubjectsFromAnalysis.push(subject);
                } else if (category.name !== "Uncategorized" && !category.is_depth) {
                    topSubjectsFromAnalysis.push(subject);
                }
            });

            console.log('TShapeVisualizer: Generated subjects from analysis', { topSubjectsFromAnalysis, bottomSubjectsFromAnalysis });

            if (newCustomCategories.length > 0) {
                setCustomCategories(prev => {
                    const combined = [...prev];
                    newCustomCategories.forEach(cat => {
                        if (!combined.includes(cat)) {
                            combined.push(cat);
                        }
                    });
                    return combined;
                });
            }

            setTopCategories(topSubjectsFromAnalysis);
            setBottomCategories(bottomSubjectsFromAnalysis);

            console.log('TShapeVisualizer: State updated with analysis data');
        }
    }, [tshapeAnalysis, setTopCategories, setBottomCategories]);

    useEffect(() => {
        setIsDepthOverLimit(bottomCategories.length > MAX_DEPTH);
    }, [bottomCategories]);

    const handleCategorySelect = (category: string) => {
        setSelectedCategoryFromAPI(category);
    };

    const addCategoryStringToTShape = (category: string, position: 'top' | 'bottom') => {
        const targetSubjects = position === 'top' ? topCategories : bottomCategories;
        const categoryExists = targetSubjects.some(subject => subject.category === category);

        if (categoryExists) {
            console.log('Category already exists in T-shape:', category);
            return;
        }

        const newSubject: SelectedCategory = {
            id: Date.now(),
            name: category,
            category: category
        };

        addCategoryToTShape(newSubject, position);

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
        const targetSubjects = position === 'top' ? topCategories : bottomCategories;
        const categoryExists = targetSubjects.some(subject => subject.category === draggedCategory);

        if (categoryExists) {
            console.log('Category already exists in T-shape:', draggedCategory);
            setDraggedCategory(null);
            return;
        }

        const rect = e.currentTarget.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;

        // Calculate coordinates as percentage (used in your app)
        const newSubject: SelectedCategory = {
            id: Date.now(),
            name: draggedCategory,
            category: draggedCategory,
            position,
            x: x / rect.width * 100,
            y: y / rect.height * 100
        };

        addCategoryToTShape(newSubject, position);

        // Remove from available categories
        setAvailableCategories(availableCategories.filter(cat => cat !== draggedCategory));
        setDraggedCategory(null);
    };

    const removeSelectedCategory = (subjectId: number, position: 'top' | 'bottom') => {
        const subjects = position === 'top' ? topCategories : bottomCategories;
        const subject = subjects.find(s => s.id === subjectId);
        if (subject && subject.category) {
            // Only add back to available categories if it's not a custom category
            if (!customCategories.includes(subject.category)) {
                setAvailableCategories([...availableCategories, subject.category]);
            } else {
                // If it's a custom category, remove it from customCategories array
                setCustomCategories(customCategories.filter(cat => cat !== subject.category));
            }

            removeCategoryFromTShape(subjectId, position);
        }
    };

    const handleCustomCategoryAdd = (category: string) => {
        if (!customCategories.includes(category)) {
            setCustomCategories([...customCategories, category]);
            setAvailableCategories([...availableCategories, category]);
        }
    };

    // Drag handlers for reordering
    const handleSubjectDragStart = (subject: SelectedCategory, sourcePosition: 'top' | 'bottom') => {
        setDraggedSubject(subject);
        setDraggedSubjectSourcePosition(sourcePosition);
    };

    const handleSubjectDragEnd = () => {
        setDraggedSubject(null);
        setDraggedSubjectSourcePosition(null);
    };

    const handleSubjectDrop = (e: React.DragEvent, targetIndex: number, position: 'top' | 'bottom') => {
        e.preventDefault();
        e.stopPropagation();
        if (!draggedSubject || !draggedSubjectSourcePosition) return;

        const targetSubjects = position === 'top' ? topCategories : bottomCategories;
        const sourceSubjects = draggedSubjectSourcePosition === 'top' ? topCategories : bottomCategories;

        // Check if moving between different sections (top <-> bottom)
        if (draggedSubjectSourcePosition !== position) {
            // Moving between sections: remove from source and add to target
            const currentIndex = sourceSubjects.findIndex(s => s.id === draggedSubject.id);
            if (currentIndex === -1 || draggedSubject.id === undefined) {
                setDraggedSubject(null);
                setDraggedSubjectSourcePosition(null);
                return;
            }

            // Remove from source position
            removeCategoryFromTShape(draggedSubject.id, draggedSubjectSourcePosition);

            // Add to target position at the specified index
            const updatedSubject = { ...draggedSubject };
            if (position === 'top') {
                const newArray = [...topCategories];
                newArray.splice(targetIndex, 0, updatedSubject);
                setTopCategories(newArray);
            } else {
                const newArray = [...bottomCategories];
                newArray.splice(targetIndex, 0, updatedSubject);
                setBottomCategories(newArray);
            }
        } else {
            // Same section: just reorder
            const currentIndex = targetSubjects.findIndex(s => s.id === draggedSubject.id);
            if (currentIndex === targetIndex) {
                setDraggedSubject(null);
                setDraggedSubjectSourcePosition(null);
                return;
            }

            // Reorder the subject
            reorderCategoryInTShape(draggedSubject.id, targetIndex, position);
        }

        setDraggedSubject(null);
        setDraggedSubjectSourcePosition(null);
    };

    const handleContainerDrop = (e: React.DragEvent, position: 'top' | 'bottom') => {
        e.preventDefault();
        e.stopPropagation();
        // Only handle if dragging a subject (not a category from selector)
        if (!draggedSubject || !draggedSubjectSourcePosition) return;

        const sourceSubjects = draggedSubjectSourcePosition === 'top' ? topCategories : bottomCategories;

        // Check if moving between different sections (top <-> bottom)
        if (draggedSubjectSourcePosition !== position) {
            // Moving between sections: remove from source and add to target at the end
            const currentIndex = sourceSubjects.findIndex(s => s.id === draggedSubject.id);
            if (currentIndex === -1 || draggedSubject.id === undefined) {
                setDraggedSubject(null);
                setDraggedSubjectSourcePosition(null);
                return;
            }

            // Remove from source position
            removeCategoryFromTShape(draggedSubject.id, draggedSubjectSourcePosition);

            // Add to target position at the end
            const updatedSubject = { ...draggedSubject };
            if (position === 'top') {
                setTopCategories([...topCategories, updatedSubject]);
            } else {
                setBottomCategories([...bottomCategories, updatedSubject]);
            }
        }

        setDraggedSubject(null);
        setDraggedSubjectSourcePosition(null);
    };

    // Update categories in context whenever T-shape changes
    useEffect(() => {
        console.log('TShapeVisualizer: Current state', { topSubjects: topCategories, bottomSubjects: bottomCategories, availableCategories });

        const newBreadthCategories = topCategories.map(subject => subject.category).filter((category): category is string => Boolean(category));
        const newDepthCategories = bottomCategories.map(subject => subject.category).filter((category): category is string => Boolean(category));

        // Separate custom categories from regular categories
        const newRegularBreadthCategories: string[] = [];
        const newRegularDepthCategories: string[] = [];
        const newBreadthSentences: string[] = [];
        const newDepthSentences: string[] = [];

        // Process breadth categories
        newBreadthCategories.forEach((category) => {
            if (customCategories.includes(category) || category.startsWith('TEMPLATE_')) {
                // Remove TEMPLATE_ prefix if present
                const cleanCategory = category.startsWith('TEMPLATE_') ? category.substring(9) : category;
                newBreadthSentences.push(cleanCategory);
            } else {
                newRegularBreadthCategories.push(category);
            }
        });

        // Process depth categories
        newDepthCategories.forEach((category) => {
            if (customCategories.includes(category) || category.startsWith('TEMPLATE_')) {
                const cleanCategory = category.startsWith('TEMPLATE_') ? category.substring(9) : category;
                newDepthSentences.push(cleanCategory);
            } else {
                newRegularDepthCategories.push(category);
            }
        });

        // Update context with new categories and sentences
        setBreadthCategories(newRegularBreadthCategories);
        setDepthCategories(newRegularDepthCategories);
        setBreadthSentences(newBreadthSentences);
        setDepthSentences(newDepthSentences);
    }, [topCategories, bottomCategories, customCategories, setBreadthCategories, setDepthCategories, setBreadthSentences, setDepthSentences, availableCategories]);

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
                            : 'max-w-[90vw] sm:max-w-[80vw] lg:max-w-[70vw] xl:max-w-[50vw] bg-amber-950'
                        }
  `}
                        onDragOver={handleDragOver}
                        onDrop={(e) => {
                            // If dragging a subject, use container drop handler; otherwise use category drop handler
                            if (draggedSubject) {
                                handleContainerDrop(e, 'top');
                            } else {
                                handleDrop(e, 'top');
                            }
                        }}
                    >
                        <div className="flex gap-3 items-center h-full overflow-x-auto scrollbar-thin scrollbar-thumb-blue-300 scrollbar-track-blue-100 px-2">
                            {topCategories.map((subject, index) => {
                                const isCustomCategory = customCategories.includes(subject.category) ||
                                                         breadthSentences.includes(subject.category) ||
                                                         (subject.category && subject.category.startsWith('TEMPLATE_'));
                                return (
                                    <div
                                        key={subject.id}
                                        draggable
                                        onDragStart={() => handleSubjectDragStart(subject, 'top')}
                                        onDragEnd={handleSubjectDragEnd}
                                        onDragOver={(e) => e.preventDefault()}
                                        onDrop={(e) => handleSubjectDrop(e, index, 'top')}
                                        className="bg-white border-2 border-black text-black rounded-lg shadow-sm flex-shrink-0 w-32 md:w-40 h-24 p-2 text-xs md:text-sm relative group flex flex-col break-words transition-all duration-200 cursor-move hover:shadow-md"
                                    >
                                        <div className="font-medium text-black text-center break-words overflow-auto">
                                            {subject.name}
                                        </div>

                                        {!isCustomCategory && subject.id != null && (
                                            <>
                                                <div
                                                    onClick={() =>
                                                        setShowInput(prev => ({ ...prev, [subject.id!]: !prev[subject.id!] }))
                                                    }
                                                    className="mt-2 text-xs text-slate-800 cursor-pointer self-start select-none"
                                                >
                                                    {showInput[subject.id!] ? '− Filters' : '+ Add Filters'}
                                                </div>

                                                {showInput[subject.id!] && (
                                                    <input
                                                        type="text"
                                                        value={categoryTargetTexts[subject.category] || ""}
                                                        onChange={(e) => updateCategoryTargetText(subject.category, e.target.value)}
                                                        placeholder="Add filters..."
                                                        className="mt-1 w-full box-border px-2 py-1 rounded text-black text-xs border focus:ring focus:ring-blue-300"
                                                    />
                                                )}
                                            </>
                                        )}

                                        <button
                                            onClick={() => subject.id && removeSelectedCategory(subject.id, 'top')}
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
                            // apply red styling when over limit
                            className={`rounded-md p-4 h-[600px] w-54 transition-colors relative
                  ${isDepthOverLimit ? 'border-2 border-red-500 bg-red-50' : 'bg-slate-200'}`}
                            onDragOver={handleDragOver}
                            onDrop={(e) => {
                                // If dragging a subject, use container drop handler; otherwise use category drop handler
                                if (draggedSubject) {
                                    handleContainerDrop(e, 'bottom');
                                } else {
                                    handleDrop(e, 'bottom');
                                }
                            }}
                        >
                            <div className="flex flex-col gap-2 justify-start items-center h-full overflow-y-auto scrollbar-thin scrollbar-thumb-blue-300 scrollbar-track-blue-100">
                                {bottomCategories.map((subject, index) => {
                                    const isCustomCategory = customCategories.includes(subject.category) ||
                                                             depthSentences.includes(subject.category) ||
                                                             (subject.category && subject.category.startsWith('TEMPLATE_'));
                                    return (
                                        <div
                                            key={subject.id}
                                            draggable
                                            onDragStart={() => handleSubjectDragStart(subject, 'bottom')}
                                            onDragEnd={handleSubjectDragEnd}
                                            onDragOver={(e) => e.preventDefault()}
                                            onDrop={(e) => handleSubjectDrop(e, index, 'bottom')}
                                            className="bg-white border-2 border-black text-black rounded-lg shadow-sm flex-shrink-0 w-32 md:w-40 h-24 p-2 text-xs md:text-sm relative group flex flex-col break-words transition-all duration-200 cursor-move hover:shadow-md"
                                        >
                                            <div className="font-medium text-black text-center break-words overflow-auto">
                                                {subject.name}
                                            </div>

                                            {!isCustomCategory && subject.id != null && (
                                                <>
                                                    <div
                                                        onClick={() =>
                                                            setShowInput(prev => ({ ...prev, [subject.id!]: !prev[subject.id!] }))
                                                        }
                                                        className="mt-2 text-xs text-slate-800 cursor-pointer self-start select-none"
                                                    >
                                                        {showInput[subject.id!] ? '− Filters' : '+ Add Filters'}
                                                    </div>

                                                    {showInput[subject.id!] && (
                                                        <input
                                                            type="text"
                                                            value={categoryTargetTexts[subject.category] || ""}
                                                            onChange={(e) => updateCategoryTargetText(subject.category, e.target.value)}
                                                            placeholder="Add filters..."
                                                            className="mt-1 w-full box-border px-2 py-1 rounded text-black text-xs border focus:ring focus:ring-blue-300"
                                                        />
                                                    )}
                                                </>
                                            )}

                                            <button
                                                onClick={() => subject.id && removeSelectedCategory(subject.id, 'bottom')}
                                                className="absolute -top-1 -right-1 bg-red-500 text-white rounded-full w-4 h-4 text-xs hover:bg-red-600 flex items-center justify-center"
                                            >
                                                ×
                                            </button>
                                        </div>
                                    );
                                })}
                            </div>

                            {/* Over-limit message */}
                            {isDepthOverLimit && (
                                <div className="absolute left-1/2 -translate-x-1/2 bottom-2 w-[90%] bg-red-100 border border-red-300 text-red-800 text-xs px-3 py-2 rounded-md shadow-sm text-center">
                                    Maximum of {MAX_DEPTH} categories can be in depth — you currently have {bottomCategories.length}.
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            <div className="max-w-2xl mx-auto mt-4 mb-2 px-4 text-sm text-gray-700 text-center">
                The order of categories in T-shape matters! The ones that are more left on the top bar or more top on the bottom bar will get a bit more credits in the recommendations.
            </div>

            {/* Available Categories - Compact */}
            <div className="bg-gray-50 rounded-lg p-3 mt-2 max-w-2xl mx-auto">
                {/* Category Selection */}
                <div className="p-3 bg-white rounded-lg border text-gray-800">
                    <div className="space-y-2">
                        <div className="flex items-center justify-between flex-wrap gap-2">
                            <span className="text-sm font-medium text-gray-700">Add Category:</span>

                            <div className="flex items-center gap-2 flex-wrap">
                                <label className="text-xs text-gray-600">Faculty:</label>

                                {facultyFilter !== 'all' && (
                                    <span className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded flex-shrink-0">
                      {facultyFilter}
                    </span>
                                )}

                                <select
                                    value={facultyFilter}
                                    onChange={(e) => setFacultyFilter(e.target.value)}
                                    className="text-xs px-2 py-1 border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-blue-500 flex-shrink w-full sm:w-auto"
                                >
                                    <option value="all">All</option>
                                    <option value="LF">LF (Medicine)</option>
                                    <option value="FF">FF (Arts)</option>
                                    <option value="FSS">FSS (Social Studies)</option>
                                    <option value="FI">FI (Informatics)</option>
                                    <option value="PřF">PřF (Science)</option>
                                    <option value="PrF">PrF (Law)</option>
                                    <option value="PdF">PdF (Education)</option>
                                    <option value="ESF">ESF (Economics)</option>
                                    <option value="FaF">FaF (Pharmacy)</option>
                                    <option value="FSpS">FSpS (Sports)</option>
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
                            <div className="flex gap-2 flex-wrap">
                                <button
                                    onClick={() => addCategoryStringToTShape(selectedCategoryFromAPI, 'bottom')}
                                    className="bg-blue-600 hover:bg-blue-700 text-white px-2 py-1 rounded text-xs font-medium"
                                >
                                    Add to Depth
                                </button>
                                <button
                                    onClick={() => addCategoryStringToTShape(selectedCategoryFromAPI, 'top')}
                                    className="bg-yellow-600 hover:bg-yellow-700 text-white px-2 py-1 rounded text-xs font-medium"
                                >
                                    Add to Breadth
                                </button>

                                <button
                                    onClick={() => setSelectedCategoryFromAPI('')}
                                    className="bg-gray-500 hover:bg-gray-600 text-white px-2 py-1 rounded text-xs font-medium"
                                >
                                    Clear
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}

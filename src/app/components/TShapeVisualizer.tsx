'use client';

import { useState, useEffect } from 'react';

interface Subject {
  id: number;
  name: string;
  category: string;
  credits: number;
  position: 'top' | 'bottom';
  x?: number;
  y?: number;
}

interface TShapeVisualizerProps {
  initialData: {
    topSubjects: Subject[];
    bottomSubjects: Subject[];
    studyField?: string;
    totalCredits?: number;
  } | null;
  onUpdate: (data: {topSubjects: Subject[]; bottomSubjects: Subject[]}) => void;
  showCompleteButton?: boolean;
  tshapeAnalysis?: any; // Add T-shape analysis data
}

const categories = [
  'Core',
  'Specialization',
  'Elective',
  'Mathematics',
  'Programming',
  'Science',
  'Humanities',
  'Business',
  'Design',
  'Research'
];

export default function TShapeVisualizer({ initialData, onUpdate, showCompleteButton = true, tshapeAnalysis }: TShapeVisualizerProps) {
  const [topSubjects, setTopSubjects] = useState<Subject[]>([]);
  const [bottomSubjects, setBottomSubjects] = useState<Subject[]>([]);
  const [availableSubjects, setAvailableSubjects] = useState<Subject[]>([]);
  const [draggedSubject, setDraggedSubject] = useState<Subject | null>(null);
  const [selectedCategory, setSelectedCategory] = useState('Core');
  const [newSubjectName, setNewSubjectName] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);

  useEffect(() => {
    if (initialData) {
      setTopSubjects(initialData.topSubjects || []);
      setBottomSubjects(initialData.bottomSubjects || []);
      
      // If we have initial data, don't show available subjects (they're already placed)
      setAvailableSubjects([]);
    } else {
      // Add some sample subjects to get started
      const sampleSubjects: Subject[] = [
        { id: 1, name: 'Mathematics', category: 'Core', credits: 6, position: 'top' as const },
        { id: 2, name: 'Programming', category: 'Core', credits: 6, position: 'top' as const },
        { id: 3, name: 'Machine Learning', category: 'Specialization', credits: 4, position: 'bottom' as const },
        { id: 4, name: 'Web Development', category: 'Specialization', credits: 4, position: 'bottom' as const },
      ];
      setAvailableSubjects(sampleSubjects);
    }
  }, [initialData]);

  // Effect to generate T-shape from analysis categories
  useEffect(() => {
    if (tshapeAnalysis && tshapeAnalysis.analysis && tshapeAnalysis.analysis.all_categories) {
      const categories = tshapeAnalysis.analysis.all_categories;
      
      // Convert categories to subjects for T-shape display
      const topSubjectsFromAnalysis: Subject[] = [];
      const bottomSubjectsFromAnalysis: Subject[] = [];
      
      categories.forEach((category: any, index: number) => {
        const subject: Subject = {
          id: Date.now() + index,
          name: category.name,
          category: category.name,
          credits: category.credits,
          position: category.is_depth ? 'bottom' : 'top'
        };
        
        if (category.is_depth) {
          bottomSubjectsFromAnalysis.push(subject);
        } else {
          topSubjectsFromAnalysis.push(subject);
        }
      });
      
      // Update the T-shape with analysis data
      setTopSubjects(topSubjectsFromAnalysis);
      setBottomSubjects(bottomSubjectsFromAnalysis);
      
      // Clear available subjects since we're using analysis data
      setAvailableSubjects([]);
    }
  }, [tshapeAnalysis]);

  const addNewSubject = () => {
    if (newSubjectName.trim()) {
      const newSubject: Subject = {
        id: Date.now(),
        name: newSubjectName.trim(),
        category: selectedCategory,
        credits: 3,
        position: 'top'
      };
      setAvailableSubjects([...availableSubjects, newSubject]);
      setNewSubjectName('');
      setShowAddForm(false);
    }
  };

  const handleDragStart = (subject: Subject) => {
    setDraggedSubject(subject);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent, position: 'top' | 'bottom') => {
    e.preventDefault();
    if (!draggedSubject) return;

    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    // Calculate credits based on distance from center (closer = more credits)
    const centerX = rect.width / 2;
    const distanceFromCenter = Math.abs(x - centerX);
    const maxDistance = rect.width / 2;
    const creditMultiplier = 1 - (distanceFromCenter / maxDistance);
    const credits = Math.max(1, Math.round(6 * creditMultiplier));

    const updatedSubject = {
      ...draggedSubject,
      position,
      credits,
      x: x / rect.width * 100, // Store as percentage
      y: y / rect.height * 100
    };

    if (position === 'top') {
      setTopSubjects([...topSubjects, updatedSubject]);
    } else {
      setBottomSubjects([...bottomSubjects, updatedSubject]);
    }

    // Remove from available subjects if it was there
    setAvailableSubjects(availableSubjects.filter(s => s.id !== draggedSubject.id));
    setDraggedSubject(null);
  };

  const removeSubject = (subjectId: number, position: 'top' | 'bottom') => {
    if (position === 'top') {
      const subject = topSubjects.find(s => s.id === subjectId);
      if (subject) {
        setAvailableSubjects([...availableSubjects, { ...subject, position: 'top' }]);
        setTopSubjects(topSubjects.filter(s => s.id !== subjectId));
      }
    } else {
      const subject = bottomSubjects.find(s => s.id === subjectId);
      if (subject) {
        setAvailableSubjects([...availableSubjects, { ...subject, position: 'bottom' }]);
        setBottomSubjects(bottomSubjects.filter(s => s.id !== subjectId));
      }
    }
  };

  const updateCredits = (subjectId: number, position: 'top' | 'bottom', credits: number) => {
    if (position === 'top') {
      setTopSubjects(topSubjects.map(s => 
        s.id === subjectId ? { ...s, credits } : s
      ));
    } else {
      setBottomSubjects(bottomSubjects.map(s => 
        s.id === subjectId ? { ...s, credits } : s
      ));
    }
  };

  const handleComplete = () => {
    onUpdate({
      topSubjects,
      bottomSubjects
    });
  };

  // Update parent component whenever T-shape changes
  useEffect(() => {
    onUpdate({
      topSubjects,
      bottomSubjects
    });
  }, [topSubjects, bottomSubjects, onUpdate]);

  return (
    <div className="space-y-6">
      {/* PDF Generated T-Shape Header */}
      {initialData && initialData.studyField && (
        <div className="bg-gradient-to-r from-green-50 to-blue-50 border border-green-200 rounded-lg p-4">
          <div className="flex items-center space-x-2">
            <div className="text-2xl">📄</div>
            <div>
              <h3 className="text-lg font-semibold text-green-800">PDF-Generated T-Shape</h3>
              <p className="text-sm text-green-600">
                Study Field: <span className="font-medium">{initialData.studyField}</span>
                {initialData.totalCredits && (
                  <span className="ml-2">• {initialData.totalCredits} Total Credits</span>
                )}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Analysis-Generated T-Shape Header */}
      {tshapeAnalysis && tshapeAnalysis.analysis && (
        <div className="bg-gradient-to-r from-purple-50 to-indigo-50 border border-purple-200 rounded-lg p-4">
          <div className="flex items-center space-x-2">
            <div className="text-2xl">🤖</div>
            <div>
              <h3 className="text-lg font-semibold text-purple-800">AI-Generated T-Shape</h3>
              <p className="text-sm text-purple-600">
                Depth: <span className="font-medium">{tshapeAnalysis.analysis.depth?.toFixed(2) || 'N/A'}</span>
                <span className="ml-2">• Breadth: {tshapeAnalysis.analysis.breadth || 'N/A'}</span>
                <span className="ml-2">• Categories: {tshapeAnalysis.analysis.all_categories?.length || 0}</span>
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Available Subjects */}
      <div className="bg-gray-50 rounded-lg p-4">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">Available Subjects</h3>
        
        {/* Quick Start and Add Subject */}
        <div className="mb-4 p-4 bg-white rounded-lg border">
          <div className="flex gap-2 flex-wrap">
            <button
              onClick={() => setShowAddForm(!showAddForm)}
              className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg text-sm font-medium"
            >
              + Add New Subject
            </button>
            <button
              onClick={() => {
                const quickStartSubjects: Subject[] = [
                  { id: Date.now() + 1, name: 'Data Structures', category: 'Core', credits: 6, position: 'top' as const },
                  { id: Date.now() + 2, name: 'Algorithms', category: 'Core', credits: 6, position: 'top' as const },
                  { id: Date.now() + 3, name: 'Database Systems', category: 'Core', credits: 4, position: 'top' as const },
                  { id: Date.now() + 4, name: 'Software Engineering', category: 'Core', credits: 4, position: 'top' as const },
                  { id: Date.now() + 5, name: 'Artificial Intelligence', category: 'Specialization', credits: 6, position: 'bottom' as const },
                  { id: Date.now() + 6, name: 'Cybersecurity', category: 'Specialization', credits: 4, position: 'bottom' as const },
                  { id: Date.now() + 7, name: 'Cloud Computing', category: 'Specialization', credits: 4, position: 'bottom' as const },
                ];
                setAvailableSubjects([...availableSubjects, ...quickStartSubjects]);
              }}
              className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium"
            >
              🚀 Quick Start
            </button>
          </div>
          
          {showAddForm && (
            <div className="mt-4 flex gap-2">
              <input
                type="text"
                value={newSubjectName}
                onChange={(e) => setNewSubjectName(e.target.value)}
                placeholder="Subject name"
                className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {categories.map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
              <button
                onClick={addNewSubject}
                className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium"
              >
                Add
              </button>
            </div>
          )}
        </div>

        {/* Available Subjects List */}
        <div className="flex flex-wrap gap-1.5">
          {availableSubjects.map(subject => (
            <div
              key={subject.id}
              draggable
              onDragStart={() => handleDragStart(subject)}
              className="bg-white border border-gray-300 rounded-lg px-2 py-1.5 cursor-move hover:bg-gray-50 text-xs"
            >
              {subject.name} ({subject.category})
            </div>
          ))}
        </div>
      </div>

      {/* T-Shape Visualization */}
      <div className="bg-white rounded-lg p-6 md:p-8 border-2 border-gray-200">
        <h3 className="text-xl font-semibold text-gray-800 mb-6 text-center">Your T-Shape Profile</h3>
        
        <div className="relative flex justify-center">
          {/* T-Shape Container */}
          <div className="relative">
            {/* Intersection point indicator */}
            <div className="absolute top-24 left-1/2 transform -translate-x-1/2 w-4 h-4 bg-gray-400 rounded-full z-10"></div>
            {/* Top Horizontal Bar (Breadth) */}
            <div
              className="bg-gradient-to-r from-blue-100 to-blue-200 border-2 border-blue-300 rounded-lg p-6 w-full max-w-[600px] h-32 transition-colors hover:from-blue-200 hover:to-blue-300"
              onDragOver={handleDragOver}
              onDrop={(e) => handleDrop(e, 'top')}
            >
              <div className="text-center mb-3">
                <span className="text-base font-semibold text-blue-700">📚 Breadth (Core Skills)</span>
                <p className="text-sm text-blue-600 mt-1">Drag subjects here for broad knowledge</p>
              </div>
              <div className="flex flex-wrap gap-1.5 justify-center items-center h-full">
                {topSubjects.map(subject => {
                  // Calculate width based on credits (more credits = wider)
                  const width = Math.max(60, Math.min(120, subject.credits * 12));
                  return (
                    <div
                      key={subject.id}
                      className="bg-blue-500 text-white px-2 py-1.5 rounded text-xs relative group shadow-sm hover:shadow-md transition-all"
                      style={{ minWidth: `${width}px` }}
                    >
                      <div className="font-medium truncate">{subject.name}</div>
                      <div className="text-blue-100 text-xs">{subject.credits}cr</div>
                      <div className="absolute -top-10 left-1/2 transform -translate-x-1/2 bg-gray-800 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-10">
                        Credits: {subject.credits}
                      </div>
                      <button
                        onClick={() => removeSubject(subject.id, 'top')}
                        className="absolute -top-1 -right-1 bg-red-500 text-white rounded-full w-3 h-3 text-xs hover:bg-red-600 flex items-center justify-center"
                      >
                        ×
                      </button>
                      <input
                        type="number"
                        value={subject.credits}
                        onChange={(e) => updateCredits(subject.id, 'top', parseInt(e.target.value) || 1)}
                        className="absolute -bottom-6 left-1/2 transform -translate-x-1/2 w-6 text-xs text-center border rounded"
                        min="1"
                        max="10"
                      />
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Vertical Stem (Depth) */}
            <div className="flex justify-center">
              <div
                className="bg-gradient-to-b from-green-100 to-green-200 border-2 border-green-300 rounded-lg p-4 w-40 min-h-[300px] max-w-[160px] transition-colors hover:from-green-200 hover:to-green-300 relative"
                onDragOver={handleDragOver}
                onDrop={(e) => handleDrop(e, 'bottom')}
              >
                {/* Connection line to horizontal bar */}
                <div className="absolute -top-2 left-1/2 transform -translate-x-1/2 w-1 h-2 bg-green-300"></div>
                <div className="text-center mb-3">
                  <span className="text-base font-semibold text-green-700" style={{writingMode: 'vertical-rl', textOrientation: 'mixed'}}>🎯 Depth</span>
                  <p className="text-sm text-green-600 mt-1">Specialization</p>
                </div>
                <div className="flex flex-col gap-1.5 justify-center items-center h-full">
                  {bottomSubjects.map(subject => {
                    // Calculate width based on credits (more credits = wider)
                    const width = Math.max(60, Math.min(120, subject.credits * 12));
                    return (
                      <div
                        key={subject.id}
                        className="bg-green-500 text-white px-2 py-1.5 rounded text-xs relative group shadow-sm hover:shadow-md transition-all"
                        style={{ minWidth: `${width}px` }}
                      >
                        <div className="font-medium truncate">{subject.name}</div>
                        <div className="text-green-100 text-xs">{subject.credits}cr</div>
                        <div className="absolute -left-40 top-1/2 transform -translate-y-1/2 bg-gray-800 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-10">
                          Credits: {subject.credits}
                        </div>
                        <button
                          onClick={() => removeSubject(subject.id, 'bottom')}
                          className="absolute -top-1 -right-1 bg-red-500 text-white rounded-full w-3 h-3 text-xs hover:bg-red-600 flex items-center justify-center"
                        >
                          ×
                        </button>
                        <input
                          type="number"
                          value={subject.credits}
                          onChange={(e) => updateCredits(subject.id, 'bottom', parseInt(e.target.value) || 1)}
                          className="absolute -right-6 top-1/2 transform -translate-y-1/2 w-6 text-xs text-center border rounded"
                          min="1"
                          max="10"
                        />
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Instructions */}
        <div className="mt-8 bg-yellow-50 border border-yellow-200 rounded-lg p-4">
          <div className="text-center text-sm text-yellow-800">
            <p className="font-semibold mb-3">💡 How to build your T-shape:</p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
              <div className="flex items-center justify-center space-x-2">
                <div className="w-3 h-3 bg-blue-500 rounded"></div>
                <span><strong>Top bar (Breadth):</strong> Drag subjects here for broad knowledge</span>
              </div>
              <div className="flex items-center justify-center space-x-2">
                <div className="w-3 h-3 bg-green-500 rounded"></div>
                <span><strong>Vertical stem (Depth):</strong> Drag subjects here for deep expertise</span>
              </div>
              <div className="flex items-center justify-center space-x-2">
                <div className="w-3 h-3 bg-gray-500 rounded"></div>
                <span>Use &quot;Quick Start&quot; to add common subjects instantly</span>
              </div>
              <div className="flex items-center justify-center space-x-2">
                <div className="w-3 h-3 bg-gray-500 rounded"></div>
                <span>Adjust credits based on importance (1-10 scale)</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* T-Shape Analysis Results */}
      {tshapeAnalysis && (
        <div className="mt-6 bg-gradient-to-r from-purple-50 to-blue-50 border border-purple-200 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-purple-900 mb-4 flex items-center">
            📊 Advanced T-Shape Analysis
            <span className="ml-2 text-sm bg-purple-100 text-purple-700 px-2 py-1 rounded-full">
              AI-Powered
            </span>
          </h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Analysis Metrics */}
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="text-center p-4 bg-blue-100 rounded-lg">
                  <div className="text-2xl font-bold text-blue-700">
                    {tshapeAnalysis.analysis?.depth?.toFixed(2) || 'N/A'}
                  </div>
                  <div className="text-sm text-blue-600">Depth Score</div>
                </div>
                <div className="text-center p-4 bg-green-100 rounded-lg">
                  <div className="text-2xl font-bold text-green-700">
                    {tshapeAnalysis.analysis?.breadth || 'N/A'}
                  </div>
                  <div className="text-sm text-green-600">Breadth Count</div>
                </div>
              </div>
              
              <div className="space-y-2 text-sm">
                <div className="flex justify-between items-center">
                  <span className="font-medium text-gray-700">Matched Subjects:</span>
                  <span className="text-gray-600">
                    {tshapeAnalysis.analysis?.matchedSubjects || 0} / {tshapeAnalysis.analysis?.totalSubjects || 0}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="font-medium text-gray-700">Threshold Used:</span>
                  <span className="text-gray-600">
                    {(tshapeAnalysis.analysis?.thresholdUsed * 100)?.toFixed(1) || 'N/A'}%
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="font-medium text-gray-700">Database Courses:</span>
                  <span className="text-gray-600">{tshapeAnalysis.analysis?.databaseCoursesUsed || 0}</span>
                </div>
              </div>
            </div>

            {/* Category Breakdown */}
            {tshapeAnalysis.analysis?.allCategories && tshapeAnalysis.analysis.allCategories.length > 0 && (
              <div>
                <h4 className="text-sm font-semibold text-gray-800 mb-3">Category Breakdown</h4>
                <div className="space-y-2 max-h-48 overflow-y-auto">
                  {tshapeAnalysis.analysis.allCategories.slice(0, 8).map((category: any, index: number) => (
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
                  {tshapeAnalysis.analysis.allCategories.length > 8 && (
                    <div className="text-center text-xs text-gray-500 py-2">
                      +{tshapeAnalysis.analysis.allCategories.length - 8} more categories
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Depth vs Breadth Categories */}
          {(tshapeAnalysis.analysis?.depth_categories?.length > 0 || tshapeAnalysis.analysis?.breadth_categories?.length > 0) && (
            <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <h5 className="text-sm font-semibold text-green-700 mb-2">🎯 Depth Categories</h5>
                <div className="flex flex-wrap gap-1">
                  {tshapeAnalysis.analysis.depth_categories?.map((cat: string, index: number) => (
                    <span key={index} className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded-full">
                      {cat}
                    </span>
                  ))}
                </div>
              </div>
              <div>
                <h5 className="text-sm font-semibold text-blue-700 mb-2">📚 Breadth Categories</h5>
                <div className="flex flex-wrap gap-1">
                  {tshapeAnalysis.analysis.breadth_categories?.map((cat: string, index: number) => (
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

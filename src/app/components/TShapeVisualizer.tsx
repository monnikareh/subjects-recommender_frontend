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
  } | null;
  onUpdate: (data: any) => void;
  showCompleteButton?: boolean;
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

export default function TShapeVisualizer({ initialData, onUpdate, showCompleteButton = true }: TShapeVisualizerProps) {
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
    } else {
      // Add some sample subjects to get started
      const sampleSubjects = [
        { id: 1, name: 'Mathematics', category: 'Core', credits: 6, position: 'top' },
        { id: 2, name: 'Programming', category: 'Core', credits: 6, position: 'top' },
        { id: 3, name: 'Machine Learning', category: 'Specialization', credits: 4, position: 'bottom' },
        { id: 4, name: 'Web Development', category: 'Specialization', credits: 4, position: 'bottom' },
      ];
      setAvailableSubjects(sampleSubjects);
    }
  }, [initialData]);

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
                const quickStartSubjects = [
                  { id: Date.now() + 1, name: 'Data Structures', category: 'Core', credits: 6, position: 'top' },
                  { id: Date.now() + 2, name: 'Algorithms', category: 'Core', credits: 6, position: 'top' },
                  { id: Date.now() + 3, name: 'Database Systems', category: 'Core', credits: 4, position: 'top' },
                  { id: Date.now() + 4, name: 'Software Engineering', category: 'Core', credits: 4, position: 'top' },
                  { id: Date.now() + 5, name: 'Artificial Intelligence', category: 'Specialization', credits: 6, position: 'bottom' },
                  { id: Date.now() + 6, name: 'Cybersecurity', category: 'Specialization', credits: 4, position: 'bottom' },
                  { id: Date.now() + 7, name: 'Cloud Computing', category: 'Specialization', credits: 4, position: 'bottom' },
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
        <div className="flex flex-wrap gap-2">
          {availableSubjects.map(subject => (
            <div
              key={subject.id}
              draggable
              onDragStart={() => handleDragStart(subject)}
              className="bg-white border border-gray-300 rounded-lg px-3 py-2 cursor-move hover:bg-gray-50 text-sm"
            >
              {subject.name} ({subject.category})
            </div>
          ))}
        </div>
      </div>

      {/* T-Shape Visualization */}
      <div className="bg-white rounded-lg p-6 border-2 border-gray-200">
        <h3 className="text-lg font-semibold text-gray-800 mb-4 text-center">Your T-Shape Profile</h3>
        
        <div className="relative flex justify-center">
          {/* T-Shape Container */}
          <div className="relative">
            {/* Intersection point indicator */}
            <div className="absolute top-20 left-1/2 transform -translate-x-1/2 w-3 h-3 bg-gray-400 rounded-full z-10"></div>
            {/* Top Horizontal Bar (Breadth) */}
            <div
              className="bg-gradient-to-r from-blue-100 to-blue-200 border-2 border-blue-300 rounded-lg p-4 w-80 md:w-96 h-24 transition-colors hover:from-blue-200 hover:to-blue-300"
              onDragOver={handleDragOver}
              onDrop={(e) => handleDrop(e, 'top')}
            >
              <div className="text-center mb-2">
                <span className="text-sm font-semibold text-blue-700">📚 Breadth (Core Skills)</span>
                <p className="text-xs text-blue-600 mt-1">Drag subjects here for broad knowledge</p>
              </div>
              <div className="flex flex-wrap gap-1 justify-center items-center h-full">
                {topSubjects.map(subject => (
                  <div
                    key={subject.id}
                    className="bg-blue-500 text-white px-2 py-1 rounded text-xs relative group"
                  >
                    {subject.name}
                    <div className="absolute -top-8 left-1/2 transform -translate-x-1/2 bg-gray-800 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                      Credits: {subject.credits}
                    </div>
                    <button
                      onClick={() => removeSubject(subject.id, 'top')}
                      className="absolute -top-1 -right-1 bg-red-500 text-white rounded-full w-4 h-4 text-xs hover:bg-red-600 flex items-center justify-center"
                    >
                      ×
                    </button>
                    <input
                      type="number"
                      value={subject.credits}
                      onChange={(e) => updateCredits(subject.id, 'top', parseInt(e.target.value) || 1)}
                      className="absolute -bottom-5 left-1/2 transform -translate-x-1/2 w-8 text-xs text-center border rounded"
                      min="1"
                      max="10"
                    />
                  </div>
                ))}
              </div>
            </div>

            {/* Vertical Stem (Depth) */}
            <div className="flex justify-center">
              <div
                className="bg-gradient-to-b from-green-100 to-green-200 border-2 border-green-300 rounded-lg p-4 w-32 min-h-[200px] transition-colors hover:from-green-200 hover:to-green-300 relative"
                onDragOver={handleDragOver}
                onDrop={(e) => handleDrop(e, 'bottom')}
              >
                {/* Connection line to horizontal bar */}
                <div className="absolute -top-2 left-1/2 transform -translate-x-1/2 w-1 h-2 bg-green-300"></div>
                <div className="text-center mb-2">
                  <span className="text-sm font-semibold text-green-700" style={{writingMode: 'vertical-rl', textOrientation: 'mixed'}}>🎯 Depth</span>
                  <p className="text-xs text-green-600 mt-1">Specialization</p>
                </div>
                <div className="flex flex-col gap-1 justify-center items-center h-full">
                  {bottomSubjects.map(subject => (
                    <div
                      key={subject.id}
                      className="bg-green-500 text-white px-2 py-1 rounded text-xs relative group"
                    >
                      {subject.name}
                      <div className="absolute -left-32 top-1/2 transform -translate-y-1/2 bg-gray-800 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                        Credits: {subject.credits}
                      </div>
                      <button
                        onClick={() => removeSubject(subject.id, 'bottom')}
                        className="absolute -top-1 -right-1 bg-red-500 text-white rounded-full w-4 h-4 text-xs hover:bg-red-600 flex items-center justify-center"
                      >
                        ×
                      </button>
                      <input
                        type="number"
                        value={subject.credits}
                        onChange={(e) => updateCredits(subject.id, 'bottom', parseInt(e.target.value) || 1)}
                        className="absolute -right-8 top-1/2 transform -translate-y-1/2 w-8 text-xs text-center border rounded"
                        min="1"
                        max="10"
                      />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Instructions */}
        <div className="mt-6 bg-yellow-50 border border-yellow-200 rounded-lg p-4">
          <div className="text-center text-sm text-yellow-800">
            <p className="font-semibold mb-2">💡 How to build your T-shape:</p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs">
              <p>• <strong>Top bar (Breadth):</strong> Drag subjects here for broad knowledge</p>
              <p>• <strong>Vertical stem (Depth):</strong> Drag subjects here for deep expertise</p>
              <p>• Use "Quick Start" to add common subjects instantly</p>
              <p>• Adjust credits based on importance (1-10 scale)</p>
            </div>
          </div>
        </div>
      </div>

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

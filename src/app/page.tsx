'use client';

import { useState, useCallback } from 'react';
import TShapeVisualizer from './components/TShapeVisualizer';
import FileUpload from './components/FileUpload';
import SubjectRecommendations from './components/SubjectRecommendations';

export default function Home() {
  const [showRecommendations, setShowRecommendations] = useState(false);
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [tShapeData, setTShapeData] = useState<any>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [facultyFilter, setFacultyFilter] = useState('all');
  const [difficultyFilter, setDifficultyFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');
  const [creditRange, setCreditRange] = useState({ min: 1, max: 10 });

  const handleFileUpload = async (file: File) => {
    setUploadedFile(file);
    setIsGenerating(true);
    
    // Simulate API call to generate T-shape from syllabus
    setTimeout(() => {
      const mockSubjects = [
        { id: 1, name: 'Mathematics', category: 'Core', credits: 6, position: 'top' },
        { id: 2, name: 'Physics', category: 'Core', credits: 6, position: 'top' },
        { id: 3, name: 'Programming', category: 'Core', credits: 6, position: 'top' },
        { id: 4, name: 'Data Structures', category: 'Core', credits: 6, position: 'top' },
        { id: 5, name: 'Machine Learning', category: 'Specialization', credits: 4, position: 'bottom' },
        { id: 6, name: 'Web Development', category: 'Specialization', credits: 4, position: 'bottom' },
        { id: 7, name: 'Database Systems', category: 'Specialization', credits: 4, position: 'bottom' },
      ];
      
      setTShapeData({
        topSubjects: mockSubjects.filter(s => s.position === 'top'),
        bottomSubjects: mockSubjects.filter(s => s.position === 'bottom')
      });
      setIsGenerating(false);
    }, 2000);
  };

  const handleTShapeUpdate = useCallback((updatedData: any) => {
    setTShapeData(updatedData);
  }, []);

  const handleGetRecommendations = () => {
    setShowRecommendations(true);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="container mx-auto px-4 py-8">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            T-Shape Subject Recommender
          </h1>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Create your personalized T-shaped skill profile and get subject recommendations. 
            Upload your syllabus or build from scratch!
          </p>
        </div>

        {/* Upload and T-Shape Side by Side */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          {/* File Upload Section */}
          <div className="bg-white rounded-lg shadow-lg p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">
              📄 Upload Syllabus (Optional)
            </h2>
            <p className="text-gray-600 mb-4 text-sm">
              Upload your PDF syllabus to automatically generate a T-shape, or skip this step to create your own.
            </p>
            <FileUpload onFileUpload={handleFileUpload} />
            {uploadedFile && (
              <div className="mt-4 p-3 bg-green-50 border border-green-200 rounded-lg">
                <p className="text-green-700 text-sm">
                  ✅ Syllabus uploaded: {uploadedFile.name}
                </p>
              </div>
            )}
            {isGenerating && (
              <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                <div className="flex items-center space-x-2">
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
                  <p className="text-blue-700 text-sm">Generating T-shape from syllabus...</p>
                </div>
              </div>
            )}
          </div>

          {/* T-Shape Visualizer */}
          <div className="bg-white rounded-lg shadow-lg p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">
              🎨 Your T-Shape Profile
            </h2>
            <TShapeVisualizer 
              initialData={tShapeData}
              onUpdate={handleTShapeUpdate}
              showCompleteButton={false}
            />
          </div>
        </div>

        {/* Subject Recommender Below */}
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
          {/* Subject Recommender with Filters */}
          <div className="xl:col-span-2">
            <div className="bg-white rounded-lg shadow-lg p-6">
              <h3 className="text-xl font-semibold text-gray-900 mb-4">🎯 Subject Recommender</h3>

                {/* Faculty Filter */}
                <div className="mb-4">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                        Faculty
                    </label>
                    <select
                        value={facultyFilter}
                        onChange={(e) => setFacultyFilter(e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                        <option value="all">All Faculties</option>
                        <option value="LF">LF (Faculty of Medicine)</option>
                        <option value="FF">FF (Faculty of Arts)</option>
                        <option value="FSS">FSS (Faculty of Social Studies)</option>
                        <option value="FI">FI (Faculty of Informatics)</option>
                        <option value="PřF">PřF (Faculty of Science)</option>
                        <option value="PrF">PrF (Faculty of Law)</option>
                        <option value="PdF">PdF (Faculty of Education)</option>
                        <option value="ESF">ESF (Faculty of Economics and Administration)</option>
                    </select>
                </div>


                {/* Additional Filters */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Difficulty Level</label>
                  <select 
                    value={difficultyFilter}
                    onChange={(e) => setDifficultyFilter(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="all">All Levels</option>
                    <option value="beginner">Beginner</option>
                    <option value="intermediate">Intermediate</option>
                    <option value="advanced">Advanced</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Subject Type</label>
                  <select 
                    value={typeFilter}
                    onChange={(e) => setTypeFilter(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="all">All Types</option>
                    <option value="core">Core Subjects</option>
                    <option value="elective">Electives</option>
                    <option value="specialization">Specializations</option>
                    <option value="prerequisite">Prerequisites</option>
                  </select>
                </div>
              </div>

              {/* Credit Range */}
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">Credit Range</label>
                <div className="flex items-center space-x-2">
                  <input
                    type="number"
                    placeholder="Min"
                    min="1"
                    max="10"
                    value={creditRange.min}
                    onChange={(e) => setCreditRange({...creditRange, min: parseInt(e.target.value) || 1})}
                    className="w-20 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <span className="text-gray-500">to</span>
                  <input
                    type="number"
                    placeholder="Max"
                    min="1"
                    max="10"
                    value={creditRange.max}
                    onChange={(e) => setCreditRange({...creditRange, max: parseInt(e.target.value) || 10})}
                    className="w-20 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <span className="text-gray-500 text-sm">credits</span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="space-y-3">
                <button
                  onClick={handleGetRecommendations}
                  disabled={!tShapeData}
                  className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white font-semibold py-3 px-4 rounded-lg transition-colors"
                >
                  🔍 Find Recommendations
                </button>
                <button
                  onClick={() => setTShapeData(null)}
                  className="w-full bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold py-3 px-4 rounded-lg transition-colors"
                >
                  🔄 Reset T-Shape
                </button>
              </div>
            </div>
          </div>

          {/* Right Column - Summary and Instructions */}
          <div className="space-y-6">
            {/* T-Shape Summary */}
            {tShapeData && (
              <div className="bg-white rounded-lg shadow-lg p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">T-Shape Summary</h3>
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-medium text-blue-700">Breadth Skills:</span>
                    <span className="text-sm text-gray-600">{tShapeData.topSubjects?.length || 0}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-medium text-green-700">Depth Skills:</span>
                    <span className="text-sm text-gray-600">{tShapeData.bottomSubjects?.length || 0}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-medium text-gray-700">Total Credits:</span>
                    <span className="text-sm text-gray-600">
                      {[
                        ...(tShapeData.topSubjects || []),
                        ...(tShapeData.bottomSubjects || [])
                      ].reduce((sum, s) => sum + s.credits, 0)}
                    </span>
                  </div>
                </div>
              </div>
            )}

            {/* Instructions */}
            <div className="bg-blue-50 rounded-lg p-6">
              <h3 className="text-lg font-semibold text-blue-900 mb-3">💡 How to Use</h3>
              <ul className="text-sm text-blue-800 space-y-2">
                <li>• Upload your syllabus to auto-generate a T-shape</li>
                <li>• Or create your own by adding subjects manually</li>
                <li>• Drag subjects between breadth and depth areas</li>
                <li>• Use filters to find relevant subjects</li>
                <li>• Get personalized recommendations</li>
              </ul>
            </div>
          </div>
        </div>

        {/* Recommendations Section */}
        {showRecommendations && (
          <div className="mt-8">
            <div className="bg-white rounded-lg shadow-lg p-6">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-semibold text-gray-900">
                  🎯 Subject Recommendations
                </h2>
                <button
                  onClick={() => setShowRecommendations(false)}
                  className="text-gray-500 hover:text-gray-700 text-2xl"
                >
                  ×
                </button>
              </div>
              <SubjectRecommendations 
                tShapeData={tShapeData}
                facultyFilter={facultyFilter}
                difficultyFilter={difficultyFilter}
                typeFilter={typeFilter}
                creditRange={creditRange}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

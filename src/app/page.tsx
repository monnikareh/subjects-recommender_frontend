'use client';

import { useState, useCallback } from 'react';
import TShapeVisualizer from './components/TShapeVisualizer';
import FileUpload from './components/FileUpload';

export default function Home() {
  const [showRecommendations, setShowRecommendations] = useState(false);
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [tShapeData, setTShapeData] = useState<{
    topSubjects: Array<{id: number; name: string; description?: string; credits: number; category: string; position: 'top' | 'bottom'}>;
    bottomSubjects: Array<{id: number; name: string; description?: string; credits: number; category: string; position: 'top' | 'bottom'}>;
    studyField?: string;
    totalCredits?: number;
  } | null>(null);
  const [tshapeAnalysis, setTshapeAnalysis] = useState<any>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [facultyFilter, setFacultyFilter] = useState('all');
  const [startYear, setStartYear] = useState<number | ''>('');


    const handleFileUpload = async (file: File) => {
    setUploadedFile(file);
    setIsGenerating(true);
    
    try {
      // Create FormData for file upload
      const formData = new FormData();
      formData.append('file', file);
      
      // Call the upload API
      const response = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });
      
      const result = await response.json();
      
      if (!response.ok) {
        throw new Error(result.details || result.error || 'Upload failed');
      }
      
      if (result.success && result.extractedData) {
        const { subjects } = result.extractedData;
        console.log("Extracted subjects", subjects);
        
        // Convert parsed subjects to T-shape format
        const tShapeSubjects = subjects.map((subject: {name: string; description: string; credits: number}, index: number) => ({
          id: index + 1,
          name: subject.name,
          description: subject.description,
          credits: subject.credits,
          category: subject.credits >= 6 ? 'Core' : 'Specialization',
          position: (subject.credits >= 6 ? 'top' : 'bottom') as 'top' | 'bottom'
        }));
        
        setTShapeData({
          topSubjects: tShapeSubjects.filter((s: any) => s.position === 'top'),
          bottomSubjects: tShapeSubjects.filter((s: any) => s.position === 'bottom'),
          studyField: result.extractedData.studyField,
          totalCredits: result.extractedData.totalCredits
        });

        // Store T-shape analysis if available
        if (result.tshapeAnalysis) {
          setTshapeAnalysis(result.tshapeAnalysis);
        }
      } else {
        throw new Error(result.details || result.error || 'Failed to parse PDF data');
      }
    } catch (error) {
      console.error('Upload error:', error);
      alert(`Upload failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleTShapeUpdate = useCallback((updatedData: typeof tShapeData) => {
    setTShapeData(updatedData);
  }, []);

  const handleGetRecommendations = () => {
    setShowRecommendations(true);
  };

  const handleAnalyzeTShape = async () => {
    if (!tShapeData) return;
    
    setIsGenerating(true);
    try {
      const allSubjects = [
        ...(tShapeData.topSubjects || []),
        ...(tShapeData.bottomSubjects || [])
      ];
      
      const response = await fetch('/api/analyze-tshape', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          subjects: allSubjects.map(s => ({
            name: s.name,
            description: s.description || '',
            credits: s.credits
          })),
          facultyFilter: facultyFilter === 'all' ? null : facultyFilter,
          minPercentage: null
        }),
      });

      const result = await response.json();
      
      if (response.ok && result.success) {
        setTshapeAnalysis(result);
      } else {
        // Display detailed error message from the API
        const errorMessage = result.details || result.error || 'Analysis failed';
        alert(`T-shape analysis failed: ${errorMessage}`);
        console.error('T-shape analysis error:', result);
      }
    } catch (error) {
      console.error('T-shape analysis error:', error);
      alert(`T-shape analysis failed: ${error instanceof Error ? error.message : 'Network error'}`);
    } finally {
      setIsGenerating(false);
    }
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

          {/* T-Shape Visualizer */}
          <div className="bg-white rounded-lg shadow-lg p-6">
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
            <h2 className="text-xl font-semibold text-gray-900 my-4">
              🎨 Your T-Shape Profile
            </h2>
            <TShapeVisualizer
              initialData={tShapeData}
              onUpdate={handleTShapeUpdate}
              showCompleteButton={false}
              tshapeAnalysis={tshapeAnalysis}
            />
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
                        className="w-full px-3 py-2 border text-gray-700 border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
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
                  <div className="mb-4">
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                          Year of Starting Studies
                      </label>
                      <input
                          type="number"
                          min="1990"
                          max={new Date().getFullYear()}
                          value={startYear}
                          onChange={(e) => setStartYear(parseInt(e.target.value) || '')}
                          placeholder="e.g., 2023"
                          className="w-full text-gray-700 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                  </div>
              </div>

              {/* Action Buttons */}
              <div className="space-y-3">
                <button
                  onClick={handleAnalyzeTShape}
                  disabled={!tShapeData || isGenerating}
                  className="w-full bg-purple-600 hover:bg-purple-700 disabled:bg-gray-400 text-white font-semibold py-3 px-4 rounded-lg transition-colors"
                >
                  {isGenerating ? '⏳ Analyzing...' : '📊 Analyze T-Shape'}
                </button>
                <button
                  onClick={handleGetRecommendations}
                  disabled={!tShapeData}
                  className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white font-semibold py-3 px-4 rounded-lg transition-colors"
                >
                  🔍 Find Recommendations
                </button>
                <button
                  onClick={() => {
                    setTShapeData(null);
                    setTshapeAnalysis(null);
                  }}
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
                  {tShapeData.studyField && (
                    <div className="flex justify-between items-center">
                      <span className="text-sm font-medium text-purple-700">Study Field:</span>
                      <span className="text-sm text-gray-600">{tShapeData.studyField}</span>
                    </div>
                  )}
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
                      {tShapeData.totalCredits || [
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
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

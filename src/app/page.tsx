'use client';

import { useState, useCallback } from 'react';
import TShapeVisualizer from './components/TShapeVisualizer';
import FileUpload from './components/FileUpload';
import {RequestSubject, Subject, TShape} from '@/types/t-shape';

export default function Home() {
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [tshapeAnalysis, setTshapeAnalysis] = useState<TShape | null>(null);
  const [subjects, setSubjects] = useState<RequestSubject[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [facultyFilter, setFacultyFilter] = useState('all');
  const [startYear, setStartYear] = useState<number | ''>('');

  const handleTShapeUpdate = useCallback((data: {topSubjects: Subject[]; bottomSubjects: Subject[]}) => {
    // This function can be used to handle T-shape updates if needed
    console.log('T-shape updated:', data);
  }, []);

  const analyzeTShapeFromSubjects = async (subjectsToAnalyze: RequestSubject[]) => {
    try {
      const response = await fetch('/api/analyze-tshape', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          subjects: subjectsToAnalyze,
          facultyFilter: facultyFilter === 'all' ? null : facultyFilter,
          minPercentage: null
        }),
      });

      if (response.ok) {
        const result: TShape = await response.json();
        console.log('T-shape analysis completed:', result);
        console.log('Setting tshapeAnalysis state with:', result);
        setTshapeAnalysis(result);
        console.log(result);
      } else {
        const errorData = await response.json();
        console.error('T-shape analysis error:', errorData);
        // Don't show alert for automatic analysis, just log the error
      }
    } catch (error) {
      console.error('T-shape analysis error:', error);
      // Don't show alert for automatic analysis, just log the error
    }
  };

  const handleFileUpload = async (file: File) => {
    setUploadedFile(file);
    setIsGenerating(true);
    
    try {
      const formData = new FormData();
      formData.append('file', file);
      
      const response = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });
      
      const result = await response.json();
      
      if (!response.ok) {
        throw new Error(result.details || result.error || 'Upload failed');
      }

      if (result.success && result.extractedData) {
          setSubjects(result.extractedData);
          setFacultyFilter(result.facultyFilter);
          console.log("Extracted subjects", result.extractedData);
          
          // Automatically trigger T-shape analysis after successful upload
          await analyzeTShapeFromSubjects(result.extractedData.subjects);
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

  const handleAnalyzeTShape = async () => {
    if (!subjects) return;
    
    setIsGenerating(true);
    try {

      const response = await fetch('/api/analyze-tshape', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          subjects: subjects,
          facultyFilter: facultyFilter === 'all' ? null : facultyFilter,
          minPercentage: null
        }),
      });

      if (response.ok) {
        const result: TShape = await response.json();
        setTshapeAnalysis(result);
      } else {
        const errorData = await response.json();
        const errorMessage = errorData.details || errorData.error || 'Analysis failed';
        alert(`T-shape analysis failed: ${errorMessage}`);
        console.error('T-shape analysis error:', errorData);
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
                              <p className="text-blue-700 text-sm">Uploading and analyzing syllabus...</p>
                          </div>
                      </div>
                  )}
              </div>
            <h2 className="text-xl font-semibold text-gray-900 my-4">
              🎨 Your T-Shape Profile
            </h2>
            <TShapeVisualizer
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
                  disabled={!subjects || isGenerating}
                  className="w-full bg-purple-600 hover:bg-purple-700 disabled:bg-gray-400 text-white font-semibold py-3 px-4 rounded-lg transition-colors"
                >
                  {isGenerating ? '⏳ Analyzing...' : '📊 Re-analyze T-Shape'}
                </button>
                <button
                  disabled={!tshapeAnalysis}
                  className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white font-semibold py-3 px-4 rounded-lg transition-colors"
                >
                  🔍 Find Recommendations
                </button>
                <button
                  onClick={() => {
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
            {tshapeAnalysis && (
              <div className="bg-white rounded-lg shadow-lg p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">T-Shape Summary</h3>
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-medium text-blue-700">Breadth Skills:</span>
                    <span className="text-sm text-gray-600">{tshapeAnalysis.breadth || 0}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-medium text-green-700">Depth Skills:</span>
                    <span className="text-sm text-gray-600">{tshapeAnalysis.depth || 0}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-medium text-gray-700">Total Credits:</span>
                    <span className="text-sm text-gray-600">
                      {tshapeAnalysis.total_credits}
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
          <div className="mt-8">
              <div className="bg-white rounded-lg shadow-lg p-6">
                  <div className="flex justify-between items-center mb-6">
                      <h2 className="text-2xl font-semibold text-gray-900">
                          🎯 Subject Recommendations
                      </h2>
                      <button
                          className="text-gray-500 hover:text-gray-700 text-2xl"
                      >
                          ×
                      </button>
                  </div>
              </div>
          </div>
      </div>
    </div>
  );
}

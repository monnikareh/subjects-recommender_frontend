'use client';

import { useState, useCallback } from 'react';
import TShapeVisualizer from './components/TShapeVisualizer';
import RecommendedTShapeVisualizer from './components/RecommendedTShapeVisualizer';
import FileUpload from './components/FileUpload';
import RecommendationForm from './components/RecommendationForm';
import { RequestSubject, Subject, TShape } from '@/types/t-shape';
import { useTShape } from '@/contexts/TShapeContext';

export default function Home() {
    const {
        tshapeAnalysis,
        setTshapeAnalysis,
        setOriginalSubjects,
        clearTShape,
        recommendedTshapeAnalysis,
        clearRecommendedTShape
    } = useTShape();

    const [uploadedFile, setUploadedFile] = useState<File | null>(null);
    const [subjects, setSubjects] = useState<RequestSubject[]>([]);
    const [isGenerating, setIsGenerating] = useState(false);
    const [startYear, setStartYear] = useState<number | ''>('');
    const [recommendations, setRecommendations] = useState<any>(null);
    const [showInstructions, setShowInstructions] = useState(false);
    const [showUpload, setShowUpload] = useState(false);

    const handleRecommendationsGenerated = useCallback((recommendations: any) => {
        setRecommendations(recommendations);
    }, []);

    const analyzeTShapeFromSubjects = async (subjectsToAnalyze: RequestSubject[]) => {
        try {
            const response = await fetch('/api/analyze-tshape', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    subjects: subjectsToAnalyze,
                    facultyFilter: null, // Will be handled by context
                    minPercentage: null,
                }),
            });

            if (response.ok) {
                const result: TShape = await response.json();
                setTshapeAnalysis({ ...result, original_subjects: subjectsToAnalyze });
                setOriginalSubjects(subjectsToAnalyze);
            } else {
                const errorData = await response.json();
                console.error('T-shape analysis error:', errorData);
            }
        } catch (error) {
            console.error('T-shape analysis error:', error);
        }
    };

    const handleFileUpload = async (file: File) => {
        setUploadedFile(file);
        setIsGenerating(true);

        try {
            const formData = new FormData();
            formData.append('file', file);

            const response = await fetch('/api/upload', { method: 'POST', body: formData });
            const result = await response.json();

            if (!response.ok) throw new Error(result.details || result.error || 'Upload failed');

            if (result.success && result.extractedData) {
                setSubjects(result.extractedData);
                await analyzeTShapeFromSubjects(result.extractedData.subjects);
            } else {
                throw new Error(result.details || result.error || 'Failed to parse PDF data');
            }
        } catch (error) {
            alert(`Upload failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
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
                    </p>
                </div>

                {/* T-Shape Visualizer */}
                <div className="bg-white rounded-lg shadow-lg p-6">
                    <h2 className="text-xl font-semibold text-gray-900 my-4">
                        🎨 Generate your T-Shape
                    </h2>
                    <div className="flex flex-wrap gap-3">
                        <button
                            onClick={() => setShowUpload(!showUpload)}
                            className="bg-purple-600 hover:bg-purple-700 text-white font-semibold py-2 px-4 rounded-lg transition-colors"
                        >
                            📄 From Syllabus
                        </button>
                        <button
                            onClick={() => {
                                clearTShape();
                                clearRecommendedTShape();
                                setSubjects([]);
                                setRecommendations(null);
                            }}
                            className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-2 px-4 rounded-lg transition-colors"
                        >
                            🚀 From Study Plan
                        </button>
                        <button
                            onClick={() => {
                                clearTShape();
                                clearRecommendedTShape();
                                setSubjects([]);
                                setRecommendations(null);
                                const sampleSubjects = [
                                    { name: 'Data Structures', description: 'Fundamental data structures', credits: 6 },
                                    { name: 'Algorithms', description: 'Algorithm design and analysis', credits: 6 },
                                    { name: 'Database Systems', description: 'Database design and management', credits: 4 },
                                    { name: 'Software Engineering', description: 'Software development practices', credits: 4 },
                                ];
                                setSubjects(sampleSubjects);
                            }}
                            className="bg-green-600 hover:bg-green-700 text-white font-semibold py-2 px-4 rounded-lg transition-colors"
                        >
                            📚 From Template
                        </button>
                        <button
                            onClick={() => setShowInstructions(!showInstructions)}
                            className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded-lg transition-colors"
                        >
                            💡 Help
                        </button>
                    </div>

                    {showInstructions && (
                        <div className="bg-blue-50 rounded-lg p-6 mt-2">
                            <h3 className="text-lg font-semibold text-blue-900 mb-3">💡 How to Use</h3>
                            <ul className="text-sm text-blue-800 space-y-2">
                                <li>• Upload your syllabus to auto-generate a T-shape</li>
                                <li>• Or create manually using real university course categories</li>
                                <li>• Search and select from actual course categories</li>
                                <li>• Drag subjects between breadth and depth areas</li>
                                <li>• Use faculty filters to narrow down categories</li>
                                <li>• Get personalized recommendations</li>
                            </ul>
                        </div>
                    )}

                    {showUpload && (
                        <div className="bg-white rounded-lg shadow-lg p-6 mt-4">
                            <h2 className="text-xl font-semibold text-gray-900 mb-4">
                                📄 Upload Syllabus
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
                    )}

                    <h2 className="text-xl font-semibold text-gray-900 my-4">
                        🎨 Your T-Shape Profile
                    </h2>
                    
                    {/* T-Shapes Comparison */}
                    <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
                        {/* Original T-Shape */}
                        <div className="space-y-4">
                            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                                <h3 className="text-lg font-semibold text-blue-900 mb-2">📊 Original T-Shape</h3>
                                <p className="text-sm text-blue-700">Based on your completed courses and preferences</p>
                            </div>
                            <TShapeVisualizer
                                showCompleteButton={false}
                            />
                        </div>

                        {/* Recommended T-Shape */}
                        <div className="space-y-4">
                            <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
                                <h3 className="text-lg font-semibold text-purple-900 mb-2">🎯 Recommended T-Shape</h3>
                                <p className="text-sm text-purple-700">
                                    {recommendedTshapeAnalysis 
                                        ? "Generated from your course recommendations" 
                                        : "Generate recommendations first to see your recommended T-shape"
                                    }
                                </p>
                            </div>
                            {recommendedTshapeAnalysis ? (
                                <RecommendedTShapeVisualizer
                                    showCompleteButton={false}
                                />
                            ) : (
                                <div className="bg-gray-50 border border-gray-200 rounded-lg p-8 text-center">
                                    <div className="text-gray-500 text-lg mb-2">🎯</div>
                                    <p className="text-gray-600">No recommended T-shape available yet</p>
                                    <p className="text-sm text-gray-500 mt-1">
                                        Generate course recommendations to create your recommended T-shape
                                    </p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* Recommendations Section */}
                <div className="mt-8">
                    <div className="bg-white rounded-lg shadow-lg p-6">
                        <h2 className="text-2xl font-semibold text-gray-900 mb-6">
                            🎯 Get Course Recommendations
                        </h2>
                        <RecommendationForm
                            onRecommendationsGenerated={handleRecommendationsGenerated}
                        />
                    </div>
                </div>
            </div>
        </div>
    );
}

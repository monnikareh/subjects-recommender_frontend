'use client';

import { useState, useCallback } from 'react';
import TShapeVisualizer from './components/TShapeVisualizer';
import FileUpload from './components/FileUpload';
import RecommendationForm from './components/RecommendationForm';
import { RequestSubject, Subject, TShape } from '@/types/t-shape';

export default function Home() {
    const [uploadedFile, setUploadedFile] = useState<File | null>(null);
    const [tshapeAnalysis, setTshapeAnalysis] = useState<TShape | null>(null);
    const [subjects, setSubjects] = useState<RequestSubject[]>([]);
    const [isGenerating, setIsGenerating] = useState(false);
    const [facultyFilter, setFacultyFilter] = useState('all');
    const [startYear, setStartYear] = useState<number | ''>('');
    const [recommendations, setRecommendations] = useState<any>(null);
    const [breadthCategories, setBreadthCategories] = useState<string[]>([]);
    const [depthCategories, setDepthCategories] = useState<string[]>([]);
    const [tshapeSubjects, setTshapeSubjects] = useState<Subject[]>([]);
    const [showInstructions, setShowInstructions] = useState(false);
    const [showUpload, setShowUpload] = useState(false); // 👈 new state

    const handleTShapeUpdate = useCallback((data: {
        topSubjects: Subject[];
        bottomSubjects: Subject[];
        breadthCategories?: string[];
        depthCategories?: string[];
    }) => {
        if (data.breadthCategories) setBreadthCategories(data.breadthCategories);
        if (data.depthCategories) setDepthCategories(data.depthCategories);
    }, []);

    const handleRecommendationsGenerated = useCallback((recommendations: any) => {
        setRecommendations(recommendations);
    }, []);

    const handleTshapeSubjectsChange = useCallback((subjects: Subject[]) => {
        setTshapeSubjects(subjects);
    }, []);

    const analyzeTShapeFromSubjects = async (subjectsToAnalyze: RequestSubject[]) => {
        try {
            const response = await fetch('/api/analyze-tshape', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    subjects: subjectsToAnalyze,
                    facultyFilter: facultyFilter === 'all' ? null : facultyFilter,
                    minPercentage: null,
                }),
            });

            if (response.ok) {
                const result: TShape = await response.json();
                setTshapeAnalysis({ ...result, original_subjects: subjectsToAnalyze });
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
                setFacultyFilter(result.facultyFilter);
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
                                setTshapeAnalysis(null);
                                setSubjects([]);
                                setRecommendations(null);
                            }}
                            className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-2 px-4 rounded-lg transition-colors"
                        >
                            🚀 From Study Plan
                        </button>
                        <button
                            onClick={() => {
                                setTshapeAnalysis(null);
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
                    <TShapeVisualizer
                        onUpdate={handleTShapeUpdate}
                        showCompleteButton={false}
                        tshapeAnalysis={tshapeAnalysis}
                        facultyFilter={facultyFilter}
                        onFacultyFilterChange={setFacultyFilter}
                        onSubjectsChange={handleTshapeSubjectsChange}
                    />
                </div>

                {/* Recommendations Section */}
                <div className="mt-8">
                    <div className="bg-white rounded-lg shadow-lg p-6">
                        <h2 className="text-2xl font-semibold text-gray-900 mb-6">
                            🎯 Get Course Recommendations
                        </h2>
                        <RecommendationForm
                            tshapeAnalysis={tshapeAnalysis}
                            breadthCategories={breadthCategories}
                            depthCategories={depthCategories}
                            submittedSubjects={tshapeSubjects}
                            onRecommendationsGenerated={handleRecommendationsGenerated}
                        />
                    </div>
                </div>
            </div>
        </div>
    );
}

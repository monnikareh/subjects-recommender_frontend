'use client';

import React, {useCallback, useEffect, useRef, useState} from 'react';
import TShapeVisualizer from './components/TShapeVisualizer';
import RecommendedTShapeVisualizer from './components/RecommendedTShapeVisualizer';
import FileUpload from './components/FileUpload';
import RecommendationForm from './components/RecommendationForm';
import TemplateSelector from './components/TemplateSelector';
import {RequestSubject, RoleTemplate, TShape} from '@/types/t-shape';
import {useTShape} from '@/contexts/TShapeContext';
import FromMandatorySubjectsButton from "@/app/components/FromMandatorySubjectsButton";
import FeedbackForm from "@/app/components/FeedbackForm";
import {FileText, Grid3x3, Lightbulb, Info, ExternalLink} from "lucide-react";
import {Button} from "@/app/components/Button";

export default function Home() {
    const {
        setTshapeAnalysis,
        setOriginalSubjects,
        clearTShape,
        recommendedTshapeAnalysis,
        clearRecommendedTShape,
        loadTemplate
    } = useTShape();

    const [uploadedFile, setUploadedFile] = useState<File | null>(null);
    const [, setSubjects] = useState<RequestSubject[]>([]);
    const [isGenerating, setIsGenerating] = useState(false);
    const [recommendations, setRecommendations] = useState<any>(null);
    const [showInstructions, setShowInstructions] = useState(false);
    const [showUpload, setShowUpload] = useState(false);
    const [isTemplateModalOpen, setIsTemplateModalOpen] = useState(false);
    const isPopupRef = useRef<Window | null>(null);

    const handleRecommendationsGenerated = useCallback((recommendations: any) => {
        setRecommendations(recommendations);
    }, []);

    const handleTemplateSelect = (template: RoleTemplate) => {
        clearTShape();
        clearRecommendedTShape();
        setSubjects([]);
        setRecommendations(null);
        loadTemplate(template);
        setIsTemplateModalOpen(false);
    };

    const analyzeTShapeFromSubjects = async (subjectsToAnalyze: RequestSubject[]) => {
        try {
            const response = await fetch('/api/analyze-tshape', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    subjects: subjectsToAnalyze,
                    facultyFilter: null,
                    minPercentage: null,
                }),
            });

            if (response.ok) {
                const result: TShape = await response.json();
                const passedSubjects: string[] = subjectsToAnalyze.map((subject: RequestSubject) =>
                    subject.name.split(' ')[0].trim()
                );
                console.log("passedSubjects", passedSubjects);
                setOriginalSubjects(passedSubjects);
                setTshapeAnalysis({ ...result, original_subjects: passedSubjects });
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
                console.log("extracted data", result.extractedData);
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

    useEffect(() => {
        return () => {
            try {
                if (isPopupRef.current && !isPopupRef.current.closed) {
                    isPopupRef.current.close();
                }
            } catch {}
        };
    }, []);

    const openIsPopup = () => {
        const width = 900;
        const height = 700;
        const left = window.screenX + Math.floor((window.innerWidth - width) / 2);
        const top = window.screenY + Math.floor((window.innerHeight - height) / 2);
        const features = `width=${width},height=${height},left=${left},top=${top},resizable=yes,scrollbars=yes`;
        const win = window.open(
            "https://is.muni.cz/auth/student/e-vypisy#sylaby",
            "isMuniLogin",
            features
        );
        if (!win) {
            alert("Popup blocked — please allow popups for this site.");
            return;
        }
        isPopupRef.current = win;
        try {
            win.focus();
        } catch {}
    };

    return (
        <div className="min-h-screen p-6">
            {/* T-Shape Visualizer */}
            <div className="bg-white rounded-lg shadow-lg p-4">
                <div className="border-l-4 border-blue-700 pl-4 mb-6">
                    <h2 className="text-xl md:text-2xl font-bold text-gray-900 font-muni">
                        What is a T-shaped profile?
                    </h2>
                </div>

                <div className="space-y-4 mb-6">
                    <p className="text-base md:text-lg text-gray-700 leading-relaxed font-sans">
                        A <span className="font-semibold text-gray-900">T-shaped profile</span> describes how your skills are distributed.
                    </p>

                    <div className="bg-gray-50 rounded-lg p-4 space-y-2">
                        <p className="text-sm md:text-base text-gray-700">
                            <span className="font-semibold text-gray-900">Depth</span>
                            <span className="text-gray-600"> (the vertical stem)</span> — your main area of expertise.
                        </p>
                        <p className="text-sm md:text-base text-gray-700">
                            <span className="font-semibold text-gray-900">Breadth</span>
                            <span className="text-gray-600"> (the top bar)</span> — basic knowledge across other areas.
                        </p>
                    </div>

                    <p className="text-sm md:text-base text-gray-600 leading-relaxed">
                        This tool helps you decide which courses to take in order to build your
                        desired T-shaped skill profile.
                    </p>
                    <p className="text-sm md:text-base text-gray-600 leading-relaxed">
                        To learn more, click on <strong>How to design T-shape</strong>.
                    </p>
                </div>
                <div className="border-l-4 border-blue-700 pl-4 mb-6">
                    <h2 className="text-xl md:text-2xl font-bold text-gray-900 font-muni">
                        Generate your T-Shape or design from scratch
                    </h2>
                </div>
                <div className="flex flex-wrap gap-3">
                    <Button
                        onClick={() => setShowUpload(!showUpload)}
                        className="flex items-center gap-1"
                    >
                        <FileText className="w-4 h-4" />
                        From Syllabus
                    </Button>
                    <FromMandatorySubjectsButton setSubjects={setSubjects} analyzeTShapeFromSubjects={analyzeTShapeFromSubjects} />
                    <Button
                        onClick={() => setIsTemplateModalOpen(true)}
                        className="flex items-center gap-1"
                    >
                        <Grid3x3 className="w-4 h-4"  />From Template
                    </Button>
                    <Button
                        onClick={() => setShowInstructions(!showInstructions)}
                        className="flex items-center gap-1"
                    >
                        <Info className="w-4 h-4" />
                        How to design T-shape
                    </Button>
                </div>

                {showUpload && (
                    <div className="bg-white rounded-lg shadow-lg p-6 mt-4">
                        <h2 className="text-lg md:text-xl font-medium text-gray-900 mb-4 font-muni">
                            Upload Syllabus
                        </h2>
                        <p className="text-gray-600 mb-4 text-xs md:text-sm font-sans">
                            Upload your PDF syllabus <b>(in English!)</b> to automatically generate a T-shape.
                        </p>
                        <Button
                            onClick={openIsPopup}
                            className="flex items-center gap-1 mb-1"
                        >
                            Generate your syllabus
                        </Button>
                        <FileUpload onFileUpload={handleFileUpload} />
                        {uploadedFile && (
                            <div className="mt-4 p-3 bg-green-50 border border-green-200 rounded-lg">
                                <p className="text-green-700 text-sm max-w-full truncate sm:max-w-md">
                                    Syllabus uploaded: {uploadedFile.name}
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

                {showInstructions && (
                    <div className="mt-8 bg-blue-50 border border-blue-200 rounded-lg p-4">
                    <div className="text-center text-sm text-gray-700">
                    <h4 className="font-muni font-bold mb-3 flex items-center justify-center gap-2">
                        <Lightbulb className="w-5 h-5 text-blue-700" />
                        How to build your T-shape:
                    </h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                    <div className="flex items-center justify-center space-x-2">
                    <div className="w-3 h-3 bg-blue-700 rounded"></div>
                    <span><strong>Top bar (Breadth):</strong> Drag categories here for broad knowledge</span>
                    </div>
                    <div className="flex items-center justify-center space-x-2">
                    <div className="w-3 h-3 bg-blue-700 rounded"></div>
                    <span><strong>Vertical stem (Depth):</strong> Drag categories here for deep expertise</span>
                    </div>
                    <div className="flex items-center justify-center space-x-2">
                    <div className="w-3 h-3 bg-blue-700 rounded"></div>
                    <span>Search and select from real university course categories</span>
                    </div>
                    <div className="flex items-center justify-center space-x-2">
                    <div className="w-3 h-3 bg-blue-700 rounded"></div>
                    <span>Use buttons or drag from search results to add categories</span>
                    </div>
                    <div className="flex items-center justify-center space-x-2">
                    <div className="w-3 h-3 bg-blue-700 rounded"></div>
                    <span><strong>Custom descriptions:</strong> Add natural language descriptions for AI processing</span>
                    </div>
                    <div className="flex items-center justify-center space-x-2">
                    <div className="w-3 h-3 bg-blue-700 rounded"></div>
                    <span><strong>Faculty filter:</strong> Filter categories by university faculty (FI, PřF, FF, FSS, LF, PrF, PdF, ESF, FaF, FSpS)</span>
                    </div>
                    <div className="flex items-center justify-center space-x-2">
                    <div className="w-3 h-3 bg-blue-700 rounded"></div>
                    <span><strong>Target text filters:</strong> Click &#34;+ Add Filter&#34; on any category to add specific keywords</span>
                    </div>
                    <div className="flex items-center justify-center space-x-2">
                    <div className="w-3 h-3 bg-blue-700 rounded"></div>
                    <span>Mix traditional categories with custom descriptions for best results</span>
                    </div>
                    </div>
                    </div>
                    </div>
                )}

                {/* T-Shapes Comparison */}
                <div className="mt-4">
                    {recommendedTshapeAnalysis ? (
                        // Show both Original and Recommended side by side
                        <div className="grid grid-cols-1 lg:grid-cols-2">
                            {/* Original T-Shape */}
                            <div className="space-y-2">
                                <div className="flex justify-center">
                                    <h3 className="text-sm md:text-lg font-medium text-slate-800 font-muni">
                                        Your T-Shape
                                    </h3>
                                </div>
                                <div className="mx-auto">
                                    <TShapeVisualizer isComparisonMode={true} />
                                </div>
                            </div>

                            {/* Recommended T-Shape */}
                            <div className="space-y-2">
                                <div className="flex justify-center">
                                    <h3 className="text-sm md:text-lg font-medium text-slate-800 font-muni">Recommended T-Shape</h3>
                                </div>
                                <div className="mx-auto">
                                    <RecommendedTShapeVisualizer isComparisonMode={true}/>
                                </div>
                            </div>
                        </div>
                    ) : (
                        // Show only Original centered
                        <div className="flex justify-center">
                            <div className="space-y-2 w-full">
                                <div className="flex justify-center">
                                    <h3 className="text-xl md:text-2xl font-medium text-slate-800 font-muni">
                                        Your T-Shape
                                    </h3>
                                </div>
                                <TShapeVisualizer isComparisonMode={false} />
                            </div>
                        </div>
                    )}
                </div>

            </div>

            {/* Recommendations Section */}
            <div className="mt-8">
                <div className="bg-white rounded-lg shadow-lg p-6">
                    <h2 className="text-xl md:text-2xl font-semibold text-gray-900 mb-6 font-muni">
                        Get Course Recommendations
                    </h2>
                    <RecommendationForm
                        onRecommendationsGenerated={handleRecommendationsGenerated}
                    />
                </div>
            </div>

            {/* Feedback Section */}
            <div className="mt-8">
                <FeedbackForm />
            </div>

            {/* About This Project Section */}
            <div className="mt-8">
                <div className="bg-white rounded-lg shadow-lg p-6">
                    <h2 className="text-xl md:text-2xl font-semibold text-gray-900 mb-4 font-muni">
                        About This Project
                    </h2>
                    <div className="space-y-4 text-gray-700 font-sans">
                        <p className="text-base md:text-lg leading-relaxed">
                            This project is a Master&#39;s thesis at Masaryk University. Its aim is to assist students in creating a personalized syllabus that complements their mandatory study plan, tailored to their chosen T-shape profile.
                        </p>
                        <div>
                            <h3 className="text-lg md:text-xl font-semibold text-gray-900 mb-2 font-muni">
                                Author
                            </h3>
                            <p className="text-base md:text-lg flex items-center gap-2">
                                Monika Reháková
                                <a 
                                    href="https://www.linkedin.com/in/monika-reh%C3%A1kov%C3%A1-328896246/" 
                                    target="_blank" 
                                    rel="noopener noreferrer"
                                    className="text-blue-600 hover:text-blue-800 transition-colors"
                                    aria-label="Monika Reháková's LinkedIn profile"
                                >
                                    <ExternalLink className="w-5 h-5 mb-1" />
                                </a>
                            </p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Template Selector Modal */}
            <TemplateSelector
                isOpen={isTemplateModalOpen}
                onClose={() => setIsTemplateModalOpen(false)}
                onTemplateSelect={handleTemplateSelect}
            />
        </div>
    );
}

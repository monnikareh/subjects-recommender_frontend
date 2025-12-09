'use client';

import { useState, useEffect } from 'react';
import RecommendationDisplay from './RecommendationDisplay';
import { useTShape } from '@/contexts/TShapeContext';
import {ArrowRightLeft, Hourglass, Search} from "lucide-react";
import {Button} from "@/app/components/Button";

interface RecommendationFormProps {
    onRecommendationsGenerated: (recommendations: any) => void;
}

interface RecommendationData {
    recommended_courses: any[];
    targets: Record<string, number>;
    total_credits: number;
    total_recommended_credits: number;
    depth_categories: string[];
    breadth_categories: string[];
    max_credits: number;
}

export default function RecommendationForm({ onRecommendationsGenerated }: RecommendationFormProps) {
    const {
        tshapeAnalysis,
        breadthCategories,
        depthCategories,
        breadthSentences,
        depthSentences,
        categoryTargetTexts,
        originalSubjects,
        topCategories,
        bottomCategories
    } = useTShape();

    const [isLoading, setIsLoading] = useState(false);
    const [recommendations, setRecommendations] = useState<RecommendationData | null>(null);
    const [, setTaskId] = useState<string | null>(null);
    const [isFocused, setIsFocused] = useState(false);

    const [formData, setFormData] = useState({
        depth_categories: [] as string[],
        breadth_categories: [] as string[],
        depth_sentences: {} as Record<number, string>,
        breadth_sentences: {} as Record<number, string>,
        max_credits: 30,
        study_type: '',
        max_depth_cats: 4,
        faculty: '',
        category_target_texts: {} as Record<string, string>
    });

    const MAX_DEPTH = 4;

    const studyTypes = {
        bachelor: "bakalářský",
        master: "magisterský navazující",
        doctoral: "doktorský",
    };

    const faculties = [
        { value: 'All', label: 'All faculties' },
        { value: 'FI', label: 'FI (Faculty of Informatics)' },
        { value: 'PřF', label: 'PřF (Faculty of Science)' },
        { value: 'FF', label: 'FF (Faculty of Arts)' },
        { value: 'FSS', label: 'FSS (Faculty of Social Studies)' },
        { value: 'LF', label: 'LF (Faculty of Medicine)' },
        { value: 'PrF', label: 'PrF (Faculty of Law)' },
        { value: 'PdF', label: 'PdF (Faculty of Education)' },
        { value: 'ESF', label: 'ESF (Faculty of Economics and Administration)' },
        { value: 'FaF', label: 'FaF (Faculty of Pharmacy)' },
        { value: 'FSpS', label: 'FSpS (Faculty of Sport Studies)' }
    ];

    const depthItemCount = depthCategories.length + depthSentences.length;
    const isDepthOverLimit = depthItemCount > MAX_DEPTH;

    // Update form data based on T-shape
    useEffect(() => {
        setFormData(prev => ({
            ...prev,
            breadth_categories: breadthCategories,
            depth_categories: depthCategories
        }));
    }, [breadthCategories, depthCategories]);

    useEffect(() => {
        // Build sentences objects with correct indices based on actual position
        // in the topCategories/bottomCategories arrays
        const breadthObj: Record<number, string> = {};
        const depthObj: Record<number, string> = {};
        
        // Track sentence index in the sentences arrays
        let breadthSentenceIndex = 0;
        let depthSentenceIndex = 0;
        
        // Process topCategories to find sentence positions
        topCategories.forEach((subject, index) => {
            const isSentence = !subject.category || subject.category === '' || 
                              subject.category.startsWith('TEMPLATE_');
            if (isSentence && subject.name && breadthSentenceIndex < breadthSentences.length) {
                const sentenceText = breadthSentences[breadthSentenceIndex];
                breadthObj[index] = sentenceText;
                breadthSentenceIndex++;
            }
        });
        
        // Process bottomCategories to find sentence positions
        bottomCategories.forEach((subject, index) => {
            const isSentence = !subject.category || subject.category === '' || 
                              subject.category.startsWith('TEMPLATE_');
            if (isSentence && subject.name && depthSentenceIndex < depthSentences.length) {
                const sentenceText = depthSentences[depthSentenceIndex];
                depthObj[index] = sentenceText;
                depthSentenceIndex++;
            }
        });

        setFormData(prev => ({
            ...prev,
            breadth_sentences: breadthObj,
            depth_sentences: depthObj
        }));
    }, [breadthSentences, depthSentences, topCategories, bottomCategories]);

    useEffect(() => {
        if (Object.keys(categoryTargetTexts).length > 0) {
            setFormData(prev => ({
                ...prev,
                category_target_texts: {
                    ...prev.category_target_texts,
                    ...categoryTargetTexts
                }
            }));
        }
    }, [categoryTargetTexts]);

    const pollTaskStatus = async (taskId: string) => {
        try {
            const response = await fetch(`/api/recommendations/status/${taskId}`);
            const response_data = await response.json();
            const task = response_data.task;
            console.log(task);

            if (task.status === 'completed') {
                setRecommendations(task.result);
                onRecommendationsGenerated(task.result);
                setIsLoading(false);
                setTaskId(null);
            } else if (task.status === 'failed') {
                alert(`Recommendation task failed: ${task.error}`);
                setIsLoading(false);
                setTaskId(null);
            } else {
                setTimeout(() => pollTaskStatus(taskId), 1000);
            }
        } catch (err) {
            console.error('Polling error:', err);
            setIsLoading(false);
            setTaskId(null);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if ((formData.depth_categories.length === 0 && Object.keys(formData.depth_sentences).length === 0) ||
            (formData.breadth_categories.length === 0 && Object.keys(formData.breadth_sentences).length === 0)) {
            alert('Please select at least one depth category/sentence and one breadth category/sentence');
            return;
        }

        if (isDepthOverLimit) {
            alert(`Maximum of ${MAX_DEPTH} depth items allowed. You currently have ${depthItemCount}. Please remove extra depth categories/sentences before generating recommendations.`);
            return;
        }

        setIsLoading(true);

        const mergedCategoryTargetTexts = {
            ...categoryTargetTexts,
            ...formData.category_target_texts
        };

        const requestData = {
            ...formData,
            completed_courses: originalSubjects,
            category_target_texts: mergedCategoryTargetTexts,
            database_courses_used: tshapeAnalysis?.database_courses_used || 0
        };

        try {
            const response = await fetch('/api/recommendations/simple', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(requestData),
            });

            if (!response.ok) throw new Error('Failed to create recommendation task');

            const result = await response.json();
            console.log("result", result)
            setTaskId(result.data.task_id);

            await pollTaskStatus(result.data.task_id);

        } catch (error) {
            console.error('Recommendation submission error:', error);
            alert(`Failed to submit recommendation task: ${error instanceof Error ? error.message : 'Unknown error'}`);
            setIsLoading(false);
        }
    };

    const resetForm = () => {
        setFormData({
            depth_categories: [],
            breadth_categories: [],
            depth_sentences: {},
            breadth_sentences: {},
            max_credits: 0,
            study_type: '',
            max_depth_cats: 4,
            faculty: '',
            category_target_texts: {}
        });
        setRecommendations(null);
        setTaskId(null);
    };

    return (
        <div className="space-y-6">
            {/* Current T-Shape Categories and Sentences */}
            {(breadthCategories.length > 0 || depthCategories.length > 0 || breadthSentences.length > 0 || depthSentences.length > 0) && (
                <div className="bg-gradient-to-r from-blue-50 to-yellow-50 border border-blue-200 rounded-lg p-4 relative">
                    <h3 className="text-lg font-muni font-bold text-gray-900 mb-3">Current T-Shape Configuration</h3>

                    {/* Over-limit top banner */}
                    {isDepthOverLimit && (
                        <div className="mb-3 w-full text-sm text-red-800 bg-red-100 border border-red-300 px-3 py-2 rounded">
                            <strong>Maximum of {MAX_DEPTH} depth items allowed.</strong> You currently have <strong>{depthItemCount}</strong>. Please remove extra depth categories or descriptions — recommendations cannot be generated while over the limit.
                        </div>
                    )}

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <h4 className="text-sm font-muni font-bold text-blue-700 mb-2">Depth ({depthItemCount})</h4>
                            <div className={`space-y-2 p-3 rounded ${isDepthOverLimit ? 'border-2 border-red-500 bg-red-50' : ''}`}>
                                {depthCategories.length > 0 && (
                                    <div>
                                        <div className="text-xs text-blue-600 font-medium mb-1">Categories:</div>
                                        <div className="flex flex-wrap gap-1">
                                            {depthCategories.map(category => (
                                                <span key={category} className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded">
                                                  {category}
                                                </span>
                                            ))}
                                        </div>
                                    </div>
                                )}
                                {depthSentences.length > 0 && (
                                    <div>
                                        <div className="text-xs text-blue-600 font-medium mb-1">Custom Descriptions & Categories:</div>
                                        <div className="space-y-1">
                                            {depthSentences.map((sentence, index) => (
                                                <div key={index} className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded">
                                                    &#34;{sentence}&#34;
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}
                                {depthItemCount === 0 && (
                                    <div className="text-xs text-gray-500">No depth categories or descriptions selected.</div>
                                )}
                            </div>
                        </div>
                        <div>
                            <h4 className="text-sm font-muni font-bold text-yellow-700 mb-2">Breadth ({breadthCategories.length + breadthSentences.length})</h4>
                            <div className="space-y-2">
                                {breadthCategories.length > 0 && (
                                    <div>
                                        <div className="text-xs text-yellow-600 font-medium mb-1">Categories:</div>
                                        <div className="flex flex-wrap gap-1">
                                            {breadthCategories.map(category => (
                                                <span key={category} className="text-xs bg-yellow-100 text-yellow-800 px-2 py-1 rounded">
                                                  {category}
                                                </span>
                                            ))}
                                        </div>
                                    </div>
                                )}
                                {breadthSentences.length > 0 && (
                                    <div>
                                        <div className="text-xs text-yellow-600 font-medium mb-1">Custom Descriptions & Categories:</div>
                                        <div className="space-y-1">
                                            {breadthSentences.map((sentence, index) => (
                                                <div key={index} className="text-xs bg-blue-100 text-yellow-800 px-2 py-1 rounded">
                                                    &#34;{sentence}&#34;
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}
                                {breadthCategories.length + breadthSentences.length === 0 && (
                                    <div className="text-xs text-gray-500">No breadth categories or descriptions selected.</div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            )}
            <form onSubmit={handleSubmit} className="space-y-6">
                {/* Form Controls */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Max Credits
                        </label>
                        <input
                            type="number"
                            min={1}
                            max={500}
                            onFocus={() => setIsFocused(true)}
                            onBlur={() => setIsFocused(false)}
                            value={isFocused ? (formData.max_credits === 0 ? '' : formData.max_credits) : formData.max_credits === 0 ? 30 : formData.max_credits}
                            onChange={(e) => {
                                const value = e.target.value;
                                setFormData(prev => ({
                                    ...prev,
                                    max_credits: value === '' ? 0 : parseInt(value),
                                }));
                            }}
                            className="w-full px-3 py-2 border text-gray-600 border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />

                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Study Type
                        </label>
                        <select
                            value={formData.study_type}
                            onChange={(e) => {
                                const selectedStudyType = e.target.value;
                                setFormData(prev => ({ ...prev, study_type: selectedStudyType }));
                            }}
                            className="w-full px-3 py-2 border text-gray-600 border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        >
                            <option value="">-- None --</option>

                            {Object.entries(studyTypes).map(([key, label]) => (
                                <option key={label} value={label}>
                                    {key}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Faculty
                        </label>
                        <select
                            value={formData.faculty}
                            onChange={(e) => {
                                const selectedFaculty = e.target.value;
                                setFormData(prev => ({ ...prev, faculty: selectedFaculty }));
                            }}
                            className="w-full px-3 py-2 border text-gray-600 border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        >
                            <option value="">-- Select Faculty --</option>
                            {faculties.map(faculty => (
                                <option key={faculty.value} value={faculty.value}>{faculty.label}</option>
                            ))}
                        </select>
                    </div>
                </div>

                {/* Action Buttons */}
                <div className="flex flex-col md:flex-row md:space-x-3 space-y-3 md:space-y-0">
                    <Button
                        type="submit"
                        variant="blue"
                        disabled={isLoading || isDepthOverLimit}
                        className="flex-1 bg-blue-700 hover:bg-blue-800 disabled:bg-gray-400 text-white font-semibold py-3 px-4 rounded-lg transition-colors"
                    >
                        {isLoading ? (
                            <span className="flex items-center justify-center gap-2">
                                <Hourglass className="w-5 h-5 animate-spin" />
                                Generating Recommendations...
                            </span>
                        ) : (
                            <span className="flex items-center justify-center gap-2">
                                <Search className="w-5 h-5" />
                                Get Recommendations
                            </span>
                        )}
                    </Button>

                    <Button
                        type="button"
                        onClick={resetForm}
                        className="flex items-center gap-2"
                    >
                        <ArrowRightLeft className="w-5 h-5" />
                        Reset
                    </Button>
                </div>

            </form>

            {recommendations && (
                <div className="mt-6">
                    <RecommendationDisplay recommendations={recommendations} />
                </div>
            )}
        </div>
    );
}

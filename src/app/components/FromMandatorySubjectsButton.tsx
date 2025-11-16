"use client";

import React, { useEffect, useRef, useState } from "react";
import {RequestSubject} from "@/types/t-shape";
import {useTShape} from "@/contexts/TShapeContext";
import {BadgeCheck} from "lucide-react";

type Props = {
    analyzeTShapeFromSubjects: (subjectsToAnalyze: RequestSubject[]) => Promise<void>;
    setSubjects: (subjects: RequestSubject[]) => void;
};

export default function FromMandatorySubjectsButton({
                                                        setSubjects = () => {},
                                                        analyzeTShapeFromSubjects = async () => {},
                                                    }: Props) {
    const [modalOpen, setModalOpen] = useState(false);
    const [pastedText, setPastedText] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const isPopupRef = useRef<Window | null>(null);
    const textareaRef = useRef<HTMLTextAreaElement | null>(null);
    const { setOriginalSubjects } = useTShape();

    useEffect(() => {
        return () => {
            try {
                if (isPopupRef.current && !isPopupRef.current.closed) {
                    isPopupRef.current.close();
                }
            } catch {}
        };
    }, []);

    const openModal = () => {
        setPastedText("");
        setModalOpen(true);
        setTimeout(() => textareaRef.current?.focus(), 50);
    };

    const closeModal = () => {
        setModalOpen(false);
        try {
            if (isPopupRef.current && !isPopupRef.current.closed) {
                isPopupRef.current.close();
            }
        } catch {}
    };

    const openIsPopup = () => {
        const width = 900;
        const height = 700;
        const left = window.screenX + Math.floor((window.innerWidth - width) / 2);
        const top = window.screenY + Math.floor((window.innerHeight - height) / 2);
        const features = `width=${width},height=${height},left=${left},top=${top},resizable=yes,scrollbars=yes`;
        const win = window.open(
            "https://is.muni.cz/auth/student/moje_kontrola_studia",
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

    function parseISContent(raw: string): RequestSubject[] {
        const result: RequestSubject[] = [];
        const lines = raw.split("\n");

        for (const line of lines) {
            const trimmed = line.trim();
            if (!trimmed) continue;

            const tokens = trimmed.split(/\s+/);
            if (tokens.length < 3) continue;

            const courseCode = tokens[1];

            const creditMatches = [...trimmed.matchAll(/\((\d+)\s*(kr\.|credit\(s\))\)/g)];
            if (!creditMatches.length) continue;

            const totalCredits = creditMatches.reduce((sum, m) => sum + parseInt(m[1], 10), 0);

            // extract name: everything between code and first "(" before credit(s)
            const nameMatch = trimmed.match(new RegExp(`${courseCode}\\s+(.*)\\s+\\(${creditMatches[0][1]}\\s*(kr\\.|credit\\(s\\))\\)`));
            let courseName = nameMatch ? nameMatch[1] : "";

            // remove trailing abbreviations like zk, k, z
            courseName = courseName.replace(/\s+(zk|k|z)$/i, "").trim();
            result.push({ name: `${courseCode} ${courseName}`, credits: totalCredits });
            }
        return result;
    }

    const handleSubmit = async () => {
        if (isLoading) return; // Prevent multiple submissions
        
        setIsLoading(true);
        try {
            const courses: RequestSubject[] = parseISContent(pastedText);
            console.log("Pasted IS content (parsed):", courses);
            const passedSubjects: string[] = courses.map((subject: RequestSubject) =>
                subject.name.split(' ')[0].trim()
            );
            setOriginalSubjects(passedSubjects);
            await analyzeTShapeFromSubjects(courses);
            setSubjects(courses);
            closeModal();
        } catch (error) {
            console.error("Error analyzing T-shape:", error);
            // You might want to show an error message to the user here
        } finally {
            setIsLoading(false);
        }
    };


    const handleClear = () => setPastedText("");

    return (
        <>
            <button
                onClick={openModal}
                className="bg-slate-500 hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded-lg transition-colors flex items-center gap-1"
            >
                <BadgeCheck className="w-5 h-5" /> From Mandatory Courses
            </button>

            {modalOpen && (
                <div
                    role="dialog"
                    aria-modal="true"
                    aria-label="IS helper"
                    className="fixed inset-0 flex items-center justify-center z-50 bg-black/50 p-4"
                    onMouseDown={(e) => {
                        if (e.target === e.currentTarget) closeModal();
                    }}
                >
                    <div className="relative w-full max-w-4xl max-h-[90vh] overflow-auto bg-white rounded-xl p-6 shadow-xl">
                        {/* Close button — now positioned relative to the container and visible */}
                        <button
                            onClick={closeModal}
                            aria-label="Close modal"
                            className="absolute top-4 right-4 z-30 text-gray-600 hover:text-gray-900 transition-colors bg-white hover:bg-gray-100 border border-gray-200 rounded-full w-9 h-9 flex items-center justify-center shadow-sm"
                        >
                            <span className="text-lg leading-none">×</span>
                        </button>
                        <div className="flex justify-between gap-3">
                            <div>
                                <h2 className="text-lg text-gray-700 font-muni font-bold">Paste yours mandatory subjects</h2>
                                <p className="mt-1 text-gray-700">
                                    Click <strong>Open IS MUNI</strong> to open the IS page. Click on <strong>Check studies</strong> (Zkontrolovat studium)
                                    Copy the mandatory courses, paste it here and click <strong>Submit</strong>.
                                </p>
                            </div>

                        </div>

                        <button
                            onClick={openIsPopup}
                            className="bg-slate-500 hover:bg-blue-700 text-white  rounded-md px-3 py-1.5 font-medium transition-colors"
                        >
                            Open IS MUNI
                        </button>

                        <textarea
                            ref={textareaRef}
                            value={pastedText}
                            onChange={(e) => setPastedText(e.target.value)}
                            placeholder={`Paste in this format:
                                o MV013  Statistics for Computer Science zk (5 kr.)
                                o PA017  Information Systems Management zk (4 kr.)
                                o PA152  Efficient Use of Database Systems zk (5 kr.)
                                o PA179  Project Management zk (4 kr.)
                                o PV079  Applied Cryptography zk (6 kr.)
                                o PV206  Communication and Soft Skills zk (6 kr.)
                                o SA100  Internship - Management k (16 kr.)
                                ? SDIPR  Diplomová práce z (10 kr.); z (10 kr.) (celkem: 10 kr.) [ pož. ukončení: z, kredity: 20 ]`}
                            className="w-full h-80 mt-4 text-gray-700 p-3 border border-gray-300 rounded-lg font-mono text-sm resize-vertical focus:outline-none focus:ring-1 focus:ring-blue-700"
                        />

                        <div className="flex justify-end gap-2 mt-3">
                            <button
                                onClick={handleClear}
                                disabled={isLoading}
                                className={`${
                                    isLoading 
                                        ? 'bg-gray-300 cursor-not-allowed' 
                                        : 'bg-gray-400 hover:bg-gray-500'
                                } text-white rounded-md px-3 py-1.5 font-medium transition-colors`}
                            >
                                Clear
                            </button>
                            <button
                                onClick={handleSubmit}
                                disabled={isLoading}
                                className={`${
                                    isLoading 
                                        ? 'bg-gray-400 cursor-not-allowed' 
                                        : 'bg-slate-500 hover:bg-blue-700'
                                } text-white rounded-md px-3 py-1.5 font-medium transition-colors flex items-center gap-2`}
                            >
                                {isLoading && (
                                    <svg 
                                        className="animate-spin h-4 w-4" 
                                        xmlns="http://www.w3.org/2000/svg" 
                                        fill="none" 
                                        viewBox="0 0 24 24"
                                    >
                                        <circle 
                                            className="opacity-25" 
                                            cx="12" 
                                            cy="12" 
                                            r="10" 
                                            stroke="currentColor" 
                                            strokeWidth="4"
                                        ></circle>
                                        <path 
                                            className="opacity-75" 
                                            fill="currentColor" 
                                            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                                        ></path>
                                    </svg>
                                )}
                                {isLoading ? 'Generating T-shape...' : 'Submit'}
                            </button>
                        </div>

                        <p className="mt-3 text-gray-500 text-sm">
                            Tip: press <kbd className="px-1 py-0.5 bg-gray-200 rounded">Ctrl</kbd>+
                            <kbd className="px-1 py-0.5 bg-gray-200 rounded">V</kbd> (or <kbd className="px-1 py-0.5 bg-gray-200 rounded">Cmd</kbd>+
                            <kbd className="px-1 py-0.5 bg-gray-200 rounded">V</kbd>) to paste. Submit logs the text and updates subjects state.
                        </p>
                    </div>
                </div>
            )}
        </>
    );
}

'use client';

import React, { useState } from 'react';
import { FeedbackCreate } from '@/types/feedback';
import {MessageCircleMore} from "lucide-react";

interface FeedbackFormProps {
  onFeedbackSubmitted?: () => void;
}

export default function FeedbackForm({ onFeedbackSubmitted }: FeedbackFormProps) {
  const [feedback, setFeedback] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!feedback.trim()) {
      setError('Please enter your feedback');
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      const feedbackData: FeedbackCreate = {
        text: feedback.trim()
      };

      const response = await fetch('/api/feedback', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(feedbackData),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || 'Failed to submit feedback');
      }

      setIsSubmitted(true);
      setFeedback('');
      
      if (onFeedbackSubmitted) {
        onFeedbackSubmitted();
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to submit feedback');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReset = () => {
    setIsSubmitted(false);
    setError(null);
    setFeedback('');
  };

  if (isSubmitted) {
    return (
      <div className="bg-green-50 border border-green-200 rounded-lg p-4">
        <div className="flex items-center space-x-2">
          <div className="text-green-600">✅</div>
          <p className="text-green-700 font-medium">Thank you for your feedback!</p>
        </div>
        <p className="text-green-600 text-sm mt-1">
          Your feedback has been submitted successfully.
        </p>
        <button
          onClick={handleReset}
          className="mt-3 text-sm text-green-600 hover:text-green-800 underline"
        >
          Submit another feedback
        </button>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-lg p-6">
        <h3 className="text-lg font-muni font-bold text-gray-900 mb-4 flex items-center gap-2">
            <MessageCircleMore className="w-6 h-6" />
            Share Your Feedback
        </h3>
      <p className="text-gray-600 text-sm mb-4">
        Something course has wrong category? The recommendation recommended wrong courses? Help us improve the T-Shape Subject Recommender by sharing your thoughts, suggestions, or reporting any issues.
      </p>
      
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <textarea
            id="feedback"
            value={feedback}
            onChange={(e) => setFeedback(e.target.value)}
            placeholder="Tell us about your experience, suggestions for improvement, or any issues you encountered..."
            className="w-full text-gray-600 px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-vertical min-h-[100px]"
            rows={4}
            disabled={isSubmitting}
          />
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-md p-3">
            <p className="text-red-700 text-sm">{error}</p>
          </div>
        )}

        <div className="flex justify-end space-x-3">
          <button
            type="button"
            onClick={() => setFeedback('')}
            className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-md transition-colors"
            disabled={isSubmitting}
          >
            Clear
          </button>
          <button
            type="submit"
            disabled={isSubmitting || !feedback.trim()}
            className="px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed rounded-md transition-colors"
          >
            {isSubmitting ? (
              <div className="flex items-center space-x-2">
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                <span>Submitting...</span>
              </div>
            ) : (
              'Submit Feedback'
            )}
          </button>
        </div>
      </form>
    </div>
  );
}

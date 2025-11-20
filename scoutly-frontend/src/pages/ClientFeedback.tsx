import React, { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  ArrowLeft,
  Star,
  Plus,
  X,
  CheckCircle,
  XCircle,
  AlertCircle,
  Save,
} from 'lucide-react';
import type { CandidateDecision } from '@/types';

const feedbackSchema = z.object({
  decision: z.enum(['APPROVED', 'REJECTED', 'MAYBE', 'PENDING']),
  rating: z.number().min(1).max(5).optional(),
  strengths: z.array(z.string()).min(1, 'At least one strength is required'),
  concerns: z.array(z.string()).optional(),
  comments: z.string().min(10, 'Please provide detailed comments (min 10 characters)'),
  interview_notes: z.string().optional(),
  would_hire: z.boolean(),
});

type FeedbackFormData = z.infer<typeof feedbackSchema>;

const ClientFeedback: React.FC = () => {
  const { candidateId } = useParams();
  const navigate = useNavigate();

  const [strengthInput, setStrengthInput] = useState('');
  const [concernInput, setConcernInput] = useState('');

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    watch,
    setValue,
  } = useForm<FeedbackFormData>({
    resolver: zodResolver(feedbackSchema),
    defaultValues: {
      decision: 'PENDING',
      strengths: [],
      concerns: [],
      comments: '',
      would_hire: false,
    },
  });

  const decision = watch('decision');
  const rating = watch('rating');
  const strengths = watch('strengths') || [];
  const concerns = watch('concerns') || [];

  // Mock candidate data
  const candidate = {
    id: candidateId,
    name: 'Sarah Johnson',
    current_role: 'Senior Software Engineer',
    current_company: 'TechCorp Inc',
    match_score: 92,
    job_title: 'Senior Full-Stack Developer',
  };

  const addStrength = () => {
    if (strengthInput.trim()) {
      setValue('strengths', [...strengths, strengthInput.trim()]);
      setStrengthInput('');
    }
  };

  const removeStrength = (index: number) => {
    setValue('strengths', strengths.filter((_, i) => i !== index));
  };

  const addConcern = () => {
    if (concernInput.trim()) {
      setValue('concerns', [...concerns, concernInput.trim()]);
      setConcernInput('');
    }
  };

  const removeConcern = (index: number) => {
    setValue('concerns', concerns.filter((_, i) => i !== index));
  };

  const onSubmit = async (_data: FeedbackFormData) => {
    try {
      // In production, call API to submit feedback
      // await clientService.submitFeedback(candidateId, data);
      
      // Simulate API call
      await new Promise((resolve) => setTimeout(resolve, 1000));
      
      // Show success message
      // toast.success('Feedback submitted successfully');
      
      navigate('/client-portal/shortlist');
    } catch (error) {
      console.error('Error submitting feedback:', error);
      // toast.error('Failed to submit feedback');
    }
  };

  const decisionOptions: { value: CandidateDecision; label: string; icon: any; color: string }[] = [
    {
      value: 'APPROVED',
      label: 'Approve',
      icon: CheckCircle,
      color: 'bg-success-100 text-success-600 dark:bg-success-900/30 border-success-200',
    },
    {
      value: 'REJECTED',
      label: 'Reject',
      icon: XCircle,
      color: 'bg-danger-100 text-danger-600 dark:bg-danger-900/30 border-danger-200',
    },
    {
      value: 'MAYBE',
      label: 'Maybe',
      icon: AlertCircle,
      color: 'bg-warning-100 text-warning-600 dark:bg-warning-900/30 border-warning-200',
    },
    {
      value: 'PENDING',
      label: 'Need More Info',
      icon: AlertCircle,
      color: 'bg-blue-100 text-blue-600 dark:bg-blue-900/30 border-blue-200',
    },
  ];

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="bg-card border-b sticky top-16 z-40">
        <div className="max-w-[1000px] mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <button
                onClick={() => navigate('/client-portal/shortlist')}
                className="p-2 hover:bg-accent rounded-lg transition-colors"
              >
                <ArrowLeft className="h-5 w-5" />
              </button>
              <div>
                <h1 className="text-2xl font-bold">Submit Feedback</h1>
                <p className="text-sm text-muted-foreground mt-1">
                  {candidate.name} - {candidate.job_title}
                </p>
              </div>
            </div>
            <button
              onClick={handleSubmit(onSubmit)}
              disabled={isSubmitting}
              className="flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors disabled:opacity-50"
            >
              <Save className="h-4 w-4" />
              {isSubmitting ? 'Submitting...' : 'Submit Feedback'}
            </button>
          </div>
        </div>
      </div>

      {/* Form */}
      <div className="max-w-[1000px] mx-auto px-6 py-6">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          {/* Candidate Info Card */}
          <div className="bg-gradient-to-r from-primary-50 to-blue-50 dark:from-primary-900/20 dark:to-blue-900/20 border rounded-lg p-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-semibold mb-1">{candidate.name}</h2>
                <p className="text-sm text-muted-foreground">
                  {candidate.current_role} at {candidate.current_company}
                </p>
              </div>
              <div className="text-right">
                <div className="flex items-center gap-1 justify-end mb-1">
                  <Star className="h-5 w-5 fill-warning-500 text-warning-500" />
                  <span className="text-lg font-bold text-warning-600">
                    {candidate.match_score}%
                  </span>
                </div>
                <p className="text-xs text-muted-foreground">Match Score</p>
              </div>
            </div>
          </div>

          {/* Decision */}
          <div className="bg-card border rounded-lg p-6">
            <h3 className="text-lg font-semibold mb-4">Your Decision</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {decisionOptions.map((option) => {
                const Icon = option.icon;
                return (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => setValue('decision', option.value)}
                    className={`p-4 rounded-lg border-2 transition-all ${
                      decision === option.value
                        ? option.color
                        : 'border-gray-200 dark:border-gray-700 hover:bg-accent'
                    }`}
                  >
                    <Icon className="h-6 w-6 mx-auto mb-2" />
                    <p className="text-sm font-medium text-center">{option.label}</p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Rating */}
          <div className="bg-card border rounded-lg p-6">
            <h3 className="text-lg font-semibold mb-4">Overall Rating (Optional)</h3>
            <div className="flex items-center gap-3">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setValue('rating', star)}
                  className="group"
                >
                  <Star
                    className={`h-10 w-10 transition-all ${
                      rating && rating >= star
                        ? 'fill-warning-500 text-warning-500'
                        : 'text-gray-300 dark:text-gray-600 group-hover:text-warning-300'
                    }`}
                  />
                </button>
              ))}
              {rating && (
                <span className="ml-3 text-sm text-muted-foreground">
                  {rating === 5 && 'Exceptional'}
                  {rating === 4 && 'Great'}
                  {rating === 3 && 'Good'}
                  {rating === 2 && 'Fair'}
                  {rating === 1 && 'Poor'}
                </span>
              )}
            </div>
          </div>

          {/* Strengths */}
          <div className="bg-card border rounded-lg p-6">
            <h3 className="text-lg font-semibold mb-4">
              Strengths <span className="text-danger-600">*</span>
            </h3>
            <div className="space-y-3">
              <div className="flex gap-2">
                <input
                  type="text"
                  value={strengthInput}
                  onChange={(e) => setStrengthInput(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addStrength())}
                  placeholder="e.g., Strong technical skills, great communication..."
                  className="flex-1 px-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                />
                <button
                  type="button"
                  onClick={addStrength}
                  className="px-4 py-2 bg-success-600 text-white rounded-lg hover:bg-success-700"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>
              <div className="space-y-2">
                {strengths.map((strength, index) => (
                  <div
                    key={index}
                    className="flex items-center gap-2 p-3 bg-success-50 dark:bg-success-900/20 rounded-lg"
                  >
                    <CheckCircle className="h-4 w-4 text-success-600 flex-shrink-0" />
                    <span className="flex-1 text-sm">{strength}</span>
                    <button
                      type="button"
                      onClick={() => removeStrength(index)}
                      className="p-1 hover:bg-success-100 dark:hover:bg-success-900/30 rounded transition-colors"
                    >
                      <X className="h-4 w-4 text-success-600" />
                    </button>
                  </div>
                ))}
              </div>
              {errors.strengths && (
                <p className="text-sm text-danger-600">{errors.strengths.message}</p>
              )}
            </div>
          </div>

          {/* Concerns */}
          <div className="bg-card border rounded-lg p-6">
            <h3 className="text-lg font-semibold mb-4">Concerns (Optional)</h3>
            <div className="space-y-3">
              <div className="flex gap-2">
                <input
                  type="text"
                  value={concernInput}
                  onChange={(e) => setConcernInput(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addConcern())}
                  placeholder="e.g., Limited experience with specific technology..."
                  className="flex-1 px-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                />
                <button
                  type="button"
                  onClick={addConcern}
                  className="px-4 py-2 bg-warning-600 text-white rounded-lg hover:bg-warning-700"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>
              <div className="space-y-2">
                {concerns.map((concern, index) => (
                  <div
                    key={index}
                    className="flex items-center gap-2 p-3 bg-warning-50 dark:bg-warning-900/20 rounded-lg"
                  >
                    <AlertCircle className="h-4 w-4 text-warning-600 flex-shrink-0" />
                    <span className="flex-1 text-sm">{concern}</span>
                    <button
                      type="button"
                      onClick={() => removeConcern(index)}
                      className="p-1 hover:bg-warning-100 dark:hover:bg-warning-900/30 rounded transition-colors"
                    >
                      <X className="h-4 w-4 text-warning-600" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Comments */}
          <div className="bg-card border rounded-lg p-6">
            <h3 className="text-lg font-semibold mb-4">
              Additional Comments <span className="text-danger-600">*</span>
            </h3>
            <textarea
              {...register('comments')}
              rows={6}
              placeholder="Provide detailed feedback about the candidate's fit for the role, interview performance, and any other relevant observations..."
              className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            />
            {errors.comments && (
              <p className="text-sm text-danger-600 mt-2">{errors.comments.message}</p>
            )}
          </div>

          {/* Interview Notes */}
          <div className="bg-card border rounded-lg p-6">
            <h3 className="text-lg font-semibold mb-4">Interview Notes (Optional)</h3>
            <textarea
              {...register('interview_notes')}
              rows={4}
              placeholder="Any specific notes from the interview session..."
              className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            />
          </div>

          {/* Would Hire */}
          <div className="bg-card border rounded-lg p-6">
            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                {...register('would_hire')}
                className="h-5 w-5 rounded border-gray-300 text-primary-600 focus:ring-primary-500"
              />
              <div>
                <p className="font-medium">I would hire this candidate</p>
                <p className="text-sm text-muted-foreground">
                  Check this if you believe this candidate should receive an offer
                </p>
              </div>
            </label>
          </div>

          {/* Summary */}
          <div className="bg-gradient-to-r from-blue-50 to-primary-50 dark:from-blue-900/20 dark:to-primary-900/20 border rounded-lg p-6">
            <h3 className="font-semibold mb-3">Feedback Summary</h3>
            <div className="space-y-2 text-sm">
              <p>
                <span className="text-muted-foreground">Decision:</span>{' '}
                <span className="font-medium">
                  {decisionOptions.find((o) => o.value === decision)?.label}
                </span>
              </p>
              {rating && (
                <p>
                  <span className="text-muted-foreground">Rating:</span>{' '}
                  <span className="font-medium">{rating}/5 stars</span>
                </p>
              )}
              <p>
                <span className="text-muted-foreground">Strengths:</span>{' '}
                <span className="font-medium">{strengths.length}</span>
              </p>
              <p>
                <span className="text-muted-foreground">Concerns:</span>{' '}
                <span className="font-medium">{concerns.length}</span>
              </p>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ClientFeedback;


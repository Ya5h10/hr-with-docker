import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useMutation } from '@tanstack/react-query';
import { ArrowLeft, Calendar, Video, MapPin } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import api from '@/services/api';

const interviewSchema = z.object({
  candidateId: z.string().min(1, 'Please select a candidate'),
  jobId: z.string().min(1, 'Please select a job'),
  type: z.enum(['PHONE_SCREEN', 'VIDEO', 'ONSITE', 'TECHNICAL', 'BEHAVIORAL', 'PANEL', 'FINAL', 'CULTURE_FIT']),
  scheduledAt: z.string().min(1, 'Please select date and time'),
  duration: z.string().min(1, 'Duration is required'),
  location: z.string().optional(),
  meetingLink: z.string().url('Invalid URL').optional().or(z.literal('')),
  notes: z.string().optional(),
});

type InterviewFormData = z.infer<typeof interviewSchema>;

const InterviewScheduler: React.FC = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [_interviewType, setInterviewType] = useState<string>('VIDEO');

  const {
    register,
    handleSubmit,
    formState: { errors },
    watch,
    setValue,
  } = useForm<InterviewFormData>({
    resolver: zodResolver(interviewSchema),
    defaultValues: {
      type: 'VIDEO',
      duration: '60',
    },
  });

  const scheduleInterviewMutation = useMutation({
    mutationFn: (data: InterviewFormData) => api.post('/interviews', data),
    onSuccess: () => {
      toast({
        title: 'Interview Scheduled',
        description: 'The interview has been scheduled successfully.',
      });
      navigate('/interviews');
    },
    onError: () => {
      toast({
        title: 'Error',
        description: 'Failed to schedule interview. Please try again.',
        variant: 'destructive',
      });
    },
  });

  const onSubmit = (data: InterviewFormData) => {
    scheduleInterviewMutation.mutate(data);
  };

  // Mock data
  const candidates = [
    { id: '1', name: 'John Doe', currentRole: 'Senior React Developer' },
    { id: '2', name: 'Jane Smith', currentRole: 'Full Stack Engineer' },
    { id: '3', name: 'Bob Johnson', currentRole: 'Frontend Developer' },
  ];

  const jobs = [
    { id: '1', title: 'Senior React Developer' },
    { id: '2', title: 'Full Stack Engineer' },
    { id: '3', title: 'Frontend Developer' },
  ];

  const interviewTypes = [
    { value: 'PHONE_SCREEN', label: 'Phone Screen', duration: 30 },
    { value: 'VIDEO', label: 'Video Call', duration: 60 },
    { value: 'ONSITE', label: 'On-site', duration: 90 },
    { value: 'TECHNICAL', label: 'Technical', duration: 120 },
    { value: 'BEHAVIORAL', label: 'Behavioral', duration: 60 },
    { value: 'PANEL', label: 'Panel', duration: 90 },
    { value: 'FINAL', label: 'Final Round', duration: 120 },
    { value: 'CULTURE_FIT', label: 'Culture Fit', duration: 45 },
  ];

  const generateMeetingLink = () => {
    const links = [
      'https://meet.google.com/abc-defg-hij',
      'https://zoom.us/j/1234567890',
      'https://teams.microsoft.com/l/meetup-join/...',
    ];
    setValue('meetingLink', links[Math.floor(Math.random() * links.length)]);
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-6">
          <Button
            variant="ghost"
            onClick={() => navigate('/interviews')}
            className="mb-4"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Interviews
          </Button>
          <h1 className="text-3xl font-bold text-gray-900">Schedule Interview</h1>
          <p className="text-gray-600 mt-2">
            Set up an interview with a candidate
          </p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)}>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Main Form */}
            <div className="lg:col-span-2 space-y-6">
              {/* Candidate & Job Selection */}
              <Card className="p-6">
                <h2 className="text-xl font-semibold mb-4">Interview Details</h2>
                
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="candidateId">Candidate *</Label>
                    <select
                      id="candidateId"
                      {...register('candidateId')}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                    >
                      <option value="">Select a candidate</option>
                      {candidates.map((candidate) => (
                        <option key={candidate.id} value={candidate.id}>
                          {candidate.name} - {candidate.currentRole}
                        </option>
                      ))}
                    </select>
                    {errors.candidateId && (
                      <p className="text-sm text-red-600 mt-1">{errors.candidateId.message}</p>
                    )}
                  </div>

                  <div>
                    <Label htmlFor="jobId">Job Position *</Label>
                    <select
                      id="jobId"
                      {...register('jobId')}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                    >
                      <option value="">Select a job</option>
                      {jobs.map((job) => (
                        <option key={job.id} value={job.id}>
                          {job.title}
                        </option>
                      ))}
                    </select>
                    {errors.jobId && (
                      <p className="text-sm text-red-600 mt-1">{errors.jobId.message}</p>
                    )}
                  </div>

                  <div>
                    <Label>Interview Type *</Label>
                    <div className="grid grid-cols-2 gap-2 mt-2">
                      {interviewTypes.map((type) => (
                        <button
                          key={type.value}
                          type="button"
                          onClick={() => {
                            setInterviewType(type.value);
                            setValue('type', type.value as any);
                            setValue('duration', type.duration.toString());
                          }}
                          className={`p-3 border rounded-lg text-sm font-medium transition-colors ${
                            watch('type') === type.value
                              ? 'border-indigo-600 bg-indigo-50 text-indigo-600'
                              : 'border-gray-300 hover:border-gray-400'
                          }`}
                        >
                          {type.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </Card>

              {/* Date, Time & Location */}
              <Card className="p-6">
                <h2 className="text-xl font-semibold mb-4">Schedule</h2>
                
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="scheduledAt">Date & Time *</Label>
                    <Input
                      id="scheduledAt"
                      type="datetime-local"
                      {...register('scheduledAt')}
                      min={new Date().toISOString().slice(0, 16)}
                    />
                    {errors.scheduledAt && (
                      <p className="text-sm text-red-600 mt-1">{errors.scheduledAt.message}</p>
                    )}
                  </div>

                  <div>
                    <Label htmlFor="duration">Duration (minutes) *</Label>
                    <select
                      id="duration"
                      {...register('duration')}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                    >
                      <option value="15">15 minutes</option>
                      <option value="30">30 minutes</option>
                      <option value="45">45 minutes</option>
                      <option value="60">1 hour</option>
                      <option value="90">1.5 hours</option>
                      <option value="120">2 hours</option>
                      <option value="180">3 hours</option>
                    </select>
                    {errors.duration && (
                      <p className="text-sm text-red-600 mt-1">{errors.duration.message}</p>
                    )}
                  </div>

                  {['ONSITE'].includes(watch('type') || '') && (
                    <div>
                      <Label htmlFor="location">Location</Label>
                      <div className="flex gap-2">
                        <MapPin className="w-5 h-5 text-gray-400 mt-2" />
                        <Input
                          id="location"
                          {...register('location')}
                          placeholder="123 Main St, City, State"
                        />
                      </div>
                    </div>
                  )}

                  {['VIDEO', 'PHONE_SCREEN'].includes(watch('type') || '') && (
                    <div>
                      <Label htmlFor="meetingLink">Meeting Link</Label>
                      <div className="flex gap-2">
                        <Input
                          id="meetingLink"
                          {...register('meetingLink')}
                          placeholder="https://meet.google.com/..."
                        />
                        <Button
                          type="button"
                          variant="outline"
                          onClick={generateMeetingLink}
                        >
                          <Video className="w-4 h-4" />
                        </Button>
                      </div>
                      {errors.meetingLink && (
                        <p className="text-sm text-red-600 mt-1">{errors.meetingLink.message}</p>
                      )}
                    </div>
                  )}

                  <div>
                    <Label htmlFor="notes">Notes (Optional)</Label>
                    <textarea
                      id="notes"
                      {...register('notes')}
                      rows={4}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                      placeholder="Add any notes or instructions for the interview..."
                    />
                  </div>
                </div>
              </Card>
            </div>

            {/* Sidebar */}
            <div className="space-y-6">
              {/* Actions */}
              <Card className="p-6">
                <h3 className="font-semibold mb-4">Actions</h3>
                <div className="space-y-3">
                  <Button
                    type="submit"
                    className="w-full"
                    disabled={scheduleInterviewMutation.isPending}
                  >
                    <Calendar className="w-4 h-4 mr-2" />
                    {scheduleInterviewMutation.isPending ? 'Scheduling...' : 'Schedule Interview'}
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    className="w-full"
                    onClick={() => navigate('/interviews')}
                  >
                    Cancel
                  </Button>
                </div>
              </Card>

              {/* Summary */}
              {watch('candidateId') && watch('jobId') && watch('scheduledAt') && (
                <Card className="p-6 bg-indigo-50 border-indigo-200">
                  <h3 className="font-semibold text-indigo-900 mb-3">Summary</h3>
                  <div className="space-y-2 text-sm text-indigo-800">
                    <div>
                      <span className="font-medium">Candidate:</span>{' '}
                      {candidates.find((c) => c.id === watch('candidateId'))?.name}
                    </div>
                    <div>
                      <span className="font-medium">Position:</span>{' '}
                      {jobs.find((j) => j.id === watch('jobId'))?.title}
                    </div>
                    <div>
                      <span className="font-medium">Type:</span>{' '}
                      {interviewTypes.find((t) => t.value === watch('type'))?.label}
                    </div>
                    <div>
                      <span className="font-medium">Date:</span>{' '}
                      {new Date(watch('scheduledAt')).toLocaleString()}
                    </div>
                    <div>
                      <span className="font-medium">Duration:</span> {watch('duration')} minutes
                    </div>
                  </div>
                </Card>
              )}

              {/* Tips */}
              <Card className="p-6">
                <h3 className="font-semibold mb-3">💡 Tips</h3>
                <ul className="text-sm text-gray-600 space-y-2">
                  <li>• Send calendar invite to all participants</li>
                  <li>• Test video link before the interview</li>
                  <li>• Share job description with candidate</li>
                  <li>• Prepare interview questions in advance</li>
                  <li>• Allow buffer time between interviews</li>
                </ul>
              </Card>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

export default InterviewScheduler;


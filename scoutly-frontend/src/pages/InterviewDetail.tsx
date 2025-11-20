import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Calendar, Video, Clock, User, Star, Edit } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar } from '@/components/ui/avatar';

const InterviewDetail: React.FC = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [showFeedbackForm, setShowFeedbackForm] = useState(false);

  // Mock data
  const interview = {
    id,
    candidate: {
      id: '1',
      name: 'John Doe',
      email: 'john@example.com',
      phone: '+1 (555) 123-4567',
      avatar: null,
      currentRole: 'Senior React Developer',
    },
    job: {
      id: '1',
      title: 'Senior Full-Stack Developer',
    },
    type: 'VIDEO',
    status: 'SCHEDULED',
    scheduledAt: '2025-11-15T14:00:00Z',
    duration: 60,
    meetingLink: 'https://meet.google.com/abc-defg-hij',
    interviewer: 'Sarah Johnson',
    createdAt: '2025-11-10T10:00:00Z',
    notes: 'Focus on React expertise and system design skills.',
    feedback: null,
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <div className="mb-6">
          <Button variant="ghost" onClick={() => navigate('/interviews')} className="mb-4">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Interviews
          </Button>
          
          <div className="flex items-start justify-between">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <h1 className="text-3xl font-bold text-gray-900">Interview Details</h1>
                <Badge
                  variant={
                    interview.status === 'COMPLETED' ? 'default' :
                    interview.status === 'CANCELLED' ? 'destructive' : 'secondary'
                  }
                >
                  {interview.status}
                </Badge>
              </div>
              <p className="text-gray-600">{interview.job.title}</p>
            </div>

            <div className="flex gap-2">
              <Button variant="outline" onClick={() => navigate(`/interviews/schedule`)}>
                <Edit className="w-4 h-4 mr-2" />
                Reschedule
              </Button>
              {interview.status === 'SCHEDULED' && interview.meetingLink && (
                <Button onClick={() => window.open(interview.meetingLink, '_blank')}>
                  <Video className="w-4 h-4 mr-2" />
                  Join Meeting
                </Button>
              )}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            {/* Interview Info */}
            <Card className="p-6">
              <h2 className="text-xl font-semibold mb-4">Interview Information</h2>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="flex items-start gap-3">
                  <Calendar className="w-5 h-5 text-gray-400 mt-0.5" />
                  <div>
                    <div className="text-sm text-gray-600">Date & Time</div>
                    <div className="font-medium">
                      {new Date(interview.scheduledAt).toLocaleDateString('en-US', {
                        weekday: 'long',
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric',
                      })}
                    </div>
                    <div className="text-gray-600">
                      {new Date(interview.scheduledAt).toLocaleTimeString('en-US', {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </div>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Clock className="w-5 h-5 text-gray-400 mt-0.5" />
                  <div>
                    <div className="text-sm text-gray-600">Duration</div>
                    <div className="font-medium">{interview.duration} minutes</div>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Video className="w-5 h-5 text-gray-400 mt-0.5" />
                  <div>
                    <div className="text-sm text-gray-600">Type</div>
                    <div className="font-medium">{interview.type.replace('_', ' ')}</div>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <User className="w-5 h-5 text-gray-400 mt-0.5" />
                  <div>
                    <div className="text-sm text-gray-600">Interviewer</div>
                    <div className="font-medium">{interview.interviewer}</div>
                  </div>
                </div>
              </div>

              {interview.meetingLink && (
                <div className="mt-4 p-4 bg-indigo-50 rounded-lg border border-indigo-200">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="font-medium text-indigo-900">Meeting Link</div>
                      <div className="text-sm text-indigo-700 truncate">{interview.meetingLink}</div>
                    </div>
                    <Button
                      size="sm"
                      onClick={() => {
                        navigator.clipboard.writeText(interview.meetingLink!);
                      }}
                    >
                      Copy Link
                    </Button>
                  </div>
                </div>
              )}

              {interview.notes && (
                <div className="mt-4">
                  <div className="text-sm font-medium text-gray-700 mb-2">Notes</div>
                  <div className="p-4 bg-gray-50 rounded-lg text-gray-700">{interview.notes}</div>
                </div>
              )}
            </Card>

            {/* Feedback Section */}
            <Card className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-semibold">Interview Feedback</h2>
                {!showFeedbackForm && !interview.feedback && (
                  <Button onClick={() => setShowFeedbackForm(true)}>
                    Submit Feedback
                  </Button>
                )}
              </div>

              {showFeedbackForm ? (
                <form className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">Rating</label>
                    <div className="flex gap-2">
                      {[1, 2, 3, 4, 5].map((rating) => (
                        <button
                          key={rating}
                          type="button"
                          className="p-2 hover:bg-gray-100 rounded"
                        >
                          <Star className="w-6 h-6 text-gray-400 hover:text-yellow-500" />
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2">Decision</label>
                    <select className="w-full px-3 py-2 border border-gray-300 rounded-lg">
                      <option>Strong Yes</option>
                      <option>Yes</option>
                      <option>Maybe</option>
                      <option>No</option>
                      <option>Strong No</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2">Feedback</label>
                    <textarea
                      rows={6}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                      placeholder="Share your thoughts on the candidate's performance..."
                    />
                  </div>

                  <div className="flex gap-2">
                    <Button type="submit">Submit Feedback</Button>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setShowFeedbackForm(false)}
                    >
                      Cancel
                    </Button>
                  </div>
                </form>
              ) : interview.feedback ? (
                <div className="space-y-4">
                  <div className="flex items-center gap-2">
                    <span className="font-medium">Rating:</span>
                    <div className="flex">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <Star
                          key={star}
                          className={`w-5 h-5 ${
                            star <= 4 ? 'text-yellow-500 fill-yellow-500' : 'text-gray-300'
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                  <div>
                    <span className="font-medium">Decision:</span> Strong Yes
                  </div>
                  <div className="p-4 bg-gray-50 rounded-lg">
                    Great candidate with strong technical skills...
                  </div>
                </div>
              ) : (
                <div className="text-center py-8 text-gray-500">
                  No feedback submitted yet
                </div>
              )}
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Candidate Info */}
            <Card className="p-6">
              <h3 className="font-semibold mb-4">Candidate</h3>
              <div className="flex items-start gap-3 mb-4">
                <Avatar className="w-12 h-12">
                  <div className="w-full h-full bg-indigo-600 flex items-center justify-center text-white font-semibold">
                    {interview.candidate.name.charAt(0)}
                  </div>
                </Avatar>
                <div>
                  <div className="font-medium">{interview.candidate.name}</div>
                  <div className="text-sm text-gray-600">{interview.candidate.currentRole}</div>
                </div>
              </div>
              <div className="space-y-2 text-sm">
                <div className="text-gray-600">{interview.candidate.email}</div>
                <div className="text-gray-600">{interview.candidate.phone}</div>
              </div>
              <Button
                variant="outline"
                className="w-full mt-4"
                onClick={() => navigate(`/candidates/${interview.candidate.id}`)}
              >
                View Profile
              </Button>
            </Card>

            {/* Actions */}
            <Card className="p-6">
              <h3 className="font-semibold mb-4">Actions</h3>
              <div className="space-y-2">
                <Button variant="outline" className="w-full">
                  Send Reminder
                </Button>
                <Button variant="outline" className="w-full">
                  Download iCal
                </Button>
                <Button variant="destructive" className="w-full">
                  Cancel Interview
                </Button>
              </div>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default InterviewDetail;


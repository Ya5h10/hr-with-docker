import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Download, Phone } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

const AICallDetail: React.FC = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const call = {
    id,
    candidate: {
      id: '1',
      name: 'John Doe',
      phone: '+1 (555) 123-4567',
    },
    purpose: 'SCREENING',
    status: 'COMPLETED',
    duration: 420, // seconds
    aiScore: 85,
    sentiment: 'POSITIVE',
    scheduledAt: '2025-11-10T10:00:00Z',
    completedAt: '2025-11-10T10:07:00Z',
    transcript: [
      { speaker: 'AI', text: 'Hi John, I\'m calling on behalf of TechCorp regarding your application for the Senior Developer position. Do you have a few minutes to chat?', timestamp: 0 },
      { speaker: 'Candidate', text: 'Yes, absolutely! I\'ve been looking forward to hearing from you.', timestamp: 5 },
      { speaker: 'AI', text: 'Great! Can you tell me about your experience with React?', timestamp: 10 },
      { speaker: 'Candidate', text: 'I have over 5 years of experience with React, working on both small and large-scale applications...', timestamp: 15 },
    ],
    scores: {
      communication: 90,
      technical: 80,
      enthusiasm: 92,
      overall: 85,
    },
    keyPoints: [
      '5+ years React experience',
      'Led team of 4 developers',
      'Experience with TypeScript',
      'Available immediately',
    ],
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        <Button variant="ghost" onClick={() => navigate('/calls')} className="mb-4">
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to AI Calls
        </Button>

        <div className="flex items-start justify-between mb-6">
          <div>
            <h1 className="text-3xl font-bold">AI Call with {call.candidate.name}</h1>
            <div className="flex items-center gap-3 mt-2">
              <Badge variant="default">{call.status}</Badge>
              <Badge variant="outline">{call.purpose}</Badge>
              <span className="text-sm text-gray-600">
                {new Date(call.completedAt).toLocaleString()}
              </span>
            </div>
          </div>

          <div className="flex gap-2">
            <Button variant="outline">
              <Download className="w-4 h-4 mr-2" />
              Download
            </Button>
            <Button onClick={() => navigate('/calls/schedule')}>
              <Phone className="w-4 h-4 mr-2" />
              Schedule Follow-up
            </Button>
          </div>
        </div>

        {/* Score Cards */}
        <div className="grid grid-cols-4 gap-4 mb-6">
          <Card className="p-4">
            <div className="text-sm text-gray-600 mb-1">Overall Score</div>
            <div className="text-3xl font-bold text-indigo-600">{call.scores.overall}</div>
            <div className="text-xs text-gray-500">AI Assessment</div>
          </Card>
          <Card className="p-4">
            <div className="text-sm text-gray-600 mb-1">Communication</div>
            <div className="text-3xl font-bold text-blue-600">{call.scores.communication}</div>
          </Card>
          <Card className="p-4">
            <div className="text-sm text-gray-600 mb-1">Technical</div>
            <div className="text-3xl font-bold text-purple-600">{call.scores.technical}</div>
          </Card>
          <Card className="p-4">
            <div className="text-sm text-gray-600 mb-1">Enthusiasm</div>
            <div className="text-3xl font-bold text-green-600">{call.scores.enthusiasm}</div>
          </Card>
        </div>

        <div className="grid grid-cols-3 gap-6">
          <div className="col-span-2">
            <Card className="p-6">
              <Tabs defaultValue="transcript">
                <TabsList>
                  <TabsTrigger value="transcript">Transcript</TabsTrigger>
                  <TabsTrigger value="analysis">AI Analysis</TabsTrigger>
                </TabsList>

                <TabsContent value="transcript" className="mt-4">
                  <div className="space-y-4 max-h-[600px] overflow-y-auto">
                    {call.transcript.map((item, index) => (
                      <div key={index} className="flex gap-4">
                        <div className="flex-shrink-0 text-sm text-gray-500 w-16">
                          {Math.floor(item.timestamp / 60)}:{(item.timestamp % 60).toString().padStart(2, '0')}
                        </div>
                        <div>
                          <div className="font-semibold text-sm mb-1">
                            {item.speaker}
                          </div>
                          <div className="text-gray-700">{item.text}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </TabsContent>

                <TabsContent value="analysis" className="mt-4">
                  <div className="space-y-6">
                    <div>
                      <h3 className="font-semibold mb-3">Key Points</h3>
                      <ul className="space-y-2">
                        {call.keyPoints.map((point, index) => (
                          <li key={index} className="flex items-start gap-2">
                            <span className="text-green-600">✓</span>
                            <span>{point}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div>
                      <h3 className="font-semibold mb-3">Sentiment Analysis</h3>
                      <div className="flex items-center gap-2">
                        <Badge variant="default">{call.sentiment}</Badge>
                        <div className="text-sm text-gray-600">
                          The candidate showed positive engagement throughout the call
                        </div>
                      </div>
                    </div>

                    <div>
                      <h3 className="font-semibold mb-3">Recommendation</h3>
                      <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
                        <div className="font-medium text-green-900">✓ Recommend for Next Round</div>
                        <div className="text-sm text-green-700 mt-1">
                          Candidate demonstrates strong technical skills and excellent communication. Proceed to technical interview.
                        </div>
                      </div>
                    </div>
                  </div>
                </TabsContent>
              </Tabs>
            </Card>
          </div>

          <div className="space-y-6">
            <Card className="p-6">
              <h3 className="font-semibold mb-4">Call Info</h3>
              <div className="space-y-3 text-sm">
                <div>
                  <div className="text-gray-600">Duration</div>
                  <div className="font-medium">
                    {Math.floor(call.duration / 60)}m {call.duration % 60}s
                  </div>
                </div>
                <div>
                  <div className="text-gray-600">Purpose</div>
                  <div className="font-medium">{call.purpose}</div>
                </div>
                <div>
                  <div className="text-gray-600">Candidate</div>
                  <div className="font-medium">{call.candidate.name}</div>
                  <div className="text-gray-600">{call.candidate.phone}</div>
                </div>
              </div>
            </Card>

            <Card className="p-6">
              <h3 className="font-semibold mb-4">Actions</h3>
              <div className="space-y-2">
                <Button
                  variant="outline"
                  className="w-full"
                  onClick={() => navigate(`/candidates/${call.candidate.id}`)}
                >
                  View Candidate Profile
                </Button>
                <Button variant="outline" className="w-full">
                  Share with Team
                </Button>
              </div>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AICallDetail;


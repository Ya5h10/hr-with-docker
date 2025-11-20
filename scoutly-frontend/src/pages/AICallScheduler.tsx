import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Phone, Calendar } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';

const AICallScheduler: React.FC = () => {
  const navigate = useNavigate();
  const { toast } = useToast();

  const candidates = [
    { id: '1', name: 'John Doe', phone: '+1 (555) 123-4567' },
    { id: '2', name: 'Jane Smith', phone: '+1 (555) 123-4568' },
  ];

  const aiVoices = [
    { id: '1', name: 'Professional Female', language: 'English (US)' },
    { id: '2', name: 'Professional Male', language: 'English (US)' },
    { id: '3', name: 'British Female', language: 'English (UK)' },
  ];

  const callPurposes = ['SCREENING', 'SOURCING', 'INTERVIEW', 'FOLLOW_UP', 'OFFER', 'CUSTOM'];

  const handleSchedule = () => {
    toast({
      title: 'AI Call Scheduled',
      description: 'The AI call has been scheduled successfully.',
    });
    navigate('/calls');
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-4xl mx-auto">
        <Button variant="ghost" onClick={() => navigate('/calls')} className="mb-4">
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to AI Calls
        </Button>

        <h1 className="text-3xl font-bold mb-6">Schedule AI Call</h1>

        <div className="grid grid-cols-3 gap-6">
          <div className="col-span-2 space-y-6">
            <Card className="p-6">
              <h2 className="text-xl font-semibold mb-4">Call Details</h2>
              
              <div className="space-y-4">
                <div>
                  <Label htmlFor="candidate">Candidate *</Label>
                  <select
                    id="candidate"
                    className="w-full px-3 py-2 border rounded-lg"
                  >
                    <option value="">Select candidate</option>
                    {candidates.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name} ({c.phone})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <Label htmlFor="purpose">Call Purpose *</Label>
                  <select id="purpose" className="w-full px-3 py-2 border rounded-lg">
                    {callPurposes.map((purpose) => (
                      <option key={purpose} value={purpose}>
                        {purpose}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <Label htmlFor="voice">AI Voice *</Label>
                  <select id="voice" className="w-full px-3 py-2 border rounded-lg">
                    {aiVoices.map((voice) => (
                      <option key={voice.id} value={voice.id}>
                        {voice.name} - {voice.language}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <Label htmlFor="scheduledAt">Schedule Time *</Label>
                  <Input
                    id="scheduledAt"
                    type="datetime-local"
                    min={new Date().toISOString().slice(0, 16)}
                  />
                </div>

                <div>
                  <Label htmlFor="script">Call Script</Label>
                  <textarea
                    id="script"
                    rows={8}
                    className="w-full px-3 py-2 border rounded-lg"
                    placeholder="Enter the script for the AI to follow..."
                    defaultValue="Hi {{first_name}}, I'm calling on behalf of TechCorp regarding your application for the Senior Developer position..."
                  />
                </div>
              </div>
            </Card>

            <Card className="p-6">
              <h2 className="text-xl font-semibold mb-4">Questions to Ask</h2>
              <div className="space-y-2">
                <Input placeholder="Question 1" defaultValue="What's your experience with React?" />
                <Input placeholder="Question 2" defaultValue="Can you describe a challenging project?" />
                <Input placeholder="Question 3" defaultValue="What's your availability?" />
                <Button variant="outline" size="sm">
                  + Add Question
                </Button>
              </div>
            </Card>
          </div>

          <div className="space-y-6">
            <Card className="p-6">
              <Button className="w-full mb-3" onClick={handleSchedule}>
                <Calendar className="w-4 h-4 mr-2" />
                Schedule Call
              </Button>
              <Button variant="outline" className="w-full" onClick={handleSchedule}>
                <Phone className="w-4 h-4 mr-2" />
                Call Now
              </Button>
            </Card>

            <Card className="p-6 bg-indigo-50 border-indigo-200">
              <h3 className="font-semibold text-indigo-900 mb-2">💡 Tips</h3>
              <ul className="text-sm text-indigo-800 space-y-1">
                <li>• Keep questions clear and concise</li>
                <li>• Test with internal team first</li>
                <li>• Review transcripts promptly</li>
                <li>• Costs 15 credits per call</li>
              </ul>
            </Card>

            <Card className="p-6">
              <h3 className="font-semibold mb-3">Credit Cost</h3>
              <div className="text-3xl font-bold text-indigo-600">15</div>
              <div className="text-sm text-gray-600">credits per call</div>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AICallScheduler;


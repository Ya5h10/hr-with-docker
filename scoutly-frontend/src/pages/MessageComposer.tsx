import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Send, PaperclipIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';

const MessageComposer: React.FC = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [messageType, setMessageType] = useState<'EMAIL' | 'SMS'>('EMAIL');
  const [selectedCandidates, setSelectedCandidates] = useState<string[]>([]);

  const candidates = [
    { id: '1', name: 'John Doe', email: 'john@example.com', phone: '+1234567890' },
    { id: '2', name: 'Jane Smith', email: 'jane@example.com', phone: '+1234567891' },
  ];

  const handleSend = () => {
    toast({
      title: 'Message Sent',
      description: `${messageType} sent to ${selectedCandidates.length} recipient(s)`,
    });
    navigate('/communications');
  };

  const templates = [
    'Interview Invitation',
    'Follow-up',
    'Offer Letter',
    'Rejection (Polite)',
  ];

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-4xl mx-auto">
        <Button variant="ghost" onClick={() => navigate('/communications')} className="mb-4">
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Communications
        </Button>

        <h1 className="text-3xl font-bold mb-6">Compose Message</h1>

        <div className="grid grid-cols-3 gap-6">
          <div className="col-span-2 space-y-6">
            <Card className="p-6">
              <div className="space-y-4">
                <div>
                  <Label>Message Type</Label>
                  <div className="flex gap-2 mt-2">
                    <Button
                      variant={messageType === 'EMAIL' ? 'default' : 'outline'}
                      onClick={() => setMessageType('EMAIL')}
                    >
                      Email
                    </Button>
                    <Button
                      variant={messageType === 'SMS' ? 'default' : 'outline'}
                      onClick={() => setMessageType('SMS')}
                    >
                      SMS
                    </Button>
                  </div>
                </div>

                <div>
                  <Label htmlFor="recipients">Recipients</Label>
                  <select
                    multiple
                    id="recipients"
                    className="w-full px-3 py-2 border rounded-lg"
                    value={selectedCandidates}
                    onChange={(e) =>
                      setSelectedCandidates(
                        Array.from(e.target.selectedOptions, (option) => option.value)
                      )
                    }
                  >
                    {candidates.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name} ({messageType === 'EMAIL' ? c.email : c.phone})
                      </option>
                    ))}
                  </select>
                </div>

                {messageType === 'EMAIL' && (
                  <div>
                    <Label htmlFor="subject">Subject</Label>
                    <Input id="subject" placeholder="Enter subject..." />
                  </div>
                )}

                <div>
                  <Label htmlFor="message">Message</Label>
                  <textarea
                    id="message"
                    rows={10}
                    className="w-full px-3 py-2 border rounded-lg"
                    placeholder="Type your message here..."
                  />
                </div>

                {messageType === 'EMAIL' && (
                  <div>
                    <Button variant="outline" size="sm">
                      <PaperclipIcon className="w-4 h-4 mr-2" />
                      Attach File
                    </Button>
                  </div>
                )}
              </div>
            </Card>
          </div>

          <div className="space-y-6">
            <Card className="p-6">
              <Button className="w-full mb-3" onClick={handleSend}>
                <Send className="w-4 h-4 mr-2" />
                Send Now
              </Button>
              <Button variant="outline" className="w-full">
                Save as Draft
              </Button>
            </Card>

            <Card className="p-6">
              <h3 className="font-semibold mb-3">Templates</h3>
              <div className="space-y-2">
                {templates.map((template) => (
                  <Badge
                    key={template}
                    variant="outline"
                    className="w-full justify-start cursor-pointer hover:bg-gray-100"
                  >
                    {template}
                  </Badge>
                ))}
              </div>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MessageComposer;


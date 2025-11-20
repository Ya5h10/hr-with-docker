import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Send } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Avatar } from '@/components/ui/avatar';
import { Input } from '@/components/ui/input';

const MessageThread: React.FC = () => {
  const { id: _id } = useParams();
  const navigate = useNavigate();

  const thread = {
    candidate: {
      name: 'John Doe',
      email: 'john@example.com',
    },
    messages: [
      {
        id: '1',
        direction: 'OUTBOUND',
        content: 'Hi John, I wanted to reach out about an exciting opportunity...',
        timestamp: '2025-11-10T10:00:00Z',
        sender: 'You',
      },
      {
        id: '2',
        direction: 'INBOUND',
        content: 'Hi! Thanks for reaching out. I would love to hear more about this.',
        timestamp: '2025-11-10T14:30:00Z',
        sender: 'John Doe',
      },
      {
        id: '3',
        direction: 'OUTBOUND',
        content: 'Great! Let me share some details about the role...',
        timestamp: '2025-11-10T15:00:00Z',
        sender: 'You',
      },
    ],
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-4xl mx-auto">
        <Button variant="ghost" onClick={() => navigate('/communications')} className="mb-4">
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Communications
        </Button>

        <Card>
          {/* Header */}
          <div className="p-4 border-b">
            <div className="flex items-center gap-3">
              <Avatar className="w-10 h-10">
                <div className="w-full h-full bg-indigo-600 flex items-center justify-center text-white font-semibold">
                  {thread.candidate.name.charAt(0)}
                </div>
              </Avatar>
              <div>
                <div className="font-semibold">{thread.candidate.name}</div>
                <div className="text-sm text-gray-600">{thread.candidate.email}</div>
              </div>
            </div>
          </div>

          {/* Messages */}
          <div className="p-6 space-y-4 min-h-[500px] max-h-[600px] overflow-y-auto">
            {thread.messages.map((message) => (
              <div
                key={message.id}
                className={`flex ${message.direction === 'OUTBOUND' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[70%] rounded-lg p-4 ${
                    message.direction === 'OUTBOUND'
                      ? 'bg-indigo-600 text-white'
                      : 'bg-gray-100 text-gray-900'
                  }`}
                >
                  <div className="text-sm mb-1">{message.content}</div>
                  <div
                    className={`text-xs ${
                      message.direction === 'OUTBOUND' ? 'text-indigo-200' : 'text-gray-500'
                    }`}
                  >
                    {new Date(message.timestamp).toLocaleTimeString()} •{' '}
                    {message.sender}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Reply Input */}
          <div className="p-4 border-t">
            <div className="flex gap-2">
              <Input placeholder="Type your message..." />
              <Button>
                <Send className="w-4 h-4 mr-2" />
                Send
              </Button>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default MessageThread;


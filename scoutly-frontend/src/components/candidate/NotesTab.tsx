import React, { useState } from 'react';
import { MessageSquare, Pin, Edit, Trash2, Send } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { CanAccess } from '@/components/shared/CanAccess';
import { Permission } from '@/types/permissions';
import { useAuth } from '@/hooks/useAuth';

interface NotesTabProps {
  candidateId: string;
}

export const NotesTab: React.FC<NotesTabProps> = ({ candidateId: _candidateId }) => {
  const [newNote, setNewNote] = useState('');
  const { user: _user } = useAuth();

  // Mock notes
  const notes = [
    {
      id: '1',
      content: 'Great communication skills during the phone screen. Very enthusiastic about the role and the company culture.',
      user_name: 'John Recruiter',
      user_avatar: 'https://i.pravatar.cc/150?img=12',
      pinned: true,
      created_at: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    },
    {
      id: '2',
      content: 'Technical skills are strong. Has experience with our exact tech stack (React, TypeScript, Node.js). Ready for technical interview.',
      user_name: 'Sarah Admin',
      user_avatar: 'https://i.pravatar.cc/150?img=5',
      pinned: false,
      created_at: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
    },
    {
      id: '3',
      content: 'Candidate is currently serving 2-week notice period. Available to start on Dec 1st.',
      user_name: 'John Recruiter',
      user_avatar: 'https://i.pravatar.cc/150?img=12',
      pinned: false,
      created_at: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
    },
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNote.trim()) return;
    // Add note logic here
    console.log('Adding note:', newNote);
    setNewNote('');
  };

  return (
    <div className="max-w-3xl space-y-6">
      {/* Add Note Form */}
      <CanAccess permission={Permission.CANDIDATE_EDIT}>
        <div className="bg-card border rounded-lg p-4">
          <form onSubmit={handleSubmit} className="space-y-3">
            <textarea
              value={newNote}
              onChange={(e) => setNewNote(e.target.value)}
              placeholder="Add a note about this candidate..."
              rows={4}
              className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent resize-none"
            />
            <div className="flex items-center justify-between">
              <p className="text-xs text-muted-foreground">
                Notes are visible to all team members with access to this candidate
              </p>
              <button
                type="submit"
                disabled={!newNote.trim()}
                className="flex items-center gap-2 px-4 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded-lg text-sm disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Send className="h-4 w-4" />
                Add Note
              </button>
            </div>
          </form>
        </div>
      </CanAccess>

      {/* Notes List */}
      <div className="space-y-3">
        <h3 className="text-lg font-semibold">
          Notes ({notes.length})
        </h3>

        {notes.map((note) => (
          <div
            key={note.id}
            className={`bg-card border rounded-lg p-4 ${
              note.pinned ? 'border-primary-500 bg-primary-50/50 dark:bg-primary-900/10' : ''
            }`}
          >
            {/* Header */}
            <div className="flex items-start justify-between gap-4 mb-3">
              <div className="flex items-center gap-3">
                {note.user_avatar ? (
                  <img
                    src={note.user_avatar}
                    alt={note.user_name}
                    className="h-8 w-8 rounded-full"
                  />
                ) : (
                  <div className="h-8 w-8 rounded-full bg-primary-100 dark:bg-primary-900 flex items-center justify-center">
                    <span className="text-sm font-medium text-primary-600">
                      {note.user_name[0]}
                    </span>
                  </div>
                )}
                <div>
                  <p className="font-medium text-sm">{note.user_name}</p>
                  <p className="text-xs text-muted-foreground">
                    {formatDistanceToNow(new Date(note.created_at), { addSuffix: true })}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1">
                {note.pinned && (
                  <div className="px-2 py-1 bg-primary-100 dark:bg-primary-900/20 text-primary-700 dark:text-primary-300 rounded text-xs font-medium flex items-center gap-1">
                    <Pin className="h-3 w-3" />
                    Pinned
                  </div>
                )}
                
                <CanAccess permission={Permission.CANDIDATE_EDIT}>
                  <button className="p-1.5 hover:bg-accent rounded">
                    <Edit className="h-4 w-4" />
                  </button>
                  <button className="p-1.5 hover:bg-danger-50 dark:hover:bg-danger-900/20 rounded text-danger-600">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </CanAccess>
              </div>
            </div>

            {/* Content */}
            <p className="text-sm text-foreground">{note.content}</p>
          </div>
        ))}
      </div>

      {notes.length === 0 && (
        <div className="text-center py-12 text-muted-foreground">
          <MessageSquare className="h-16 w-16 mx-auto mb-4 opacity-50" />
          <p>No notes yet</p>
          <p className="text-sm mt-1">Add the first note about this candidate</p>
        </div>
      )}
    </div>
  );
};


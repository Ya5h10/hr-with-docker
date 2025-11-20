import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Mail,
  Phone,
  MapPin,
  Briefcase,
  MoreVertical,
  Eye,
  Edit,
  Trash2,
  MessageSquare,
  Calendar,
} from 'lucide-react';
import { Candidate } from '@/types';
import { CanAccess } from '@/components/shared/CanAccess';
import { Permission } from '@/types/permissions';
import { formatDistanceToNow } from 'date-fns';

interface CandidateCardProps {
  candidate: Candidate;
}

export const CandidateCard: React.FC<CandidateCardProps> = ({ candidate }) => {
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  // Get score color
  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-success-600 bg-success-100 dark:bg-success-900/20';
    if (score >= 60) return 'text-warning-600 bg-warning-100 dark:bg-warning-900/20';
    return 'text-danger-600 bg-danger-100 dark:bg-danger-900/20';
  };

  // Get source badge
  const sourceBadge = candidate.source === 'SOURCED' ? (
    <span className="px-2 py-0.5 bg-primary-100 dark:bg-primary-900/20 text-primary-700 dark:text-primary-300 rounded text-xs font-medium">
      Sourced
    </span>
  ) : (
    <span className="px-2 py-0.5 bg-blue-100 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300 rounded text-xs font-medium">
      Applied
    </span>
  );

  return (
    <div
      className="bg-card border rounded-lg p-4 hover:shadow-md transition-all cursor-pointer group"
      onClick={() => navigate(`/candidates/${candidate.id}`)}
    >
      {/* Header */}
      <div className="flex items-start gap-3 mb-3">
        {/* Avatar */}
        <img
          src={candidate.avatar_url || 'https://i.pravatar.cc/150'}
          alt={candidate.name}
          className="h-12 w-12 rounded-full object-cover"
        />

        <div className="flex-1 min-w-0">
          <h3 className="font-semibold truncate">{candidate.name}</h3>
          <p className="text-xs text-muted-foreground truncate">
            {candidate.current_role}
          </p>
          {candidate.current_company && (
            <p className="text-xs text-muted-foreground truncate">
              {candidate.current_company}
            </p>
          )}
        </div>

        {/* Score Badge */}
        <div className={`px-2 py-1 rounded font-semibold text-sm ${getScoreColor(candidate.match_score)}`}>
          {candidate.match_score}%
        </div>
      </div>

      {/* Quick Info */}
      <div className="space-y-2 mb-3">
        {candidate.location && (
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <MapPin className="h-3 w-3" />
            <span className="truncate">{candidate.location}</span>
          </div>
        )}
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <Briefcase className="h-3 w-3" />
          <span>{candidate.experience_years} years exp</span>
        </div>
      </div>

      {/* Skills (Top 3) */}
      {candidate.skills.length > 0 && (
        <div className="flex flex-wrap gap-1.5 mb-3">
          {candidate.skills.slice(0, 3).map((skill, idx) => (
            <span
              key={idx}
              className="px-2 py-0.5 bg-accent rounded text-xs"
            >
              {skill.name}
            </span>
          ))}
          {candidate.skills.length > 3 && (
            <span className="px-2 py-0.5 bg-accent rounded text-xs text-muted-foreground">
              +{candidate.skills.length - 3} more
            </span>
          )}
        </div>
      )}

      {/* Footer */}
      <div className="flex items-center justify-between pt-3 border-t">
        <div className="flex items-center gap-2">
          {sourceBadge}
          <span className="text-xs text-muted-foreground">
            {formatDistanceToNow(new Date(candidate.created_at), { addSuffix: true })}
          </span>
        </div>

        {/* Quick Actions */}
        <div
          className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity"
          onClick={(e) => e.stopPropagation()}
        >
          <button
            onClick={() => window.open(`mailto:${candidate.email}`)}
            className="p-1.5 hover:bg-accent rounded"
            title="Send Email"
          >
            <Mail className="h-4 w-4" />
          </button>
          {candidate.phone && (
            <button
              onClick={() => window.open(`tel:${candidate.phone}`)}
              className="p-1.5 hover:bg-accent rounded"
              title="Call"
            >
              <Phone className="h-4 w-4" />
            </button>
          )}

          <div className="relative">
            <button
              onClick={() => setMenuOpen(!menuOpen)}
              className="p-1.5 hover:bg-accent rounded"
              title="More Actions"
            >
              <MoreVertical className="h-4 w-4" />
            </button>

            {menuOpen && (
              <div className="absolute right-0 bottom-full mb-1 w-48 bg-card border rounded-lg shadow-lg py-1 z-50">
                <button
                  onClick={() => navigate(`/candidates/${candidate.id}`)}
                  className="w-full flex items-center gap-2 px-3 py-2 text-sm hover:bg-accent"
                >
                  <Eye className="h-4 w-4" />
                  View Profile
                </button>
                <CanAccess permission={Permission.CANDIDATE_EDIT}>
                  <button className="w-full flex items-center gap-2 px-3 py-2 text-sm hover:bg-accent">
                    <Edit className="h-4 w-4" />
                    Edit
                  </button>
                </CanAccess>
                <button className="w-full flex items-center gap-2 px-3 py-2 text-sm hover:bg-accent">
                  <MessageSquare className="h-4 w-4" />
                  Add Note
                </button>
                <button className="w-full flex items-center gap-2 px-3 py-2 text-sm hover:bg-accent">
                  <Calendar className="h-4 w-4" />
                  Schedule Interview
                </button>
                <CanAccess permission={Permission.CANDIDATE_DELETE}>
                  <button className="w-full flex items-center gap-2 px-3 py-2 text-sm text-danger-600 hover:bg-danger-50 dark:hover:bg-danger-900/20">
                    <Trash2 className="h-4 w-4" />
                    Delete
                  </button>
                </CanAccess>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};


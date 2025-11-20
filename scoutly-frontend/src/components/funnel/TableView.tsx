import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Mail,
  Phone,
  ChevronDown,
  ChevronUp,
  MoreVertical,
} from 'lucide-react';
import { Candidate } from '@/types';
import { formatDistanceToNow } from 'date-fns';

interface TableViewProps {
  candidates: Candidate[];
  onStageChange: (candidateId: string, newStage: string) => void;
}

type SortField = 'name' | 'match_score' | 'stage' | 'created_at' | 'experience_years';
type SortOrder = 'asc' | 'desc';

const stages = ['new', 'screening', 'interview', 'technical', 'offer', 'hired', 'rejected'];

export const TableView: React.FC<TableViewProps> = ({ candidates, onStageChange: _onStageChange }) => {
  const navigate = useNavigate();
  const [sortField, setSortField] = useState<SortField>('created_at');
  const [sortOrder, setSortOrder] = useState<SortOrder>('desc');
  const [selectedCandidates, setSelectedCandidates] = useState<Set<string>>(new Set());

  // Sorting logic
  const sortedCandidates = [...candidates].sort((a, b) => {
    let comparison = 0;

    switch (sortField) {
      case 'name':
        comparison = a.name.localeCompare(b.name);
        break;
      case 'match_score':
        comparison = a.match_score - b.match_score;
        break;
      case 'stage':
        comparison = stages.indexOf(a.stage) - stages.indexOf(b.stage);
        break;
      case 'experience_years':
        comparison = (a.experience_years || 0) - (b.experience_years || 0);
        break;
      case 'created_at':
        comparison = new Date(a.created_at).getTime() - new Date(b.created_at).getTime();
        break;
    }

    return sortOrder === 'asc' ? comparison : -comparison;
  });

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortOrder('asc');
    }
  };

  const handleSelectAll = () => {
    if (selectedCandidates.size === candidates.length) {
      setSelectedCandidates(new Set());
    } else {
      setSelectedCandidates(new Set(candidates.map((c) => c.id)));
    }
  };

  const handleSelectCandidate = (id: string) => {
    const newSelected = new Set(selectedCandidates);
    if (newSelected.has(id)) {
      newSelected.delete(id);
    } else {
      newSelected.add(id);
    }
    setSelectedCandidates(newSelected);
  };

  const SortIcon: React.FC<{ field: SortField }> = ({ field }) => {
    if (sortField !== field) return null;
    return sortOrder === 'asc' ? (
      <ChevronUp className="h-4 w-4" />
    ) : (
      <ChevronDown className="h-4 w-4" />
    );
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-success-600 bg-success-100 dark:bg-success-900/20';
    if (score >= 60) return 'text-warning-600 bg-warning-100 dark:bg-warning-900/20';
    return 'text-danger-600 bg-danger-100 dark:bg-danger-900/20';
  };

  const getStageColor = (stage: string) => {
    const colors: Record<string, string> = {
      new: 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300',
      screening: 'bg-blue-100 text-blue-700 dark:bg-blue-900/20 dark:text-blue-300',
      interview: 'bg-purple-100 text-purple-700 dark:bg-purple-900/20 dark:text-purple-300',
      technical: 'bg-orange-100 text-orange-700 dark:bg-orange-900/20 dark:text-orange-300',
      offer: 'bg-success-100 text-success-700 dark:bg-success-900/20 dark:text-success-300',
      hired: 'bg-success-100 text-success-700 dark:bg-success-900/20 dark:text-success-300',
      rejected: 'bg-danger-100 text-danger-700 dark:bg-danger-900/20 dark:text-danger-300',
    };
    return colors[stage.toLowerCase()] || colors.new;
  };

  return (
    <div className="bg-card border rounded-lg overflow-hidden">
      {/* Bulk Actions Bar */}
      {selectedCandidates.size > 0 && (
        <div className="bg-primary-50 dark:bg-primary-900/20 border-b px-4 py-3 flex items-center justify-between">
          <span className="text-sm font-medium">
            {selectedCandidates.size} candidate(s) selected
          </span>
          <div className="flex items-center gap-2">
            <button className="px-3 py-1.5 bg-primary-600 hover:bg-primary-700 text-white rounded text-sm">
              Send Email
            </button>
            <button className="px-3 py-1.5 border hover:bg-accent rounded text-sm">
              Move Stage
            </button>
            <button className="px-3 py-1.5 border hover:bg-accent rounded text-sm">
              Delete
            </button>
          </div>
        </div>
      )}

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-accent">
            <tr>
              <th className="px-4 py-3 text-left">
                <input
                  type="checkbox"
                  checked={selectedCandidates.size === candidates.length}
                  onChange={handleSelectAll}
                  className="rounded"
                />
              </th>
              <th
                className="px-4 py-3 text-left cursor-pointer hover:bg-accent/80"
                onClick={() => handleSort('name')}
              >
                <div className="flex items-center gap-2">
                  Candidate
                  <SortIcon field="name" />
                </div>
              </th>
              <th className="px-4 py-3 text-left">Contact</th>
              <th
                className="px-4 py-3 text-left cursor-pointer hover:bg-accent/80"
                onClick={() => handleSort('match_score')}
              >
                <div className="flex items-center gap-2">
                  Score
                  <SortIcon field="match_score" />
                </div>
              </th>
              <th
                className="px-4 py-3 text-left cursor-pointer hover:bg-accent/80"
                onClick={() => handleSort('stage')}
              >
                <div className="flex items-center gap-2">
                  Stage
                  <SortIcon field="stage" />
                </div>
              </th>
              <th className="px-4 py-3 text-left">Skills</th>
              <th
                className="px-4 py-3 text-left cursor-pointer hover:bg-accent/80"
                onClick={() => handleSort('experience_years')}
              >
                <div className="flex items-center gap-2">
                  Experience
                  <SortIcon field="experience_years" />
                </div>
              </th>
              <th
                className="px-4 py-3 text-left cursor-pointer hover:bg-accent/80"
                onClick={() => handleSort('created_at')}
              >
                <div className="flex items-center gap-2">
                  Applied
                  <SortIcon field="created_at" />
                </div>
              </th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {sortedCandidates.map((candidate) => (
              <tr
                key={candidate.id}
                className="border-t hover:bg-accent/50 cursor-pointer"
                onClick={() => navigate(`/candidates/${candidate.id}`)}
              >
                <td className="px-4 py-3" onClick={(e) => e.stopPropagation()}>
                  <input
                    type="checkbox"
                    checked={selectedCandidates.has(candidate.id)}
                    onChange={() => handleSelectCandidate(candidate.id)}
                    className="rounded"
                  />
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <img
                      src={candidate.avatar_url || 'https://i.pravatar.cc/150'}
                      alt={candidate.name}
                      className="h-10 w-10 rounded-full"
                    />
                    <div>
                      <p className="font-medium">{candidate.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {candidate.current_role}
                      </p>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3">
                  <div className="flex flex-col gap-1">
                    <a
                      href={`mailto:${candidate.email}`}
                      className="flex items-center gap-1.5 text-sm hover:text-primary-600"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <Mail className="h-3.5 w-3.5" />
                      {candidate.email}
                    </a>
                    {candidate.phone && (
                      <a
                        href={`tel:${candidate.phone}`}
                        className="flex items-center gap-1.5 text-sm hover:text-primary-600"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <Phone className="h-3.5 w-3.5" />
                        {candidate.phone}
                      </a>
                    )}
                  </div>
                </td>
                <td className="px-4 py-3">
                  <span className={`px-3 py-1 rounded-full font-semibold text-sm ${getScoreColor(candidate.match_score)}`}>
                    {candidate.match_score}%
                  </span>
                </td>
                <td className="px-4 py-3">
                  <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStageColor(candidate.stage)}`}>
                    {candidate.stage}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <div className="flex flex-wrap gap-1">
                    {candidate.skills.slice(0, 2).map((skill, idx) => (
                      <span key={idx} className="px-2 py-0.5 bg-accent rounded text-xs">
                        {skill.name}
                      </span>
                    ))}
                    {candidate.skills.length > 2 && (
                      <span className="px-2 py-0.5 bg-accent rounded text-xs text-muted-foreground">
                        +{candidate.skills.length - 2}
                      </span>
                    )}
                  </div>
                </td>
                <td className="px-4 py-3 text-sm">
                  {candidate.experience_years} years
                </td>
                <td className="px-4 py-3 text-sm text-muted-foreground">
                  {formatDistanceToNow(new Date(candidate.created_at), { addSuffix: true })}
                </td>
                <td className="px-4 py-3 text-right" onClick={(e) => e.stopPropagation()}>
                  <button className="p-2 hover:bg-accent rounded">
                    <MoreVertical className="h-4 w-4" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {candidates.length === 0 && (
        <div className="text-center py-12 text-muted-foreground">
          <p>No candidates found</p>
        </div>
      )}
    </div>
  );
};


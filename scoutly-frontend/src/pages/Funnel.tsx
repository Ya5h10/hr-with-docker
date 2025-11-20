import React, { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { LayoutGrid, Table as TableIcon, Filter, Download, Plus, Search } from 'lucide-react';
import { KanbanView } from '@/components/funnel/KanbanView';
import { TableView } from '@/components/funnel/TableView';
import { FunnelFilters } from '@/components/funnel/FunnelFilters';
import { FunnelStats } from '@/components/funnel/FunnelStats';
import { CanAccess } from '@/components/shared/CanAccess';
import { Permission } from '@/types/permissions';
import { Candidate } from '@/types';

// Mock data - in production, fetch from API
const mockCandidates: Candidate[] = [
  {
    id: '1',
    name: 'Sarah Johnson',
    email: 'sarah@email.com',
    phone: '+1 555-0101',
    current_role: 'Senior Frontend Developer',
    current_company: 'TechCorp Inc.',
    location: 'San Francisco, CA',
    experience_years: 8,
    skills: [
      { name: 'React', level: 95, category: 'technical', endorsed: true },
      { name: 'TypeScript', level: 90, category: 'technical', endorsed: true },
    ],
    match_score: 92,
    stage: 'screening',
    job_id: 'job-1',
    job_title: 'Senior Full-Stack Developer',
    source: 'SOURCED',
    avatar_url: 'https://i.pravatar.cc/150?img=5',
    education: [],
    experience: [],
    certifications: [],
    languages: [],
    created_at: '2024-11-01T10:00:00Z',
    updated_at: '2024-11-10T15:30:00Z',
  },
  {
    id: '2',
    name: 'Michael Chen',
    email: 'michael@email.com',
    current_role: 'Full Stack Developer',
    current_company: 'StartupXYZ',
    location: 'New York, NY',
    experience_years: 5,
    skills: [
      { name: 'Node.js', level: 88, category: 'technical', endorsed: true },
      { name: 'React', level: 85, category: 'technical', endorsed: false },
    ],
    match_score: 85,
    stage: 'interview',
    job_id: 'job-1',
    job_title: 'Senior Full-Stack Developer',
    source: 'APPLIED',
    avatar_url: 'https://i.pravatar.cc/150?img=12',
    education: [],
    experience: [],
    certifications: [],
    languages: [],
    created_at: '2024-10-28T14:20:00Z',
    updated_at: '2024-11-09T11:15:00Z',
  },
  {
    id: '3',
    name: 'Emily Rodriguez',
    email: 'emily@email.com',
    current_role: 'Software Engineer',
    current_company: 'Digital Agency',
    location: 'Austin, TX',
    experience_years: 6,
    skills: [
      { name: 'React', level: 90, category: 'technical', endorsed: true },
      { name: 'Python', level: 82, category: 'technical', endorsed: false },
    ],
    match_score: 88,
    stage: 'new',
    job_id: 'job-1',
    job_title: 'Senior Full-Stack Developer',
    source: 'SOURCED',
    avatar_url: 'https://i.pravatar.cc/150?img=9',
    education: [],
    experience: [],
    certifications: [],
    languages: [],
    created_at: '2024-11-05T09:30:00Z',
    updated_at: '2024-11-10T10:45:00Z',
  },
  {
    id: '4',
    name: 'David Park',
    email: 'david@email.com',
    current_role: 'Backend Developer',
    location: 'Seattle, WA',
    experience_years: 7,
    skills: [
      { name: 'Node.js', level: 92, category: 'technical', endorsed: true },
      { name: 'AWS', level: 85, category: 'tool', endorsed: true },
    ],
    match_score: 90,
    stage: 'offer',
    job_id: 'job-1',
    job_title: 'Senior Full-Stack Developer',
    source: 'APPLIED',
    avatar_url: 'https://i.pravatar.cc/150?img=15',
    education: [],
    experience: [],
    certifications: [],
    languages: [],
    created_at: '2024-10-20T16:00:00Z',
    updated_at: '2024-11-08T14:20:00Z',
  },
  {
    id: '5',
    name: 'Jessica Taylor',
    email: 'jessica@email.com',
    current_role: 'Frontend Developer',
    location: 'Boston, MA',
    experience_years: 4,
    skills: [
      { name: 'React', level: 87, category: 'technical', endorsed: true },
      { name: 'CSS', level: 90, category: 'technical', endorsed: true },
    ],
    match_score: 78,
    stage: 'new',
    job_id: 'job-1',
    job_title: 'Senior Full-Stack Developer',
    source: 'APPLIED',
    avatar_url: 'https://i.pravatar.cc/150?img=20',
    education: [],
    experience: [],
    certifications: [],
    languages: [],
    created_at: '2024-11-08T11:15:00Z',
    updated_at: '2024-11-10T09:30:00Z',
  },
];

const Funnel: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [view, setView] = useState<'kanban' | 'table'>(
    (searchParams.get('view') as 'kanban' | 'table') || 'kanban'
  );
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [candidates, setCandidates] = useState<Candidate[]>(mockCandidates);

  const handleViewChange = (newView: 'kanban' | 'table') => {
    setView(newView);
    setSearchParams({ view: newView });
  };

  const handleStageChange = async (candidateId: string, newStage: string) => {
    // Optimistic update
    setCandidates((prev) =>
      prev.map((c) => (c.id === candidateId ? { ...c, stage: newStage } : c))
    );

    try {
      // In production, call API to update stage
      // await candidateService.updateStage(candidateId, newStage);
      // toast.success('Candidate moved successfully');
    } catch (error) {
      // Revert on error
      setCandidates((prev) =>
        prev.map((c) => (c.id === candidateId ? { ...c, stage: c.stage } : c))
      );
      console.error('Error updating candidate stage:', error);
      // toast.error('Failed to move candidate');
    }
  };

  const filteredCandidates = candidates.filter((candidate) =>
    searchQuery
      ? candidate.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        candidate.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
        candidate.current_role?.toLowerCase().includes(searchQuery.toLowerCase())
      : true
  );

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="bg-card border-b sticky top-16 z-40">
        <div className="max-w-[1800px] mx-auto px-6 py-4">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-2xl font-bold">Hiring Funnel</h1>
              <p className="text-sm text-muted-foreground">
                Senior Full-Stack Developer • {candidates.length} candidates
              </p>
            </div>

            <div className="flex items-center gap-3">
              {/* Search */}
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search candidates..."
                  className="pl-10 pr-4 py-2 border rounded-lg w-64 focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                />
              </div>

              {/* Filters */}
              <button
                onClick={() => setFiltersOpen(!filtersOpen)}
                className={`flex items-center gap-2 px-4 py-2 border rounded-lg hover:bg-accent ${
                  filtersOpen ? 'bg-accent' : ''
                }`}
              >
                <Filter className="h-4 w-4" />
                Filters
              </button>

              {/* Export */}
              <CanAccess permission={Permission.CANDIDATE_EXPORT}>
                <button className="flex items-center gap-2 px-4 py-2 border rounded-lg hover:bg-accent">
                  <Download className="h-4 w-4" />
                  Export
                </button>
              </CanAccess>

              {/* Add Candidate */}
              <CanAccess permission={Permission.CANDIDATE_CREATE}>
                <button className="flex items-center gap-2 px-4 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded-lg">
                  <Plus className="h-4 w-4" />
                  Add Candidate
                </button>
              </CanAccess>

              {/* View Toggle */}
              <div className="flex items-center border rounded-lg">
                <button
                  onClick={() => handleViewChange('kanban')}
                  className={`p-2 ${
                    view === 'kanban'
                      ? 'bg-primary-100 dark:bg-primary-900/30 text-primary-600'
                      : 'hover:bg-accent'
                  }`}
                  title="Kanban View"
                >
                  <LayoutGrid className="h-4 w-4" />
                </button>
                <button
                  onClick={() => handleViewChange('table')}
                  className={`p-2 ${
                    view === 'table'
                      ? 'bg-primary-100 dark:bg-primary-900/30 text-primary-600'
                      : 'hover:bg-accent'
                  }`}
                  title="Table View"
                >
                  <TableIcon className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Stats */}
          <FunnelStats candidates={filteredCandidates} />
        </div>
      </div>

      {/* Filters Panel */}
      {filtersOpen && (
        <div className="bg-card border-b">
          <div className="max-w-[1800px] mx-auto px-6 py-4">
            <FunnelFilters onClose={() => setFiltersOpen(false)} />
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="max-w-[1800px] mx-auto px-6 py-6">
        {view === 'kanban' ? (
          <KanbanView
            candidates={filteredCandidates}
            onStageChange={handleStageChange}
          />
        ) : (
          <TableView
            candidates={filteredCandidates}
            onStageChange={handleStageChange}
          />
        )}
      </div>
    </div>
  );
};

export default Funnel;


import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Briefcase,
  Users,
  Clock,
  AlertCircle,
  TrendingUp,
  Calendar,
  FileText,
} from 'lucide-react';
import type { ClientDashboardStats, ClientJob } from '@/types';

const ClientPortal: React.FC = () => {
  const navigate = useNavigate();
  const [selectedJob, setSelectedJob] = useState<string>('all');

  // Mock data - will be replaced with API calls
  const stats: ClientDashboardStats = {
    total_jobs: 5,
    active_jobs: 3,
    total_shortlisted: 23,
    pending_review: 8,
    interviews_scheduled: 4,
    approved_candidates: 6,
    avg_time_to_feedback: 18,
  };

  const jobs: ClientJob[] = [
    {
      id: 'job-1',
      client_name: 'NVIDIA',
      title: 'Senior Full-Stack Developer',
      department: 'Engineering',
      location: 'San Francisco, CA',
      description: 'Looking for an experienced full-stack developer...',
      required_skills: ['React', 'Node.js', 'TypeScript'],
      experience_level: 'SENIOR',
      salary_range: '$120,000 - $180,000',
      shortlisted_count: 8,
      interviewed_count: 3,
      approved_count: 2,
      rejected_count: 1,
      pending_feedback_count: 4,
      created_at: '2025-01-15T10:00:00Z',
      updated_at: '2025-02-01T14:30:00Z',
    },
    {
      id: 'job-2',
      client_name: 'Tesla',
      title: 'Product Manager',
      department: 'Product',
      location: 'New York, NY',
      description: 'Join our product team...',
      required_skills: ['Product Strategy', 'Agile', 'User Research'],
      experience_level: 'MID',
      salary_range: '$100,000 - $140,000',
      shortlisted_count: 6,
      interviewed_count: 2,
      approved_count: 1,
      rejected_count: 0,
      pending_feedback_count: 3,
      created_at: '2025-02-01T08:00:00Z',
      updated_at: '2025-02-05T16:20:00Z',
    },
    {
      id: 'job-3',
      client_name: 'Amazon',
      title: 'UX Designer',
      department: 'Design',
      location: 'Austin, TX',
      description: 'Creative UX designer wanted...',
      required_skills: ['Figma', 'User Research', 'Prototyping'],
      experience_level: 'MID',
      salary_range: '$85,000 - $115,000',
      shortlisted_count: 9,
      interviewed_count: 4,
      approved_count: 3,
      rejected_count: 2,
      pending_feedback_count: 1,
      created_at: '2025-01-10T12:00:00Z',
      updated_at: '2025-02-08T11:15:00Z',
    },
  ];

  const recentActivity = [
    {
      id: '1',
      type: 'new_shortlist',
      message: '3 new candidates added to Senior Full-Stack Developer',
      time: '2 hours ago',
      job_title: 'Senior Full-Stack Developer',
    },
    {
      id: '2',
      type: 'interview_scheduled',
      message: 'Interview scheduled with Sarah Johnson',
      time: '5 hours ago',
      job_title: 'Product Manager',
    },
    {
      id: '3',
      type: 'feedback_request',
      message: 'Feedback requested for 4 candidates',
      time: '1 day ago',
      job_title: 'UX Designer',
    },
    {
      id: '4',
      type: 'candidate_approved',
      message: 'John Doe approved by your team',
      time: '2 days ago',
      job_title: 'Senior Full-Stack Developer',
    },
  ];

  const statCards = [
    {
      label: 'Active Jobs',
      value: stats.active_jobs,
      total: stats.total_jobs,
      icon: Briefcase,
      color: 'text-blue-600 bg-blue-100 dark:bg-blue-900/20',
      trend: '+2 this month',
    },
    {
      label: 'Shortlisted Candidates',
      value: stats.total_shortlisted,
      icon: Users,
      color: 'text-purple-600 bg-purple-100 dark:bg-purple-900/20',
      trend: '+5 this week',
    },
    {
      label: 'Pending Review',
      value: stats.pending_review,
      icon: AlertCircle,
      color: 'text-warning-600 bg-warning-100 dark:bg-warning-900/20',
      trend: 'Action needed',
      urgent: true,
    },
    {
      label: 'Interviews Scheduled',
      value: stats.interviews_scheduled,
      icon: Calendar,
      color: 'text-success-600 bg-success-100 dark:bg-success-900/20',
      trend: '2 this week',
    },
  ];

  const keyClients = [
    {
      name: 'NVIDIA',
      location: 'Santa Clara, CA',
      activeJobs: 6,
      interviews: 14,
      trend: '+2 new roles this week',
      color: 'bg-gradient-to-r from-[#1E3A8A] to-[#1F6FEB]',
    },
    {
      name: 'Tesla',
      location: 'Austin, TX',
      activeJobs: 4,
      interviews: 9,
      trend: 'Hiring for Model 3 program',
      color: 'bg-gradient-to-r from-[#111827] to-[#4B5563]',
    },
    {
      name: 'Amazon',
      location: 'Seattle, WA',
      activeJobs: 5,
      interviews: 11,
      trend: 'Priority: AWS & Logistics',
      color: 'bg-gradient-to-r from-[#EC9F05] to-[#FF4E00]',
    },
  ];

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="bg-card border-b">
        <div className="max-w-[1400px] mx-auto px-6 py-6">
          <div>
            <h1 className="text-3xl font-bold">Welcome to Your Client Portal</h1>
            <p className="text-muted-foreground mt-2">
              Review shortlisted candidates, provide feedback, and track your hiring progress
            </p>
          </div>
        </div>
      </div>

      <div className="max-w-[1400px] mx-auto px-6 py-6">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {statCards.map((stat) => {
            const Icon = stat.icon;
            return (
              <div key={stat.label} className="bg-card border rounded-lg p-6">
                <div className="flex items-center justify-between mb-4">
                  <span className="text-sm text-muted-foreground">{stat.label}</span>
                  <div className={`p-2 rounded-lg ${stat.color}`}>
                    <Icon className="h-5 w-5" />
                  </div>
                </div>
                <div className="space-y-1">
                  <div className="flex items-baseline gap-2">
                    <p className="text-3xl font-bold">{stat.value}</p>
                    {stat.total && (
                      <span className="text-sm text-muted-foreground">/ {stat.total}</span>
                    )}
                  </div>
                  <p
                    className={`text-xs ${
                      stat.urgent ? 'text-warning-600 font-medium' : 'text-muted-foreground'
                    }`}
                  >
                    {stat.trend}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Key Clients */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          {keyClients.map((client) => (
            <div key={client.name} className="border rounded-xl overflow-hidden">
              <div className={`${client.color} text-white p-4`}>
                <p className="text-sm uppercase tracking-wide opacity-80">Strategic Client</p>
                <h3 className="text-2xl font-semibold mt-1">{client.name}</h3>
                <p className="text-sm opacity-80">{client.location}</p>
              </div>
              <div className="bg-card p-4 grid grid-cols-2 gap-4 text-center">
                <div>
                  <p className="text-3xl font-bold text-primary-600">{client.activeJobs}</p>
                  <p className="text-xs text-muted-foreground">Active Jobs</p>
                </div>
                <div>
                  <p className="text-3xl font-bold text-blue-600">{client.interviews}</p>
                  <p className="text-xs text-muted-foreground">Interviews</p>
                </div>
                <div className="col-span-2">
                  <p className="text-xs text-muted-foreground">{client.trend}</p>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <button
            onClick={() => navigate('/client-portal/pending')}
            className="bg-card border rounded-lg p-6 hover:shadow-lg transition-shadow text-left"
          >
            <div className="flex items-center justify-between mb-3">
              <div className="p-3 bg-warning-100 dark:bg-warning-900/20 rounded-lg">
                <Clock className="h-6 w-6 text-warning-600" />
              </div>
              <span className="px-3 py-1 bg-warning-100 dark:bg-warning-900/30 text-warning-600 rounded-full text-sm font-medium">
                {stats.pending_review}
              </span>
            </div>
            <h3 className="text-lg font-semibold mb-1">Pending Feedback</h3>
            <p className="text-sm text-muted-foreground">
              Review candidates waiting for your feedback
            </p>
          </button>

          <button
            onClick={() => navigate('/client-portal/shortlist')}
            className="bg-card border rounded-lg p-6 hover:shadow-lg transition-shadow text-left"
          >
            <div className="flex items-center justify-between mb-3">
              <div className="p-3 bg-primary-100 dark:bg-primary-900/20 rounded-lg">
                <Users className="h-6 w-6 text-primary-600" />
              </div>
              <span className="px-3 py-1 bg-primary-100 dark:bg-primary-900/30 text-primary-600 rounded-full text-sm font-medium">
                {stats.total_shortlisted}
              </span>
            </div>
            <h3 className="text-lg font-semibold mb-1">View Shortlist</h3>
            <p className="text-sm text-muted-foreground">
              Browse all shortlisted candidates
            </p>
          </button>

          <button
            onClick={() => navigate('/client-portal/reports')}
            className="bg-card border rounded-lg p-6 hover:shadow-lg transition-shadow text-left"
          >
            <div className="flex items-center justify-between mb-3">
              <div className="p-3 bg-success-100 dark:bg-success-900/20 rounded-lg">
                <FileText className="h-6 w-6 text-success-600" />
              </div>
            </div>
            <h3 className="text-lg font-semibold mb-1">Reports</h3>
            <p className="text-sm text-muted-foreground">
              View hiring analytics and reports
            </p>
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Active Jobs */}
          <div className="lg:col-span-2 bg-card border rounded-lg p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold">Active Jobs</h2>
              <select
                value={selectedJob}
                onChange={(e) => setSelectedJob(e.target.value)}
                className="px-3 py-1.5 border rounded-lg text-sm focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              >
                <option value="all">All Jobs</option>
                {jobs.map((job) => (
                  <option key={job.id} value={job.id}>
                    {job.title} — {job.client_name}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-4">
              {jobs.map((job) => (
                <div
                  key={job.id}
                  className="border rounded-lg p-5 hover:shadow-md transition-shadow cursor-pointer"
                  onClick={() => navigate(`/client-portal/jobs/${job.id}`)}
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex-1">
                      <h3 className="font-semibold text-lg mb-1">{job.title}</h3>
                      <div className="flex flex-wrap items-center gap-2 mb-1">
                        <span className="px-2 py-0.5 text-xs font-medium bg-primary-50 dark:bg-primary-900/30 text-primary-600 rounded-full">
                          {job.client_name}
                        </span>
                        <span className="text-xs text-muted-foreground">{job.department}</span>
                      </div>
                      <p className="text-sm text-muted-foreground">
                        {job.location}
                      </p>
                    </div>
                    {job.pending_feedback_count > 0 && (
                      <span className="px-2 py-1 bg-warning-100 dark:bg-warning-900/30 text-warning-600 rounded-full text-xs font-medium">
                        {job.pending_feedback_count} pending
                      </span>
                    )}
                  </div>

                  <div className="flex flex-wrap gap-2 mb-4">
                    {job.required_skills.slice(0, 3).map((skill) => (
                      <span
                        key={skill}
                        className="px-2 py-1 bg-primary-50 dark:bg-primary-900/20 text-primary-600 rounded text-xs"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>

                  <div className="grid grid-cols-4 gap-4 text-center">
                    <div>
                      <p className="text-2xl font-bold text-primary-600">
                        {job.shortlisted_count}
                      </p>
                      <p className="text-xs text-muted-foreground">Shortlisted</p>
                    </div>
                    <div>
                      <p className="text-2xl font-bold text-blue-600">
                        {job.interviewed_count}
                      </p>
                      <p className="text-xs text-muted-foreground">Interviewed</p>
                    </div>
                    <div>
                      <p className="text-2xl font-bold text-success-600">
                        {job.approved_count}
                      </p>
                      <p className="text-xs text-muted-foreground">Approved</p>
                    </div>
                    <div>
                      <p className="text-2xl font-bold text-danger-600">
                        {job.rejected_count}
                      </p>
                      <p className="text-xs text-muted-foreground">Rejected</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Recent Activity */}
          <div className="bg-card border rounded-lg p-6">
            <h2 className="text-xl font-semibold mb-6">Recent Activity</h2>
            <div className="space-y-4">
              {recentActivity.map((activity) => (
                <div key={activity.id} className="pb-4 border-b last:border-0 last:pb-0">
                  <p className="text-sm font-medium mb-1">{activity.message}</p>
                  <p className="text-xs text-muted-foreground mb-1">
                    {activity.job_title}
                  </p>
                  <p className="text-xs text-muted-foreground">{activity.time}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Performance Metrics */}
        <div className="mt-8 bg-gradient-to-r from-primary-50 to-blue-50 dark:from-primary-900/20 dark:to-blue-900/20 border rounded-lg p-6">
          <div className="flex items-center gap-2 mb-4">
            <TrendingUp className="h-5 w-5 text-primary-600" />
            <h2 className="text-lg font-semibold">Your Performance</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white dark:bg-gray-900 rounded-lg p-4">
              <p className="text-sm text-muted-foreground mb-1">Avg. Response Time</p>
              <p className="text-2xl font-bold text-success-600">{stats.avg_time_to_feedback}h</p>
              <p className="text-xs text-success-600 mt-1">↓ 3h faster than last month</p>
            </div>
            <div className="bg-white dark:bg-gray-900 rounded-lg p-4">
              <p className="text-sm text-muted-foreground mb-1">Approval Rate</p>
              <p className="text-2xl font-bold text-primary-600">
                {Math.round((stats.approved_candidates / stats.total_shortlisted) * 100)}%
              </p>
              <p className="text-xs text-muted-foreground mt-1">Of reviewed candidates</p>
            </div>
            <div className="bg-white dark:bg-gray-900 rounded-lg p-4">
              <p className="text-sm text-muted-foreground mb-1">Upcoming Interviews</p>
              <p className="text-2xl font-bold text-warning-600">
                {stats.interviews_scheduled}
              </p>
              <p className="text-xs text-muted-foreground mt-1">This week</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ClientPortal;


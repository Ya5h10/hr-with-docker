import React from 'react';
import { Candidate } from '@/types';
import { SkillsBubbleChart } from './SkillsBubbleChart';
import { ScoreTrajectory } from './ScoreTrajectory';
import { ContactCard } from './ContactCard';
import { ExperienceTimeline } from './ExperienceTimeline';
import { AIInsightsPanel } from './AIInsightsPanel';
import { Briefcase, GraduationCap, Award, Languages } from 'lucide-react';

interface OverviewTabProps {
  candidate: Candidate;
}

export const OverviewTab: React.FC<OverviewTabProps> = ({ candidate }) => {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Left Column - Main Content (2/3 width) */}
      <div className="lg:col-span-2 space-y-6">
        {/* Skills Visualization */}
        <div className="bg-card border rounded-lg p-6">
          <h2 className="text-lg font-semibold mb-4">Skills Analysis</h2>
          <SkillsBubbleChart skills={candidate.skills} />
        </div>

        {/* Score Trajectory */}
        <div className="bg-card border rounded-lg p-6">
          <h2 className="text-lg font-semibold mb-4">Match Score Trajectory</h2>
          <ScoreTrajectory candidateId={candidate.id} />
        </div>

        {/* Experience Timeline */}
        <div className="bg-card border rounded-lg p-6">
          <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <Briefcase className="h-5 w-5" />
            Work Experience
          </h2>
          <ExperienceTimeline experience={candidate.experience} />
        </div>

        {/* Education */}
        <div className="bg-card border rounded-lg p-6">
          <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <GraduationCap className="h-5 w-5" />
            Education
          </h2>
          <div className="space-y-4">
            {candidate.education.map((edu) => (
              <div key={edu.id} className="flex items-start gap-4">
                <div className="h-10 w-10 rounded-full bg-primary-100 dark:bg-primary-900 flex items-center justify-center flex-shrink-0">
                  <GraduationCap className="h-5 w-5 text-primary-600" />
                </div>
                <div>
                  <h3 className="font-medium">{edu.degree}</h3>
                  <p className="text-sm text-muted-foreground">{edu.institution}</p>
                  <p className="text-sm text-muted-foreground">
                    {edu.field_of_study}
                    {edu.grade && ` • ${edu.grade}`}
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    {new Date(edu.start_date).getFullYear()} -{' '}
                    {edu.current ? 'Present' : new Date(edu.end_date!).getFullYear()}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Certifications */}
        {candidate.certifications.length > 0 && (
          <div className="bg-card border rounded-lg p-6">
            <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <Award className="h-5 w-5" />
              Certifications
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {candidate.certifications.map((cert) => (
                <div
                  key={cert.id}
                  className="p-4 border rounded-lg hover:shadow-md transition-shadow"
                >
                  <h3 className="font-medium text-sm">{cert.name}</h3>
                  <p className="text-xs text-muted-foreground mt-1">
                    {cert.issuing_organization}
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    Issued: {new Date(cert.issue_date).toLocaleDateString()}
                    {cert.expiry_date && (
                      <> • Expires: {new Date(cert.expiry_date).toLocaleDateString()}</>
                    )}
                  </p>
                  {cert.credential_url && (
                    <a
                      href={cert.credential_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs text-primary-600 hover:underline mt-2 inline-block"
                    >
                      View Credential
                    </a>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Languages */}
        {candidate.languages.length > 0 && (
          <div className="bg-card border rounded-lg p-6">
            <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <Languages className="h-5 w-5" />
              Languages
            </h2>
            <div className="flex flex-wrap gap-3">
              {candidate.languages.map((lang, idx) => (
                <div
                  key={idx}
                  className="px-4 py-2 bg-accent rounded-lg"
                >
                  <span className="font-medium">{lang.name}</span>
                  <span className="text-xs text-muted-foreground ml-2">
                    ({lang.proficiency})
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Right Column - Sidebar (1/3 width) */}
      <div className="space-y-6">
        {/* Contact Information */}
        <ContactCard candidate={candidate} />

        {/* AI Insights */}
        <AIInsightsPanel candidateId={candidate.id} />

        {/* Quick Stats */}
        <div className="bg-card border rounded-lg p-6">
          <h3 className="text-sm font-semibold mb-4">Quick Stats</h3>
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-sm text-muted-foreground">Skills</span>
              <span className="font-medium">{candidate.skills.length}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-muted-foreground">Experience</span>
              <span className="font-medium">{candidate.experience_years} years</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-muted-foreground">Education</span>
              <span className="font-medium">{candidate.education.length}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-muted-foreground">Certifications</span>
              <span className="font-medium">{candidate.certifications.length}</span>
            </div>
            {candidate.salary_expectation && (
              <div className="flex justify-between items-center pt-3 border-t">
                <span className="text-sm text-muted-foreground">Salary Exp.</span>
                <span className="font-medium">
                  ${(candidate.salary_expectation / 1000).toFixed(0)}K
                </span>
              </div>
            )}
            {candidate.notice_period && (
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">Notice Period</span>
                <span className="font-medium">{candidate.notice_period}</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};


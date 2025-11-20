import React from 'react';
import { Mail, Phone, Linkedin, Github, Globe, MapPin, DollarSign, Clock } from 'lucide-react';
import { Candidate } from '@/types';

interface ContactCardProps {
  candidate: Candidate;
}

export const ContactCard: React.FC<ContactCardProps> = ({ candidate }) => {
  return (
    <div className="bg-card border rounded-lg p-6 space-y-4">
      <h3 className="text-sm font-semibold">Contact Information</h3>

      {/* Email */}
      <a
        href={`mailto:${candidate.email}`}
        className="flex items-center gap-3 text-sm hover:text-primary-600 transition-colors"
      >
        <div className="h-8 w-8 rounded-full bg-primary-100 dark:bg-primary-900 flex items-center justify-center">
          <Mail className="h-4 w-4 text-primary-600" />
        </div>
        <span className="break-all">{candidate.email}</span>
      </a>

      {/* Phone */}
      {candidate.phone && (
        <a
          href={`tel:${candidate.phone}`}
          className="flex items-center gap-3 text-sm hover:text-primary-600 transition-colors"
        >
          <div className="h-8 w-8 rounded-full bg-primary-100 dark:bg-primary-900 flex items-center justify-center">
            <Phone className="h-4 w-4 text-primary-600" />
          </div>
          <span>{candidate.phone}</span>
        </a>
      )}

      {/* Location */}
      {candidate.location && (
        <div className="flex items-center gap-3 text-sm text-muted-foreground">
          <div className="h-8 w-8 rounded-full bg-accent flex items-center justify-center">
            <MapPin className="h-4 w-4" />
          </div>
          <span>{candidate.location}</span>
        </div>
      )}

      <div className="border-t pt-4 space-y-3">
        {/* LinkedIn */}
        {candidate.linkedin_url && (
          <a
            href={candidate.linkedin_url}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-3 text-sm hover:text-primary-600 transition-colors"
          >
            <Linkedin className="h-4 w-4" />
            <span>LinkedIn Profile</span>
          </a>
        )}

        {/* GitHub */}
        {candidate.github_url && (
          <a
            href={candidate.github_url}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-3 text-sm hover:text-primary-600 transition-colors"
          >
            <Github className="h-4 w-4" />
            <span>GitHub Profile</span>
          </a>
        )}

        {/* Portfolio */}
        {candidate.portfolio_url && (
          <a
            href={candidate.portfolio_url}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-3 text-sm hover:text-primary-600 transition-colors"
          >
            <Globe className="h-4 w-4" />
            <span>Portfolio</span>
          </a>
        )}
      </div>

      {(candidate.salary_expectation || candidate.notice_period) && (
        <div className="border-t pt-4 space-y-3">
          {candidate.salary_expectation && (
            <div className="flex items-center justify-between text-sm">
              <div className="flex items-center gap-2 text-muted-foreground">
                <DollarSign className="h-4 w-4" />
                <span>Salary Expectation</span>
              </div>
              <span className="font-medium">
                ${(candidate.salary_expectation / 1000).toFixed(0)}K
              </span>
            </div>
          )}

          {candidate.notice_period && (
            <div className="flex items-center justify-between text-sm">
              <div className="flex items-center gap-2 text-muted-foreground">
                <Clock className="h-4 w-4" />
                <span>Notice Period</span>
              </div>
              <span className="font-medium">{candidate.notice_period}</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
};


import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Mail, Phone, Linkedin, FileText, ThumbsUp } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar } from '@/components/ui/avatar';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

const ClientCandidateDetail: React.FC = () => {
  const { candidateId } = useParams();
  const navigate = useNavigate();

  // Mock candidate data (simplified view for client)
  const candidate = {
    id: candidateId,
    name: 'John Doe',
    currentRole: 'Senior React Developer',
    currentCompany: 'Tech Solutions Inc.',
    location: 'San Francisco, CA',
    experience_years: 6,
    email: 'john@example.com',
    phone: '+1 (555) 123-4567',
    linkedin: 'linkedin.com/in/johndoe',
    match_score: 92,
    stage: 'INTERVIEW',
    skills: [
      { name: 'React', level: 90, category: 'technical' },
      { name: 'TypeScript', level: 85, category: 'technical' },
      { name: 'Node.js', level: 80, category: 'technical' },
      { name: 'Leadership', level: 75, category: 'soft' },
    ],
    experience: [
      {
        id: '1',
        company: 'Tech Solutions Inc.',
        title: 'Senior React Developer',
        startDate: '2021-01-01',
        endDate: null,
        isCurrent: true,
        description: 'Leading frontend development team',
      },
      {
        id: '2',
        company: 'StartupXYZ',
        title: 'React Developer',
        startDate: '2019-01-01',
        endDate: '2020-12-31',
        isCurrent: false,
        description: 'Built customer-facing applications',
      },
    ],
    education: [
      {
        id: '1',
        institution: 'Stanford University',
        degree: 'B.S. Computer Science',
        field: 'Computer Science',
        startDate: '2014',
        endDate: '2018',
      },
    ],
    resume_url: '/resumes/john-doe.pdf',
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-6xl mx-auto">
        <Button variant="ghost" onClick={() => navigate('/client-portal/shortlist')} className="mb-4">
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Shortlist
        </Button>

        <div className="grid grid-cols-3 gap-6">
          <div className="col-span-2 space-y-6">
            {/* Header */}
            <Card className="p-6">
              <div className="flex items-start gap-4">
                <Avatar className="w-20 h-20">
                  <div className="w-full h-full bg-indigo-600 flex items-center justify-center text-white text-2xl font-semibold">
                    {candidate.name.charAt(0)}
                  </div>
                </Avatar>
                
                <div className="flex-1">
                  <h1 className="text-2xl font-bold">{candidate.name}</h1>
                  <p className="text-gray-600">{candidate.currentRole}</p>
                  <p className="text-sm text-gray-500">{candidate.currentCompany} • {candidate.location}</p>
                  
                  <div className="flex items-center gap-4 mt-3">
                    <Badge variant="default">Match Score: {candidate.match_score}%</Badge>
                    <Badge variant="outline">{candidate.stage}</Badge>
                    <Badge variant="secondary">{candidate.experience_years} years exp</Badge>
                  </div>
                </div>

                <div className="flex gap-2">
                  <Button size="sm" variant="outline">
                    <Mail className="w-4 h-4 mr-2" />
                    Email
                  </Button>
                  <Button size="sm" variant="outline">
                    <Phone className="w-4 h-4 mr-2" />
                    Call
                  </Button>
                </div>
              </div>
            </Card>

            {/* Tabs */}
            <Card className="p-6">
              <Tabs defaultValue="overview">
                <TabsList>
                  <TabsTrigger value="overview">Overview</TabsTrigger>
                  <TabsTrigger value="experience">Experience</TabsTrigger>
                  <TabsTrigger value="education">Education</TabsTrigger>
                </TabsList>

                <TabsContent value="overview" className="mt-4 space-y-6">
                  {/* Skills */}
                  <div>
                    <h3 className="font-semibold mb-3">Skills</h3>
                    <div className="flex flex-wrap gap-2">
                      {candidate.skills.map((skill) => (
                        <Badge key={skill.name} variant="outline" className="text-base py-2 px-4">
                          {skill.name}
                        </Badge>
                      ))}
                    </div>
                  </div>

                  {/* Summary */}
                  <div>
                    <h3 className="font-semibold mb-3">Professional Summary</h3>
                    <p className="text-gray-700 leading-relaxed">
                      Experienced Senior React Developer with 6+ years of expertise in building scalable web applications.
                      Proven track record of leading development teams and delivering high-quality products.
                      Strong proficiency in modern JavaScript frameworks and best practices.
                    </p>
                  </div>
                </TabsContent>

                <TabsContent value="experience" className="mt-4 space-y-4">
                  {candidate.experience.map((exp) => (
                    <div key={exp.id} className="border-l-2 border-indigo-600 pl-4">
                      <div className="flex items-start justify-between">
                        <div>
                          <h4 className="font-semibold">{exp.title}</h4>
                          <p className="text-gray-600">{exp.company}</p>
                        </div>
                        {exp.isCurrent && (
                          <Badge variant="default">Current</Badge>
                        )}
                      </div>
                      <p className="text-sm text-gray-500 mt-1">
                        {new Date(exp.startDate).getFullYear()} -{' '}
                        {exp.endDate ? new Date(exp.endDate).getFullYear() : 'Present'}
                      </p>
                      <p className="text-gray-700 mt-2">{exp.description}</p>
                    </div>
                  ))}
                </TabsContent>

                <TabsContent value="education" className="mt-4 space-y-4">
                  {candidate.education.map((edu) => (
                    <div key={edu.id} className="p-4 border rounded-lg">
                      <h4 className="font-semibold">{edu.degree}</h4>
                      <p className="text-gray-600">{edu.institution}</p>
                      <p className="text-sm text-gray-500 mt-1">
                        {edu.startDate} - {edu.endDate}
                      </p>
                    </div>
                  ))}
                </TabsContent>
              </Tabs>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Quick Actions */}
            <Card className="p-6">
              <h3 className="font-semibold mb-4">Actions</h3>
              <div className="space-y-2">
                <Button
                  className="w-full"
                  onClick={() => navigate(`/client-portal/feedback/${candidateId}`)}
                >
                  <ThumbsUp className="w-4 h-4 mr-2" />
                  Submit Feedback
                </Button>
                <Button variant="outline" className="w-full">
                  <FileText className="w-4 h-4 mr-2" />
                  View Resume
                </Button>
                <Button variant="outline" className="w-full">
                  Schedule Interview
                </Button>
              </div>
            </Card>

            {/* Contact */}
            <Card className="p-6">
              <h3 className="font-semibold mb-4">Contact</h3>
              <div className="space-y-3">
                <div className="flex items-center gap-2 text-sm">
                  <Mail className="w-4 h-4 text-gray-400" />
                  <span className="text-gray-700">{candidate.email}</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <Phone className="w-4 h-4 text-gray-400" />
                  <span className="text-gray-700">{candidate.phone}</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <Linkedin className="w-4 h-4 text-gray-400" />
                  <a
                    href={`https://${candidate.linkedin}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-indigo-600 hover:underline"
                  >
                    LinkedIn Profile
                  </a>
                </div>
              </div>
            </Card>

            {/* Match Score Breakdown */}
            <Card className="p-6">
              <h3 className="font-semibold mb-4">Match Breakdown</h3>
              <div className="space-y-3">
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span>Skills</span>
                    <span className="font-medium">95%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div className="bg-green-600 h-2 rounded-full" style={{ width: '95%' }}></div>
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span>Experience</span>
                    <span className="font-medium">90%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div className="bg-green-600 h-2 rounded-full" style={{ width: '90%' }}></div>
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span>Cultural Fit</span>
                    <span className="font-medium">92%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div className="bg-green-600 h-2 rounded-full" style={{ width: '92%' }}></div>
                  </div>
                </div>
              </div>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ClientCandidateDetail;


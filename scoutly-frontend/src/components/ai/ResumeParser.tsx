import { useState, useCallback } from 'react';
import { useMutation } from '@tanstack/react-query';
import { aiService, ResumeParseResult } from '@/services/aiService';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useDropzone } from 'react-dropzone';
import { Upload, FileText, Check, X, Loader2, Sparkles, AlertCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useToast } from '@/hooks/use-toast';

interface ResumeParserProps {
  onParseComplete?: (result: ResumeParseResult) => void;
  mode?: 'single' | 'batch';
}

export const ResumeParser = ({ onParseComplete, mode = 'single' }: ResumeParserProps) => {
  const [files, setFiles] = useState<File[]>([]);
  const [parseResults, setParseResults] = useState<ResumeParseResult[]>([]);
  const { toast } = useToast();

  const parseMutation = useMutation({
    mutationFn: (file: File) => aiService.parseResume(file),
    onSuccess: (data) => {
      setParseResults(prev => [...prev, data]);
      if (onParseComplete) {
        onParseComplete(data);
      }
      toast({
        title: 'Resume parsed successfully',
        description: `Extracted data with ${Math.round(data.confidence * 100)}% confidence`,
      });
    },
    onError: () => {
      toast({
        title: 'Parsing failed',
        description: 'Failed to parse resume. Please try again.',
        variant: 'destructive',
      });
    },
  });

  const batchParseMutation = useMutation({
    mutationFn: (files: File[]) => aiService.batchParseResumes(files),
    onSuccess: (data) => {
      setParseResults(data.successful);
      toast({
        title: 'Batch parsing complete',
        description: `Successfully parsed ${data.successful.length} of ${data.successful.length + data.failed.length} resumes`,
      });
    },
  });

  const onDrop = useCallback((acceptedFiles: File[]) => {
    setFiles(acceptedFiles);
    setParseResults([]);
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/pdf': ['.pdf'],
      'application/msword': ['.doc'],
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
    },
    multiple: mode === 'batch',
  });

  const handleParse = () => {
    if (mode === 'single' && files.length > 0 && files[0]) {
      parseMutation.mutate(files[0]);
    } else if (mode === 'batch' && files.length > 0) {
      batchParseMutation.mutate(files);
    }
  };

  const isLoading = parseMutation.isPending || batchParseMutation.isPending;

  return (
    <div className="space-y-6">
      {/* Upload Area */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-purple-500" />
            AI Resume Parser
          </CardTitle>
          <CardDescription>
            Upload resume(s) for automatic parsing and data extraction
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div
            {...getRootProps()}
            className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors ${
              isDragActive
                ? 'border-purple-500 bg-purple-50 dark:bg-purple-950'
                : 'border-gray-300 hover:border-purple-400'
            }`}
          >
            <input {...getInputProps()} />
            <Upload className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
            {isDragActive ? (
              <p className="text-lg font-medium">Drop the files here...</p>
            ) : (
              <>
                <p className="text-lg font-medium mb-2">
                  Drag & drop {mode === 'batch' ? 'resumes' : 'a resume'} here
                </p>
                <p className="text-sm text-muted-foreground mb-4">
                  or click to browse
                </p>
                <Badge variant="outline">PDF, DOC, DOCX</Badge>
              </>
            )}
          </div>

          {/* Selected Files */}
          {files.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-4"
            >
              <div className="flex items-center justify-between mb-2">
                <h4 className="font-semibold">Selected Files ({files.length})</h4>
                <Button
                  onClick={handleParse}
                  disabled={isLoading}
                  className="gap-2"
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Parsing...
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-4 w-4" />
                      Parse with AI
                    </>
                  )}
                </Button>
              </div>

              <div className="space-y-2">
                {files.map((file, index) => (
                  <div
                    key={index}
                    className="flex items-center gap-3 p-3 bg-muted rounded-lg"
                  >
                    <FileText className="h-5 w-5 text-blue-500" />
                    <div className="flex-1">
                      <div className="font-medium text-sm">{file.name}</div>
                      <div className="text-xs text-muted-foreground">
                        {(file.size / 1024).toFixed(2)} KB
                      </div>
                    </div>
                    {parseResults[index] ? (
                      <Check className="h-5 w-5 text-green-500" />
                    ) : isLoading ? (
                      <Loader2 className="h-5 w-5 animate-spin text-purple-500" />
                    ) : (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation();
                          setFiles(files.filter((_, i) => i !== index));
                        }}
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          {/* Credits Info */}
          <div className="mt-4 p-3 bg-blue-50 dark:bg-blue-950 rounded-lg">
            <div className="flex items-start gap-2">
              <AlertCircle className="h-4 w-4 text-blue-500 mt-0.5" />
              <div className="text-sm text-blue-700 dark:text-blue-300">
                Resume parsing costs 5 credits per resume. {mode === 'batch' && files.length > 0 && 
                  `Total cost: ${files.length * 5} credits`
                }
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Parse Results */}
      <AnimatePresence>
        {parseResults.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="space-y-4"
          >
            {parseResults.map((result, index) => (
              <Card key={index}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg">{result.name}</CardTitle>
                    <Badge variant={result.confidence > 0.8 ? 'default' : 'secondary'}>
                      {Math.round(result.confidence * 100)}% Confidence
                    </Badge>
                  </div>
                  <CardDescription>
                    {result.email} • {result.phone}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {/* Summary */}
                    {result.summary && (
                      <div>
                        <h4 className="font-semibold mb-2">Summary</h4>
                        <p className="text-sm text-muted-foreground">{result.summary}</p>
                      </div>
                    )}

                    {/* Skills */}
                    <div>
                      <h4 className="font-semibold mb-2">Skills ({result.skills.length})</h4>
                      <div className="flex flex-wrap gap-2">
                        {result.skills.map((skill, idx) => (
                          <Badge key={idx} variant="outline">
                            {skill.name}
                            {skill.yearsExperience && ` (${skill.yearsExperience}y)`}
                          </Badge>
                        ))}
                      </div>
                    </div>

                    {/* Experience */}
                    <div>
                      <h4 className="font-semibold mb-2">Experience ({result.experience.length})</h4>
                      <div className="space-y-3">
                        {result.experience.slice(0, 2).map((exp, idx) => (
                          <div key={idx} className="p-3 bg-muted rounded-lg">
                            <div className="font-medium">{exp.title}</div>
                            <div className="text-sm text-muted-foreground">
                              {exp.company} • {exp.startDate} - {exp.endDate || 'Present'}
                            </div>
                            {exp.achievements.length > 0 && (
                              <ul className="mt-2 space-y-1">
                                {exp.achievements.slice(0, 2).map((achievement, i) => (
                                  <li key={i} className="text-sm flex items-start gap-2">
                                    <span className="text-purple-500">•</span>
                                    <span>{achievement}</span>
                                  </li>
                                ))}
                              </ul>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Education */}
                    <div>
                      <h4 className="font-semibold mb-2">Education ({result.education.length})</h4>
                      <div className="space-y-2">
                        {result.education.map((edu, idx) => (
                          <div key={idx} className="p-3 bg-muted rounded-lg">
                            <div className="font-medium">{edu.degree} in {edu.field}</div>
                            <div className="text-sm text-muted-foreground">
                              {edu.institution}
                              {edu.grade && ` • ${edu.grade}`}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex gap-2 pt-4 border-t">
                      <Button className="flex-1">Create Candidate Profile</Button>
                      <Button variant="outline" className="flex-1">Edit Details</Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default ResumeParser;


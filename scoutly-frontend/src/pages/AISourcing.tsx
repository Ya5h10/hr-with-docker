import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { aiService } from '@/services/aiService';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { Loader2, Search, Sparkles, TrendingUp, AlertCircle, Users, DollarSign } from 'lucide-react';
import { motion } from 'framer-motion';
import { useToast } from '@/hooks/use-toast';

export const AISourcing = () => {
  const [jobId, setJobId] = useState('');
  const [maxCandidates, setMaxCandidates] = useState(50);
  const [selectedPlatforms, setSelectedPlatforms] = useState<string[]>(['linkedin', 'github']);
  const { toast } = useToast();

  const sourceMutation = useMutation({
    mutationFn: (options: any) => aiService.sourceCandidates(jobId, options),
    onSuccess: (data) => {
      toast({
        title: 'Sourcing complete!',
        description: `Found ${data.candidatesFound} candidates. ${data.creditsUsed} credits used.`,
      });
    },
    onError: () => {
      toast({
        title: 'Sourcing failed',
        description: 'Failed to source candidates. Please try again.',
        variant: 'destructive',
      });
    },
  });

  const handleSourceCandidates = () => {
    if (!jobId) {
      toast({
        title: 'Job ID required',
        description: 'Please select a job to source candidates for.',
        variant: 'destructive',
      });
      return;
    }

    if (selectedPlatforms.length === 0) {
      toast({
        title: 'Platform required',
        description: 'Please select at least one platform to source from.',
        variant: 'destructive',
      });
      return;
    }

    sourceMutation.mutate({
      platforms: selectedPlatforms as any,
      maxCandidates,
      filters: {},
    });
  };

  const platforms = [
    { id: 'linkedin', name: 'LinkedIn', description: 'Professional network' },
    { id: 'github', name: 'GitHub', description: 'Developer profiles' },
    { id: 'stackoverflow', name: 'Stack Overflow', description: 'Tech community' },
    { id: 'indeed', name: 'Indeed', description: 'Job board profiles' },
  ];

  const togglePlatform = (platformId: string) => {
    setSelectedPlatforms(prev =>
      prev.includes(platformId)
        ? prev.filter(p => p !== platformId)
        : [...prev, platformId]
    );
  };

  const creditsPerCandidate = 20;
  const estimatedCredits = maxCandidates * creditsPerCandidate;

  return (
    <div className="container mx-auto p-6 max-w-4xl">
      <div className="mb-6">
        <h1 className="text-3xl font-bold mb-2 flex items-center gap-2">
          <Sparkles className="h-8 w-8 text-purple-500" />
          AI Candidate Sourcing
        </h1>
        <p className="text-muted-foreground">
          Automatically discover and import qualified candidates from multiple platforms
        </p>
      </div>

      <div className="space-y-6">
        {/* Configuration */}
        <Card>
          <CardHeader>
            <CardTitle>Sourcing Configuration</CardTitle>
            <CardDescription>
              Select job and platforms to source candidates from
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Job Selection */}
            <div>
              <Label htmlFor="job">Job Position</Label>
              <Select value={jobId} onValueChange={setJobId}>
                <SelectTrigger id="job">
                  <SelectValue placeholder="Select a job" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="job1">Senior React Developer</SelectItem>
                  <SelectItem value="job2">Full Stack Engineer</SelectItem>
                  <SelectItem value="job3">DevOps Engineer</SelectItem>
                  <SelectItem value="job4">Product Manager</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Max Candidates */}
            <div>
              <Label htmlFor="maxCandidates">Maximum Candidates</Label>
              <Input
                id="maxCandidates"
                type="number"
                min={1}
                max={200}
                value={maxCandidates}
                onChange={(e) => setMaxCandidates(Number(e.target.value))}
              />
              <p className="text-xs text-muted-foreground mt-1">
                We'll find up to {maxCandidates} qualified candidates
              </p>
            </div>

            {/* Platform Selection */}
            <div>
              <Label className="mb-3 block">Source Platforms</Label>
              <div className="grid md:grid-cols-2 gap-3">
                {platforms.map((platform) => (
                  <div
                    key={platform.id}
                    className={`p-4 border rounded-lg cursor-pointer transition-all ${
                      selectedPlatforms.includes(platform.id)
                        ? 'border-purple-500 bg-purple-50 dark:bg-purple-950'
                        : 'border-gray-300 hover:border-purple-300'
                    }`}
                    onClick={() => togglePlatform(platform.id)}
                  >
                    <div className="flex items-start gap-3">
                      <Checkbox
                        checked={selectedPlatforms.includes(platform.id)}
                        onCheckedChange={() => togglePlatform(platform.id)}
                      />
                      <div className="flex-1">
                        <div className="font-semibold">{platform.name}</div>
                        <div className="text-sm text-muted-foreground">
                          {platform.description}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Cost Estimation */}
        <Card className="border-purple-200 dark:border-purple-800">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <DollarSign className="h-5 w-5 text-purple-500" />
              Cost Estimation
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-3 gap-4">
              <div className="text-center p-4 bg-muted rounded-lg">
                <div className="text-2xl font-bold text-purple-500">{maxCandidates}</div>
                <div className="text-sm text-muted-foreground">Max Candidates</div>
              </div>

              <div className="text-center p-4 bg-muted rounded-lg">
                <div className="text-2xl font-bold text-purple-500">{creditsPerCandidate}</div>
                <div className="text-sm text-muted-foreground">Credits per Candidate</div>
              </div>

              <div className="text-center p-4 bg-muted rounded-lg">
                <div className="text-2xl font-bold text-purple-500">{estimatedCredits}</div>
                <div className="text-sm text-muted-foreground">Total Credits</div>
              </div>
            </div>

            <div className="mt-4 p-3 bg-blue-50 dark:bg-blue-950 rounded-lg">
              <div className="flex items-start gap-2">
                <AlertCircle className="h-4 w-4 text-blue-500 mt-0.5" />
                <div className="text-sm text-blue-700 dark:text-blue-300">
                  You'll only be charged for candidates successfully found. Actual cost may be lower
                  if fewer candidates match your criteria.
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Action Button */}
        <Button
          onClick={handleSourceCandidates}
          disabled={sourceMutation.isPending || !jobId || selectedPlatforms.length === 0}
          className="w-full h-12 text-lg"
          size="lg"
        >
          {sourceMutation.isPending ? (
            <>
              <Loader2 className="h-5 w-5 animate-spin mr-2" />
              Sourcing Candidates...
            </>
          ) : (
            <>
              <Search className="h-5 w-5 mr-2" />
              Start AI Sourcing
            </>
          )}
        </Button>

        {/* Results */}
        {sourceMutation.isSuccess && sourceMutation.data && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <Card className="border-green-200 dark:border-green-800">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-green-600 dark:text-green-400">
                  <TrendingUp className="h-5 w-5" />
                  Sourcing Complete!
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid md:grid-cols-3 gap-4">
                  <div className="text-center p-4 bg-green-50 dark:bg-green-950 rounded-lg">
                    <Users className="h-8 w-8 mx-auto mb-2 text-green-500" />
                    <div className="text-2xl font-bold text-green-600 dark:text-green-400">
                      {sourceMutation.data.candidatesFound}
                    </div>
                    <div className="text-sm text-muted-foreground">Candidates Found</div>
                  </div>

                  <div className="text-center p-4 bg-green-50 dark:bg-green-950 rounded-lg">
                    <DollarSign className="h-8 w-8 mx-auto mb-2 text-green-500" />
                    <div className="text-2xl font-bold text-green-600 dark:text-green-400">
                      {sourceMutation.data.creditsUsed}
                    </div>
                    <div className="text-sm text-muted-foreground">Credits Used</div>
                  </div>

                  <div className="text-center p-4 bg-green-50 dark:bg-green-950 rounded-lg">
                    <Sparkles className="h-8 w-8 mx-auto mb-2 text-green-500" />
                    <div className="text-2xl font-bold text-green-600 dark:text-green-400">
                      {selectedPlatforms.length}
                    </div>
                    <div className="text-sm text-muted-foreground">Platforms Searched</div>
                  </div>
                </div>

                <div className="mt-4 space-y-2">
                  <Button className="w-full" onClick={() => window.location.href = '/funnel'}>
                    View Sourced Candidates in Funnel
                  </Button>
                  <Button variant="outline" className="w-full" onClick={() => sourceMutation.reset()}>
                    Source More Candidates
                  </Button>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}

        {/* How It Works */}
        <Card>
          <CardHeader>
            <CardTitle>How AI Sourcing Works</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex items-start gap-3">
                <Badge className="mt-1">1</Badge>
                <div>
                  <h4 className="font-semibold">Job Analysis</h4>
                  <p className="text-sm text-muted-foreground">
                    AI analyzes your job description to understand required skills, experience, and qualifications
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Badge className="mt-1">2</Badge>
                <div>
                  <h4 className="font-semibold">Platform Search</h4>
                  <p className="text-sm text-muted-foreground">
                    Searches selected platforms using advanced AI algorithms to find matching profiles
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Badge className="mt-1">3</Badge>
                <div>
                  <h4 className="font-semibold">Profile Extraction</h4>
                  <p className="text-sm text-muted-foreground">
                    Extracts and parses candidate information including skills, experience, and contact details
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Badge className="mt-1">4</Badge>
                <div>
                  <h4 className="font-semibold">Quality Scoring</h4>
                  <p className="text-sm text-muted-foreground">
                    Scores each candidate based on job match and adds them to your pipeline
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default AISourcing;


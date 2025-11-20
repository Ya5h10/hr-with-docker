import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { aiService, SemanticSearchQuery, SemanticSearchResult } from '@/services/aiService';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Search, Loader2, Sparkles, TrendingUp } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';

export const SemanticSearch = () => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SemanticSearchResult[]>([]);
  const [queryUnderstanding, setQueryUnderstanding] = useState('');
  const navigate = useNavigate();

  const searchMutation = useMutation({
    mutationFn: (searchQuery: SemanticSearchQuery) => aiService.semanticSearch(searchQuery),
    onSuccess: (data) => {
      setResults(data.results);
      setQueryUnderstanding(data.queryUnderstanding);
    },
  });

  const handleSearch = () => {
    if (query.trim()) {
      searchMutation.mutate({ query: query.trim(), limit: 20 });
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSearch();
    }
  };

  const getMatchScoreColor = (score: number) => {
    if (score >= 80) return 'bg-green-500';
    if (score >= 60) return 'bg-yellow-500';
    return 'bg-red-500';
  };

  return (
    <div className="space-y-6">
      {/* Search Input */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-purple-500" />
            AI-Powered Semantic Search
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Try: 'Senior React developer with TypeScript experience in remote work' or 'Full stack engineer who knows AWS'"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyPress={handleKeyPress}
                className="pl-10"
              />
            </div>
            <Button
              onClick={handleSearch}
              disabled={searchMutation.isPending || !query.trim()}
            >
              {searchMutation.isPending ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Search className="h-4 w-4" />
              )}
              Search
            </Button>
          </div>

          {/* Query Understanding */}
          {queryUnderstanding && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-4 p-3 bg-purple-50 dark:bg-purple-950 rounded-lg"
            >
              <div className="flex items-start gap-2">
                <Sparkles className="h-4 w-4 text-purple-500 mt-0.5" />
                <div>
                  <div className="font-semibold text-sm text-purple-700 dark:text-purple-300">
                    AI Understanding:
                  </div>
                  <div className="text-sm text-purple-600 dark:text-purple-400">
                    {queryUnderstanding}
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {/* Example Queries */}
          {!results.length && !searchMutation.isPending && (
            <div className="mt-4">
              <div className="text-sm font-medium text-muted-foreground mb-2">
                Try these examples:
              </div>
              <div className="flex flex-wrap gap-2">
                {[
                  'Experienced frontend developer familiar with modern JavaScript frameworks',
                  'Backend engineer with cloud infrastructure knowledge',
                  'Data scientist proficient in machine learning',
                  'Mobile developer with published apps on iOS and Android',
                ].map((example, index) => (
                  <Badge
                    key={index}
                    variant="outline"
                    className="cursor-pointer hover:bg-muted"
                    onClick={() => setQuery(example)}
                  >
                    {example}
                  </Badge>
                ))}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Results */}
      {searchMutation.isPending && (
        <div className="flex items-center justify-center py-12">
          <div className="text-center">
            <Loader2 className="h-12 w-12 animate-spin text-purple-500 mx-auto mb-4" />
            <p className="text-muted-foreground">Analyzing candidates with AI...</p>
          </div>
        </div>
      )}

      {searchMutation.isError && (
        <Card className="border-red-200">
          <CardContent className="pt-6">
            <div className="text-center text-red-500">
              <p>Failed to search. Please try again.</p>
            </div>
          </CardContent>
        </Card>
      )}

      {results.length > 0 && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold">
              Found {results.length} matching candidates
            </h3>
            <Badge variant="outline" className="gap-1">
              <TrendingUp className="h-3 w-3" />
              Sorted by relevance
            </Badge>
          </div>

          {results.map((result, index) => (
            <motion.div
              key={result.candidateId}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
            >
              <Card
                className="cursor-pointer hover:shadow-md transition-shadow"
                onClick={() => navigate(`/candidates/${result.candidateId}`)}
              >
                <CardContent className="pt-6">
                  <div className="flex items-start gap-4">
                    {/* Match Score */}
                    <div className="text-center">
                      <div
                        className={`w-16 h-16 rounded-full ${getMatchScoreColor(result.matchScore)} text-white flex items-center justify-center font-bold text-xl`}
                      >
                        {result.matchScore}
                      </div>
                      <div className="text-xs text-muted-foreground mt-1">Match</div>
                    </div>

                    {/* Candidate Info */}
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <Avatar className="h-10 w-10">
                          <AvatarImage src="" />
                          <AvatarFallback>CN</AvatarFallback>
                        </Avatar>
                        <div>
                          <h4 className="font-semibold">Candidate #{result.candidateId.slice(0, 8)}</h4>
                          <div className="text-sm text-muted-foreground">
                            Click to view full profile
                          </div>
                        </div>
                      </div>

                      {/* Match Reasons */}
                      <div className="space-y-2 mb-3">
                        <div className="text-sm font-medium">Why this candidate matches:</div>
                        <ul className="space-y-1">
                          {result.matchReasons.map((reason, idx) => (
                            <li key={idx} className="flex items-start gap-2 text-sm">
                              <span className="text-green-500 mt-1">✓</span>
                              <span className="text-muted-foreground">{reason}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      {/* Highlights */}
                      <div className="space-y-2">
                        {result.highlights.map((highlight, idx) => (
                          <div key={idx} className="p-2 bg-muted rounded text-sm">
                            <span className="font-medium capitalize">{highlight.field}:</span>{' '}
                            <span className="text-muted-foreground">{highlight.text}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      )}

      {results.length === 0 && !searchMutation.isPending && queryUnderstanding && (
        <Card>
          <CardContent className="pt-6">
            <div className="text-center py-8 text-muted-foreground">
              No candidates found matching your search. Try different keywords.
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default SemanticSearch;


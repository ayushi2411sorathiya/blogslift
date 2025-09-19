import React, { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Clock, Users, Coins, Brain, Trophy, AlertCircle, Star, Timer, Search, Filter, Award } from 'lucide-react';
import { toast } from 'sonner';
import { quizService } from '@/services/api';

interface QuizOption {
  text: string;
  isCorrect: boolean;
}

interface Quiz {
  _id: string;
  title: string;
  question: string;
  description?: string;
  questionType: 'mcq' | 'text';
  options: QuizOption[];
  coinReward: number;
  maxParticipants: number;
  currentParticipants: number;
  startDate: string;
  endDate: string;
  category: string;
  difficulty: string;
  tags: string[];
  totalSubmissions: number;
  correctSubmissions: number;
  isFeatured: boolean;
  winnerSelectionStatus?: 'pending' | 'in_progress' | 'completed';
  winnerCount?: number;
}

const QuizPage: React.FC = () => {
  const { user } = useAuth();
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [filteredQuizzes, setFilteredQuizzes] = useState<Quiz[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState<string | null>(null);
  const [selectedQuiz, setSelectedQuiz] = useState<Quiz | null>(null);
  const [answer, setAnswer] = useState('');
  const [showQuizDialog, setShowQuizDialog] = useState(false);
  const [startTime, setStartTime] = useState<number | null>(null);
  const [timeElapsed, setTimeElapsed] = useState(0);
  
  // Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [difficultyFilter, setDifficultyFilter] = useState('');
  const [questionTypeFilter, setQuestionTypeFilter] = useState('');
  const [showFeaturedOnly, setShowFeaturedOnly] = useState(false);
  const [winners, setWinners] = useState<Record<string, any[]>>({});
  const [loadingWinners, setLoadingWinners] = useState<Record<string, boolean>>({});

  useEffect(() => {
    fetchQuizzes();
  }, []);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (startTime && showQuizDialog) {
      interval = setInterval(() => {
        setTimeElapsed(Math.floor((Date.now() - startTime) / 1000));
      }, 1000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [startTime, showQuizDialog]);

  useEffect(() => {
    filterQuizzes();
  }, [quizzes, searchTerm, categoryFilter, difficultyFilter, questionTypeFilter, showFeaturedOnly]);

  const fetchQuizzes = async () => {
    try {
      setLoading(true);
      const data = await quizService.getActiveQuizzes({ limit: 50 });
      setQuizzes(data || []);
    } catch (error) {
      console.error('Error fetching quizzes:', error);
      toast.error("Failed to load quizzes");
    } finally {
      setLoading(false);
    }
  };

  const filterQuizzes = () => {
    let filtered = [...quizzes];

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(quiz =>
        quiz.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        quiz.question.toLowerCase().includes(searchTerm.toLowerCase()) ||
        quiz.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        quiz.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
        quiz.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()))
      );
    }

    // Category filter
    if (categoryFilter) {
      filtered = filtered.filter(quiz => quiz.category === categoryFilter);
    }

    // Difficulty filter
    if (difficultyFilter) {
      filtered = filtered.filter(quiz => quiz.difficulty === difficultyFilter);
    }

    // Question type filter
    if (questionTypeFilter) {
      filtered = filtered.filter(quiz => quiz.questionType === questionTypeFilter);
    }

    // Featured filter
    if (showFeaturedOnly) {
      filtered = filtered.filter(quiz => quiz.isFeatured);
    }

    setFilteredQuizzes(filtered);
  };

  const openQuizDialog = (quiz: Quiz) => {
    setSelectedQuiz(quiz);
    setAnswer('');
    setShowQuizDialog(true);
    setStartTime(Date.now());
    setTimeElapsed(0);
  };

  const closeQuizDialog = () => {
    setShowQuizDialog(false);
    setSelectedQuiz(null);
    setAnswer('');
    setStartTime(null);
    setTimeElapsed(0);
  };

  const submitAnswer = async () => {
    if (!user) {
      toast.error("Please login to participate in quizzes.");
      return;
    }

    if (!selectedQuiz) return;

    if (!answer.trim()) {
      toast.error("Please provide an answer before submitting.");
      return;
    }

    setSubmitting(selectedQuiz._id);
    try {
      const result = await quizService.submitQuizAnswer(selectedQuiz._id, answer.trim(), timeElapsed);
      
      if (result.success) {
        if (result.isCorrect) {
          toast.success(`Correct Answer! 🎉 ${result.message}`);
        } else {
          toast.error(`Incorrect Answer. ${result.message}`);
        }

        if (result.isCorrect) {
          // Refresh quizzes to update stats
          fetchQuizzes();
        }
        
        closeQuizDialog();
      } else {
        toast.error(result.message);
      }
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Failed to submit answer. Please try again.");
    } finally {
      setSubmitting(null);
    }
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'Easy': return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200';
      case 'Medium': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200';
      case 'Hard': return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200';
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200';
    }
  };

  const getTimeRemaining = (endDate: string) => {
    const now = new Date().getTime();
    const end = new Date(endDate).getTime();
    const diff = end - now;

    if (diff <= 0) return 'Expired';

    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));

    if (days > 0) return `${days}d ${hours}h`;
    if (hours > 0) return `${hours}h ${minutes}m`;
    return `${minutes}m`;
  };

  const getSuccessRate = (quiz: Quiz) => {
    if (quiz.totalSubmissions === 0) return 0;
    return Math.round((quiz.correctSubmissions / quiz.totalSubmissions) * 100);
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const getUniqueCategories = () => {
    const categories = quizzes.map(quiz => quiz.category);
    return [...new Set(categories)].sort();
  };

  const fetchWinners = async (quizId: string) => {
    if (winners[quizId]) return; // Already loaded
    
    setLoadingWinners(prev => ({ ...prev, [quizId]: true }));
    try {
      const data = await quizService.getWinners(quizId);
      setWinners(prev => ({ ...prev, [quizId]: data.winners || [] }));
    } catch (error) {
      console.error('Error fetching winners:', error);
    } finally {
      setLoadingWinners(prev => ({ ...prev, [quizId]: false }));
    }
  };

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p>Loading quizzes...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="text-center mb-8">
        <div className="flex items-center justify-center space-x-2 mb-4">
          <Brain className="h-10 w-10 text-primary" />
          <h1 className="text-4xl font-bold">Knowledge Challenges</h1>
        </div>
        <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
          Test your knowledge and earn coins! Choose from a variety of quizzes and challenge yourself.
        </p>
      </div>

      {/* Filters */}
      <div className="mb-8 space-y-4">
        <div className="flex flex-col md:flex-row gap-4">
          {/* Search */}
          <div className="flex-1">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
              <Input
                placeholder="Search quizzes..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>

          {/* Category Filter */}
          <Select value={categoryFilter || 'all'} onValueChange={(v) => setCategoryFilter(v === 'all' ? '' : v)}>
            <SelectTrigger className="w-full md:w-48">
              <SelectValue placeholder="All Categories" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Categories</SelectItem>
              {getUniqueCategories().map(category => (
                <SelectItem key={category} value={category}>{category}</SelectItem>
              ))}
            </SelectContent>
          </Select>

          {/* Difficulty Filter */}
          <Select value={difficultyFilter || 'all'} onValueChange={(v) => setDifficultyFilter(v === 'all' ? '' : v)}>
            <SelectTrigger className="w-full md:w-48">
              <SelectValue placeholder="All Difficulties" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Difficulties</SelectItem>
              <SelectItem value="Easy">Easy</SelectItem>
              <SelectItem value="Medium">Medium</SelectItem>
              <SelectItem value="Hard">Hard</SelectItem>
            </SelectContent>
          </Select>

          {/* Question Type Filter */}
          <Select value={questionTypeFilter || 'all'} onValueChange={(v) => setQuestionTypeFilter(v === 'all' ? '' : v)}>
            <SelectTrigger className="w-full md:w-48">
              <SelectValue placeholder="All Types" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Types</SelectItem>
              <SelectItem value="mcq">Multiple Choice</SelectItem>
              <SelectItem value="text">Text Answer</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Featured Toggle */}
        <div className="flex items-center gap-2">
          <Button
            variant={showFeaturedOnly ? "default" : "outline"}
            size="sm"
            onClick={() => setShowFeaturedOnly(!showFeaturedOnly)}
          >
            <Star className="h-4 w-4 mr-2" />
            Featured Only
          </Button>
        </div>
      </div>

      {/* Results Count */}
      <div className="mb-6">
        <p className="text-muted-foreground">
          Showing {filteredQuizzes.length} of {quizzes.length} quizzes
        </p>
      </div>

      {/* Quizzes Grid */}
      {filteredQuizzes.length === 0 ? (
        <div className="text-center py-12">
          <Brain className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-medium mb-2">No quizzes found</h3>
          <p className="text-muted-foreground">
            Try adjusting your filters or check back later for new quizzes.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredQuizzes.map((quiz) => (
            <Card key={quiz._id} className="relative overflow-hidden hover:shadow-lg transition-shadow">
              {/* Featured Badge */}
              {quiz.isFeatured && (
                <div className="absolute top-4 left-4 z-10">
                  <Badge className="bg-gradient-to-r from-yellow-400 to-orange-500 text-white">
                    <Star className="h-3 w-3 mr-1" />
                    Featured
                  </Badge>
                </div>
              )}

              {/* Difficulty Badge */}
              <div className="absolute top-4 right-4">
                <Badge className={getDifficultyColor(quiz.difficulty)}>
                  {quiz.difficulty}
                </Badge>
              </div>

              {/* Category Badge */}
              <div className="absolute top-12 left-4">
                <Badge variant="outline" className="bg-background/80">
                  {quiz.category}
                </Badge>
              </div>

              <CardHeader className="pb-3">
                <CardTitle className="text-lg line-clamp-2">{quiz.title}</CardTitle>
                <CardDescription className="line-clamp-2">{quiz.question}</CardDescription>
                {quiz.description && (
                  <p className="text-sm text-muted-foreground line-clamp-2">{quiz.description}</p>
                )}
              </CardHeader>

              <CardContent className="space-y-4">
                {/* Question Type Badge */}
                <div className="flex items-center gap-2">
                  <Badge variant="secondary" className="text-xs">
                    {quiz.questionType === 'mcq' ? 'Multiple Choice' : 'Text Answer'}
                  </Badge>
                </div>

                {/* Progress Bar */}
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Success Rate</span>
                    <span className="font-medium">{getSuccessRate(quiz)}%</span>
                  </div>
                  <Progress value={getSuccessRate(quiz)} className="h-2" />
                </div>

                {/* Stats */}
                <div className="grid grid-cols-3 gap-4 text-center text-sm">
                  <div className="flex flex-col items-center space-y-1">
                    <Users className="h-4 w-4 text-muted-foreground" />
                    <span className="font-medium">{quiz.currentParticipants}</span>
                    <span className="text-xs text-muted-foreground">Participants</span>
                  </div>
                  <div className="flex flex-col items-center space-y-1">
                    <Trophy className="h-4 w-4 text-muted-foreground" />
                    <span className="font-medium">{quiz.correctSubmissions}</span>
                    <span className="text-xs text-muted-foreground">Correct</span>
                  </div>
                  <div className="flex flex-col items-center space-y-1">
                    <Coins className="h-4 w-4 text-muted-foreground" />
                    <span className="font-medium">{quiz.coinReward}</span>
                    <span className="text-xs text-muted-foreground">Coins</span>
                  </div>
                </div>
              </CardContent>

              <CardFooter className="flex flex-col space-y-3">
                {/* Time Remaining */}
                <div className="flex items-center justify-center space-x-2 text-sm text-muted-foreground">
                  <Clock className="h-4 w-4" />
                  <span>{getTimeRemaining(quiz.endDate)} remaining</span>
                </div>

                {/* Max Participants Warning */}
                {quiz.maxParticipants > 0 && quiz.currentParticipants >= quiz.maxParticipants && (
                  <div className="flex items-center space-x-2 text-sm text-amber-600 dark:text-amber-400">
                    <AlertCircle className="h-4 w-4" />
                    <span>Maximum participants reached</span>
                  </div>
                )}

                {/* Tags */}
                {quiz.tags.length > 0 && (
                  <div className="flex flex-wrap gap-1 justify-center">
                    {quiz.tags.slice(0, 3).map((tag, index) => (
                      <Badge key={index} variant="secondary" className="text-xs">
                        {tag}
                      </Badge>
                    ))}
                  </div>
                )}

                {/* Take Quiz Button */}
                <Button 
                  onClick={() => openQuizDialog(quiz)}
                  className="w-full"
                  disabled={quiz.maxParticipants > 0 && quiz.currentParticipants >= quiz.maxParticipants}
                >
                  Take Quiz
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>
      )}

      {/* Quiz Dialog */}
      <Dialog open={showQuizDialog} onOpenChange={setShowQuizDialog}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Brain className="h-5 w-5" />
              {selectedQuiz?.title}
            </DialogTitle>
            <DialogDescription>
              {selectedQuiz?.description}
            </DialogDescription>
          </DialogHeader>

          {selectedQuiz && (
            <div className="space-y-6">
              {/* Quiz Info */}
              <div className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-4">
                  <Badge className={getDifficultyColor(selectedQuiz.difficulty)}>
                    {selectedQuiz.difficulty}
                  </Badge>
                  <Badge variant="outline">{selectedQuiz.category}</Badge>
                  <Badge variant="secondary">
                    {selectedQuiz.questionType === 'mcq' ? 'Multiple Choice' : 'Text Answer'}
                  </Badge>
                </div>
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Timer className="h-4 w-4" />
                  <span>{formatTime(timeElapsed)}</span>
                </div>
              </div>

              {/* Question */}
              <div className="space-y-4">
                <h3 className="text-lg font-medium">{selectedQuiz.question}</h3>

                {/* MCQ Options */}
                {selectedQuiz.questionType === 'mcq' && (
                  <div className="space-y-3">
                    {selectedQuiz.options.map((option, index) => (
                      <Button
                        key={index}
                        variant={answer === option.text ? "default" : "outline"}
                        className="w-full justify-start text-left h-auto py-3 px-4"
                        onClick={() => setAnswer(option.text)}
                      >
                        <span className="mr-3 font-medium text-muted-foreground">
                          {String.fromCharCode(65 + index)}.
                        </span>
                        {option.text}
                      </Button>
                    ))}
                  </div>
                )}

                {/* Text Answer */}
                {selectedQuiz.questionType === 'text' && (
                  <div className="space-y-3">
                    <Textarea
                      value={answer}
                      onChange={(e) => setAnswer(e.target.value)}
                      placeholder="Type your answer here..."
                      rows={3}
                      className="resize-none"
                    />
                  </div>
                )}
              </div>

              {/* Quiz Stats */}
              <div className="grid grid-cols-3 gap-4 text-center text-sm bg-muted/50 p-4 rounded-lg">
                <div>
                  <div className="font-medium">{selectedQuiz.currentParticipants}</div>
                  <div className="text-muted-foreground">Participants</div>
                </div>
                <div>
                  <div className="font-medium">{getSuccessRate(selectedQuiz)}%</div>
                  <div className="text-muted-foreground">Success Rate</div>
                </div>
                <div>
                  <div className="font-medium">{selectedQuiz.coinReward}</div>
                  <div className="text-muted-foreground">Coins Reward</div>
                </div>
              </div>

              {/* Winners Section */}
              {selectedQuiz.winnerSelectionStatus === 'completed' && (
                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <Trophy className="h-5 w-5 text-yellow-600" />
                    <h4 className="font-medium">Winners</h4>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => fetchWinners(selectedQuiz._id)}
                      disabled={loadingWinners[selectedQuiz._id]}
                    >
                      {loadingWinners[selectedQuiz._id] ? (
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-primary"></div>
                      ) : (
                        'View Winners'
                      )}
                    </Button>
                  </div>
                  
                  {winners[selectedQuiz._id] && winners[selectedQuiz._id].length > 0 && (
                    <div className="space-y-2">
                      {winners[selectedQuiz._id].map((winner, index) => (
                        <div key={winner.submission} className="flex items-center justify-between p-3 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg">
                          <div className="flex items-center gap-3">
                            <Badge variant="secondary">{index + 1}</Badge>
                            <div>
                              <p className="font-medium">{winner.user.name}</p>
                              <p className="text-sm text-muted-foreground">{winner.prizeAmount} coins</p>
                            </div>
                          </div>
                          {winner.reason && (
                            <p className="text-sm text-muted-foreground max-w-xs truncate">
                              "{winner.reason}"
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          <DialogFooter>
            <Button variant="outline" onClick={closeQuizDialog}>
              Cancel
            </Button>
            <Button 
              onClick={submitAnswer}
              disabled={!answer.trim() || submitting === selectedQuiz?._id}
            >
              {submitting === selectedQuiz?._id ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  Submitting...
                </>
              ) : (
                'Submit Answer'
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default QuizPage;

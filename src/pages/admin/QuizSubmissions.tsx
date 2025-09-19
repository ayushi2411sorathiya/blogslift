import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Checkbox } from '@/components/ui/checkbox';
import { Clock, Users, Trophy, Award, CheckCircle, XCircle, Star, Calendar, Timer } from 'lucide-react';
import { toast } from 'sonner';
import { quizService } from '@/services/api';
import { formatSimpleText } from '@/utils/textUtils';

interface Submission {
  _id: string;
  user: {
    _id: string;
    name: string;
    email: string;
    avatar?: string;
  };
  answer: string;
  isCorrect: boolean;
  submittedAt: string;
  coinsEarned: number;
  timeTaken: number;
}

interface Winner {
  user: {
    _id: string;
    name: string;
    email: string;
    avatar?: string;
  };
  submission: string;
  selectedAt: string;
  selectedBy: {
    name: string;
  };
  reason: string;
  prizeAmount: number;
}

interface Quiz {
  _id: string;
  title: string;
  question: string;
  endDate: string;
  isExpired: boolean;
  winnerSelectionStatus: 'pending' | 'in_progress' | 'completed';
  maxWinners: number;
  totalSubmissions: number;
  correctSubmissions: number;
}

const QuizSubmissions: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  
  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [winners, setWinners] = useState<Winner[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectingWinners, setSelectingWinners] = useState(false);
  const [showWinnerDialog, setShowWinnerDialog] = useState(false);
  const [selectedSubmissions, setSelectedSubmissions] = useState<string[]>([]);
  const [winnerReasons, setWinnerReasons] = useState<Record<string, string>>({});
  const [winnerPrizes, setWinnerPrizes] = useState<Record<string, number>>({});
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');

  useEffect(() => {
    if (id) {
      fetchQuizSubmissions();
    }
  }, [id]);

  const fetchQuizSubmissions = async () => {
    try {
      setLoading(true);
      const data = await quizService.getQuizSubmissions(id!);
      setQuiz(data.quiz);
      setSubmissions(data.submissions);
      setWinners(data.winners);
    } catch (error) {
      console.error('Error fetching quiz submissions:', error);
      toast.error("Failed to load quiz submissions");
    } finally {
      setLoading(false);
    }
  };

  const filteredSubmissions = submissions.filter(submission => {
    const matchesSearch = submission.user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         submission.user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         submission.answer.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesFilter = filterStatus === 'all' || 
                         (filterStatus === 'correct' && submission.isCorrect) ||
                         (filterStatus === 'incorrect' && !submission.isCorrect);
    
    return matchesSearch && matchesFilter;
  });

  const handleSelectSubmission = (submissionId: string, checked: boolean) => {
    if (checked) {
      if (selectedSubmissions.length >= (quiz?.maxWinners || 3)) {
        toast.error(`You can only select up to ${quiz?.maxWinners || 3} winners`);
        return;
      }
      setSelectedSubmissions([...selectedSubmissions, submissionId]);
    } else {
      setSelectedSubmissions(selectedSubmissions.filter(id => id !== submissionId));
    }
  };

  const handleSelectWinners = async () => {
    if (selectedSubmissions.length === 0) {
      toast.error("Please select at least one winner");
      return;
    }

    setSelectingWinners(true);
    try {
      const winnersData = selectedSubmissions.map(submissionId => ({
        submissionId,
        reason: winnerReasons[submissionId] || '',
        prizeAmount: winnerPrizes[submissionId] || quiz?.coinReward || 10
      }));

      const result = await quizService.selectWinners(id!, winnersData);
      
      toast.success(result.message);

      setShowWinnerDialog(false);
      setSelectedSubmissions([]);
      setWinnerReasons({});
      setWinnerPrizes({});
      
      // Refresh data
      fetchQuizSubmissions();
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Failed to select winners");
    } finally {
      setSelectingWinners(false);
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200';
      case 'in_progress': return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200';
      case 'completed': return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200';
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200';
    }
  };

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p>Loading quiz submissions...</p>
        </div>
      </div>
    );
  }

  if (!quiz) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center">
          <h2 className="text-2xl font-bold mb-4">Quiz Not Found</h2>
          <Button onClick={() => navigate('/admin/quiz')}>Back to Quizzes</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="text-3xl font-bold">{quiz.title}</h1>
            <p className="text-muted-foreground mt-2">{quiz.question}</p>
          </div>
          <Button onClick={() => navigate('/admin/quiz')} variant="outline">
            Back to Quizzes
          </Button>
        </div>

        {/* Quiz Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center space-x-2">
                <Users className="h-5 w-5 text-muted-foreground" />
                <div>
                  <p className="text-sm text-muted-foreground">Total Submissions</p>
                  <p className="text-2xl font-bold">{quiz.totalSubmissions}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center space-x-2">
                <CheckCircle className="h-5 w-5 text-green-600" />
                <div>
                  <p className="text-sm text-muted-foreground">Correct Answers</p>
                  <p className="text-2xl font-bold">{quiz.correctSubmissions}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center space-x-2">
                <Trophy className="h-5 w-5 text-yellow-600" />
                <div>
                  <p className="text-sm text-muted-foreground">Winners Selected</p>
                  <p className="text-2xl font-bold">{winners.length}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center space-x-2">
                <Calendar className="h-5 w-5 text-muted-foreground" />
                <div>
                  <p className="text-sm text-muted-foreground">End Date</p>
                  <p className="text-sm font-medium">{formatDate(quiz.endDate)}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Winner Selection Status */}
        <div className="mb-6">
          <Badge className={getStatusColor(quiz.winnerSelectionStatus)}>
            {quiz.winnerSelectionStatus.replace('_', ' ').toUpperCase()}
          </Badge>
          {quiz.isExpired && quiz.winnerSelectionStatus === 'pending' && (
            <Button 
              onClick={() => setShowWinnerDialog(true)}
              className="ml-4"
              disabled={submissions.length === 0}
            >
              <Award className="h-4 w-4 mr-2" />
              Select Winners
            </Button>
          )}
        </div>
      </div>

      {/* Winners Section */}
      {winners.length > 0 && (
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Trophy className="h-5 w-5 text-yellow-600" />
              Winners
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {winners.map((winner, index) => (
                <div key={winner.submission} className="flex items-center space-x-3 p-3 border rounded-lg">
                  <div className="flex items-center space-x-2">
                    <Badge variant="secondary">{index + 1}</Badge>
                    <Avatar className="h-8 w-8">
                      <AvatarImage src={winner.user.avatar} />
                      <AvatarFallback>{winner.user.name.charAt(0)}</AvatarFallback>
                    </Avatar>
                    <div>
                      <p className="font-medium">{winner.user.name}</p>
                      <p className="text-sm text-muted-foreground">{winner.user.email}</p>
                    </div>
                  </div>
                  <div className="ml-auto text-right">
                    <p className="text-sm font-medium">{winner.prizeAmount} coins</p>
                    <p className="text-xs text-muted-foreground">
                      {formatDate(winner.selectedAt)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Submissions Section */}
      <Card>
        <CardHeader>
          <CardTitle>Submissions</CardTitle>
          <CardDescription>
            Review all submissions and select winners
          </CardDescription>
        </CardHeader>
        <CardContent>
          {/* Filters */}
          <div className="flex flex-col md:flex-row gap-4 mb-6">
            <div className="flex-1">
              <Input
                placeholder="Search by name, email, or answer..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <Select value={filterStatus} onValueChange={setFilterStatus}>
              <SelectTrigger className="w-full md:w-48">
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Submissions</SelectItem>
                <SelectItem value="correct">Correct Answers</SelectItem>
                <SelectItem value="incorrect">Incorrect Answers</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Submissions List */}
          {filteredSubmissions.length === 0 ? (
            <div className="text-center py-8">
              <Users className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">No submissions found</p>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredSubmissions.map((submission) => (
                <div key={submission._id} className="flex items-center space-x-4 p-4 border rounded-lg">
                  <Checkbox
                    checked={selectedSubmissions.includes(submission._id)}
                    onCheckedChange={(checked) => 
                      handleSelectSubmission(submission._id, checked as boolean)
                    }
                    disabled={quiz.winnerSelectionStatus === 'completed'}
                  />
                  
                  <Avatar className="h-10 w-10">
                    <AvatarImage src={submission.user.avatar} />
                    <AvatarFallback>{submission.user.name.charAt(0)}</AvatarFallback>
                  </Avatar>
                  
                  <div className="flex-1">
                    <div className="flex items-center space-x-2 mb-1">
                      <p className="font-medium">{submission.user.name}</p>
                      <Badge variant={submission.isCorrect ? "default" : "secondary"}>
                        {submission.isCorrect ? "Correct" : "Incorrect"}
                      </Badge>
                      {submission.coinsEarned > 0 && (
                        <Badge variant="outline" className="text-green-600">
                          +{submission.coinsEarned} coins
                        </Badge>
                      )}
                    </div>
                    <p className="text-sm text-muted-foreground mb-1">{submission.user.email}</p>
                    <div className="text-sm mb-1">
                      <strong>Answer:</strong> 
                      <div dangerouslySetInnerHTML={{ __html: formatSimpleText(submission.answer) }} />
                    </div>
                    <div className="flex items-center space-x-4 text-xs text-muted-foreground">
                      <span className="flex items-center">
                        <Clock className="h-3 w-3 mr-1" />
                        {formatTime(submission.timeTaken)}
                      </span>
                      <span>{formatDate(submission.submittedAt)}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Winner Selection Dialog */}
      <Dialog open={showWinnerDialog} onOpenChange={setShowWinnerDialog}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Select Winners</DialogTitle>
            <DialogDescription>
              Choose up to {quiz.maxWinners} winners for this quiz. You can add reasons and custom prize amounts.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            {selectedSubmissions.map((submissionId) => {
              const submission = submissions.find(s => s._id === submissionId);
              if (!submission) return null;

              return (
                <div key={submissionId} className="p-4 border rounded-lg">
                  <div className="flex items-center space-x-3 mb-3">
                    <Avatar className="h-8 w-8">
                      <AvatarImage src={submission.user.avatar} />
                      <AvatarFallback>{submission.user.name.charAt(0)}</AvatarFallback>
                    </Avatar>
                    <div>
                      <p className="font-medium">{submission.user.name}</p>
                      <p className="text-sm text-muted-foreground">{submission.user.email}</p>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="text-sm font-medium mb-2 block">Reason (optional)</label>
                      <Textarea
                        placeholder="Why was this user selected as a winner?"
                        value={winnerReasons[submissionId] || ''}
                        onChange={(e) => setWinnerReasons({
                          ...winnerReasons,
                          [submissionId]: e.target.value
                        })}
                        rows={2}
                      />
                    </div>
                    <div>
                      <label className="text-sm font-medium mb-2 block">Prize Amount (coins)</label>
                      <Input
                        type="number"
                        min="1"
                        value={winnerPrizes[submissionId] || quiz.coinReward || 10}
                        onChange={(e) => setWinnerPrizes({
                          ...winnerPrizes,
                          [submissionId]: parseInt(e.target.value) || 0
                        })}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setShowWinnerDialog(false)}>
              Cancel
            </Button>
            <Button 
              onClick={handleSelectWinners}
              disabled={selectingWinners || selectedSubmissions.length === 0}
            >
              {selectingWinners ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  Selecting Winners...
                </>
              ) : (
                <>
                  <Award className="h-4 w-4 mr-2" />
                  Select {selectedSubmissions.length} Winner{selectedSubmissions.length !== 1 ? 's' : ''}
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default QuizSubmissions;

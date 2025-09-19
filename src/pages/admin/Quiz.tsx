import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Calendar, Trophy, Coins, Plus, Edit, Trash2, Eye, EyeOff, Target, Users, Clock, CheckCircle, XCircle, Star, Brain, Award } from 'lucide-react';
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
  correctAnswer: string;
  correctAnswers: string[];
  explanation?: string;
  coinReward: number;
  maxParticipants: number;
  currentParticipants: number;
  startDate: string;
  endDate: string;
  isActive: boolean;
  isExpired: boolean;
  isFeatured: boolean;
  category: string;
  difficulty: string;
  tags: string[];
  totalSubmissions: number;
  correctSubmissions: number;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

const Quiz = () => {
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [loading, setLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingQuiz, setEditingQuiz] = useState<Quiz | null>(null);
  const [formData, setFormData] = useState({
    title: '',
    question: '',
    description: '',
    questionType: 'mcq' as 'mcq' | 'text',
    options: [
      { text: '', isCorrect: false },
      { text: '', isCorrect: false },
      { text: '', isCorrect: false },
      { text: '', isCorrect: false }
    ],
    correctAnswer: '',
    correctAnswers: [] as string[],
    explanation: '',
    coinReward: 10,
    maxParticipants: 0,
    startDate: '',
    endDate: '',
    isActive: true,
    isFeatured: false,
    category: 'General',
    difficulty: 'Medium' as 'Easy' | 'Medium' | 'Hard',
    tags: [] as string[]
  });

  useEffect(() => {
    fetchQuizzes();
  }, []);

  const fetchQuizzes = async () => {
    try {
      setLoading(true);
      const response = await quizService.getAllQuizzes();
      if (response.success) {
        setQuizzes(response.data);
      }
    } catch (error) {
      console.error('Error fetching quizzes:', error);
      toast.error("Failed to fetch quizzes");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validate form
    if (!formData.title.trim()) {
      toast.error("Title is required");
      return;
    }

    if (!formData.question.trim()) {
      toast.error("Question is required");
      return;
    }

    if (formData.questionType === 'mcq') {
      if (formData.options.filter(opt => opt.text.trim()).length < 2) {
        toast.error("At least 2 options are required for MCQ");
        return;
      }

      const correctOptions = formData.options.filter(opt => opt.isCorrect);
      if (correctOptions.length !== 1) {
        toast.error("MCQ must have exactly one correct option");
        return;
      }
    } else if (formData.questionType === 'text') {
      if (!formData.correctAnswer.trim()) {
        toast.error("Correct answer is required for text questions");
        return;
      }
    }

    try {
      const quizData = {
        ...formData,
        correctAnswers: formData.questionType === 'text' ? [formData.correctAnswer] : []
      };

      if (editingQuiz) {
        await quizService.updateQuiz(editingQuiz._id, quizData);
        toast.success("Quiz has been updated successfully");
      } else {
        await quizService.createQuiz(quizData);
        toast.success("New quiz has been created successfully");
      }
      
      setIsDialogOpen(false);
      setEditingQuiz(null);
      resetForm();
      fetchQuizzes();
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Failed to save quiz");
    }
  };

  const handleEdit = (quiz: Quiz) => {
    setEditingQuiz(quiz);
    setFormData({
      title: quiz.title,
      question: quiz.question,
      description: quiz.description || '',
      questionType: quiz.questionType,
      options: quiz.options,
      correctAnswer: quiz.correctAnswer,
      correctAnswers: quiz.correctAnswers || [],
      explanation: quiz.explanation || '',
      coinReward: quiz.coinReward,
      maxParticipants: quiz.maxParticipants,
      startDate: quiz.startDate.split('T')[0],
      endDate: quiz.endDate.split('T')[0],
      isActive: quiz.isActive,
      isFeatured: quiz.isFeatured,
      category: quiz.category,
      difficulty: quiz.difficulty as 'Easy' | 'Medium' | 'Hard',
      tags: quiz.tags
    });
    setIsDialogOpen(true);
  };

  const handleDelete = async (quizId: string) => {
    if (!confirm('Are you sure you want to delete this quiz?')) return;

    try {
      await quizService.deleteQuiz(quizId);
      toast.success("Quiz has been deleted successfully");
      fetchQuizzes();
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Failed to delete quiz");
    }
  };

  const handleToggleActive = async (quizId: string, currentStatus: boolean) => {
    try {
      await quizService.toggleQuizStatus(quizId);
      toast.success(`Quiz ${!currentStatus ? 'activated' : 'deactivated'} successfully`);
      fetchQuizzes();
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Failed to update status");
    }
  };

  const handleToggleFeatured = async (quizId: string, currentStatus: boolean) => {
    try {
      await quizService.toggleFeaturedStatus(quizId);
      toast.success(`Quiz ${!currentStatus ? 'marked as featured' : 'unmarked as featured'} successfully`);
      fetchQuizzes();
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Failed to update featured status");
    }
  };

  const handleOptionChange = (index: number, field: 'text' | 'isCorrect', value: string | boolean) => {
    const newOptions = [...formData.options];
    newOptions[index] = { ...newOptions[index], [field]: value };
    setFormData({ ...formData, options: newOptions });
  };

  const addOption = () => {
    if (formData.options.length < 6) {
      setFormData({
        ...formData,
        options: [...formData.options, { text: '', isCorrect: false }]
      });
    }
  };

  const removeOption = (index: number) => {
    if (formData.options.length > 2) {
      const newOptions = formData.options.filter((_, i) => i !== index);
      setFormData({ ...formData, options: newOptions });
    }
  };

  const resetForm = () => {
    setFormData({
      title: '',
      question: '',
      description: '',
      questionType: 'mcq',
      options: [
        { text: '', isCorrect: false },
        { text: '', isCorrect: false },
        { text: '', isCorrect: false },
        { text: '', isCorrect: false }
      ],
      correctAnswer: '',
      correctAnswers: [],
      explanation: '',
      coinReward: 10,
      maxParticipants: 0,
      startDate: '',
      endDate: '',
      isActive: true,
      isFeatured: false,
      category: 'General',
      difficulty: 'Medium',
      tags: []
    });
  };

  const openCreateDialog = () => {
    setEditingQuiz(null);
    resetForm();
    setIsDialogOpen(true);
  };

  const getStatusBadge = (quiz: Quiz) => {
    if (!quiz.isActive) {
      return <Badge variant="secondary">Inactive</Badge>;
    }

    if (quiz.isExpired) {
      return <Badge variant="destructive">Expired</Badge>;
    }

    const now = new Date();
    const startDate = new Date(quiz.startDate);
    const endDate = new Date(quiz.endDate);

    if (now < startDate) {
      return <Badge variant="outline" className="border-blue-300 text-blue-700">Upcoming</Badge>;
    }

    if (now >= startDate && now <= endDate) {
      return <Badge className="bg-green-100 text-green-800">Active</Badge>;
    }

    return <Badge variant="destructive">Expired</Badge>;
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'Easy': return 'bg-green-100 text-green-800';
      case 'Medium': return 'bg-yellow-100 text-yellow-800';
      case 'Hard': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Quiz Management</h1>
          <p className="text-muted-foreground">
            Create and manage interactive quizzes for your community
          </p>
        </div>
        <Button onClick={openCreateDialog} className="flex items-center gap-2">
          <Plus className="h-4 w-4" />
          Create Quiz
        </Button>
      </div>

      {/* Quiz Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <Target className="h-5 w-5 text-blue-600" />
              <div>
                <p className="text-sm font-medium text-muted-foreground">Total Quizzes</p>
                <p className="text-2xl font-bold">{quizzes.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <CheckCircle className="h-5 w-5 text-green-600" />
              <div>
                <p className="text-sm font-medium text-muted-foreground">Active Quizzes</p>
                <p className="text-2xl font-bold">{quizzes.filter(q => q.isActive && !q.isExpired).length}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <Users className="h-5 w-5 text-purple-600" />
              <div>
                <p className="text-sm font-medium text-muted-foreground">Total Participants</p>
                <p className="text-2xl font-bold">{quizzes.reduce((sum, q) => sum + q.currentParticipants, 0)}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <Coins className="h-5 w-5 text-yellow-600" />
              <div>
                <p className="text-sm font-medium text-muted-foreground">Total Coins Awarded</p>
                <p className="text-2xl font-bold">{quizzes.reduce((sum, q) => sum + (q.correctSubmissions * q.coinReward), 0)}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quizzes Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {quizzes.map((quiz) => (
          <Card key={quiz._id} className="relative overflow-hidden">
            {/* Status Badge */}
            <div className="absolute top-4 right-4">
              {getStatusBadge(quiz)}
            </div>

            {/* Featured Badge */}
            {quiz.isFeatured && (
              <div className="absolute top-4 left-4">
                <Badge className="bg-gradient-to-r from-yellow-400 to-orange-500 text-white">
                  <Star className="h-3 w-3 mr-1" />
                  Featured
                </Badge>
              </div>
            )}

            <CardHeader className="pb-3">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <CardTitle className="text-lg line-clamp-2">{quiz.title}</CardTitle>
                  <CardDescription className="line-clamp-2 mt-2">
                    {quiz.question}
                  </CardDescription>
                  {quiz.description && (
                    <p className="text-sm text-muted-foreground line-clamp-2 mt-1">
                      {quiz.description}
                    </p>
                  )}
                </div>
              </div>
            </CardHeader>

            <CardContent className="space-y-3">
              <div className="flex items-center gap-2">
                <Badge className={getDifficultyColor(quiz.difficulty)}>
                  {quiz.difficulty}
                </Badge>
                <Badge variant="outline">{quiz.category}</Badge>
                <Badge variant="secondary" className="text-xs">
                  {quiz.questionType === 'mcq' ? 'MCQ' : 'Text'}
                </Badge>
              </div>

              <div className="flex items-center gap-4 text-sm text-muted-foreground">
                <div className="flex items-center gap-1">
                  <Coins className="h-4 w-4" />
                  <span>{quiz.coinReward} coins</span>
                </div>
                <div className="flex items-center gap-1">
                  <Users className="h-4 w-4" />
                  <span>{quiz.currentParticipants}/{quiz.maxParticipants || '∞'}</span>
                </div>
              </div>

              <div className="flex items-center gap-4 text-sm text-muted-foreground">
                <div className="flex items-center gap-1">
                  <Calendar className="h-4 w-4" />
                  <span>
                    {new Date(quiz.startDate).toLocaleDateString()} - {new Date(quiz.endDate).toLocaleDateString()}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-4 text-sm">
                <div className="flex items-center gap-1">
                  <CheckCircle className="h-4 w-4 text-green-600" />
                  <span>{quiz.correctSubmissions}</span>
                </div>
                <div className="flex items-center gap-1">
                  <XCircle className="h-4 w-4 text-red-600" />
                  <span>{quiz.totalSubmissions - quiz.correctSubmissions}</span>
                </div>
                <div className="flex items-center gap-1">
                  <Target className="h-4 w-4 text-blue-600" />
                  <span>{quiz.totalSubmissions > 0 ? Math.round((quiz.correctSubmissions / quiz.totalSubmissions) * 100) : 0}%</span>
                </div>
              </div>

              <div className="flex items-center justify-between pt-2">
                <div className="flex items-center gap-2">
                  <Switch
                    checked={quiz.isActive}
                    onCheckedChange={() => handleToggleActive(quiz._id, quiz.isActive)}
                  />
                  <span className="text-sm">Active</span>
                </div>

                <div className="flex gap-1">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleToggleFeatured(quiz._id, quiz.isFeatured)}
                  >
                    <Star className="h-3 w-3" />
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => window.open(`/admin/quiz-submissions/${quiz._id}`, '_blank')}
                    title="View Submissions"
                  >
                    <Award className="h-3 w-3" />
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleEdit(quiz)}
                  >
                    <Edit className="h-3 w-3" />
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleDelete(quiz._id)}
                    className="text-red-600 hover:text-red-700"
                  >
                    <Trash2 className="h-3 w-3" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Create/Edit Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Brain className="h-5 w-5" />
              {editingQuiz ? 'Edit Quiz' : 'Create New Quiz'}
            </DialogTitle>
            <DialogDescription>
              Configure quiz settings, questions, and rewards
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="space-y-6">
            <Tabs defaultValue="basic" className="w-full">
              <TabsList className="grid w-full grid-cols-4">
                <TabsTrigger value="basic">Basic Info</TabsTrigger>
                <TabsTrigger value="question">Question</TabsTrigger>
                <TabsTrigger value="options">Options</TabsTrigger>
                <TabsTrigger value="settings">Settings</TabsTrigger>
              </TabsList>

              <TabsContent value="basic" className="space-y-4">
                <div>
                  <Label htmlFor="title">Quiz Title *</Label>
                  <Input
                    id="title"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    placeholder="Enter quiz title..."
                    required
                  />
                </div>

                <div>
                  <Label htmlFor="question">Question *</Label>
                  <Textarea
                    id="question"
                    value={formData.question}
                    onChange={(e) => setFormData({ ...formData, question: e.target.value })}
                    placeholder="Enter the quiz question..."
                    required
                    rows={3}
                  />
                </div>

                <div>
                  <Label htmlFor="description">Description</Label>
                  <Textarea
                    id="description"
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    placeholder="Additional context or explanation for the question..."
                    rows={2}
                  />
                </div>

                <div>
                  <Label htmlFor="questionType">Question Type *</Label>
                  <Select
                    value={formData.questionType}
                    onValueChange={(value: 'mcq' | 'text') => setFormData({ ...formData, questionType: value })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="mcq">Multiple Choice (MCQ)</SelectItem>
                      <SelectItem value="text">Text Answer</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </TabsContent>

              <TabsContent value="question" className="space-y-4">
                {formData.questionType === 'text' ? (
                  <div>
                    <Label htmlFor="correctAnswer">Correct Answer *</Label>
                    <Input
                      id="correctAnswer"
                      value={formData.correctAnswer}
                      onChange={(e) => setFormData({ ...formData, correctAnswer: e.target.value })}
                      placeholder="The correct answer text..."
                      required
                    />
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <Brain className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                    <p className="text-muted-foreground">
                      Configure MCQ options in the "Options" tab
                    </p>
                  </div>
                )}

                <div>
                  <Label htmlFor="explanation">Explanation</Label>
                  <Textarea
                    id="explanation"
                    value={formData.explanation}
                    onChange={(e) => setFormData({ ...formData, explanation: e.target.value })}
                    placeholder="Explain why this is the correct answer..."
                    rows={2}
                  />
                </div>
              </TabsContent>

              <TabsContent value="options" className="space-y-4">
                {formData.questionType === 'mcq' ? (
                  <>
                    <div className="flex items-center justify-between">
                      <Label>Quiz Options</Label>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={addOption}
                        disabled={formData.options.length >= 6}
                      >
                        <Plus className="h-4 w-4 mr-1" />
                        Add Option
                      </Button>
                    </div>

                    <div className="space-y-3">
                      {formData.options.map((option, index) => (
                        <div key={index} className="flex items-center gap-3">
                          <div className="flex-1">
                            <Input
                              value={option.text}
                              onChange={(e) => handleOptionChange(index, 'text', e.target.value)}
                              placeholder={`Option ${index + 1}...`}
                            />
                          </div>
                          <div className="flex items-center gap-2">
                            <input
                              type="radio"
                              name="correctAnswer"
                              checked={option.isCorrect}
                              onChange={() => {
                                const newOptions = formData.options.map((opt, i) => ({
                                  ...opt,
                                  isCorrect: i === index
                                }));
                                setFormData({ ...formData, options: newOptions });
                              }}
                              disabled={!option.text.trim()}
                            />
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              onClick={() => removeOption(index)}
                              disabled={formData.options.length <= 2}
                              className="text-red-600 hover:text-red-700"
                            >
                              Remove
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="text-sm text-muted-foreground">
                      <p>• Select the radio button next to the correct answer</p>
                      <p>• At least 2 options are required</p>
                      <p>• Maximum 6 options allowed</p>
                    </div>
                  </>
                ) : (
                  <div className="text-center py-8">
                    <Brain className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                    <p className="text-muted-foreground">
                      Options are only available for MCQ questions
                    </p>
                  </div>
                )}
              </TabsContent>

              <TabsContent value="settings" className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="coinReward">Coin Reward *</Label>
                    <Input
                      id="coinReward"
                      type="number"
                      min="1"
                      value={formData.coinReward}
                      onChange={(e) => setFormData({ ...formData, coinReward: parseInt(e.target.value) })}
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="maxParticipants">Max Participants</Label>
                    <Input
                      id="maxParticipants"
                      type="number"
                      min="0"
                      value={formData.maxParticipants}
                      onChange={(e) => setFormData({ ...formData, maxParticipants: parseInt(e.target.value) })}
                      placeholder="0 = unlimited"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="startDate">Start Date</Label>
                    <Input
                      id="startDate"
                      type="date"
                      value={formData.startDate}
                      onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                    />
                  </div>
                  <div>
                    <Label htmlFor="endDate">End Date *</Label>
                    <Input
                      id="endDate"
                      type="date"
                      value={formData.endDate}
                      onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                      required
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="category">Category</Label>
                    <Select
                      value={formData.category}
                      onValueChange={(value) => setFormData({ ...formData, category: value })}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="General">General</SelectItem>
                        <SelectItem value="Technology">Technology</SelectItem>
                        <SelectItem value="Science">Science</SelectItem>
                        <SelectItem value="History">History</SelectItem>
                        <SelectItem value="Literature">Literature</SelectItem>
                        <SelectItem value="Sports">Sports</SelectItem>
                        <SelectItem value="Entertainment">Entertainment</SelectItem>
                        <SelectItem value="Business">Business</SelectItem>
                        <SelectItem value="Health">Health</SelectItem>
                        <SelectItem value="Education">Education</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="difficulty">Difficulty</Label>
                    <Select
                      value={formData.difficulty}
                      onValueChange={(value: 'Easy' | 'Medium' | 'Hard') => setFormData({ ...formData, difficulty: value })}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Easy">Easy</SelectItem>
                        <SelectItem value="Medium">Medium</SelectItem>
                        <SelectItem value="Hard">Hard</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="flex items-center space-x-4">
                  <div className="flex items-center space-x-2">
                    <Switch
                      id="isActive"
                      checked={formData.isActive}
                      onCheckedChange={(checked) => setFormData({ ...formData, isActive: checked })}
                    />
                    <Label htmlFor="isActive">Active immediately after creation</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Switch
                      id="isFeatured"
                      checked={formData.isFeatured}
                      onCheckedChange={(checked) => setFormData({ ...formData, isFeatured: checked })}
                    />
                    <Label htmlFor="isFeatured">Mark as featured</Label>
                  </div>
                </div>
              </TabsContent>
            </Tabs>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                Cancel
              </Button>
              <Button type="submit">
                {editingQuiz ? 'Update Quiz' : 'Create Quiz'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Quiz;

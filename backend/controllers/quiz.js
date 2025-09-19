const Quiz = require('../models/Quiz');
const User = require('../models/User');
const { quizCompleted } = require('../utils/notificationService');

// Get all quizzes (admin)
exports.getQuizzes = async (req, res) => {
  try {
    const { page = 1, limit = 10, category, difficulty, isActive, questionType, isFeatured } = req.query;
    
    const filter = {};
    if (category) filter.category = category;
    if (difficulty) filter.difficulty = difficulty;
    if (isActive !== undefined) filter.isActive = isActive === 'true';
    if (questionType) filter.questionType = questionType;
    if (isFeatured !== undefined) filter.isFeatured = isFeatured === 'true';
    
    const quizzes = await Quiz.find(filter)
      .populate('createdBy', 'name email')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);
    
    const total = await Quiz.countDocuments(filter);
    
    res.status(200).json({
      success: true,
      data: quizzes,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(total / limit),
        totalItems: total,
        itemsPerPage: parseInt(limit)
      }
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
};

// Get active quizzes for users
exports.getActiveQuizzes = async (req, res) => {
  try {
    const now = new Date();
    const { category, difficulty, questionType, limit = 20 } = req.query;
    
    const filter = {
      isActive: true,
      isExpired: false,
      endDate: { $gte: now }
    };
    
    if (category) filter.category = category;
    if (difficulty) filter.difficulty = difficulty;
    if (questionType) filter.questionType = questionType;
    
    const quizzes = await Quiz.find(filter)
      .populate('createdBy', 'name')
      .sort({ isFeatured: -1, createdAt: -1 })
      .limit(parseInt(limit));
    
    // Return sanitized versions for users (without correct answers)
    const sanitizedQuizzes = quizzes.map(quiz => quiz.getForUser());
    
    res.status(200).json({
      success: true,
      data: sanitizedQuizzes
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
};

// Get featured quizzes
exports.getFeaturedQuizzes = async (req, res) => {
  try {
    const now = new Date();
    const quizzes = await Quiz.find({
      isActive: true,
      isExpired: false,
      isFeatured: true,
      endDate: { $gte: now }
    })
    .populate('createdBy', 'name')
    .sort({ createdAt: -1 })
    .limit(5);
    
    const sanitizedQuizzes = quizzes.map(quiz => quiz.getForUser());
    
    res.status(200).json({
      success: true,
      data: sanitizedQuizzes
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
};

// Get single quiz
exports.getQuiz = async (req, res) => {
  try {
    const quiz = await Quiz.findById(req.params.id).populate('createdBy', 'name email');
    
    if (!quiz) {
      return res.status(404).json({
        success: false,
        message: 'Quiz not found'
      });
    }
    
    // Check if user is admin or if quiz is active
    const isAdmin = req.user && req.user.role === 'admin';
    const isActive = quiz.isActive && !quiz.isExpired && new Date() < quiz.endDate;
    
    if (!isAdmin && !isActive) {
      return res.status(404).json({
        success: false,
        message: 'Quiz not found or not available'
      });
    }
    
    // Return sanitized version for non-admin users
    const quizData = isAdmin ? quiz : quiz.getForUser();
    
    res.status(200).json({
      success: true,
      data: quizData
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
};

// Create new quiz
exports.createQuiz = async (req, res) => {
  try {
    const {
      title,
      question,
      description,
      questionType,
      options,
      correctAnswer,
      correctAnswers,
      explanation,
      coinReward,
      maxParticipants,
      startDate,
      endDate,
      isActive,
      isFeatured,
      category,
      difficulty,
      tags,
      image
    } = req.body;

    // Validate required fields based on question type
    if (questionType === 'mcq') {
      if (!options || options.length < 2) {
        return res.status(400).json({
          success: false,
          message: 'MCQ questions must have at least 2 options'
        });
      }
      
      const correctOptions = options.filter(opt => opt.isCorrect);
      if (correctOptions.length !== 1) {
        return res.status(400).json({
          success: false,
          message: 'MCQ questions must have exactly one correct option'
        });
      }
    } else if (questionType === 'text') {
      if (!correctAnswer && (!correctAnswers || correctAnswers.length === 0)) {
        return res.status(400).json({
          success: false,
          message: 'Text questions must have a correct answer'
        });
      }
    }

    const quizData = {
      title,
      question,
      description,
      questionType,
      options: questionType === 'mcq' ? options : [],
      correctAnswer: questionType === 'text' ? correctAnswer : undefined,
      correctAnswers: questionType === 'text' ? (correctAnswers || [correctAnswer]) : [],
      explanation,
      coinReward,
      maxParticipants,
      startDate: startDate || new Date(),
      endDate,
      isActive: isActive !== undefined ? isActive : true,
      isFeatured: isFeatured || false,
      category,
      difficulty,
      tags: tags || [],
      image,
      createdBy: req.user.id
    };

    const quiz = await Quiz.create(quizData);
    
    const populatedQuiz = await Quiz.findById(quiz._id)
      .populate('createdBy', 'name email');
    
    res.status(201).json({
      success: true,
      data: populatedQuiz
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
};

// Update quiz
exports.updateQuiz = async (req, res) => {
  try {
    let quiz = await Quiz.findById(req.params.id);
    
    if (!quiz) {
      return res.status(404).json({
        success: false,
        message: 'Quiz not found'
      });
    }
    
    // Check if quiz has submissions
    if (quiz.submissions.length > 0) {
      return res.status(400).json({
        success: false,
        message: 'Cannot edit quiz that has submissions'
      });
    }
    
    const updateData = { ...req.body };
    
    // Handle question type changes
    if (updateData.questionType && updateData.questionType !== quiz.questionType) {
      if (updateData.questionType === 'mcq') {
        updateData.correctAnswer = undefined;
        updateData.correctAnswers = [];
      } else if (updateData.questionType === 'text') {
        updateData.options = [];
      }
    }
    
    quiz = await Quiz.findByIdAndUpdate(req.params.id, updateData, {
      new: true,
      runValidators: true
    }).populate('createdBy', 'name email');
    
    res.status(200).json({
      success: true,
      data: quiz
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
};

// Delete quiz
exports.deleteQuiz = async (req, res) => {
  try {
    const quiz = await Quiz.findById(req.params.id);
    
    if (!quiz) {
      return res.status(404).json({
        success: false,
        message: 'Quiz not found'
      });
    }
    
    // Check if quiz has submissions
    if (quiz.submissions.length > 0) {
      return res.status(400).json({
        success: false,
        message: 'Cannot delete quiz that has submissions'
      });
    }
    
    await Quiz.findByIdAndDelete(req.params.id);
    
    res.status(200).json({
      success: true,
      message: 'Quiz deleted successfully'
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
};

// Submit quiz answer
exports.submitQuizAnswer = async (req, res) => {
  try {
    const { answer, timeTaken } = req.body;
    
    if (!answer) {
      return res.status(400).json({
        success: false,
        message: 'Answer is required'
      });
    }
    
    const quiz = await Quiz.findById(req.params.id);
    
    if (!quiz) {
      return res.status(404).json({
        success: false,
        message: 'Quiz not found'
      });
    }
    
    // Submit answer
    const result = quiz.submitAnswer(req.user.id, answer, timeTaken || 0);
    
    if (!result.success) {
      return res.status(400).json({
        success: false,
        message: result.message
      });
    }
    
    // If answer is correct, add coins to user
    if (result.isCorrect && result.coinsEarned > 0) {
      const user = await User.findById(req.user.id);
      user.coins += result.coinsEarned;
      await user.save();
    }
    
    // Save quiz with new submission
    await quiz.save();
    
    // Send notification about quiz completion
    try {
      await quizCompleted(quiz, req.user.id, result.isCorrect, result.coinsEarned);
    } catch (error) {
      console.error('Failed to send quiz completion notification:', error);
    }
    
    res.status(200).json({
      success: true,
      message: result.message,
      isCorrect: result.isCorrect,
      coinsEarned: result.coinsEarned,
      explanation: result.explanation,
      data: {
        _id: quiz._id,
        title: quiz.title,
        successRate: quiz.successRate,
        totalSubmissions: quiz.totalSubmissions,
        correctSubmissions: quiz.correctSubmissions
      }
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
};

// Get user's quiz submissions
exports.getUserSubmissions = async (req, res) => {
  try {
    const quizzes = await Quiz.find({
      'submissions.user': req.user.id
    })
    .populate('createdBy', 'name')
    .select('title question category difficulty submissions')
    .sort({ 'submissions.submittedAt': -1 });
    
    const submissions = quizzes.map(quiz => {
      const userSubmission = quiz.submissions.find(sub => 
        sub.user.toString() === req.user.id
      );
      return {
        quiz: {
          _id: quiz._id,
          title: quiz.title,
          question: quiz.question,
          category: quiz.category,
          difficulty: quiz.difficulty
        },
        submission: userSubmission
      };
    });
    
    res.status(200).json({
      success: true,
      data: submissions
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
};

// Get quiz statistics
exports.getQuizStats = async (req, res) => {
  try {
    const totalQuizzes = await Quiz.countDocuments();
    const activeQuizzes = await Quiz.countDocuments({ isActive: true, isExpired: false });
    const expiredQuizzes = await Quiz.countDocuments({ isExpired: true });
    const featuredQuizzes = await Quiz.countDocuments({ isFeatured: true, isActive: true });
    
    const totalSubmissions = await Quiz.aggregate([
      { $group: { _id: null, total: { $sum: '$totalSubmissions' } } }
    ]);
    
    const totalCoinsAwarded = await Quiz.aggregate([
      { $group: { _id: null, total: { $sum: { $multiply: ['$correctSubmissions', '$coinReward'] } } } }
    ]);
    
    const categoryStats = await Quiz.aggregate([
      { $group: { _id: '$category', count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ]);
    
    const difficultyStats = await Quiz.aggregate([
      { $group: { _id: '$difficulty', count: { $sum: 1 } } }
    ]);
    
    const questionTypeStats = await Quiz.aggregate([
      { $group: { _id: '$questionType', count: { $sum: 1 } } }
    ]);
    
    res.status(200).json({
      success: true,
      data: {
        totalQuizzes,
        activeQuizzes,
        expiredQuizzes,
        featuredQuizzes,
        totalSubmissions: totalSubmissions[0]?.total || 0,
        totalCoinsAwarded: totalCoinsAwarded[0]?.total || 0,
        categoryStats,
        difficultyStats,
        questionTypeStats
      }
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
};

// Toggle quiz status
exports.toggleQuizStatus = async (req, res) => {
  try {
    const quiz = await Quiz.findById(req.params.id);
    
    if (!quiz) {
      return res.status(404).json({
        success: false,
        message: 'Quiz not found'
      });
    }
    
    quiz.isActive = !quiz.isActive;
    await quiz.save();
    
    res.status(200).json({
      success: true,
      data: quiz
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
};

// Toggle featured status
exports.toggleFeaturedStatus = async (req, res) => {
  try {
    const quiz = await Quiz.findById(req.params.id);
    
    if (!quiz) {
      return res.status(404).json({
        success: false,
        message: 'Quiz not found'
      });
    }
    
    quiz.isFeatured = !quiz.isFeatured;
    await quiz.save();
    
    res.status(200).json({
      success: true,
      data: quiz
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
};

// Get quiz submissions for admin review
exports.getQuizSubmissions = async (req, res) => {
  try {
    const quiz = await Quiz.findById(req.params.id)
      .populate('submissions.user', 'name email avatar')
      .populate('winners.user', 'name email avatar')
      .populate('winners.selectedBy', 'name');
    
    if (!quiz) {
      return res.status(404).json({
        success: false,
        message: 'Quiz not found'
      });
    }
    
    // Check if user is admin or quiz creator
    if (req.user.role !== 'admin' && quiz.createdBy.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to view submissions'
      });
    }
    
    res.status(200).json({
      success: true,
      data: {
        quiz: {
          _id: quiz._id,
          title: quiz.title,
          question: quiz.question,
          endDate: quiz.endDate,
          isExpired: quiz.isExpired,
          winnerSelectionStatus: quiz.winnerSelectionStatus,
          maxWinners: quiz.maxWinners,
          totalSubmissions: quiz.totalSubmissions,
          correctSubmissions: quiz.correctSubmissions
        },
        submissions: quiz.submissions,
        winners: quiz.winners
      }
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
};

// Select winners for a quiz
exports.selectWinners = async (req, res) => {
  try {
    const { winners } = req.body;
    
    if (!winners || !Array.isArray(winners)) {
      return res.status(400).json({
        success: false,
        message: 'Winners array is required'
      });
    }
    
    const quiz = await Quiz.findById(req.params.id);
    
    if (!quiz) {
      return res.status(404).json({
        success: false,
        message: 'Quiz not found'
      });
    }
    
    // Check if user is admin or quiz creator
    if (req.user.role !== 'admin' && quiz.createdBy.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to select winners'
      });
    }
    
    const result = quiz.selectWinners(winners, req.user.id);
    
    if (!result.success) {
      return res.status(400).json({
        success: false,
        message: result.message
      });
    }
    
    await quiz.save();
    
    // Populate winner details for response
    await quiz.populate('winners.user', 'name email avatar');
    await quiz.populate('winners.selectedBy', 'name');
    
    res.status(200).json({
      success: true,
      message: result.message,
      data: {
        quiz: {
          _id: quiz._id,
          title: quiz.title,
          winnerSelectionStatus: quiz.winnerSelectionStatus
        },
        winners: quiz.winners
      }
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
};

// Get winners for a quiz (public endpoint)
exports.getWinners = async (req, res) => {
  try {
    const quiz = await Quiz.findById(req.params.id)
      .populate('winners.user', 'name avatar')
      .populate('winners.selectedBy', 'name');
    
    if (!quiz) {
      return res.status(404).json({
        success: false,
        message: 'Quiz not found'
      });
    }
    
    res.status(200).json({
      success: true,
      data: {
        quiz: {
          _id: quiz._id,
          title: quiz.title,
          winnerSelectionStatus: quiz.winnerSelectionStatus,
          winnerCount: quiz.winnerCount
        },
        winners: quiz.winners
      }
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
};

// Get quizzes with pending winner selection (admin)
exports.getQuizzesWithPendingWinners = async (req, res) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    
    const quizzes = await Quiz.find({
      isExpired: true,
      winnerSelectionStatus: 'pending',
      totalSubmissions: { $gt: 0 }
    })
    .populate('createdBy', 'name email')
    .populate('winners.user', 'name email avatar')
    .sort({ endDate: -1 })
    .limit(limit * 1)
    .skip((page - 1) * limit);
    
    const total = await Quiz.countDocuments({
      isExpired: true,
      winnerSelectionStatus: 'pending',
      totalSubmissions: { $gt: 0 }
    });
    
    res.status(200).json({
      success: true,
      data: quizzes,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(total / limit),
        totalItems: total,
        itemsPerPage: parseInt(limit)
      }
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
};

// Update quiz statistics
exports.updateQuizStats = async (req, res) => {
  try {
    const quiz = await Quiz.findById(req.params.id);
    
    if (!quiz) {
      return res.status(404).json({
        success: false,
        message: 'Quiz not found'
      });
    }
    
    // Check if user is admin or quiz creator
    if (req.user.role !== 'admin' && quiz.createdBy.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update quiz stats'
      });
    }
    
    // Update statistics
    quiz.totalSubmissions = quiz.submissions.length;
    quiz.correctSubmissions = quiz.submissions.filter(sub => sub.isCorrect).length;
    quiz.currentParticipants = quiz.submissions.length;
    
    if (quiz.submissions.length > 0) {
      const totalTime = quiz.submissions.reduce((sum, sub) => sum + sub.timeTaken, 0);
      quiz.averageTime = Math.round(totalTime / quiz.submissions.length);
    }
    
    await quiz.save();
    
    res.status(200).json({
      success: true,
      message: 'Quiz statistics updated successfully',
      data: {
        totalSubmissions: quiz.totalSubmissions,
        correctSubmissions: quiz.correctSubmissions,
        currentParticipants: quiz.currentParticipants,
        averageTime: quiz.averageTime
      }
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
};

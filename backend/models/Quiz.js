const mongoose = require('mongoose');

const QuizSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Please add a quiz title'],
    trim: true,
    maxlength: [100, 'Title cannot be more than 100 characters']
  },
  question: {
    type: String,
    required: [true, 'Please add a question'],
    trim: true
  },
  description: {
    type: String,
    trim: true
  },
  questionType: {
    type: String,
    enum: ['mcq', 'text'],
    required: true,
    default: 'mcq'
  },
  options: [{
    text: { type: String, required: true },
    isCorrect: { type: Boolean, default: false }
  }],
  correctAnswer: {
    type: String,
    required: function() {
      return this.questionType === 'text';
    }
  },
  correctAnswers: [{
    type: String,
    trim: true
  }],
  explanation: {
    type: String,
    trim: true
  },
  coinReward: {
    type: Number,
    required: true,
    min: [1, 'Coin reward must be at least 1'],
    default: 10
  },
  maxParticipants: {
    type: Number,
    default: 0, // 0 means unlimited
    min: [0, 'Max participants cannot be negative']
  },
  currentParticipants: {
    type: Number,
    default: 0
  },
  startDate: {
    type: Date,
    default: Date.now
  },
  endDate: {
    type: Date,
    required: [true, 'Please add an end date']
  },
  isActive: {
    type: Boolean,
    default: true
  },
  isExpired: {
    type: Boolean,
    default: false
  },
  isFeatured: {
    type: Boolean,
    default: false
  },
  category: {
    type: String,
    trim: true,
    default: 'General'
  },
  difficulty: {
    type: String,
    enum: ['Easy', 'Medium', 'Hard'],
    default: 'Medium'
  },
  tags: [{
    type: String,
    trim: true
  }],
  image: {
    type: String
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  submissions: [{
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    answer: {
      type: String,
      required: true
    },
    isCorrect: {
      type: Boolean,
      required: true
    },
    submittedAt: {
      type: Date,
      default: Date.now
    },
    coinsEarned: {
      type: Number,
      default: 0
    },
    timeTaken: {
      type: Number, // in seconds
      default: 0
    }
  }],
  // Winner management fields
  winners: [{
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    submission: {
      type: mongoose.Schema.Types.ObjectId,
      required: true
    },
    selectedAt: {
      type: Date,
      default: Date.now
    },
    selectedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    reason: {
      type: String,
      trim: true
    },
    prizeAmount: {
      type: Number,
      default: 0
    }
  }],
  winnerSelectionStatus: {
    type: String,
    enum: ['pending', 'in_progress', 'completed'],
    default: 'pending'
  },
  winnerSelectionDeadline: {
    type: Date
  },
  maxWinners: {
    type: Number,
    default: 3,
    min: [1, 'Max winners must be at least 1']
  },
  totalSubmissions: {
    type: Number,
    default: 0
  },
  correctSubmissions: {
    type: Number,
    default: 0
  },
  averageTime: {
    type: Number,
    default: 0
  }
}, { 
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Indexes for better performance
QuizSchema.index({ isActive: 1, isExpired: 1, endDate: 1 });
QuizSchema.index({ category: 1, difficulty: 1 });
QuizSchema.index({ isFeatured: 1, isActive: 1 });
QuizSchema.index({ winnerSelectionStatus: 1 });

// Virtual for success rate
QuizSchema.virtual('successRate').get(function() {
  if (this.totalSubmissions === 0) return 0;
  return Math.round((this.correctSubmissions / this.totalSubmissions) * 100);
});

// Virtual for time remaining
QuizSchema.virtual('timeRemaining').get(function() {
  const now = new Date();
  const end = new Date(this.endDate);
  return Math.max(0, end.getTime() - now.getTime());
});

// Virtual for isExpired
QuizSchema.virtual('isExpiredVirtual').get(function() {
  return new Date() > this.endDate;
});

// Virtual for winner count
QuizSchema.virtual('winnerCount').get(function() {
  return this.winners.length;
});

// Virtual for isWinnerSelectionOpen
QuizSchema.virtual('isWinnerSelectionOpen').get(function() {
  return this.isExpired && this.winnerSelectionStatus === 'pending';
});

// Method to check if quiz is expired
QuizSchema.methods.checkExpiration = function() {
  if (new Date() > this.endDate && !this.isExpired) {
    this.isExpired = true;
    this.isActive = false;
  }
  return this.isExpired;
};

// Method to validate answer
QuizSchema.methods.validateAnswer = function(answer) {
  if (this.questionType === 'mcq') {
    // For MCQ, check if the selected option is correct
    const selectedOption = this.options.find(opt => opt.text === answer);
    return selectedOption ? selectedOption.isCorrect : false;
  } else {
    // For text answers, check against correct answers (case-insensitive)
    const userAnswer = answer.trim().toLowerCase();
    return this.correctAnswers.some(correct => 
      correct.trim().toLowerCase() === userAnswer
    );
  }
};

// Method to submit answer
QuizSchema.methods.submitAnswer = function(userId, answer, timeTaken = 0) {
  // Check if user already submitted
  const existingSubmission = this.submissions.find(sub => 
    sub.user.toString() === userId.toString()
  );
  if (existingSubmission) {
    return { 
      success: false, 
      message: 'You have already submitted an answer for this quiz',
      existingSubmission 
    };
  }
  
  // Check if quiz is still active
  this.checkExpiration();
  if (!this.isActive || this.isExpired) {
    return { success: false, message: 'This quiz is no longer active' };
  }
  
  // Check if max participants reached
  if (this.maxParticipants > 0 && this.currentParticipants >= this.maxParticipants) {
    return { success: false, message: 'Maximum participants reached for this quiz' };
  }
  
  // Validate answer
  const isCorrect = this.validateAnswer(answer);
  const coinsEarned = isCorrect ? this.coinReward : 0;
  
  // Add submission
  const newSubmission = {
    user: userId,
    answer,
    isCorrect,
    coinsEarned,
    timeTaken
  };
  
  this.submissions.push(newSubmission);
  
  // Update statistics
  this.totalSubmissions += 1;
  if (isCorrect) {
    this.correctSubmissions += 1;
  }
  this.currentParticipants += 1;
  
  // Update average time
  const totalTime = this.submissions.reduce((sum, sub) => sum + sub.timeTaken, 0);
  this.averageTime = Math.round(totalTime / this.submissions.length);
  
  return { 
    success: true, 
    isCorrect, 
    coinsEarned,
    message: isCorrect 
      ? `Correct! You earned ${this.coinReward} coins!` 
      : 'Incorrect answer. Try again next time!',
    explanation: this.explanation,
    submissionId: newSubmission._id
  };
};

// Method to get quiz for user (without revealing correct answers)
QuizSchema.methods.getForUser = function() {
  const quizObj = this.toObject();
  
  // Remove correct answers for MCQ
  if (this.questionType === 'mcq') {
    quizObj.options = this.options.map(opt => ({
      text: opt.text,
      isCorrect: false // Don't reveal correct answer
    }));
  }
  
  // Remove correct answer for text questions
  delete quizObj.correctAnswer;
  delete quizObj.correctAnswers;
  
  return quizObj;
};

// Method to get submissions for admin review
QuizSchema.methods.getSubmissionsForAdmin = function() {
  return this.populate('submissions.user', 'name email avatar');
};

// Method to select winners
QuizSchema.methods.selectWinners = function(winnerData, adminId) {
  // Check if quiz is expired
  if (!this.isExpired) {
    return { success: false, message: 'Quiz must be expired before selecting winners' };
  }
  
  // Check if winners already selected
  if (this.winnerSelectionStatus === 'completed') {
    return { success: false, message: 'Winners have already been selected for this quiz' };
  }
  
  // Validate winner data
  if (!Array.isArray(winnerData) || winnerData.length === 0) {
    return { success: false, message: 'At least one winner must be selected' };
  }
  
  if (winnerData.length > this.maxWinners) {
    return { success: false, message: `Maximum ${this.maxWinners} winners allowed` };
  }
  
  // Clear existing winners
  this.winners = [];
  
  // Add new winners
  for (const winner of winnerData) {
    const submission = this.submissions.find(sub => 
      sub._id.toString() === winner.submissionId
    );
    
    if (!submission) {
      return { success: false, message: `Submission ${winner.submissionId} not found` };
    }
    
    // Check if user is already a winner
    const existingWinner = this.winners.find(w => 
      w.user.toString() === submission.user.toString()
    );
    
    if (existingWinner) {
      return { success: false, message: `User ${submission.user} is already selected as a winner` };
    }
    
    this.winners.push({
      user: submission.user,
      submission: submission._id,
      selectedBy: adminId,
      reason: winner.reason || '',
      prizeAmount: winner.prizeAmount || this.coinReward
    });
  }
  
  this.winnerSelectionStatus = 'completed';
  
  return { 
    success: true, 
    message: `${this.winners.length} winners selected successfully`,
    winners: this.winners
  };
};

// Method to get winners with user details
QuizSchema.methods.getWinnersWithDetails = function() {
  return this.populate('winners.user', 'name email avatar');
};

// Pre-save middleware to handle correct answers
QuizSchema.pre('save', function(next) {
  // For MCQ questions, ensure correct answer is set
  if (this.questionType === 'mcq' && this.options.length > 0) {
    const correctOption = this.options.find(opt => opt.isCorrect);
    if (correctOption) {
      this.correctAnswer = correctOption.text;
    }
  }
  
  // For text questions, ensure correctAnswers array is populated
  if (this.questionType === 'text' && this.correctAnswer) {
    this.correctAnswers = [this.correctAnswer];
  }
  
  next();
});

module.exports = mongoose.model('Quiz', QuizSchema);

const User = require('../models/User');
const Blog = require('../models/Blog');
const Ebook = require('../models/Ebook');
const Comment = require('../models/Comment');
const Category = require('../models/Category');
const CoinTransaction = require('../models/CoinTransaction');

// @desc    Admin overview stats and recent activity
// @route   GET /api/admin/overview
// @access  Private/Admin
exports.getOverview = async (req, res) => {
  try {
    if (!req.user || req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Admin access required' });
    }

    const [
      totalUsers,
      totalBlogs,
      totalEbooks,
      totalComments,
      totalCategories,
      recentBlogs,
      recentEbooks,
      recentUsers,
      recentComments,
      recentTransactions,
      categoryCounts
    ] = await Promise.all([
      User.countDocuments({}),
      Blog.countDocuments({}),
      Ebook.countDocuments({}),
      Comment.countDocuments({}),
      Category.countDocuments({}),
      Blog.find({}).sort('-createdAt').limit(5).select('title authorName createdAt'),
      Ebook.find({}).sort('-createdAt').limit(5).select('title authorId price createdAt'),
      User.find({}).sort('-createdAt').limit(5).select('name email createdAt'),
      Comment.find({}).sort('-createdAt').limit(5).select('content userName blogId createdAt').populate('blogId', 'title'),
      CoinTransaction.find({}).sort('-createdAt').limit(5).select('type amount description createdAt'),
      Blog.aggregate([
        { $group: { _id: '$categoryId', count: { $sum: 1 } } },
      ])
    ]);

    // Map category distribution with names
    const categories = await Category.find({}).select('name');
    const categoryMap = new Map(categories.map(c => [c._id.toString(), c.name]));
    const categoryDistribution = categoryCounts.map(c => ({
      categoryId: c._id,
      name: categoryMap.get((c._id || '').toString()) || 'Unknown',
      count: c.count
    }));

    // Build recent activity
    const recentActivity = [];
    recentBlogs.forEach(b => recentActivity.push({ type: 'blog', text: `New blog: ${b.title}`, user: b.authorName, time: b.createdAt }));
    recentEbooks.forEach(e => recentActivity.push({ type: 'ebook', text: `New ebook: ${e.title}`, user: (e.authorId || '').toString(), time: e.createdAt }));
    recentUsers.forEach(u => recentActivity.push({ type: 'user', text: `User registered: ${u.name}`, user: u.email, time: u.createdAt }));
    recentComments.forEach(c => recentActivity.push({ type: 'comment', text: `Comment on ${c.blogId?.title || 'a blog'}`, user: c.userName, time: c.createdAt }));
    recentTransactions.forEach(t => recentActivity.push({ type: 'transaction', text: t.description || t.type, user: '', time: t.createdAt }));

    recentActivity.sort((a, b) => new Date(b.time) - new Date(a.time));

    res.status(200).json({
      success: true,
      data: {
        totals: {
          users: totalUsers,
          blogs: totalBlogs,
          ebooks: totalEbooks,
          comments: totalComments,
          categories: totalCategories
        },
        recentActivity: recentActivity.slice(0, 10),
        categoryDistribution
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};



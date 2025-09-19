const ContactMessage = require('../models/ContactMessage');
const { notifyAdmins, notifyUser } = require('../utils/notificationService');

exports.submit = async (req, res) => {
  try {
    const message = await ContactMessage.create(req.body);
    try {
      await notifyAdmins(
        'New Contact Message',
        `${message.name} (${message.email}) sent: ${message.subject}`,
        'info',
        'high',
        {}
      );
    } catch (e) {}
    res.status(201).json({ success: true, data: message });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
};

exports.list = async (req, res) => {
  try {
    const messages = await ContactMessage.find().sort('-createdAt');
    res.status(200).json({ success: true, data: messages });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.answer = async (req, res) => {
  try {
    const message = await ContactMessage.findById(req.params.id);
    if (!message) return res.status(404).json({ success: false, message: 'Message not found' });
    message.answer = req.body.answer || '';
    message.status = 'answered';
    message.answeredBy = req.user.id;
    await message.save();
    res.status(200).json({ success: true, data: message });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
};



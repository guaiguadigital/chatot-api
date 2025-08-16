const express = require('express');
const router = express.Router();
const Message = require('../models/Message');

// Get messages by thread
router.get('/:threadId', async (req, res) => {
  try {
    const messages = await Message.find({ threadId: req.params.threadId });
    res.json(messages);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Send message
router.post('/', async (req, res) => {
  try {
    const { userId, text, threadId } = req.body;
    const message = new Message({ userId, text, threadId });
    await message.save();
    res.json(message);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;

const express = require('express');
const { protect } = require('../middlewares/auth');
const router = express.Router();
const rateLimit = require('express-rate-limit');
const { askAI } = require('../controllers/aiController');
const askLimiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 5, standardHeaders: true, legacyHeaders: false });
router.post('/ask', protect, askLimiter, askAI);

// Placeholder routes - implement OpenAI integration
router.post('/query', protect, (req, res) => {
  res.json({ message: 'AI Query endpoint' });
});

router.get('/history', protect, (req, res) => {
  res.json({ message: 'Get AI query history' });
});

module.exports = router;

const router = require('express').Router();
const rateLimit = require('express-rate-limit');
const authMiddleware = require('../middleware/authMiddleware');
const c = require('../controllers/authController');

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many auth attempts. Please try again later.' },
});

router.post('/register', authLimiter, c.register);
router.post('/login', authLimiter, c.login);
router.post('/logout', authMiddleware, c.logout);
router.get('/me', authMiddleware, c.me);
router.put('/profile', authMiddleware, c.updateProfile);
router.put('/change-password', authMiddleware, c.changePassword);

module.exports = router;

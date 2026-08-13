const router = require('express').Router();
const authMiddleware = require('../middleware/authMiddleware');
const c = require('../controllers/dashboardController');

router.use(authMiddleware);
router.get('/admin', (req, res, next) => {
  if (req.user.role !== 'admin') return res.status(403).json({ success: false, message: 'Forbidden' });
  return c.admin(req, res, next);
});
router.get('/lawyer', (req, res, next) => {
  if (req.user.role !== 'lawyer') return res.status(403).json({ success: false, message: 'Forbidden' });
  return c.lawyer(req, res, next);
});
router.get('/staff', (req, res, next) => {
  if (req.user.role !== 'staff') return res.status(403).json({ success: false, message: 'Forbidden' });
  return c.staff(req, res, next);
});
router.get('/client', (req, res, next) => {
  if (req.user.role !== 'client') return res.status(403).json({ success: false, message: 'Forbidden' });
  return c.client(req, res, next);
});

module.exports = router;

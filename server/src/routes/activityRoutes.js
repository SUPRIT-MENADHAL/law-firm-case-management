const router = require('express').Router();
const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');
const c = require('../controllers/activityController');

router.use(authMiddleware);
router.get('/', roleMiddleware('admin'), c.list);
router.get('/case/:caseId', c.listForCase);

module.exports = router;

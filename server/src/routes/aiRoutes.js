const router = require('express').Router();
const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');
const c = require('../controllers/aiController');

router.use(authMiddleware, roleMiddleware('admin', 'lawyer'));
router.get('/status', c.status);
router.post('/summarize-document', c.summarizeDocument);
router.post('/analyze-document', c.analyzeDocument);
router.post('/ask-case', c.askCase);
router.post('/extract-information', c.extractInformation);

module.exports = router;

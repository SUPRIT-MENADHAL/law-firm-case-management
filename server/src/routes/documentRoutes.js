const router = require('express').Router();
const authMiddleware = require('../middleware/authMiddleware');
const c = require('../controllers/documentController');

router.use(authMiddleware);
router.post('/upload', c.upload);
router.get('/case/:caseId', c.listForCase);
router.get('/:id', c.getOne);
router.patch('/:id/visibility', c.setVisibility);
router.delete('/:id', c.remove);

module.exports = router;

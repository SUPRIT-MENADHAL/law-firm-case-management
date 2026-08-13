const router = require('express').Router();
const authMiddleware = require('../middleware/authMiddleware');
const c = require('../controllers/hearingController');

router.use(authMiddleware);
router.get('/', c.list);
router.get('/case/:caseId', c.listForCase);
router.post('/', c.create);
router.put('/:id', c.update);
router.delete('/:id', c.remove);

module.exports = router;

const router = require('express').Router();
const authMiddleware = require('../middleware/authMiddleware');
const c = require('../controllers/lawyerController');

router.use(authMiddleware);
router.get('/', c.list);
router.get('/:id', c.getOne);
router.post('/', c.create); // admin-only checked in controller via register actor
router.put('/:id', c.update);

module.exports = router;

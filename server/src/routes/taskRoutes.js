const router = require('express').Router();
const authMiddleware = require('../middleware/authMiddleware');
const c = require('../controllers/taskController');

router.use(authMiddleware);
router.get('/', c.list);
router.get('/:id', c.getOne);
router.post('/', c.create);
router.put('/:id', c.update);
router.delete('/:id', c.remove);
router.patch('/:id/status', c.setStatus);

module.exports = router;

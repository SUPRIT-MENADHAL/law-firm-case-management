const router = require('express').Router();
const authMiddleware = require('../middleware/authMiddleware');
const c = require('../controllers/clientController');

router.use(authMiddleware);
router.get('/', c.list);
router.get('/:id', c.getOne);
router.post('/', c.create);
router.put('/:id', c.update);

module.exports = router;

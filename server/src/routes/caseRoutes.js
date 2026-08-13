const router = require('express').Router();
const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');
const c = require('../controllers/caseController');

router.use(authMiddleware);

router.get('/', c.list);
router.get('/mine', c.myCases);
router.get('/:id', c.getOne);

router.post('/', roleMiddleware('admin', 'lawyer'), c.create);
router.put('/:id', c.update);
router.delete('/:id', roleMiddleware('admin'), c.remove);

router.patch('/:id/status', roleMiddleware('admin', 'lawyer'), c.setStatus);
router.patch('/:id/assign-lawyer', roleMiddleware('admin', 'lawyer'), c.assignLawyer);
router.patch('/:id/assign-staff', roleMiddleware('admin', 'lawyer'), c.assignStaff);

module.exports = router;

const router = require('express').Router();
const c = require('../controllers/workoutController');
router.get('/', c.index);
router.post('/start', c.start);
router.post('/sets', c.addSet);
router.post('/sets/:id/delete', c.removeSet);
router.post('/finish', c.finish);
router.post('/cancel', c.cancel);
module.exports = router;

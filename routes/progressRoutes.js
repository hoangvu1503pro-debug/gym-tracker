const router = require('express').Router();
const c = require('../controllers/progressController');
router.get('/', c.index);
router.post('/', c.save);
router.post('/:id/delete', c.remove);
module.exports = router;

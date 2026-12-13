const router = require('express').Router();
const c = require('../controllers/historyController');
router.get('/', c.index);
router.get('/:id', c.show);
router.post('/:id/delete', c.remove);
module.exports = router;

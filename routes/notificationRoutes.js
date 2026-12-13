const router = require('express').Router();
const c = require('../controllers/notificationController');
router.get('/', c.index);
router.post('/read', c.readAll);
module.exports = router;

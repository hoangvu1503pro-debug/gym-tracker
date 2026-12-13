const router = require('express').Router();
const c = require('../controllers/settingsController');
const path = require('path');
const multer = require('multer');
const types = { 'image/jpeg': '.jpg', 'image/png': '.png', 'image/webp': '.webp' };
const upload = multer({
  storage: multer.diskStorage({
    destination: path.join(__dirname, '../public/uploads'),
    filename: (req, file, cb) => cb(null, `u${req.user.id}-${Date.now()}${types[file.mimetype]}`),
  }),
  limits: { fileSize: 2 * 1024 * 1024 },
  fileFilter: (req, file, cb) => cb(null, Boolean(types[file.mimetype])),
});
router.get('/', c.index);
router.post('/', upload.single('avatar'), c.save);
router.post('/password', c.password);
module.exports = router;

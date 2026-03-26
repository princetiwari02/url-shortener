const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth.middleware');
const optionalAuth = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (token) {
    try {
      const jwt = require('jsonwebtoken');
      req.user = jwt.verify(token, process.env.JWT_SECRET);
    } catch {}
  }
  next();
};
const { shortenUrl, getStats, getMyUrls, deleteUrl } = require('../controllers/url.controller');

router.post('/shorten', optionalAuth, shortenUrl);
router.get('/my', auth, getMyUrls);
router.get('/:code/stats', getStats);
router.delete('/:code', auth, deleteUrl);

module.exports = router;

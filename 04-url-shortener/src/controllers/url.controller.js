const { nanoid } = require('nanoid');
const Url = require('../models/url.model');

// POST /api/url/shorten
exports.shortenUrl = async (req, res) => {
  try {
    const { originalUrl, customAlias, expiresInDays } = req.body;
    if (!originalUrl) return res.status(400).json({ message: 'originalUrl is required' });

    // Validate URL
    try { new URL(originalUrl); } catch {
      return res.status(400).json({ message: 'Invalid URL format' });
    }

    // Handle custom alias
    let shortCode = customAlias || nanoid(7);
    if (customAlias) {
      const exists = await Url.findOne({ shortCode: customAlias });
      if (exists) return res.status(409).json({ message: 'Custom alias already taken' });
    }

    const expiresAt = expiresInDays
      ? new Date(Date.now() + expiresInDays * 24 * 60 * 60 * 1000)
      : null;

    const url = await Url.create({
      originalUrl,
      shortCode,
      customAlias: customAlias || null,
      user: req.user?.id || null,
      expiresAt,
    });

    const baseUrl = process.env.BASE_URL || `http://localhost:${process.env.PORT || 5000}`;
    res.status(201).json({
      shortUrl: `${baseUrl}/${shortCode}`,
      shortCode,
      originalUrl,
      expiresAt,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /:code — redirect
exports.redirectUrl = async (req, res) => {
  try {
    const url = await Url.findOne({ shortCode: req.params.code });
    if (!url || !url.isActive) return res.status(404).json({ message: 'URL not found' });
    if (url.expiresAt && url.expiresAt < new Date())
      return res.status(410).json({ message: 'URL has expired' });

    // Track click
    url.clicks.push({
      ip: req.ip,
      userAgent: req.headers['user-agent'],
      referer: req.headers['referer'] || '',
    });
    url.totalClicks += 1;
    await url.save();

    res.redirect(url.originalUrl);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/url/:code/stats
exports.getStats = async (req, res) => {
  try {
    const url = await Url.findOne({ shortCode: req.params.code });
    if (!url) return res.status(404).json({ message: 'URL not found' });
    res.json({
      originalUrl: url.originalUrl,
      shortCode: url.shortCode,
      totalClicks: url.totalClicks,
      createdAt: url.createdAt,
      expiresAt: url.expiresAt,
      recentClicks: url.clicks.slice(-10).reverse(),
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/url/my — get current user's URLs (auth required)
exports.getMyUrls = async (req, res) => {
  try {
    const urls = await Url.find({ user: req.user.id })
      .sort({ createdAt: -1 })
      .select('-clicks');
    res.json(urls);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// DELETE /api/url/:code
exports.deleteUrl = async (req, res) => {
  try {
    const url = await Url.findOne({ shortCode: req.params.code, user: req.user.id });
    if (!url) return res.status(404).json({ message: 'URL not found' });
    await url.deleteOne();
    res.json({ message: 'URL deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

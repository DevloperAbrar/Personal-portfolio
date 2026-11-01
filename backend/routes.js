const express = require('express');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const multer = require('multer');
const fs = require('fs');
const path = require('path');
const rateLimit = require('express-rate-limit');
const { Contact, registry } = require('./models');

const router = express.Router();
const uploadDir = path.join(__dirname, 'uploads');
fs.mkdirSync(uploadDir, { recursive: true });

const EXT = { 'image/jpeg': '.jpg', 'image/png': '.png', 'image/webp': '.webp' };
const upload = multer({
  storage: multer.diskStorage({
    destination: uploadDir,
    filename: (req, file, cb) => cb(null, `${Date.now()}-${crypto.randomBytes(4).toString('hex')}${EXT[file.mimetype]}`),
  }),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) =>
    EXT[file.mimetype] ? cb(null, true) : cb(new Error('Only JPG, PNG or WEBP images are allowed')),
});

const removeFile = (p) => {
  if (p) fs.unlink(path.join(uploadDir, path.basename(p)), () => {});
};
const safeEqual = (a, b) => {
  const A = Buffer.from(String(a));
  const B = Buffer.from(String(b));
  return A.length === B.length && crypto.timingSafeEqual(A, B);
};
const limiter = (limit, minutes) =>
  rateLimit({
    windowMs: minutes * 60 * 1000,
    limit,
    standardHeaders: true,
    legacyHeaders: false,
    message: { message: 'Too many requests. Please try again later.' },
  });
const auth = (req, res, next) => {
  try {
    jwt.verify((req.headers.authorization || '').replace('Bearer ', ''), process.env.JWT_SECRET);
    next();
  } catch {
    res.status(401).json({ message: 'Unauthorized' });
  }
};
const fail = (res, e) =>
  e.name === 'ValidationError'
    ? res.status(400).json({ message: Object.values(e.errors).map((x) => x.message).join(', ') })
    : res.status(500).json({ message: 'Server error' });

const sort = { order: 1, createdAt: -1 };

/* ---------- PUBLIC ---------- */
router.get('/public/content', async (req, res) => {
  try {
    const [achievements, partners, testimonials] = await Promise.all([
      registry.achievements.model.find().sort(sort).lean(),
      registry.partners.model.find().sort(sort).lean(),
      registry.testimonials.model.find().sort(sort).lean(),
    ]);
    res.set('Cache-Control', 'public, max-age=30');
    res.json({ achievements, partners, testimonials });
  } catch (e) {
    fail(res, e);
  }
});

router.post('/contact', limiter(5, 15), async (req, res) => {
  try {
    const { name, email, subject, message, website } = req.body || {};
    if (website) return res.json({ ok: true }); // honeypot: bots fill this
    const clean = (v, max) => String(v || '').trim().slice(0, max);
    const data = {
      name: clean(name, 100),
      email: clean(email, 150),
      subject: clean(subject, 150),
      message: clean(message, 3000),
    };
    if (!data.name || !/^\S+@\S+\.\S+$/.test(data.email) || data.message.length < 10) {
      return res.status(400).json({ message: 'Please enter your name, a valid email and a message (10+ characters).' });
    }
    await Contact.create(data);
    res.status(201).json({ ok: true });
  } catch (e) {
    fail(res, e);
  }
});

/* ---------- ADMIN ---------- */
router.post('/admin/login', limiter(10, 15), (req, res) => {
  const { email, password } = req.body || {};
  if (safeEqual(email, process.env.ADMIN_EMAIL) && safeEqual(password, process.env.ADMIN_PASSWORD)) {
    const token = jwt.sign({ role: 'admin' }, process.env.JWT_SECRET, { expiresIn: '12h' });
    return res.json({ token });
  }
  res.status(401).json({ message: 'Wrong email or password' });
});

router.get('/admin/contacts', auth, async (req, res) => {
  try {
    res.json(await Contact.find().sort({ createdAt: -1 }).lean());
  } catch (e) {
    fail(res, e);
  }
});
router.patch('/admin/contacts/:id/read', auth, async (req, res) => {
  try {
    await Contact.findByIdAndUpdate(req.params.id, { read: true });
    res.json({ ok: true });
  } catch (e) {
    fail(res, e);
  }
});
router.delete('/admin/contacts/:id', auth, async (req, res) => {
  try {
    await Contact.findByIdAndDelete(req.params.id);
    res.json({ ok: true });
  } catch (e) {
    fail(res, e);
  }
});

/* Generic CRUD: achievements, partners, testimonials */
router.param('type', (req, res, next, type) => {
  if (!registry[type]) return res.status(404).json({ message: 'Unknown type' });
  req.cfg = registry[type];
  next();
});

const pickBody = (req) => {
  const out = {};
  req.cfg.fields.forEach((f) => {
    if (req.body[f] !== undefined) out[f] = f === 'order' ? Number(req.body[f]) || 0 : String(req.body[f]).trim();
  });
  return out;
};

router.get('/admin/:type', auth, async (req, res) => {
  try {
    res.json(await req.cfg.model.find().sort(sort).lean());
  } catch (e) {
    fail(res, e);
  }
});

router.post('/admin/:type', auth, upload.single('image'), async (req, res) => {
  try {
    const doc = await req.cfg.model.create({
      ...pickBody(req),
      image: req.file ? `/uploads/${req.file.filename}` : '',
    });
    res.status(201).json(doc);
  } catch (e) {
    if (req.file) removeFile(req.file.filename);
    fail(res, e);
  }
});

router.put('/admin/:type/:id', auth, upload.single('image'), async (req, res) => {
  try {
    const doc = await req.cfg.model.findById(req.params.id);
    if (!doc) {
      if (req.file) removeFile(req.file.filename);
      return res.status(404).json({ message: 'Not found' });
    }
    Object.assign(doc, pickBody(req));
    if (req.file) {
      removeFile(doc.image);
      doc.image = `/uploads/${req.file.filename}`;
    }
    await doc.save();
    res.json(doc);
  } catch (e) {
    if (req.file) removeFile(req.file.filename);
    fail(res, e);
  }
});

router.delete('/admin/:type/:id', auth, async (req, res) => {
  try {
    const doc = await req.cfg.model.findByIdAndDelete(req.params.id);
    if (doc) removeFile(doc.image);
    res.json({ ok: true });
  } catch (e) {
    fail(res, e);
  }
});

module.exports = router;
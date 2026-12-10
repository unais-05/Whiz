const crypto = require('crypto');
const Confession = require('../models/Confession');

const hashDeviceId = (deviceId) =>
  crypto.createHash('sha256').update(String(deviceId)).digest('hex');

// ---------------------------------------------------------------------------
// [CONFESSION WALL] DUMMY SEED DATA (22 posts -> shows 3 cycling 10-by-10 patterns!)
// ---------------------------------------------------------------------------

const DUMMY_CONFESSIONS = [
  { text: 'I still check my old best friend’s Spotify playlists just to see what kind of week they’re having.', from: 'Anonymous', to: 'You know who', hintBranch: 'CSA', hintYear: '2nd Year', hintGender: 'Male' },
  { text: 'I pretended I didn’t see my neighbor at the grocery store so I wouldn’t have to make small talk.', from: 'Anonymous', to: '', hintBranch: '', hintYear: '', hintGender: '' },
  { text: 'My whole team thinks I’m a productivity genius, but I mostly just rename variables cleanly and drink iced coffee.', from: 'Sleepy Dev', to: 'CS Lab', hintBranch: 'CSB', hintYear: '3rd Year', hintGender: '' },
  { text: 'I’ve kept a ticket stub in my wallet for four years because I can’t bring myself to throw that memory away.', from: 'Anonymous', to: 'Last row', hintBranch: 'ECA', hintYear: '4th Year', hintGender: 'Female' },
  { text: 'Sometimes I sit in my parked car for 15 minutes after getting home just to enjoy complete silence.', from: 'Anonymous', to: '', hintBranch: '', hintYear: '', hintGender: '' },
  { text: 'I told everyone I was “busy with a deadline” last Friday when I was actually rewatching comfort cartoons in pajamas.', from: 'Anonymous', to: 'My group', hintBranch: 'ME', hintYear: '2nd Year', hintGender: 'Male' },
  { text: 'I accidentally liked a photo from 2019 while stalking someone’s profile and immediately deactivated my account for two days.', from: 'Anonymous', to: '', hintBranch: 'CSC', hintYear: '1st Year', hintGender: 'Female' },
  { text: 'I still rehearse imaginary arguments in the shower that I’ll never actually have.', from: 'Anonymous', to: '', hintBranch: '', hintYear: '', hintGender: '' },
  { text: 'I secretly buy the fancy bakery croissants on Mondays and eat them before anyone wakes up.', from: 'Anonymous', to: 'Roommate', hintBranch: 'EEE', hintYear: '3rd Year', hintGender: '' },
  { text: 'I learned 80% of a Node.js course, panicked for 5 months, and still came back to build a real app anyway.', from: 'Anonymous', to: 'Everyone', hintBranch: 'CSA', hintYear: '4th Year', hintGender: 'Male' },
  { text: 'I keep two different playlists: one for when people are in my car, and one for driving alone at midnight.', from: 'Anonymous', to: '', hintBranch: '', hintYear: '', hintGender: '' },
  { text: 'I gave my friend terrible relationship advice two years ago and they’re somehow happily engaged now.', from: 'Anonymous', to: '', hintBranch: 'CU', hintYear: '4th Year', hintGender: 'Female' },
  { text: 'Whenever a waiter says "enjoy your meal," I still accidentally say "you too" at least once a month.', from: 'Anonymous', to: '', hintBranch: '', hintYear: '', hintGender: '' },
  { text: 'I write long honest replies in my notes app and then delete them instead of sending.', from: 'Anonymous', to: 'Library 2nd floor', hintBranch: 'ECB', hintYear: '2nd Year', hintGender: '' },
  { text: 'I’ve had the same browser tab open for three months promising myself I’ll read it this weekend.', from: 'Anonymous', to: '', hintBranch: '', hintYear: '', hintGender: '' },
  { text: 'I told my boss I understood the spreadsheet, then spent two hours Googling what VLOOKUP actually does.', from: 'Anonymous', to: '', hintBranch: 'EB', hintYear: '3rd Year', hintGender: 'Male' },
  { text: 'I leave one piece of chocolate in the box so I can tell myself I didn’t finish the whole thing.', from: 'Anonymous', to: '', hintBranch: '', hintYear: '', hintGender: '' },
  { text: 'I still look back at the city lights whenever a flight takes off, pretending I’m in a movie.', from: 'Anonymous', to: '', hintBranch: 'CSA', hintYear: '1st Year', hintGender: 'Female' },
  { text: 'I bought running shoes in January and they’ve exclusively been used to take out the trash.', from: 'Anonymous', to: '', hintBranch: '', hintYear: '', hintGender: '' },
  { text: 'I secretly root for the villain in half the shows I watch because they’re better organized.', from: 'Anonymous', to: '', hintBranch: 'CSB', hintYear: '2nd Year', hintGender: '' },
  { text: 'I’ve been using the same "temporary" password for my Wi-Fi since 2021.', from: 'Anonymous', to: '', hintBranch: '', hintYear: '', hintGender: '' },
  { text: 'I wrote a secret note on Whiz just to see my own words turn to ash in 30 seconds.', from: 'Anonymous', to: 'Whiz', hintBranch: 'CSC', hintYear: '4th Year', hintGender: '' },
];

// Seeds initial dummy confessions once if the collection has fewer than 5 confessions
const seedDummyConfessionsIfEmpty = async () => {
  const count = await Confession.countDocuments();
  if (count >= 5) return;

  const existing = await Confession.find().select('text');
  const existingTexts = new Set(existing.map((c) => c.text));

  const now = Date.now();
  const docs = DUMMY_CONFESSIONS.filter((d) => !existingTexts.has(d.text)).map(
    (item, idx) => ({
      ...item,
      isHidden: false,
      // Stagger timestamps by 5 minutes each so ordering is clean
      createdAt: new Date(now - (idx + 1) * 5 * 60 * 1000),
      updatedAt: new Date(now - (idx + 1) * 5 * 60 * 1000),
    })
  );

  if (docs.length > 0) {
    await Confession.insertMany(docs);
  }
};

// ---------------------------------------------------------------------------
// 1. GET PUBLIC CONFESSION WALL (Public -> GET /api/confessions)
// ---------------------------------------------------------------------------

const getConfessions = async (req, res) => {
  try {
    await seedDummyConfessionsIfEmpty();

    // Only return confessions that are NOT hidden by an admin.
    // Explicitly select fields so `reports` is NEVER leaked to the public!
    const confessions = await Confession.find({ isHidden: false })
      .sort('-createdAt')
      .select('from to hintBranch hintYear hintGender text likes createdAt');

    res.status(200).json({
      status: 'success',
      results: confessions.length,
      data: { confessions },
    });
  } catch (err) {
    res.status(500).json({
      status: 'error',
      message: 'Could not load confessions',
    });
  }
};

// ---------------------------------------------------------------------------
// 2. POST ANONYMOUS CONFESSION (Public -> POST /api/confessions)
// ---------------------------------------------------------------------------

const createConfession = async (req, res) => {
  try {
    // Example req.body:
    // {
    //   from: 'Anonymous',
    //   to: 'Someone in CSA',
    //   hintBranch: 'CSA',
    //   hintYear: '2nd Year',
    //   hintGender: 'Male',
    //   text: 'I actually love Monday mornings.'
    // }
    const {
      text,
      from,
      to = '',
      hintBranch = '',
      hintYear = '',
      hintGender = '',
    } = req.body;

    if (!text || typeof text !== 'string' || !text.trim()) {
      return res.status(400).json({
        status: 'fail',
        message: 'Please write a confession before posting',
      });
    }

    const cleanFrom =
      typeof from === 'string' && from.trim() ? from.trim() : 'Anonymous';

    const confession = await Confession.create({
      from: cleanFrom,
      to: typeof to === 'string' ? to.trim() : '',
      hintBranch: typeof hintBranch === 'string' ? hintBranch.trim() : '',
      hintYear: typeof hintYear === 'string' ? hintYear.trim() : '',
      hintGender: typeof hintGender === 'string' ? hintGender.trim() : '',
      text: text.trim(),
    });

    res.status(201).json({
      status: 'success',
      data: {
        confession: {
          _id: confession._id,
          from: confession.from,
          to: confession.to,
          hintBranch: confession.hintBranch,
          hintYear: confession.hintYear,
          hintGender: confession.hintGender,
          text: confession.text,
          likes: confession.likes,
          createdAt: confession.createdAt,
        },
      },
    });
  } catch (err) {
    if (err.name === 'ValidationError') {
      const message = Object.values(err.errors)
        .map((e) => e.message)
        .join(', ');
      return res.status(400).json({ status: 'fail', message });
    }

    res.status(500).json({
      status: 'error',
      message: 'Could not post confession',
    });
  }
};

// ---------------------------------------------------------------------------
// 3. REPORT CONFESSION (Protected: login required -> POST /api/confessions/:id/report)
// ---------------------------------------------------------------------------

const reportConfession = async (req, res) => {
  try {
    // Example req.body: { reason: 'Harassment', message: 'Contains someone’s real name' }
    const { reason, message } = req.body;

    if (!reason || !message || !message.trim()) {
      return res.status(400).json({
        status: 'fail',
        message: 'Both a reason and a message are required to report',
      });
    }

    const confession = await Confession.findById(req.params.id);
    if (!confession) {
      return res.status(404).json({
        status: 'fail',
        message: 'Confession not found',
      });
    }

    // Prevent the same logged-in user from submitting duplicate reports on one post
    const alreadyReported = confession.reports.some(
      (r) => r.reporter.toString() === req.user._id.toString()
    );
    if (alreadyReported) {
      return res.status(409).json({
        status: 'fail',
        message: 'You have already reported this confession',
      });
    }

    confession.reports.push({
      reporter: req.user._id, // Attached by `protect` middleware
      reason: reason.trim(),
      message: message.trim(),
    });

    await confession.save();

    res.status(201).json({
      status: 'success',
      message: 'Report submitted for review',
    });
  } catch (err) {
    if (err.name === 'CastError') {
      return res.status(400).json({
        status: 'fail',
        message: 'Invalid confession ID',
      });
    }

    res.status(500).json({
      status: 'error',
      message: 'Could not submit report',
    });
  }
};

// ---------------------------------------------------------------------------
// 4. LIKE / REACT TO CONFESSION (Public -> POST /api/confessions/:id/like)
// ---------------------------------------------------------------------------

const likeConfession = async (req, res) => {
  try {
    // Example req.body: { deviceId: 'uuid-from-localStorage' }
    const rawDeviceId =
      (typeof req.body?.deviceId === 'string' && req.body.deviceId.trim()) ||
      req.headers['x-device-id'] ||
      req.ip ||
      'unknown-device';
    const deviceHash = hashDeviceId(rawDeviceId);

    // Explicitly `.select('+likedBy')` because `likedBy` is hidden by default (`select: false`)
    const confession = await Confession.findById(req.params.id).select('+likedBy');
    if (!confession) {
      return res.status(404).json({
        status: 'fail',
        message: 'Confession not found',
      });
    }

    // Prevent the same device from liking the same confession multiple times
    if (confession.likedBy.includes(deviceHash)) {
      return res.status(200).json({
        status: 'success',
        data: { likes: confession.likes, alreadyLiked: true },
      });
    }

    confession.likedBy.push(deviceHash);
    confession.likes += 1;
    await confession.save();

    res.status(200).json({
      status: 'success',
      data: { likes: confession.likes, alreadyLiked: false },
    });
  } catch (err) {
    if (err.name === 'CastError') {
      return res.status(400).json({
        status: 'fail',
        message: 'Invalid confession ID',
      });
    }

    res.status(500).json({
      status: 'error',
      message: 'Could not update reaction',
    });
  }
};

module.exports = {
  getConfessions,
  createConfession,
  reportConfession,
  likeConfession,
};

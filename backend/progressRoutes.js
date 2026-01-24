// Progress Tracking Routes with Observer Pattern Integration

const express = require('express');
const router = express.Router();
const mysql = require('mysql2');
const { progressTracker } = require('./progressObserver');

// MySQL connection (assuming it's passed or created here)
const db = mysql.createConnection({
  host: 'localhost',
  user: 'root',
  password: '',
  database: 'fitness_app'
});

// Get progress for a user
router.get('/progress/:userId', (req, res) => {
  const { userId } = req.params;
  db.query('SELECT * FROM progress_tracking WHERE user_id = ? ORDER BY date DESC', [userId], (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ progress: results });
  });
});

// Add or update progress (triggers Observer notification)
router.post('/progress', (req, res) => {
  const { userId, weight, caloriesConsumed, notes } = req.body;

  db.query(
    `INSERT INTO progress_tracking (user_id, weight, calories_consumed, notes)
     VALUES (?, ?, ?, ?)
     ON DUPLICATE KEY UPDATE
     weight=VALUES(weight), calories_consumed=VALUES(calories_consumed), notes=VALUES(notes)`,
    [userId, weight, caloriesConsumed, notes],
    (err, result) => {
      if (err) return res.status(500).json({ error: err.message });

      // Notify observers about the progress update
      const progressData = {
        user_id: userId,
        date: new Date().toISOString().split('T')[0],
        weight,
        calories_consumed: caloriesConsumed,
        notes
      };
      progressTracker.notifyObservers(progressData);

      res.json({ success: true, progressData });
    }
  );
});

module.exports = router;

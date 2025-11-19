const express = require('express');
const cors = require('cors');
const predictModel = require('./ml/predict_model');
const db = require('./db');

const app = express();
const PORT = process.env.PORT || 8000;

// Middleware
app.use(cors());
app.use(express.json());

// Prediction endpoint
app.post('/api/predict', async (req, res) => {
  try {
    const { gpa = 0, attendance_rate = 0, parent_education = 0, income_level = 0 } = req.body;

    const features = [
      parseFloat(gpa),
      parseFloat(attendance_rate),
      parseFloat(parent_education),
      parseFloat(income_level)
    ];

    const { prediction, probability } = await predictModel.predict(features);

    // Save prediction to database
    db.run(
      'INSERT INTO student_predictions (gpa, attendance_rate, parent_education, income_level, prediction, probability) VALUES (?, ?, ?, ?, ?, ?)',
      [gpa, attendance_rate, parent_education, income_level, prediction, probability],
      function(err) {
        if (err) {
          console.error('Error saving prediction:', err);
        }
      }
    );

    res.json({ prediction, probability });
  } catch (err) {
    console.error('Prediction error:', err);
    res.status(500).json({ error: 'Prediction failed: ' + err.message });
  }
});

// Get prediction history
app.get('/api/predictions', (req, res) => {
  const limit = parseInt(req.query.limit) || 50;
  db.all(
    'SELECT * FROM student_predictions ORDER BY created_at DESC LIMIT ?',
    [limit],
    (err, rows) => {
      if (err) {
        res.status(500).json({ error: err.message });
      } else {
        res.json(rows);
      }
    }
  );
});

// Get model metadata
app.get('/api/model-info', (req, res) => {
  db.get(
    'SELECT * FROM model_metadata ORDER BY training_date DESC LIMIT 1',
    [],
    (err, row) => {
      if (err) {
        res.status(500).json({ error: err.message });
      } else {
        res.json(row || { message: 'No model metadata found' });
      }
    }
  );
});

// Start server
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

module.exports = app;
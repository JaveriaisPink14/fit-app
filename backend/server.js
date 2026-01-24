const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const mysql = require('mysql2');
const cors = require('cors');
const bodyParser = require('body-parser');
const bcrypt = require('bcrypt');
const validator = require('validator');
const progressRoutes = require('./progressRoutes');

const app = express();
app.use(cors());
app.use(bodyParser.json());

// MySQL connection
const db = mysql.createConnection({
  host: 'localhost',
  user: 'root', // your MySQL username
  password: '', // your MySQL password
  database: 'fitness_app'
});

db.connect((err) => {
  if (err) {
    console.error('Error connecting to MySQL:', err);
    return;
  }
  console.log('Connected to MySQL');
});


// -------------------- TABLE CREATION --------------------

// Users Table
db.query(`
  CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    name VARCHAR(255) NOT NULL
  )
`, (err) => {
  if (err) console.error('Error creating users table:', err);
});

// Profiles Table
db.query(`
  CREATE TABLE IF NOT EXISTS profiles (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    age INT,
    weight FLOAT,
    height FLOAT,
    gender ENUM('male', 'female', 'other'),
    health_goal ENUM('lose_weight', 'maintain_weight', 'gain_weight', 'build_muscle'),
    activity_level ENUM('sedentary', 'lightly_active', 'moderately_active', 'very_active'),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  )
`, (err) => {
  if (err) console.error('Error creating profiles table:', err);
});

// Recipes Table
db.query(`
  CREATE TABLE IF NOT EXISTS recipes (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    ingredients TEXT,
    instructions TEXT,
    calories INT,
    protein FLOAT,
    carbs FLOAT,
    fat FLOAT,
    category VARCHAR(255),
    prepTime INT,
    image VARCHAR(255)
  )
`, (err) => {
  if (err) console.error('Error creating recipes table:', err);
});

// Add missing columns if they don't exist
db.query(`
  ALTER TABLE recipes ADD COLUMN IF NOT EXISTS category VARCHAR(255)
`, (err) => {
  if (err) console.error('Error adding category column:', err);
});

db.query(`
  ALTER TABLE recipes ADD COLUMN IF NOT EXISTS prepTime INT
`, (err) => {
  if (err) console.error('Error adding prepTime column:', err);
});

// Add image column if it doesn't exist
db.query(`
  ALTER TABLE recipes ADD COLUMN IF NOT EXISTS image VARCHAR(255)
`, (err) => {
  if (err) console.error('Error adding image column:', err);
});

// Diet Plans Table
db.query(`
  CREATE TABLE IF NOT EXISTS diet_plans (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    date_created DATE DEFAULT (CURRENT_DATE),
    total_calories INT,
    goal_type ENUM('lose_weight', 'maintain_weight', 'gain_weight', 'build_muscle'),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  )
`, (err) => {
  if (err) console.error('Error creating diet_plans table:', err);
});

// Diet Plan Meals Table
db.query(`
  CREATE TABLE IF NOT EXISTS diet_plan_meals (
    id INT AUTO_INCREMENT PRIMARY KEY,
    plan_id INT NOT NULL,
    recipe_id INT NOT NULL,
    meal_type ENUM('Breakfast', 'Lunch', 'Dinner', 'Snack'),
    portion_size VARCHAR(50),
    frequency VARCHAR(50),
    FOREIGN KEY (plan_id) REFERENCES diet_plans(id) ON DELETE CASCADE,
    FOREIGN KEY (recipe_id) REFERENCES recipes(id) ON DELETE CASCADE
  )
`, (err) => {
  if (err) console.error('Error creating diet_plan_meals table:', err);
});

// Progress Tracking Table
db.query(`
  CREATE TABLE IF NOT EXISTS progress_tracking (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    date DATE DEFAULT (CURRENT_DATE),
    weight FLOAT,
    calories_consumed INT,
    notes TEXT,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  )
`, (err) => {
  if (err) console.error('Error creating progress_tracking table:', err);
});

// Search History Table
db.query(`
  CREATE TABLE IF NOT EXISTS search_history (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT,
    search_query VARCHAR(255),
    search_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  )
`, (err) => {
  if (err) console.error('Error creating search_history table:', err);
});

// Contact Submissions Table
db.query(`
  CREATE TABLE IF NOT EXISTS contact_submissions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL,
    subject VARCHAR(255) NOT NULL,
    message TEXT NOT NULL,
    submitted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    status ENUM('pending', 'responded', 'closed') DEFAULT 'pending'
  )
`, (err) => {
  if (err) console.error('Error creating contact_submissions table:', err);
});


// -------------------- AUTH ROUTES --------------------

// Secure Signup with password validation + hashing
app.post('/api/signup', async (req, res) => {
  const { name, email, password } = req.body;

  // Email validation
  if (!validator.isEmail(email)) {
    return res.status(400).json({ error: 'Please enter a valid email address.' });
  }

  // Password strength validation
  if (!validator.isStrongPassword(password, {
    minLength: 8,
    minLowercase: 1,
    minUppercase: 1,
    minNumbers: 1,
    minSymbols: 1
  })) {
    return res.status(400).json({
      error: 'Password must include at least 8 characters, one uppercase, one lowercase, one number, and one special character.'
    });
  }

  try {
    // Hash the password
    const hashedPassword = await bcrypt.hash(password, 10);

    db.query(
      'INSERT INTO users (name, email, password) VALUES (?, ?, ?)',
      [name, email, hashedPassword],
      (err, result) => {
        if (err) {
          if (err.code === 'ER_DUP_ENTRY') {
            return res.status(400).json({ error: 'Email already registered.' });
          }
          return res.status(500).json({ error: err.message });
        }
        res.json({ user: { id: result.insertId, email, name } });
      }
    );
  } catch (err) {
    res.status(500).json({ error: 'Error hashing password.' });
  }
});


// Secure Login with password comparison
app.post('/api/login', (req, res) => {
  const { email, password } = req.body;

  db.query('SELECT * FROM users WHERE email = ?', [email], async (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    if (results.length === 0) return res.status(401).json({ error: 'Invalid email or password' });

    const user = results[0];
    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    res.json({ user: { id: user.id, email: user.email, name: user.name } });
  });
});


// -------------------- PROFILE ROUTES --------------------
app.get('/api/profile/:userId', (req, res) => {
  const { userId } = req.params;
  db.query('SELECT * FROM profiles WHERE user_id = ?', [userId], (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ profile: results[0] || null });
  });
});

app.post('/api/profile', (req, res) => {
  const { userId, age, weight, height, gender, healthGoal, activityLevel } = req.body;
  db.query(
    `INSERT INTO profiles (user_id, age, weight, height, gender, health_goal, activity_level)
     VALUES (?, ?, ?, ?, ?, ?, ?)
     ON DUPLICATE KEY UPDATE
     age=VALUES(age), weight=VALUES(weight), height=VALUES(height), gender=VALUES(gender),
     health_goal=VALUES(health_goal), activity_level=VALUES(activity_level)`,
    [userId, age, weight, height, gender, healthGoal, activityLevel],
    (err, result) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ success: true });
    }
  );
});

// Diet Plan Routes
app.post('/api/diet-plan', (req, res) => {
  const { userId, mealPlan, goalType } = req.body;

  // Insert diet plan
  db.query(
    'INSERT INTO diet_plans (user_id, total_calories, goal_type) VALUES (?, ?, ?)',
    [userId, mealPlan.totalCalories, goalType],
    (err, result) => {
      if (err) return res.status(500).json({ error: err.message });

      const planId = result.insertId;

      // Insert meals
      const meals = [
        { recipeId: mealPlan.breakfast.id, mealType: 'Breakfast' },
        { recipeId: mealPlan.lunch.id, mealType: 'Lunch' },
        { recipeId: mealPlan.dinner.id, mealType: 'Dinner' },
        { recipeId: mealPlan.snack.id, mealType: 'Snack' }
      ];

      let completed = 0;
      meals.forEach(meal => {
        db.query(
          'INSERT INTO diet_plan_meals (plan_id, recipe_id, meal_type, portion_size, frequency) VALUES (?, ?, ?, ?, ?)',
          [planId, meal.recipeId, meal.mealType, '1 serving', 'daily'],
          (err, result) => {
            if (err) {
              console.error('Error inserting meal:', err);
              return res.status(500).json({ error: err.message });
            }
            completed++;
            if (completed === meals.length) {
              res.json({ success: true, planId });
            }
          }
        );
      });
    }
  );
});


// -------------------- RECIPE ROUTES --------------------
app.get('/api/recipes', (req, res) => {
  db.query('SELECT * FROM recipes', (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ recipes: results });
  });
});

// Auto-migrate recipes on server startup if none exist
db.query('SELECT COUNT(*) as count FROM recipes', (err, results) => {
  if (err) {
    console.error('Error checking recipes count:', err);
    return;
  }

  if (results[0].count === 0) {
    console.log('No recipes found, running migration...');

    // Read recipes from JSON file
    const fs = require('fs');
    const recipesData = JSON.parse(fs.readFileSync('C:/Users/p/OneDrive/Desktop/fitness app/.mgx/src/data/recipes.json', 'utf8'));

    // Insert recipes into database
    recipesData.forEach((recipe, index) => {
      const { name, category, calories, protein, carbs, fat, prepTime, ingredients, instructions, image } = recipe;
      db.query(
        'INSERT INTO recipes (name, ingredients, instructions, calories, protein, carbs, fat, category, prepTime, image) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
        [name, JSON.stringify(ingredients), JSON.stringify(instructions), calories, protein, carbs, fat, category, prepTime, image],
        (err, result) => {
          if (err) {
            console.error('Error inserting recipe:', err);
          } else {
            console.log(`Inserted recipe: ${name}`);
          }
          // Log completion after last insert
          if (index === recipesData.length - 1) {
            console.log('Migration completed successfully');
          }
        }
      );
    });
  } else {
    console.log(`Found ${results[0].count} recipes in database`);
  }
});

// Search History Route
app.post('/api/search-history', (req, res) => {
  const { userId, searchQuery } = req.body;
  console.log('Received search history request:', { userId, searchQuery });
  db.query(
    'INSERT INTO search_history (user_id, search_query) VALUES (?, ?)',
    [userId, searchQuery],
    (err, result) => {
      if (err) {
        console.error('Error inserting search history:', err);
        return res.status(500).json({ error: err.message });
      }
      console.log('Search history inserted successfully:', result);
      res.json({ success: true });
    }
  );
});

// Progress Routes
app.use('/api', progressRoutes);

// Contact Submission Route
app.post('/api/contact', (req, res) => {
  const { name, email, subject, message } = req.body;

  // Basic validation
  if (!name || !email || !subject || !message) {
    return res.status(400).json({ error: 'All fields are required.' });
  }

  // Email validation
  if (!validator.isEmail(email)) {
    return res.status(400).json({ error: 'Please enter a valid email address.' });
  }

  db.query(
    'INSERT INTO contact_submissions (name, email, subject, message) VALUES (?, ?, ?, ?)',
    [name, email, subject, message],
    (err, result) => {
      if (err) {
        console.error('Error inserting contact submission:', err);
        return res.status(500).json({ error: 'Failed to submit contact form. Please try again.' });
      }

      console.log('Contact form submitted successfully:', { id: result.insertId, name, email, subject });
      res.json({
        success: true,
        message: 'Thank you for your message! We will get back to you soon.',
        submissionId: result.insertId
      });
    }
  );
});

// -------------------- SERVER --------------------
app.listen(3001, () => {
  console.log('Backend server running on port 3001');
});

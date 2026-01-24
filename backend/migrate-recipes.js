const mysql = require('mysql2');
const fs = require('fs');

// MySQL connection
const db = mysql.createConnection({
  host: 'localhost',
  user: 'root', // Change to your MySQL username
  password: '', // Change to your MySQL password
  database: 'fitness_app'
});

db.connect((err) => {
  if (err) {
    console.error('Error connecting to MySQL:', err);
    return;
  }
  console.log('Connected to MySQL');
});

// Read recipes from JSON file
const recipesData = JSON.parse(fs.readFileSync('C:/Users/p/OneDrive/Desktop/fitness app/.mgx/src/data/recipes.json', 'utf8'));

// Delete existing recipes to avoid duplicates
db.query('DELETE FROM recipes', (err) => {
  if (err) {
    console.error('Error deleting recipes:', err);
    return;
  }
  console.log('Deleted existing recipes');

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
        // Close connection after last insert
        if (index === recipesData.length - 1) {
          db.end();
        }
      }
    );
  });
});

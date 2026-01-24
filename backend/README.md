# Fitness App Backend

This is the backend server for the fitness app, using MySQL as the database.

## Setup

1. Install dependencies:
   ```
   npm install
   ```

2. Set up MySQL database:
   - Create a database named `fitness_app`
   - Update the connection details in `server.js` if needed (username, password, etc.)

3. Run the server:
   ```
   npm start
   ```

4. Migrate recipes data (optional):
   ```
   node migrate-recipes.js
   ```

## API Endpoints

- `POST /api/login` - User login
- `POST /api/signup` - User registration
- `GET /api/profile/:userId` - Get user profile
- `POST /api/profile` - Update user profile
- `GET /api/recipes` - Get all recipes

## Database Schema

- `users` table: id, email, password, name
- `profiles` table: id, user_id, age, weight, height, gender, health_goal, activity_level
- `recipes` table: id, name, category, calories, protein, carbs, fat, prepTime, ingredients, instructions, image

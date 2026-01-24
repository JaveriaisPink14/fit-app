import { UserProfile } from '../context/UserContext';

interface Recipe {
  id: number;
  name: string;
  category: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  prepTime: number;
  ingredients: string[];
  instructions: string[];
  image: string;
}

interface MealPlan {
  breakfast: Recipe;
  lunch: Recipe;
  dinner: Recipe;
  snack: Recipe;
  totalCalories: number;
  totalProtein: number;
  totalCarbs: number;
  totalFat: number;
}

interface CalorieDistribution {
  breakfast: number;
  lunch: number;
  dinner: number;
  snack: number;
}

// Worker management class
class DietCalculatorWorkerManager {
  private worker: Worker | null = null;
  private isInitialized = false;

  private initializeWorker(): Worker {
    if (this.worker) return this.worker;

    try {
      // Create worker from the TypeScript file (Vite will handle bundling)
      this.worker = new Worker(new URL('../workers/dietCalculatorWorker.ts', import.meta.url), {
        type: 'module'
      });
      this.isInitialized = true;
      return this.worker;
    } catch (error) {
      console.error('Failed to create diet calculator worker:', error);
      throw new Error('Web Workers not supported or worker file not found');
    }
  }

  async generateDietPlan(dailyCalories: number, profile?: UserProfile): Promise<MealPlan> {
    return new Promise((resolve, reject) => {
      try {
        const worker = this.initializeWorker();

        const handleMessage = (e: MessageEvent) => {
          const { type, data } = e.data;

          // Clean up event listener
          worker.removeEventListener('message', handleMessage);
          worker.removeEventListener('error', handleError);

          if (type === 'DIET_PLAN_GENERATED') {
            resolve(data as MealPlan);
          } else if (type === 'ERROR') {
            reject(new Error((data as { error: string }).error));
          } else {
            reject(new Error(`Unknown worker response type: ${type}`));
          }
        };

        const handleError = (error: ErrorEvent) => {
          worker.removeEventListener('message', handleMessage);
          worker.removeEventListener('error', handleError);
          reject(new Error(`Worker error: ${error.message}`));
        };

        worker.addEventListener('message', handleMessage);
        worker.addEventListener('error', handleError);

        // Send message to worker
        worker.postMessage({
          type: 'GENERATE_DIET_PLAN',
          data: { dailyCalories, profile }
        });

        // Set timeout for worker response (30 seconds)
        setTimeout(() => {
          worker.removeEventListener('message', handleMessage);
          worker.removeEventListener('error', handleError);
          reject(new Error('Diet plan generation timed out'));
        }, 30000);

      } catch (error) {
        reject(error);
      }
    });
  }

  terminate(): void {
    if (this.worker) {
      this.worker.terminate();
      this.worker = null;
      this.isInitialized = false;
    }
  }
}

// Singleton instance
const workerManager = new DietCalculatorWorkerManager();

// Main export function - now uses Web Worker
export const generateDietPlan = async (dailyCalories: number, profile?: UserProfile): Promise<MealPlan> => {
  try {
    return await workerManager.generateDietPlan(dailyCalories, profile);
  } catch (workerError) {
    console.error('Worker failed, falling back to main thread calculation:', workerError);

    // Fallback to direct calculation if worker fails
    return await fallbackDietPlanGeneration(dailyCalories, profile);
  }
};

// Fallback function for direct calculation (original logic)
const fallbackDietPlanGeneration = async (dailyCalories: number, profile?: UserProfile): Promise<MealPlan> => {
  try {
    const response = await fetch('http://localhost:3001/api/recipes');
    const data = await response.json();
    const recipes = data.recipes.map((recipe: any) => ({
      ...recipe,
      ingredients: JSON.parse(recipe.ingredients),
      instructions: JSON.parse(recipe.instructions)
    })) as Recipe[];

    // Calorie distribution percentages
    const distribution: CalorieDistribution = {
      breakfast: Math.round(dailyCalories * 0.25), // 25%
      lunch: Math.round(dailyCalories * 0.35),     // 35%
      dinner: Math.round(dailyCalories * 0.30),    // 30%
      snack: Math.round(dailyCalories * 0.10),     // 10%
    };

    // Filter recipes by category
    const breakfastRecipes = recipes.filter(r => r.category === 'breakfast');
    const lunchRecipes = recipes.filter(r => r.category === 'lunch');
    const dinnerRecipes = recipes.filter(r => r.category === 'dinner');
    const snackRecipes = recipes.filter(r => r.category === 'snack');

    // Function to find the best recipe match for target calories
    const findBestMatch = (recipeList: Recipe[], targetCalories: number): Recipe => {
      if (recipeList.length === 0) {
        // Fallback recipe if no recipes in category
        return {
          id: 0,
          name: 'Custom Meal',
          category: 'custom',
          calories: targetCalories,
          protein: Math.round(targetCalories * 0.15 / 4), // 15% protein
          carbs: Math.round(targetCalories * 0.50 / 4),   // 50% carbs
          fat: Math.round(targetCalories * 0.35 / 9),     // 35% fat
          prepTime: 15,
          ingredients: ['Custom ingredients based on your preferences'],
          instructions: ['Prepare according to your dietary needs'],
          image: '/api/placeholder/300/200'
        };
      }

      // Find recipe closest to target calories
      return recipeList.reduce((best, current) => {
        const bestDiff = Math.abs(best.calories - targetCalories);
        const currentDiff = Math.abs(current.calories - targetCalories);
        return currentDiff < bestDiff ? current : best;
      });
    };

    // Select meals
    const breakfast = findBestMatch(breakfastRecipes, distribution.breakfast);
    const lunch = findBestMatch(lunchRecipes, distribution.lunch);
    const dinner = findBestMatch(dinnerRecipes, distribution.dinner);
    const snack = findBestMatch(snackRecipes, distribution.snack);

    // Calculate totals
    const totalCalories = breakfast.calories + lunch.calories + dinner.calories + snack.calories;
    const totalProtein = breakfast.protein + lunch.protein + dinner.protein + snack.protein;
    const totalCarbs = breakfast.carbs + lunch.carbs + dinner.carbs + snack.carbs;
    const totalFat = breakfast.fat + lunch.fat + dinner.fat + snack.fat;

    return {
      breakfast,
      lunch,
      dinner,
      snack,
      totalCalories,
      totalProtein,
      totalCarbs,
      totalFat,
    };
  }
  catch (error) {
    console.error('Error fetching recipes:', error);
    // Fallback to hardcoded recipes if API fails
    const fallbackRecipes: Recipe[] = [
      {
        id: 1,
        name: 'Grilled Chicken Salad',
        category: 'lunch',
        calories: 320,
        protein: 35,
        carbs: 12,
        fat: 15,
        prepTime: 20,
        ingredients: ['200g chicken breast', '2 cups mixed greens', '1 cucumber, diced', '1 tomato, chopped', '1 tbsp olive oil', '1 tbsp lemon juice'],
        instructions: ['Season chicken breast with salt and pepper', 'Grill chicken for 6-8 minutes per side until cooked through', 'Let chicken rest for 5 minutes, then slice', 'Combine mixed greens, cucumber, and tomato in a bowl', 'Whisk olive oil and lemon juice together', 'Top salad with sliced chicken and dressing'],
        image: '/assets/Grilled.jpg'
      },
      {
        id: 2,
        name: 'Overnight Oats',
        category: 'breakfast',
        calories: 280,
        protein: 12,
        carbs: 45,
        fat: 8,
        prepTime: 5,
        ingredients: ['1/2 cup rolled oats', '1/2 cup milk of choice', '1 tbsp chia seeds', '1 tbsp honey', '1/4 cup berries', '1 tbsp almond butter'],
        instructions: ['Combine oats, milk, chia seeds, and honey in a jar', 'Stir well to combine', 'Refrigerate overnight', 'Top with berries and almond butter before serving'],
        image: '/assets/overnight.jpg'
      },
      {
        id: 3,
        name: 'Baked Salmon with Vegetables',
        category: 'dinner',
        calories: 420,
        protein: 40,
        carbs: 20,
        fat: 22,
        prepTime: 30,
        ingredients: ['200g salmon fillet', '1 cup broccoli florets', '1 bell pepper, sliced', '1 zucchini, sliced', '2 tbsp olive oil', '1 lemon, sliced'],
        instructions: ['Preheat oven to 400°F (200°C)', 'Place salmon and vegetables on a baking sheet', 'Drizzle with olive oil and season', 'Top salmon with lemon slices', 'Bake for 20-25 minutes until salmon flakes easily'],
        image: '/assets/baked.jpg'
      },
      {
        id: 4,
        name: 'Greek Yogurt Parfait',
        category: 'snack',
        calories: 180,
        protein: 15,
        carbs: 25,
        fat: 4,
        prepTime: 5,
        ingredients: ['1 cup Greek yogurt', '1/4 cup granola', '1/2 cup mixed berries', '1 tbsp honey', '1 tbsp chopped nuts'],
        instructions: ['Layer half the yogurt in a glass', 'Add half the berries and granola', 'Repeat layers', 'Top with honey and nuts'],
        image: '/assets/greek.jpg'
      }
    ];

    // Use fallback recipes to generate meal plan
    const distribution: CalorieDistribution = {
      breakfast: Math.round(dailyCalories * 0.25),
      lunch: Math.round(dailyCalories * 0.35),
      dinner: Math.round(dailyCalories * 0.30),
      snack: Math.round(dailyCalories * 0.10),
    };

    const breakfastRecipes = fallbackRecipes.filter(r => r.category === 'breakfast');
    const lunchRecipes = fallbackRecipes.filter(r => r.category === 'lunch');
    const dinnerRecipes = fallbackRecipes.filter(r => r.category === 'dinner');
    const snackRecipes = fallbackRecipes.filter(r => r.category === 'snack');

    const findBestMatch = (recipeList: Recipe[], targetCalories: number): Recipe => {
      if (recipeList.length === 0) {
        return {
          id: 0,
          name: 'Custom Meal',
          category: 'custom',
          calories: targetCalories,
          protein: Math.round(targetCalories * 0.15 / 4),
          carbs: Math.round(targetCalories * 0.50 / 4),
          fat: Math.round(targetCalories * 0.35 / 9),
          prepTime: 15,
          ingredients: ['Custom ingredients based on your preferences'],
          instructions: ['Prepare according to your dietary needs'],
          image: '/api/placeholder/300/200'
        };
      }
      return recipeList.reduce((best, current) => {
        const bestDiff = Math.abs(best.calories - targetCalories);
        const currentDiff = Math.abs(current.calories - targetCalories);
        return currentDiff < bestDiff ? current : best;
      });
    };

    const breakfast = findBestMatch(breakfastRecipes, distribution.breakfast);
    const lunch = findBestMatch(lunchRecipes, distribution.lunch);
    const dinner = findBestMatch(dinnerRecipes, distribution.dinner);
    const snack = findBestMatch(snackRecipes, distribution.snack);

    const totalCalories = breakfast.calories + lunch.calories + dinner.calories + snack.calories;
    const totalProtein = breakfast.protein + lunch.protein + dinner.protein + snack.protein;
    const totalCarbs = breakfast.carbs + lunch.carbs + dinner.carbs + snack.carbs;
    const totalFat = breakfast.fat + lunch.fat + dinner.fat + snack.fat;

    return {
      breakfast,
      lunch,
      dinner,
      snack,
      totalCalories,
      totalProtein,
      totalCarbs,
      totalFat,
    };
  }
};

// Cleanup function for component unmount
export const cleanupDietCalculatorWorker = (): void => {
  workerManager.terminate();
};

export const getMacroPercentages = (calories: number, protein: number, carbs: number, fat: number) => {
  const proteinCals = protein * 4;
  const carbsCals = carbs * 4;
  const fatCals = fat * 9;
  const totalCals = proteinCals + carbsCals + fatCals;

  return {
    protein: Math.round((proteinCals / totalCals) * 100),
    carbs: Math.round((carbsCals / totalCals) * 100),
    fat: Math.round((fatCals / totalCals) * 100),
  };
};

export const getHealthGoalRecommendations = (healthGoal: UserProfile['healthGoal']) => {
  const recommendations = {
    lose_weight: {
      title: 'Weight Loss Plan',
      description: 'Focus on creating a caloric deficit while maintaining adequate protein intake.',
      tips: [
        'Eat plenty of vegetables and lean proteins',
        'Stay hydrated throughout the day',
        'Include regular physical activity',
        'Monitor portion sizes'
      ]
    },
    maintain_weight: {
      title: 'Weight Maintenance Plan',
      description: 'Balanced nutrition to maintain your current weight and support overall health.',
      tips: [
        'Balance macronutrients in each meal',
        'Include a variety of whole foods',
        'Stay consistent with meal timing',
        'Listen to your hunger cues'
      ]
    },
    gain_weight: {
      title: 'Weight Gain Plan',
      description: 'Healthy weight gain through nutrient-dense, calorie-rich foods.',
      tips: [
        'Add healthy fats like nuts and avocados',
        'Eat frequent, smaller meals',
        'Include protein with every meal',
        'Choose nutrient-dense calories'
      ]
    },
    build_muscle: {
      title: 'Muscle Building Plan',
      description: 'Optimized protein intake and balanced nutrition to support muscle growth.',
      tips: [
        'Consume 1.6-2.2g protein per kg body weight',
        'Time protein intake around workouts',
        'Include complex carbohydrates',
        'Stay consistent with training and nutrition'
      ]
    }
  };

  return recommendations[healthGoal];
};
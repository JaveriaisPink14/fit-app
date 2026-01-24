// Factory Design Pattern Implementation for Recipes and Diet Plans (Backend)

// Abstract Factory
class RecipeFactory {
  createRecipe(type, data) {
    throw new Error('createRecipe method must be implemented by subclass');
  }

  createDietPlan(type, userData) {
    throw new Error('createDietPlan method must be implemented by subclass');
  }
}

// Concrete Factory: Healthy Recipe Factory
class HealthyRecipeFactory extends RecipeFactory {
  createRecipe(type, data) {
    switch (type) {
      case 'breakfast':
        return {
          id: data.id,
          name: data.name || 'Healthy Breakfast',
          category: 'breakfast',
          calories: data.calories || 250,
          protein: data.protein || 20,
          carbs: data.carbs || 30,
          fat: data.fat || 10,
          prepTime: data.prepTime || 10,
          ingredients: data.ingredients || ['Oats', 'Fruits', 'Nuts'],
          instructions: data.instructions || ['Mix ingredients', 'Serve'],
          image: data.image || '/default-breakfast.jpg'
        };
      case 'lunch':
        return {
          id: data.id,
          name: data.name || 'Healthy Lunch',
          category: 'lunch',
          calories: data.calories || 350,
          protein: data.protein || 25,
          carbs: data.carbs || 40,
          fat: data.fat || 15,
          prepTime: data.prepTime || 20,
          ingredients: data.ingredients || ['Grilled Chicken', 'Salad', 'Veggies'],
          instructions: data.instructions || ['Grill chicken', 'Mix salad', 'Serve'],
          image: data.image || '/default-lunch.jpg'
        };
      case 'dinner':
        return {
          id: data.id,
          name: data.name || 'Healthy Dinner',
          category: 'dinner',
          calories: data.calories || 400,
          protein: data.protein || 30,
          carbs: data.carbs || 45,
          fat: data.fat || 18,
          prepTime: data.prepTime || 30,
          ingredients: data.ingredients || ['Fish', 'Vegetables', 'Rice'],
          instructions: data.instructions || ['Bake fish', 'Cook veggies', 'Serve with rice'],
          image: data.image || '/default-dinner.jpg'
        };
      default:
        throw new Error(`Unknown recipe type: ${type}`);
    }
  }

  createDietPlan(type, userData) {
    switch (type) {
      case 'weight_loss':
        return {
          name: 'Weight Loss Plan',
          goal: 'Lose weight',
          dailyCalories: userData.dailyCalories || 1800,
          macros: { protein: 30, carbs: 40, fat: 30 },
          meals: ['Breakfast: Oatmeal', 'Lunch: Salad', 'Dinner: Grilled Chicken'],
          duration: userData.duration || 30
        };
      case 'muscle_gain':
        return {
          name: 'Muscle Gain Plan',
          goal: 'Build muscle',
          dailyCalories: userData.dailyCalories || 2500,
          macros: { protein: 40, carbs: 40, fat: 20 },
          meals: ['Breakfast: Protein Shake', 'Lunch: Chicken Rice', 'Dinner: Steak Veggies'],
          duration: userData.duration || 60
        };
      default:
        throw new Error(`Unknown diet plan type: ${type}`);
    }
  }
}

// Concrete Factory: Vegetarian Recipe Factory
class VegetarianRecipeFactory extends RecipeFactory {
  createRecipe(type, data) {
    switch (type) {
      case 'breakfast':
        return {
          id: data.id,
          name: data.name || 'Veggie Breakfast',
          category: 'breakfast',
          calories: data.calories || 200,
          protein: data.protein || 15,
          carbs: data.carbs || 35,
          fat: data.fat || 8,
          prepTime: data.prepTime || 5,
          ingredients: data.ingredients || ['Smoothie', 'Fruits', 'Yogurt'],
          instructions: data.instructions || ['Blend ingredients', 'Serve'],
          image: data.image || '/default-veggie-breakfast.jpg'
        };
      case 'lunch':
        return {
          id: data.id,
          name: data.name || 'Veggie Lunch',
          category: 'lunch',
          calories: data.calories || 300,
          protein: data.protein || 20,
          carbs: data.carbs || 45,
          fat: data.fat || 12,
          prepTime: data.prepTime || 15,
          ingredients: data.ingredients || ['Quinoa', 'Chickpeas', 'Veggies'],
          instructions: data.instructions || ['Cook quinoa', 'Mix with veggies', 'Serve'],
          image: data.image || '/default-veggie-lunch.jpg'
        };
      case 'dinner':
        return {
          id: data.id,
          name: data.name || 'Veggie Dinner',
          category: 'dinner',
          calories: data.calories || 350,
          protein: data.protein || 25,
          carbs: data.carbs || 50,
          fat: data.fat || 14,
          prepTime: data.prepTime || 25,
          ingredients: data.ingredients || ['Tofu', 'Vegetables', 'Rice'],
          instructions: data.instructions || ['Stir-fry tofu', 'Cook veggies', 'Serve with rice'],
          image: data.image || '/default-veggie-dinner.jpg'
        };
      default:
        throw new Error(`Unknown recipe type: ${type}`);
    }
  }

  createDietPlan(type, userData) {
    switch (type) {
      case 'weight_loss':
        return {
          name: 'Vegetarian Weight Loss Plan',
          goal: 'Lose weight (Veggie)',
          dailyCalories: userData.dailyCalories || 1600,
          macros: { protein: 25, carbs: 50, fat: 25 },
          meals: ['Breakfast: Smoothie', 'Lunch: Quinoa Bowl', 'Dinner: Tofu Stir-fry'],
          duration: userData.duration || 30
        };
      case 'muscle_gain':
        return {
          name: 'Vegetarian Muscle Gain Plan',
          goal: 'Build muscle (Veggie)',
          dailyCalories: userData.dailyCalories || 2200,
          macros: { protein: 35, carbs: 45, fat: 20 },
          meals: ['Breakfast: Protein Oatmeal', 'Lunch: Lentil Curry', 'Dinner: Paneer Veggies'],
          duration: userData.duration || 60
        };
      default:
        throw new Error(`Unknown diet plan type: ${type}`);
    }
  }
}

// Factory Creator
class RecipeFactoryCreator {
  static createFactory(type) {
    switch (type) {
      case 'healthy':
        return new HealthyRecipeFactory();
      case 'vegetarian':
        return new VegetarianRecipeFactory();
      default:
        throw new Error(`Unknown factory type: ${type}`);
    }
  }
}

module.exports = {
  RecipeFactory,
  HealthyRecipeFactory,
  VegetarianRecipeFactory,
  RecipeFactoryCreator
};

// Observer Design Pattern Implementation for Recipes (Frontend)

// Observer Interface
class RecipeObserver {
  update(data) {
    throw new Error('update method must be implemented by subclass');
  }
}

// Subject
class RecipeSubject {
  constructor() {
    this.observers = [];
  }

  addObserver(observer) {
    this.observers.push(observer);
  }

  removeObserver(observer) {
    this.observers = this.observers.filter(obs => obs !== observer);
  }

  notifyObservers(data) {
    this.observers.forEach(observer => {
      observer.update(data);
    });
  }
}

// Concrete Observer: Recipe Filter Logger
class RecipeFilterLogger extends RecipeObserver {
  update(data) {
    console.log('Recipe filter changed:', data);
    // Here you could add analytics, UI updates, or API calls
    // For example: sendAnalytics(data);
  }
}

// Concrete Observer: Recipe Search Logger
class RecipeSearchLogger extends RecipeObserver {
  update(data) {
    console.log('Recipe search performed:', data);
    // Log search queries for user behavior analysis
  }
}

// Singleton Subjects
const recipeFilterSubject = new RecipeSubject();
const recipeSearchSubject = new RecipeSubject();

// Add default observers
recipeFilterSubject.addObserver(new RecipeFilterLogger());
recipeSearchSubject.addObserver(new RecipeSearchLogger());

module.exports = {
  RecipeObserver,
  RecipeSubject,
  RecipeFilterLogger,
  RecipeSearchLogger,
  recipeFilterSubject,
  recipeSearchSubject
};

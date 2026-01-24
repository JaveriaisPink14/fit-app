// Observer Design Pattern Implementation for Frontend

// Observer Interface
class Observer {
  update(data) {
    throw new Error('update method must be implemented by subclass');
  }
}

// Subject
class Subject {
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

// Auth State Observer
class AuthStateObserver extends Observer {
  constructor(callback) {
    super();
    this.callback = callback;
  }

  update(data) {
    console.log('Auth state changed:', data);
    if (this.callback) {
      this.callback(data);
    }
  }
}

// Recipe Filter Observer
class RecipeFilterObserver extends Observer {
  constructor(callback) {
    super();
    this.callback = callback;
  }

  update(data) {
    console.log('Recipe filter changed:', data);
    if (this.callback) {
      this.callback(data);
    }
  }
}

// Singleton Subjects
const authSubject = new Subject();
const recipeFilterSubject = new Subject();

module.exports = {
  Observer,
  Subject,
  AuthStateObserver,
  RecipeFilterObserver,
  authSubject,
  recipeFilterSubject
};

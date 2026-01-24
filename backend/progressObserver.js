// Observer Design Pattern Implementation for Progress Tracking

// Observer Interface
class ProgressObserver {
  update(progressData) {
    throw new Error('update method must be implemented by subclass');
  }
}

// Concrete Observer: Progress Notifier
class ProgressNotifier extends ProgressObserver {
  update(progressData) {
    console.log(`Progress Update Notification: User ${progressData.user_id} updated progress on ${progressData.date}`);
    console.log(`Weight: ${progressData.weight}, Calories Consumed: ${progressData.calories_consumed}, Notes: ${progressData.notes}`);

    // Here you could add email notifications, push notifications, etc.
    // For example: sendEmail(progressData.user_id, 'Progress Updated', details);
  }
}

// Subject: Progress Tracker
class ProgressSubject {
  constructor() {
    this.observers = [];
  }

  addObserver(observer) {
    this.observers.push(observer);
  }

  removeObserver(observer) {
    this.observers = this.observers.filter(obs => obs !== observer);
  }

  notifyObservers(progressData) {
    this.observers.forEach(observer => {
      observer.update(progressData);
    });
  }
}

// Singleton Progress Tracker Instance
const progressTracker = new ProgressSubject();
progressTracker.addObserver(new ProgressNotifier());

module.exports = { ProgressObserver, ProgressNotifier, ProgressSubject, progressTracker };

// Simple in-memory database for task tracking
class TaskDatabase {
  constructor() {
    this.tasks = new Map(); // userId -> array of tasks
    this.dailySubmissions = new Map(); // userId -> Set of dates (YYYY-MM-DD format)
  }

  // Add a new task
  addTask(userId, taskData) {
    if (!this.tasks.has(userId)) {
      this.tasks.set(userId, []);
    }
    
    const task = {
      id: Date.now() + Math.random(), // Simple unique ID
      userId: userId,
      tasks: taskData.tasks,
      status: taskData.status,
      timeSpent: taskData.timeSpent,
      issues: taskData.issues,
      planTomorrow: taskData.planTomorrow,
      createdAt: new Date(),
      completedAt: null
    };
    
    this.tasks.get(userId).push(task);
    
    // Track daily submission
    this.recordDailySubmission(userId);
    
    return task;
  }

  // Record that a user submitted their daily report
  recordDailySubmission(userId) {
    if (!this.dailySubmissions.has(userId)) {
      this.dailySubmissions.set(userId, new Set());
    }
    
    const today = new Date().toISOString().split('T')[0]; // YYYY-MM-DD format
    this.dailySubmissions.get(userId).add(today);
  }

  // Check if user has submitted today
  hasSubmittedToday(userId) {
    const today = new Date().toISOString().split('T')[0];
    const userSubmissions = this.dailySubmissions.get(userId);
    return userSubmissions ? userSubmissions.has(today) : false;
  }

  // Get users who haven't submitted today from a list
  getUsersWithoutTodaySubmission(userIds) {
    return userIds.filter(userId => !this.hasSubmittedToday(userId));
  }

  // Update task status
  updateTaskStatus(taskId, newStatus) {
    for (const [userId, userTasks] of this.tasks.entries()) {
      const task = userTasks.find(t => t.id === taskId);
      if (task) {
        task.status = newStatus;
        if (newStatus === 'Completed') {
          task.completedAt = new Date();
        }
        return task;
      }
    }
    return null;
  }

  // Get all in-progress tasks
  getInProgressTasks() {
    const inProgressTasks = [];
    for (const [userId, userTasks] of this.tasks.entries()) {
      const userInProgressTasks = userTasks.filter(task => task.status === 'In Progress');
      inProgressTasks.push(...userInProgressTasks);
    }
    return inProgressTasks;
  }

  // Get user's latest task
  getUserLatestTask(userId) {
    const userTasks = this.tasks.get(userId);
    if (!userTasks || userTasks.length === 0) return null;
    return userTasks[userTasks.length - 1];
  }

  // Find task by ID
  findTaskById(taskId) {
    for (const [userId, userTasks] of this.tasks.entries()) {
      const task = userTasks.find(t => t.id === taskId);
      if (task) return task;
    }
    return null;
  }
}

// Export singleton instance
module.exports = new TaskDatabase();
/**
 * Storage utilities for fitness tracking application
 * Provides centralized data persistence and retrieval functions
 */

import { Workout, Exercise, NutritionEntry, UserProfile, Goal } from '@/types/fitness';

// Storage keys
export const STORAGE_KEYS = {
  WORKOUTS: 'fitness_workouts',
  EXERCISES: 'fitness_exercises',
  NUTRITION: 'fitness_nutrition',
  WATER: 'fitness_water',
  PROFILE: 'fitness_profile',
  GOALS: 'fitness_goals',
  CUSTOM_FOODS: 'fitness_custom_foods',
  WORKOUT_TEMPLATES: 'fitness_workout_templates',
  CURRENT_WORKOUT: 'fitness_current_workout',
  SETTINGS: 'fitness_settings',
  FAVORITES: 'fitness_favorites',
  ACHIEVEMENTS: 'fitness_achievements',
  PROGRESS_PHOTOS: 'fitness_progress_photos',
  MEASUREMENTS: 'fitness_measurements',
  WORKOUT_HISTORY: 'fitness_workout_history',
  EXERCISE_HISTORY: 'fitness_exercise_history',
} as const;

// Storage version for data migration
export const STORAGE_VERSION = '1.0.0';

/**
 * Generic storage functions
 */
export const storage = {
  /**
   * Get item from localStorage with error handling
   */
  getItem: <T>(key: string, defaultValue: T): T => {
    try {
      if (typeof window === 'undefined') return defaultValue;
      
      const item = localStorage.getItem(key);
      if (!item) return defaultValue;
      
      const parsed = JSON.parse(item);
      
      // Check for version compatibility
      if (parsed.version && parsed.version !== STORAGE_VERSION) {
        console.warn(`Storage version mismatch for ${key}. Expected ${STORAGE_VERSION}, got ${parsed.version}`);
        return defaultValue;
      }
      
      return parsed.data || parsed;
    } catch (error) {
      console.error(`Error reading from localStorage for key ${key}:`, error);
      return defaultValue;
    }
  },

  /**
   * Set item in localStorage with error handling
   */
  setItem: <T>(key: string, value: T): boolean => {
    try {
      if (typeof window === 'undefined') return false;
      
      const dataToStore = {
        version: STORAGE_VERSION,
        data: value,
        timestamp: new Date().toISOString(),
      };
      
      localStorage.setItem(key, JSON.stringify(dataToStore));
      return true;
    } catch (error) {
      console.error(`Error writing to localStorage for key ${key}:`, error);
      return false;
    }
  },

  /**
   * Remove item from localStorage
   */
  removeItem: (key: string): boolean => {
    try {
      if (typeof window === 'undefined') return false;
      localStorage.removeItem(key);
      return true;
    } catch (error) {
      console.error(`Error removing from localStorage for key ${key}:`, error);
      return false;
    }
  },

  /**
   * Clear all fitness app data
   */
  clearAll: (): boolean => {
    try {
      if (typeof window === 'undefined') return false;
      
      Object.values(STORAGE_KEYS).forEach(key => {
        localStorage.removeItem(key);
      });
      
      return true;
    } catch (error) {
      console.error('Error clearing all localStorage data:', error);
      return false;
    }
  },

  /**
   * Get storage usage information
   */
  getStorageInfo: () => {
    if (typeof window === 'undefined') {
      return { used: 0, available: 0, total: 0 };
    }

    try {
      let used = 0;
      for (let key in localStorage) {
        if (localStorage.hasOwnProperty(key)) {
          used += localStorage[key].length + key.length;
        }
      }

      // Estimate total available storage (usually 5-10MB)
      const total = 5 * 1024 * 1024; // 5MB estimate
      const available = total - used;

      return {
        used,
        available,
        total,
        usedMB: (used / (1024 * 1024)).toFixed(2),
        availableMB: (available / (1024 * 1024)).toFixed(2),
        totalMB: (total / (1024 * 1024)).toFixed(2),
      };
    } catch (error) {
      console.error('Error getting storage info:', error);
      return { used: 0, available: 0, total: 0 };
    }
  },

  /**
   * Export all fitness data
   */
  exportData: () => {
    try {
      const data: Record<string, any> = {};
      
      Object.entries(STORAGE_KEYS).forEach(([name, key]) => {
        const value = storage.getItem(key, null);
        if (value !== null) {
          data[name] = value;
        }
      });

      return {
        version: STORAGE_VERSION,
        exportDate: new Date().toISOString(),
        data,
      };
    } catch (error) {
      console.error('Error exporting data:', error);
      return null;
    }
  },

  /**
   * Import fitness data
   */
  importData: (importData: any): boolean => {
    try {
      if (!importData || !importData.data) {
        throw new Error('Invalid import data format');
      }

      // Validate version compatibility
      if (importData.version && importData.version !== STORAGE_VERSION) {
        console.warn(`Import version mismatch. Expected ${STORAGE_VERSION}, got ${importData.version}`);
      }

      // Import each data type
      Object.entries(importData.data).forEach(([name, value]) => {
        const key = STORAGE_KEYS[name as keyof typeof STORAGE_KEYS];
        if (key) {
          storage.setItem(key, value);
        }
      });

      return true;
    } catch (error) {
      console.error('Error importing data:', error);
      return false;
    }
  },
};

/**
 * Workout-specific storage functions
 */
export const workoutStorage = {
  getAll: (): Workout[] => storage.getItem(STORAGE_KEYS.WORKOUTS, []),
  
  save: (workout: Workout): boolean => {
    const workouts = workoutStorage.getAll();
    const existingIndex = workouts.findIndex(w => w.id === workout.id);
    
    if (existingIndex >= 0) {
      workouts[existingIndex] = workout;
    } else {
      workouts.push(workout);
    }
    
    return storage.setItem(STORAGE_KEYS.WORKOUTS, workouts);
  },
  
  delete: (id: string): boolean => {
    const workouts = workoutStorage.getAll();
    const filtered = workouts.filter(w => w.id !== id);
    return storage.setItem(STORAGE_KEYS.WORKOUTS, filtered);
  },
  
  getById: (id: string): Workout | null => {
    const workouts = workoutStorage.getAll();
    return workouts.find(w => w.id === id) || null;
  },
  
  getByDateRange: (startDate: Date, endDate: Date): Workout[] => {
    const workouts = workoutStorage.getAll();
    return workouts.filter(workout => {
      const workoutDate = new Date(workout.date);
      return workoutDate >= startDate && workoutDate <= endDate;
    });
  },
};

/**
 * Exercise-specific storage functions
 */
export const exerciseStorage = {
  getAll: (): Exercise[] => storage.getItem(STORAGE_KEYS.EXERCISES, []),
  
  save: (exercise: Exercise): boolean => {
    const exercises = exerciseStorage.getAll();
    const existingIndex = exercises.findIndex(e => e.id === exercise.id);
    
    if (existingIndex >= 0) {
      exercises[existingIndex] = exercise;
    } else {
      exercises.push(exercise);
    }
    
    return storage.setItem(STORAGE_KEYS.EXERCISES, exercises);
  },
  
  delete: (id: string): boolean => {
    const exercises = exerciseStorage.getAll();
    const filtered = exercises.filter(e => e.id !== id);
    return storage.setItem(STORAGE_KEYS.EXERCISES, filtered);
  },
  
  getById: (id: string): Exercise | null => {
    const exercises = exerciseStorage.getAll();
    return exercises.find(e => e.id === id) || null;
  },
  
  getFavorites: (): Exercise[] => {
    const exercises = exerciseStorage.getAll();
    return exercises.filter(e => e.isFavorite);
  },
  
  toggleFavorite: (id: string): boolean => {
    const exercises = exerciseStorage.getAll();
    const exercise = exercises.find(e => e.id === id);
    
    if (exercise) {
      exercise.isFavorite = !exercise.isFavorite;
      return storage.setItem(STORAGE_KEYS.EXERCISES, exercises);
    }
    
    return false;
  },
};

/**
 * Nutrition-specific storage functions
 */
export const nutritionStorage = {
  getAll: (): NutritionEntry[] => storage.getItem(STORAGE_KEYS.NUTRITION, []),
  
  save: (entry: NutritionEntry): boolean => {
    const entries = nutritionStorage.getAll();
    const existingIndex = entries.findIndex(e => e.id === entry.id);
    
    if (existingIndex >= 0) {
      entries[existingIndex] = entry;
    } else {
      entries.push(entry);
    }
    
    return storage.setItem(STORAGE_KEYS.NUTRITION, entries);
  },
  
  delete: (id: string): boolean => {
    const entries = nutritionStorage.getAll();
    const filtered = entries.filter(e => e.id !== id);
    return storage.setItem(STORAGE_KEYS.NUTRITION, filtered);
  },
  
  getByDate: (date: Date): NutritionEntry[] => {
    const entries = nutritionStorage.getAll();
    const dateStr = date.toISOString().split('T')[0];
    return entries.filter(entry => entry.date.startsWith(dateStr));
  },
  
  getByDateRange: (startDate: Date, endDate: Date): NutritionEntry[] => {
    const entries = nutritionStorage.getAll();
    return entries.filter(entry => {
      const entryDate = new Date(entry.date);
      return entryDate >= startDate && entryDate <= endDate;
    });
  },
};

/**
 * Water intake storage functions
 */
export const waterStorage = {
  getAll: (): Array<{ id: string; date: string; amount: number; timestamp: string }> => 
    storage.getItem(STORAGE_KEYS.WATER, []),
  
  save: (entry: { id: string; date: string; amount: number; timestamp: string }): boolean => {
    const entries = waterStorage.getAll();
    const existingIndex = entries.findIndex(e => e.id === entry.id);
    
    if (existingIndex >= 0) {
      entries[existingIndex] = entry;
    } else {
      entries.push(entry);
    }
    
    return storage.setItem(STORAGE_KEYS.WATER, entries);
  },
  
  getByDate: (date: Date): Array<{ id: string; date: string; amount: number; timestamp: string }> => {
    const entries = waterStorage.getAll();
    const dateStr = date.toISOString().split('T')[0];
    return entries.filter(entry => entry.date.startsWith(dateStr));
  },
};

/**
 * Profile storage functions
 */
export const profileStorage = {
  get: (): UserProfile | null => storage.getItem(STORAGE_KEYS.PROFILE, null),
  
  save: (profile: UserProfile): boolean => storage.setItem(STORAGE_KEYS.PROFILE, profile),
  
  update: (updates: Partial<UserProfile>): boolean => {
    const currentProfile = profileStorage.get();
    if (!currentProfile) return false;
    
    const updatedProfile = { ...currentProfile, ...updates };
    return profileStorage.save(updatedProfile);
  },
};

/**
 * Goals storage functions
 */
export const goalsStorage = {
  getAll: (): Goal[] => storage.getItem(STORAGE_KEYS.GOALS, []),
  
  save: (goal: Goal): boolean => {
    const goals = goalsStorage.getAll();
    const existingIndex = goals.findIndex(g => g.id === goal.id);
    
    if (existingIndex >= 0) {
      goals[existingIndex] = goal;
    } else {
      goals.push(goal);
    }
    
    return storage.setItem(STORAGE_KEYS.GOALS, goals);
  },
  
  delete: (id: string): boolean => {
    const goals = goalsStorage.getAll();
    const filtered = goals.filter(g => g.id !== id);
    return storage.setItem(STORAGE_KEYS.GOALS, filtered);
  },
  
  getActive: (): Goal[] => {
    const goals = goalsStorage.getAll();
    return goals.filter(g => g.status === 'active');
  },
  
  getCompleted: (): Goal[] => {
    const goals = goalsStorage.getAll();
    return goals.filter(g => g.status === 'completed');
  },
};

/**
 * Custom foods storage functions
 */
export const customFoodsStorage = {
  getAll: (): Array<{ id: string; name: string; calories: number; protein: number; carbs: number; fat: number; category: string }> => 
    storage.getItem(STORAGE_KEYS.CUSTOM_FOODS, []),
  
  save: (food: { id: string; name: string; calories: number; protein: number; carbs: number; fat: number; category: string }): boolean => {
    const foods = customFoodsStorage.getAll();
    const existingIndex = foods.findIndex(f => f.id === food.id);
    
    if (existingIndex >= 0) {
      foods[existingIndex] = food;
    } else {
      foods.push(food);
    }
    
    return storage.setItem(STORAGE_KEYS.CUSTOM_FOODS, foods);
  },
  
  delete: (id: string): boolean => {
    const foods = customFoodsStorage.getAll();
    const filtered = foods.filter(f => f.id !== id);
    return storage.setItem(STORAGE_KEYS.CUSTOM_FOODS, filtered);
  },
};

/**
 * Current workout storage functions
 */
export const currentWorkoutStorage = {
  get: (): Workout | null => storage.getItem(STORAGE_KEYS.CURRENT_WORKOUT, null),
  
  save: (workout: Workout): boolean => storage.setItem(STORAGE_KEYS.CURRENT_WORKOUT, workout),
  
  clear: (): boolean => storage.removeItem(STORAGE_KEYS.CURRENT_WORKOUT),
};

/**
 * Workout templates storage functions
 */
export const templatesStorage = {
  getAll: (): Workout[] => storage.getItem(STORAGE_KEYS.WORKOUT_TEMPLATES, []),
  
  save: (template: Workout): boolean => {
    const templates = templatesStorage.getAll();
    const existingIndex = templates.findIndex(t => t.id === template.id);
    
    if (existingIndex >= 0) {
      templates[existingIndex] = template;
    } else {
      templates.push(template);
    }
    
    return storage.setItem(STORAGE_KEYS.WORKOUT_TEMPLATES, templates);
  },
  
  delete: (id: string): boolean => {
    const templates = templatesStorage.getAll();
    const filtered = templates.filter(t => t.id !== id);
    return storage.setItem(STORAGE_KEYS.WORKOUT_TEMPLATES, filtered);
  },
};

/**
 * Settings storage functions
 */
export const settingsStorage = {
  get: (): Record<string, any> => storage.getItem(STORAGE_KEYS.SETTINGS, {}),
  
  save: (settings: Record<string, any>): boolean => storage.setItem(STORAGE_KEYS.SETTINGS, settings),
  
  update: (key: string, value: any): boolean => {
    const settings = settingsStorage.get();
    settings[key] = value;
    return settingsStorage.save(settings);
  },
  
  getSetting: (key: string, defaultValue: any = null): any => {
    const settings = settingsStorage.get();
    return settings[key] !== undefined ? settings[key] : defaultValue;
  },
};

/**
 * Data migration functions
 */
export const migrationUtils = {
  /**
   * Check if data migration is needed
   */
  needsMigration: (): boolean => {
    const currentVersion = storage.getItem('app_version', '0.0.0');
    return currentVersion !== STORAGE_VERSION;
  },

  /**
   * Perform data migration
   */
  migrate: (): boolean => {
    try {
      const currentVersion = storage.getItem('app_version', '0.0.0');
      
      if (currentVersion === STORAGE_VERSION) {
        return true; // No migration needed
      }

      // Add migration logic here for future versions
      console.log(`Migrating from version ${currentVersion} to ${STORAGE_VERSION}`);

      // Update version
      storage.setItem('app_version', STORAGE_VERSION);
      
      return true;
    } catch (error) {
      console.error('Error during data migration:', error);
      return false;
    }
  },

  /**
   * Backup data before migration
   */
  createBackup: (): boolean => {
    try {
      const backup = storage.exportData();
      if (backup) {
        storage.setItem(`backup_${Date.now()}`, backup);
        return true;
      }
      return false;
    } catch (error) {
      console.error('Error creating backup:', error);
      return false;
    }
  },
};

// Initialize storage and perform migration if needed
if (typeof window !== 'undefined') {
  if (migrationUtils.needsMigration()) {
    migrationUtils.createBackup();
    migrationUtils.migrate();
  }
}
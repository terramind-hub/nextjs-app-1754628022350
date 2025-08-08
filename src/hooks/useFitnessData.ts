'use client';

import { useState, useEffect, useCallback } from 'react';
import { useLocalStorage } from '@/hooks/useLocalStorage';
import { Workout, Exercise, NutritionEntry, UserProfile, Goal } from '@/types/fitness';

// Fitness data management hook
export const useFitnessData = () => {
  // Core data storage
  const [workouts, setWorkouts] = useLocalStorage<Workout[]>('fitness-workouts', []);
  const [exercises, setExercises] = useLocalStorage<Exercise[]>('fitness-exercises', []);
  const [nutritionEntries, setNutritionEntries] = useLocalStorage<NutritionEntry[]>('fitness-nutrition', []);
  const [waterEntries, setWaterEntries] = useLocalStorage<any[]>('fitness-water', []);
  const [goals, setGoals] = useLocalStorage<Goal[]>('fitness-goals', []);
  const [userProfile, setUserProfile] = useLocalStorage<UserProfile | null>('fitness-profile', null);
  const [favoriteExercises, setFavoriteExercises] = useLocalStorage<string[]>('fitness-favorites', []);
  const [customFoods, setCustomFoods] = useLocalStorage<any[]>('fitness-custom-foods', []);
  const [workoutTemplates, setWorkoutTemplates] = useLocalStorage<Workout[]>('fitness-templates', []);

  // Current workout state
  const [currentWorkout, setCurrentWorkout] = useState<Workout | null>(null);
  const [workoutTimer, setWorkoutTimer] = useState<number>(0);
  const [isWorkoutActive, setIsWorkoutActive] = useState<boolean>(false);
  const [isWorkoutPaused, setIsWorkoutPaused] = useState<boolean>(false);

  // Workout management
  const addWorkout = useCallback((workout: Workout) => {
    const newWorkout = {
      ...workout,
      id: workout.id || Date.now().toString(),
      createdAt: workout.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    setWorkouts(prev => [newWorkout, ...prev]);
    return newWorkout;
  }, [setWorkouts]);

  const updateWorkout = useCallback((id: string, updates: Partial<Workout>) => {
    setWorkouts(prev => prev.map(workout => 
      workout.id === id 
        ? { ...workout, ...updates, updatedAt: new Date().toISOString() }
        : workout
    ));
  }, [setWorkouts]);

  const deleteWorkout = useCallback((id: string) => {
    setWorkouts(prev => prev.filter(workout => workout.id !== id));
  }, [setWorkouts]);

  const getWorkout = useCallback((id: string) => {
    return workouts.find(workout => workout.id === id);
  }, [workouts]);

  // Exercise management
  const addExercise = useCallback((exercise: Exercise) => {
    const newExercise = {
      ...exercise,
      id: exercise.id || Date.now().toString(),
      createdAt: exercise.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    setExercises(prev => [newExercise, ...prev]);
    return newExercise;
  }, [setExercises]);

  const updateExercise = useCallback((id: string, updates: Partial<Exercise>) => {
    setExercises(prev => prev.map(exercise => 
      exercise.id === id 
        ? { ...exercise, ...updates, updatedAt: new Date().toISOString() }
        : exercise
    ));
  }, [setExercises]);

  const deleteExercise = useCallback((id: string) => {
    setExercises(prev => prev.filter(exercise => exercise.id !== id));
    setFavoriteExercises(prev => prev.filter(exerciseId => exerciseId !== id));
  }, [setExercises, setFavoriteExercises]);

  const toggleFavoriteExercise = useCallback((exerciseId: string) => {
    setFavoriteExercises(prev => 
      prev.includes(exerciseId)
        ? prev.filter(id => id !== exerciseId)
        : [...prev, exerciseId]
    );
  }, [setFavoriteExercises]);

  // Nutrition management
  const addNutritionEntry = useCallback((entry: NutritionEntry) => {
    const newEntry = {
      ...entry,
      id: entry.id || Date.now().toString(),
      createdAt: entry.createdAt || new Date().toISOString()
    };
    setNutritionEntries(prev => [newEntry, ...prev]);
    return newEntry;
  }, [setNutritionEntries]);

  const updateNutritionEntry = useCallback((id: string, updates: Partial<NutritionEntry>) => {
    setNutritionEntries(prev => prev.map(entry => 
      entry.id === id ? { ...entry, ...updates } : entry
    ));
  }, [setNutritionEntries]);

  const deleteNutritionEntry = useCallback((id: string) => {
    setNutritionEntries(prev => prev.filter(entry => entry.id !== id));
  }, [setNutritionEntries]);

  // Water tracking
  const addWaterEntry = useCallback((amount: number, timestamp?: string) => {
    const newEntry = {
      id: Date.now().toString(),
      amount,
      timestamp: timestamp || new Date().toISOString()
    };
    setWaterEntries(prev => [newEntry, ...prev]);
    return newEntry;
  }, [setWaterEntries]);

  // Goal management
  const addGoal = useCallback((goal: Goal) => {
    const newGoal = {
      ...goal,
      id: goal.id || Date.now().toString(),
      createdAt: goal.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    setGoals(prev => [newGoal, ...prev]);
    return newGoal;
  }, [setGoals]);

  const updateGoal = useCallback((id: string, updates: Partial<Goal>) => {
    setGoals(prev => prev.map(goal => 
      goal.id === id 
        ? { ...goal, ...updates, updatedAt: new Date().toISOString() }
        : goal
    ));
  }, [setGoals]);

  const deleteGoal = useCallback((id: string) => {
    setGoals(prev => prev.filter(goal => goal.id !== id));
  }, [setGoals]);

  // Custom food management
  const addCustomFood = useCallback((food: any) => {
    const newFood = {
      ...food,
      id: food.id || Date.now().toString(),
      isCustom: true,
      createdAt: new Date().toISOString()
    };
    setCustomFoods(prev => [newFood, ...prev]);
    return newFood;
  }, [setCustomFoods]);

  // Workout template management
  const saveWorkoutAsTemplate = useCallback((workout: Workout, templateName: string) => {
    const template = {
      ...workout,
      id: Date.now().toString(),
      name: templateName,
      isTemplate: true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    setWorkoutTemplates(prev => [template, ...prev]);
    return template;
  }, [setWorkoutTemplates]);

  // Current workout management
  const startWorkout = useCallback((workout?: Workout) => {
    const newWorkout = workout || {
      id: Date.now().toString(),
      name: 'Quick Workout',
      exercises: [],
      duration: 0,
      date: new Date().toISOString(),
      notes: '',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    
    setCurrentWorkout(newWorkout);
    setIsWorkoutActive(true);
    setIsWorkoutPaused(false);
    setWorkoutTimer(0);
  }, []);

  const pauseWorkout = useCallback(() => {
    setIsWorkoutPaused(true);
  }, []);

  const resumeWorkout = useCallback(() => {
    setIsWorkoutPaused(false);
  }, []);

  const finishWorkout = useCallback(() => {
    if (currentWorkout) {
      const completedWorkout = {
        ...currentWorkout,
        duration: workoutTimer,
        completedAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      
      addWorkout(completedWorkout);
      setCurrentWorkout(null);
      setIsWorkoutActive(false);
      setIsWorkoutPaused(false);
      setWorkoutTimer(0);
      
      return completedWorkout;
    }
    return null;
  }, [currentWorkout, workoutTimer, addWorkout]);

  const updateCurrentWorkout = useCallback((updates: Partial<Workout>) => {
    if (currentWorkout) {
      setCurrentWorkout(prev => prev ? { ...prev, ...updates } : null);
    }
  }, [currentWorkout]);

  // Data queries and filters
  const getWorkoutsByDateRange = useCallback((startDate: Date, endDate: Date) => {
    return workouts.filter(workout => {
      const workoutDate = new Date(workout.date);
      return workoutDate >= startDate && workoutDate <= endDate;
    });
  }, [workouts]);

  const getNutritionByDate = useCallback((date: Date) => {
    const dateStr = date.toISOString().split('T')[0];
    return nutritionEntries.filter(entry => 
      entry.date?.startsWith(dateStr) || 
      new Date(entry.createdAt).toISOString().split('T')[0] === dateStr
    );
  }, [nutritionEntries]);

  const getWaterByDate = useCallback((date: Date) => {
    const dateStr = date.toISOString().split('T')[0];
    return waterEntries.filter(entry => 
      entry.timestamp?.startsWith(dateStr) ||
      new Date(entry.timestamp).toISOString().split('T')[0] === dateStr
    );
  }, [waterEntries]);

  const getActiveGoals = useCallback(() => {
    return goals.filter(goal => !goal.completed && !goal.archived);
  }, [goals]);

  const getCompletedGoals = useCallback(() => {
    return goals.filter(goal => goal.completed);
  }, [goals]);

  // Statistics and analytics
  const getWorkoutStats = useCallback(() => {
    const totalWorkouts = workouts.length;
    const totalDuration = workouts.reduce((sum, workout) => sum + (workout.duration || 0), 0);
    const avgDuration = totalWorkouts > 0 ? totalDuration / totalWorkouts : 0;
    
    const totalVolume = workouts.reduce((sum, workout) => {
      return sum + workout.exercises.reduce((exerciseSum, exercise) => {
        return exerciseSum + exercise.sets.reduce((setSum, set) => {
          return setSum + ((set.weight || 0) * (set.reps || 0));
        }, 0);
      }, 0);
    }, 0);

    return {
      totalWorkouts,
      totalDuration,
      avgDuration,
      totalVolume
    };
  }, [workouts]);

  const getExerciseHistory = useCallback((exerciseId: string) => {
    const exerciseWorkouts = workouts.filter(workout =>
      workout.exercises.some(ex => ex.exerciseId === exerciseId)
    ).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

    return exerciseWorkouts.map(workout => {
      const exercise = workout.exercises.find(ex => ex.exerciseId === exerciseId);
      return {
        date: workout.date,
        sets: exercise?.sets || [],
        notes: exercise?.notes || ''
      };
    });
  }, [workouts]);

  // Profile management
  const updateProfile = useCallback((updates: Partial<UserProfile>) => {
    setUserProfile(prev => prev ? { ...prev, ...updates } : updates as UserProfile);
  }, [setUserProfile]);

  // Timer effect for active workouts
  useEffect(() => {
    let interval: NodeJS.Timeout;
    
    if (isWorkoutActive && !isWorkoutPaused) {
      interval = setInterval(() => {
        setWorkoutTimer(prev => prev + 1);
      }, 1000);
    }
    
    return () => {
      if (interval) {
        clearInterval(interval);
      }
    };
  }, [isWorkoutActive, isWorkoutPaused]);

  return {
    // Data
    workouts,
    exercises,
    nutritionEntries,
    waterEntries,
    goals,
    userProfile,
    favoriteExercises,
    customFoods,
    workoutTemplates,
    
    // Current workout state
    currentWorkout,
    workoutTimer,
    isWorkoutActive,
    isWorkoutPaused,
    
    // Workout methods
    addWorkout,
    updateWorkout,
    deleteWorkout,
    getWorkout,
    startWorkout,
    pauseWorkout,
    resumeWorkout,
    finishWorkout,
    updateCurrentWorkout,
    saveWorkoutAsTemplate,
    
    // Exercise methods
    addExercise,
    updateExercise,
    deleteExercise,
    toggleFavoriteExercise,
    getExerciseHistory,
    
    // Nutrition methods
    addNutritionEntry,
    updateNutritionEntry,
    deleteNutritionEntry,
    addWaterEntry,
    addCustomFood,
    
    // Goal methods
    addGoal,
    updateGoal,
    deleteGoal,
    getActiveGoals,
    getCompletedGoals,
    
    // Profile methods
    updateProfile,
    
    // Query methods
    getWorkoutsByDateRange,
    getNutritionByDate,
    getWaterByDate,
    getWorkoutStats
  };
};

export default useFitnessData;
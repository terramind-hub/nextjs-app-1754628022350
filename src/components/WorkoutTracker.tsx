'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import { Checkbox } from '@/components/ui/checkbox';
import { 
  Plus, 
  Play, 
  Pause, 
  Square, 
  Clock, 
  Dumbbell, 
  Target, 
  Calendar, 
  Timer, 
  MoreVertical, 
  Edit, 
  Trash2, 
  Copy, 
  CheckCircle2, 
  Circle,
  Save,
  X,
  RotateCcw,
  TrendingUp,
  Activity,
  Zap,
  Award
} from 'lucide-react';
import { useFitnessData } from '@/hooks/useFitnessData';
import { format, differenceInSeconds } from 'date-fns';
import { Workout, Exercise, WorkoutExercise, WorkoutSet } from '@/types/fitness';

interface WorkoutTrackerProps {
  workoutId?: string;
  onWorkoutComplete?: (workout: Workout) => void;
  onWorkoutSave?: (workout: Workout) => void;
}

export default function WorkoutTracker({ workoutId, onWorkoutComplete, onWorkoutSave }: WorkoutTrackerProps) {
  const { workouts, exercises, addWorkout, updateWorkout, deleteWorkout } = useFitnessData();
  
  // Workout state
  const [currentWorkout, setCurrentWorkout] = useState<Workout | null>(null);
  const [isActive, setIsActive] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [startTime, setStartTime] = useState<Date | null>(null);
  const [elapsedTime, setElapsedTime] = useState(0);
  const [restTimer, setRestTimer] = useState(0);
  const [isResting, setIsResting] = useState(false);
  
  // UI state
  const [showAddExercise, setShowAddExercise] = useState(false);
  const [showWorkoutNotes, setShowWorkoutNotes] = useState(false);
  const [selectedExercise, setSelectedExercise] = useState<Exercise | null>(null);
  const [workoutNotes, setWorkoutNotes] = useState('');
  const [restDuration, setRestDuration] = useState(60); // Default 60 seconds
  
  // Form state
  const [workoutName, setWorkoutName] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  // Timer effect for workout duration
  useEffect(() => {
    let interval: NodeJS.Timeout;
    
    if (isActive && !isPaused && startTime) {
      interval = setInterval(() => {
        setElapsedTime(differenceInSeconds(new Date(), startTime));
      }, 1000);
    }
    
    return () => clearInterval(interval);
  }, [isActive, isPaused, startTime]);

  // Timer effect for rest periods
  useEffect(() => {
    let interval: NodeJS.Timeout;
    
    if (isResting && restTimer > 0) {
      interval = setInterval(() => {
        setRestTimer(prev => {
          if (prev <= 1) {
            setIsResting(false);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    
    return () => clearInterval(interval);
  }, [isResting, restTimer]);

  // Load existing workout if workoutId provided
  useEffect(() => {
    if (workoutId) {
      const workout = workouts.find(w => w.id === workoutId);
      if (workout) {
        setCurrentWorkout(workout);
        setWorkoutName(workout.name);
        setWorkoutNotes(workout.notes || '');
      }
    }
  }, [workoutId, workouts]);

  const formatTime = (seconds: number): string => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    
    if (hours > 0) {
      return `${hours}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }
    return `${minutes}:${secs.toString().padStart(2, '0')}`;
  };

  const startWorkout = () => {
    if (!currentWorkout) {
      const newWorkout: Workout = {
        id: Date.now().toString(),
        name: workoutName || 'Quick Workout',
        date: new Date(),
        exercises: [],
        duration: 0,
        notes: workoutNotes,
        completed: false
      };
      setCurrentWorkout(newWorkout);
    }
    
    setIsActive(true);
    setIsPaused(false);
    setStartTime(new Date());
    setElapsedTime(0);
  };

  const pauseWorkout = () => {
    setIsPaused(true);
  };

  const resumeWorkout = () => {
    setIsPaused(false);
    if (startTime) {
      const pausedDuration = elapsedTime;
      setStartTime(new Date(Date.now() - pausedDuration * 1000));
    }
  };

  const finishWorkout = () => {
    if (!currentWorkout) return;

    const completedWorkout: Workout = {
      ...currentWorkout,
      duration: elapsedTime,
      completed: true,
      notes: workoutNotes
    };

    if (workoutId) {
      updateWorkout(completedWorkout);
    } else {
      addWorkout(completedWorkout);
    }

    onWorkoutComplete?.(completedWorkout);
    
    // Reset state
    setIsActive(false);
    setIsPaused(false);
    setStartTime(null);
    setElapsedTime(0);
    setCurrentWorkout(null);
    setWorkoutName('');
    setWorkoutNotes('');
  };

  const saveWorkout = () => {
    if (!currentWorkout) return;

    const savedWorkout: Workout = {
      ...currentWorkout,
      name: workoutName,
      notes: workoutNotes,
      duration: elapsedTime
    };

    if (workoutId) {
      updateWorkout(savedWorkout);
    } else {
      addWorkout(savedWorkout);
    }

    onWorkoutSave?.(savedWorkout);
    setCurrentWorkout(savedWorkout);
  };

  const addExerciseToWorkout = (exercise: Exercise) => {
    if (!currentWorkout) return;

    const workoutExercise: WorkoutExercise = {
      exerciseId: exercise.id,
      exercise: exercise,
      sets: [{
        id: Date.now().toString(),
        reps: 0,
        weight: 0,
        completed: false
      }],
      notes: ''
    };

    const updatedWorkout = {
      ...currentWorkout,
      exercises: [...currentWorkout.exercises, workoutExercise]
    };

    setCurrentWorkout(updatedWorkout);
    setShowAddExercise(false);
  };

  const updateExerciseSet = (exerciseIndex: number, setIndex: number, updates: Partial<WorkoutSet>) => {
    if (!currentWorkout) return;

    const updatedExercises = [...currentWorkout.exercises];
    updatedExercises[exerciseIndex].sets[setIndex] = {
      ...updatedExercises[exerciseIndex].sets[setIndex],
      ...updates
    };

    setCurrentWorkout({
      ...currentWorkout,
      exercises: updatedExercises
    });
  };

  const addSetToExercise = (exerciseIndex: number) => {
    if (!currentWorkout) return;

    const updatedExercises = [...currentWorkout.exercises];
    const lastSet = updatedExercises[exerciseIndex].sets[updatedExercises[exerciseIndex].sets.length - 1];
    
    const newSet: WorkoutSet = {
      id: Date.now().toString(),
      reps: lastSet?.reps || 0,
      weight: lastSet?.weight || 0,
      completed: false
    };

    updatedExercises[exerciseIndex].sets.push(newSet);

    setCurrentWorkout({
      ...currentWorkout,
      exercises: updatedExercises
    });
  };

  const removeSetFromExercise = (exerciseIndex: number, setIndex: number) => {
    if (!currentWorkout) return;

    const updatedExercises = [...currentWorkout.exercises];
    updatedExercises[exerciseIndex].sets.splice(setIndex, 1);

    setCurrentWorkout({
      ...currentWorkout,
      exercises: updatedExercises
    });
  };

  const removeExerciseFromWorkout = (exerciseIndex: number) => {
    if (!currentWorkout) return;

    const updatedExercises = [...currentWorkout.exercises];
    updatedExercises.splice(exerciseIndex, 1);

    setCurrentWorkout({
      ...currentWorkout,
      exercises: updatedExercises
    });
  };

  const startRestTimer = (duration: number = restDuration) => {
    setRestTimer(duration);
    setIsResting(true);
  };

  const stopRestTimer = () => {
    setIsResting(false);
    setRestTimer(0);
  };

  const filteredExercises = exercises.filter(exercise => {
    const matchesSearch = exercise.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         exercise.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || exercise.category === selectedCategory;
    
    return matchesSearch && matchesCategory;
  });

  const categories = Array.from(new Set(exercises.map(e => e.category)));

  const getWorkoutStats = () => {
    if (!currentWorkout) return { totalSets: 0, completedSets: 0, totalVolume: 0 };

    const totalSets = currentWorkout.exercises.reduce((acc, ex) => acc + ex.sets.length, 0);
    const completedSets = currentWorkout.exercises.reduce((acc, ex) => 
      acc + ex.sets.filter(set => set.completed).length, 0
    );
    const totalVolume = currentWorkout.exercises.reduce((acc, ex) => 
      acc + ex.sets.reduce((setAcc, set) => setAcc + (set.weight * set.reps), 0), 0
    );

    return { totalSets, completedSets, totalVolume };
  };

  const stats = getWorkoutStats();

  return (
    <div className="space-y-6">
      {/* Workout Header */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="space-y-1">
              <CardTitle className="flex items-center gap-2">
                <Dumbbell className="h-5 w-5" />
                {isActive ? 'Active Workout' : 'Workout Tracker'}
              </CardTitle>
              <CardDescription>
                {isActive ? 'Track your current workout session' : 'Start a new workout or continue an existing one'}
              </CardDescription>
            </div>
            {isActive && (
              <div className="flex items-center gap-2">
                <Badge variant={isPaused ? 'secondary' : 'default'} className="text-lg px-3 py-1">
                  <Clock className="h-4 w-4 mr-1" />
                  {formatTime(elapsedTime)}
                </Badge>
                {isResting && (
                  <Badge variant="destructive" className="text-lg px-3 py-1">
                    <Timer className="h-4 w-4 mr-1" />
                    Rest: {formatTime(restTimer)}
                  </Badge>
                )}
              </div>
            )}
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {/* Workout Name Input */}
            {!isActive && (
              <div className="space-y-2">
                <Label htmlFor="workout-name">Workout Name</Label>
                <Input
                  id="workout-name"
                  value={workoutName}
                  onChange={(e) => setWorkoutName(e.target.value)}
                  placeholder="Enter workout name..."
                />
              </div>
            )}

            {/* Workout Controls */}
            <div className="flex items-center gap-2">
              {!isActive ? (
                <Button onClick={startWorkout} className="flex-1">
                  <Play className="h-4 w-4 mr-2" />
                  Start Workout
                </Button>
              ) : (
                <>
                  {isPaused ? (
                    <Button onClick={resumeWorkout} variant="default">
                      <Play className="h-4 w-4 mr-2" />
                      Resume
                    </Button>
                  ) : (
                    <Button onClick={pauseWorkout} variant="secondary">
                      <Pause className="h-4 w-4 mr-2" />
                      Pause
                    </Button>
                  )}
                  <Button onClick={finishWorkout} variant="destructive">
                    <Square className="h-4 w-4 mr-2" />
                    Finish
                  </Button>
                  <Button onClick={saveWorkout} variant="outline">
                    <Save className="h-4 w-4 mr-2" />
                    Save
                  </Button>
                </>
              )}
              
              <Dialog open={showWorkoutNotes} onOpenChange={setShowWorkoutNotes}>
                <DialogTrigger asChild>
                  <Button variant="outline" size="icon">
                    <Edit className="h-4 w-4" />
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Workout Notes</DialogTitle>
                    <DialogDescription>
                      Add notes about your workout session
                    </DialogDescription>
                  </DialogHeader>
                  <div className="space-y-4">
                    <Textarea
                      value={workoutNotes}
                      onChange={(e) => setWorkoutNotes(e.target.value)}
                      placeholder="How did the workout feel? Any observations..."
                      rows={4}
                    />
                  </div>
                  <DialogFooter>
                    <Button onClick={() => setShowWorkoutNotes(false)}>Save Notes</Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </div>

            {/* Workout Stats */}
            {currentWorkout && (
              <div className="grid grid-cols-3 gap-4">
                <div className="text-center">
                  <div className="text-2xl font-bold">{stats.completedSets}/{stats.totalSets}</div>
                  <div className="text-sm text-muted-foreground">Sets</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold">{stats.totalVolume.toLocaleString()}</div>
                  <div className="text-sm text-muted-foreground">Volume (lbs)</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold">{currentWorkout.exercises.length}</div>
                  <div className="text-sm text-muted-foreground">Exercises</div>
                </div>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Rest Timer */}
      {isResting && (
        <Card className="border-orange-200 bg-orange-50 dark:border-orange-800 dark:bg-orange-950">
          <CardContent className="pt-6">
            <div className="text-center space-y-4">
              <div className="text-4xl font-bold text-orange-600">
                {formatTime(restTimer)}
              </div>
              <div className="text-lg text-orange-700 dark:text-orange-300">Rest Time</div>
              <div className="flex justify-center gap-2">
                <Button onClick={() => setRestTimer(restTimer + 30)} variant="outline" size="sm">
                  +30s
                </Button>
                <Button onClick={stopRestTimer} variant="destructive" size="sm">
                  Skip Rest
                </Button>
                <Button onClick={() => setRestTimer(restTimer - 30)} variant="outline" size="sm" disabled={restTimer <= 30}>
                  -30s
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Current Workout Exercises */}
      {currentWorkout && currentWorkout.exercises.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Current Exercises</CardTitle>
            <CardDescription>Track your sets and reps</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              {currentWorkout.exercises.map((workoutExercise, exerciseIndex) => (
                <div key={exerciseIndex} className="border rounded-lg p-4 space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-semibold">{workoutExercise.exercise.name}</h3>
                      <p className="text-sm text-muted-foreground">
                        {workoutExercise.exercise.category} • {workoutExercise.exercise.muscleGroups.join(', ')}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button
                        onClick={() => addSetToExercise(exerciseIndex)}
                        variant="outline"
                        size="sm"
                      >
                        <Plus className="h-4 w-4" />
                      </Button>
                      <Button
                        onClick={() => removeExerciseFromWorkout(exerciseIndex)}
                        variant="outline"
                        size="sm"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>

                  {/* Sets Table */}
                  <div className="space-y-2">
                    <div className="grid grid-cols-5 gap-2 text-sm font-medium text-muted-foreground">
                      <div>Set</div>
                      <div>Weight</div>
                      <div>Reps</div>
                      <div>Done</div>
                      <div>Actions</div>
                    </div>
                    {workoutExercise.sets.map((set, setIndex) => (
                      <div key={set.id} className="grid grid-cols-5 gap-2 items-center">
                        <div className="text-sm font-medium">{setIndex + 1}</div>
                        <Input
                          type="number"
                          value={set.weight || ''}
                          onChange={(e) => updateExerciseSet(exerciseIndex, setIndex, { weight: Number(e.target.value) })}
                          placeholder="0"
                          className="h-8"
                        />
                        <Input
                          type="number"
                          value={set.reps || ''}
                          onChange={(e) => updateExerciseSet(exerciseIndex, setIndex, { reps: Number(e.target.value) })}
                          placeholder="0"
                          className="h-8"
                        />
                        <Checkbox
                          checked={set.completed}
                          onCheckedChange={(checked) => {
                            updateExerciseSet(exerciseIndex, setIndex, { completed: !!checked });
                            if (checked && isActive) {
                              startRestTimer();
                            }
                          }}
                        />
                        <Button
                          onClick={() => removeSetFromExercise(exerciseIndex, setIndex)}
                          variant="ghost"
                          size="sm"
                          disabled={workoutExercise.sets.length <= 1}
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      </div>
                    ))}
                  </div>

                  {/* Rest Timer Controls */}
                  {isActive && (
                    <div className="flex items-center gap-2">
                      <Button
                        onClick={() => startRestTimer(60)}
                        variant="outline"
                        size="sm"
                      >
                        Rest 1min
                      </Button>
                      <Button
                        onClick={() => startRestTimer(90)}
                        variant="outline"
                        size="sm"
                      >
                        Rest 1.5min
                      </Button>
                      <Button
                        onClick={() => startRestTimer(120)}
                        variant="outline"
                        size="sm"
                      >
                        Rest 2min
                      </Button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Add Exercise */}
      {isActive && (
        <Card>
          <CardHeader>
            <CardTitle>Add Exercise</CardTitle>
            <CardDescription>Search and add exercises to your workout</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex gap-2">
                <Input
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search exercises..."
                  className="flex-1"
                />
                <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                  <SelectTrigger className="w-48">
                    <SelectValue placeholder="Category" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Categories</SelectItem>
                    {categories.map(category => (
                      <SelectItem key={category} value={category}>
                        {category}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="grid gap-2 max-h-64 overflow-y-auto">
                {filteredExercises.map(exercise => (
                  <div
                    key={exercise.id}
                    className="flex items-center justify-between p-3 border rounded-lg hover:bg-muted/50 cursor-pointer"
                    onClick={() => addExerciseToWorkout(exercise)}
                  >
                    <div>
                      <div className="font-medium">{exercise.name}</div>
                      <div className="text-sm text-muted-foreground">
                        {exercise.category} • {exercise.muscleGroups.join(', ')}
                      </div>
                    </div>
                    <Plus className="h-4 w-4" />
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
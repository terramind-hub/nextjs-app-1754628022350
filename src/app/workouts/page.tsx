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
  Circle
} from 'lucide-react';
import { useFitnessData } from '@/hooks/useFitnessData';
import { format } from 'date-fns';
import { Workout, Exercise, WorkoutExercise } from '@/types/fitness';

export default function WorkoutsPage() {
  const { workouts, addWorkout, updateWorkout, deleteWorkout, exercises } = useFitnessData();
  const [activeWorkout, setActiveWorkout] = useState<Workout | null>(null);
  const [workoutTimer, setWorkoutTimer] = useState(0);
  const [isTimerRunning, setIsTimerRunning] = useState(false);
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState<string>('');

  // Timer effect
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isTimerRunning && activeWorkout) {
      interval = setInterval(() => {
        setWorkoutTimer(prev => prev + 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isTimerRunning, activeWorkout]);

  const formatTime = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const startWorkout = (workout?: Workout) => {
    if (workout) {
      setActiveWorkout(workout);
    } else {
      // Create new workout
      const newWorkout: Workout = {
        id: Date.now().toString(),
        name: 'Quick Workout',
        date: new Date().toISOString(),
        exercises: [],
        duration: 0,
        notes: '',
        completed: false
      };
      setActiveWorkout(newWorkout);
    }
    setWorkoutTimer(0);
    setIsTimerRunning(true);
  };

  const pauseWorkout = () => {
    setIsTimerRunning(false);
  };

  const resumeWorkout = () => {
    setIsTimerRunning(true);
  };

  const finishWorkout = () => {
    if (activeWorkout) {
      const completedWorkout = {
        ...activeWorkout,
        duration: workoutTimer,
        completed: true
      };
      
      if (workouts.find(w => w.id === activeWorkout.id)) {
        updateWorkout(completedWorkout);
      } else {
        addWorkout(completedWorkout);
      }
    }
    
    setActiveWorkout(null);
    setIsTimerRunning(false);
    setWorkoutTimer(0);
  };

  const addExerciseToWorkout = (exercise: Exercise) => {
    if (!activeWorkout) return;
    
    const workoutExercise: WorkoutExercise = {
      exerciseId: exercise.id,
      name: exercise.name,
      sets: [{ reps: 0, weight: 0, completed: false }],
      notes: ''
    };
    
    setActiveWorkout({
      ...activeWorkout,
      exercises: [...activeWorkout.exercises, workoutExercise]
    });
  };

  const updateExerciseSet = (exerciseIndex: number, setIndex: number, field: 'reps' | 'weight' | 'completed', value: number | boolean) => {
    if (!activeWorkout) return;
    
    const updatedExercises = [...activeWorkout.exercises];
    updatedExercises[exerciseIndex].sets[setIndex] = {
      ...updatedExercises[exerciseIndex].sets[setIndex],
      [field]: value
    };
    
    setActiveWorkout({
      ...activeWorkout,
      exercises: updatedExercises
    });
  };

  const addSetToExercise = (exerciseIndex: number) => {
    if (!activeWorkout) return;
    
    const updatedExercises = [...activeWorkout.exercises];
    const lastSet = updatedExercises[exerciseIndex].sets[updatedExercises[exerciseIndex].sets.length - 1];
    
    updatedExercises[exerciseIndex].sets.push({
      reps: lastSet?.reps || 0,
      weight: lastSet?.weight || 0,
      completed: false
    });
    
    setActiveWorkout({
      ...activeWorkout,
      exercises: updatedExercises
    });
  };

  const workoutTemplates = [
    {
      id: 'push',
      name: 'Push Day',
      exercises: ['bench-press', 'shoulder-press', 'tricep-dips']
    },
    {
      id: 'pull',
      name: 'Pull Day',
      exercises: ['pull-ups', 'rows', 'bicep-curls']
    },
    {
      id: 'legs',
      name: 'Leg Day',
      exercises: ['squats', 'deadlifts', 'lunges']
    },
    {
      id: 'cardio',
      name: 'Cardio',
      exercises: ['running', 'cycling', 'burpees']
    }
  ];

  const recentWorkouts = workouts
    .filter(w => w.completed)
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 5);

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Workouts</h1>
          <p className="text-muted-foreground">Track your training sessions</p>
        </div>
        <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Start Workout
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Start New Workout</DialogTitle>
              <DialogDescription>
                Choose a template or start with an empty workout
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label>Workout Template</Label>
                <Select value={selectedTemplate} onValueChange={setSelectedTemplate}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select a template" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="empty">Empty Workout</SelectItem>
                    {workoutTemplates.map(template => (
                      <SelectItem key={template.id} value={template.id}>
                        {template.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setShowCreateDialog(false)}>
                Cancel
              </Button>
              <Button onClick={() => {
                startWorkout();
                setShowCreateDialog(false);
              }}>
                Start Workout
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {/* Active Workout */}
      {activeWorkout && (
        <Card className="border-primary">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <Dumbbell className="h-5 w-5" />
                  {activeWorkout.name}
                </CardTitle>
                <CardDescription>
                  Started {format(new Date(), 'HH:mm')}
                </CardDescription>
              </div>
              <div className="flex items-center gap-2">
                <div className="text-2xl font-mono font-bold">
                  {formatTime(workoutTimer)}
                </div>
                {isTimerRunning ? (
                  <Button variant="outline" size="sm" onClick={pauseWorkout}>
                    <Pause className="h-4 w-4" />
                  </Button>
                ) : (
                  <Button variant="outline" size="sm" onClick={resumeWorkout}>
                    <Play className="h-4 w-4" />
                  </Button>
                )}
                <Button variant="destructive" size="sm" onClick={finishWorkout}>
                  <Square className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <Tabs defaultValue="exercises" className="w-full">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="exercises">Exercises</TabsTrigger>
                <TabsTrigger value="add">Add Exercise</TabsTrigger>
              </TabsList>
              
              <TabsContent value="exercises" className="space-y-4">
                {activeWorkout.exercises.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    <Dumbbell className="h-12 w-12 mx-auto mb-4 opacity-50" />
                    <p>No exercises added yet</p>
                    <p className="text-sm">Switch to the "Add Exercise" tab to get started</p>
                  </div>
                ) : (
                  activeWorkout.exercises.map((exercise, exerciseIndex) => (
                    <Card key={exerciseIndex}>
                      <CardHeader className="pb-3">
                        <CardTitle className="text-lg">{exercise.name}</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-2">
                          {exercise.sets.map((set, setIndex) => (
                            <div key={setIndex} className="flex items-center gap-2">
                              <span className="w-8 text-sm text-muted-foreground">
                                {setIndex + 1}
                              </span>
                              <Input
                                type="number"
                                placeholder="Reps"
                                value={set.reps || ''}
                                onChange={(e) => updateExerciseSet(exerciseIndex, setIndex, 'reps', parseInt(e.target.value) || 0)}
                                className="w-20"
                              />
                              <span className="text-sm text-muted-foreground">×</span>
                              <Input
                                type="number"
                                placeholder="Weight"
                                value={set.weight || ''}
                                onChange={(e) => updateExerciseSet(exerciseIndex, setIndex, 'weight', parseInt(e.target.value) || 0)}
                                className="w-24"
                              />
                              <span className="text-sm text-muted-foreground">kg</span>
                              <Checkbox
                                checked={set.completed}
                                onCheckedChange={(checked) => updateExerciseSet(exerciseIndex, setIndex, 'completed', checked as boolean)}
                              />
                            </div>
                          ))}
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => addSetToExercise(exerciseIndex)}
                            className="w-full"
                          >
                            <Plus className="h-4 w-4 mr-2" />
                            Add Set
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  ))
                )}
              </TabsContent>
              
              <TabsContent value="add" className="space-y-4">
                <div className="grid gap-4">
                  {exercises.slice(0, 10).map(exercise => (
                    <Card key={exercise.id} className="cursor-pointer hover:bg-accent" onClick={() => addExerciseToWorkout(exercise)}>
                      <CardContent className="p-4">
                        <div className="flex items-center justify-between">
                          <div>
                            <h4 className="font-medium">{exercise.name}</h4>
                            <p className="text-sm text-muted-foreground">{exercise.category}</p>
                          </div>
                          <Plus className="h-4 w-4" />
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      )}

      {/* Workout History */}
      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Recent Workouts</CardTitle>
            <CardDescription>Your latest training sessions</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentWorkouts.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <Calendar className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>No workouts completed yet</p>
                  <p className="text-sm">Start your first workout to see it here</p>
                </div>
              ) : (
                recentWorkouts.map(workout => (
                  <Card key={workout.id} className="cursor-pointer hover:bg-accent">
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <h4 className="font-medium">{workout.name}</h4>
                          <p className="text-sm text-muted-foreground">
                            {format(new Date(workout.date), 'MMM d, yyyy')} • {formatTime(workout.duration)}
                          </p>
                          <p className="text-sm text-muted-foreground">
                            {workout.exercises.length} exercises
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <Badge variant="secondary">
                            <CheckCircle2 className="h-3 w-3 mr-1" />
                            Completed
                          </Badge>
                          <Button variant="ghost" size="sm">
                            <MoreVertical className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))
              )}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Quick Stats</CardTitle>
            <CardDescription>This week's progress</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Target className="h-4 w-4 text-primary" />
                  <span className="text-sm">Workouts Completed</span>
                </div>
                <span className="font-bold">{recentWorkouts.length}/5</span>
              </div>
              <Progress value={(recentWorkouts.length / 5) * 100} className="h-2" />
              
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Clock className="h-4 w-4 text-primary" />
                  <span className="text-sm">Total Time</span>
                </div>
                <span className="font-bold">
                  {formatTime(recentWorkouts.reduce((total, workout) => total + workout.duration, 0))}
                </span>
              </div>
              
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Dumbbell className="h-4 w-4 text-primary" />
                  <span className="text-sm">Exercises Done</span>
                </div>
                <span className="font-bold">
                  {recentWorkouts.reduce((total, workout) => total + workout.exercises.length, 0)}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Workout Templates */}
      <Card>
        <CardHeader>
          <CardTitle>Workout Templates</CardTitle>
          <CardDescription>Quick start options for your training</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {workoutTemplates.map(template => (
              <Card key={template.id} className="cursor-pointer hover:bg-accent" onClick={() => startWorkout()}>
                <CardContent className="p-4">
                  <div className="text-center">
                    <Dumbbell className="h-8 w-8 mx-auto mb-2 text-primary" />
                    <h4 className="font-medium">{template.name}</h4>
                    <p className="text-sm text-muted-foreground">
                      {template.exercises.length} exercises
                    </p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
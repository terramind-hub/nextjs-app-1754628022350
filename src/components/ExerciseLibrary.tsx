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
import { Checkbox } from '@/components/ui/checkbox';
import { Progress } from '@/components/ui/progress';
import { 
  Search, 
  Filter, 
  Plus, 
  Dumbbell, 
  Target, 
  Clock, 
  BarChart3, 
  Heart, 
  Zap, 
  Flame, 
  Star, 
  BookOpen, 
  Play, 
  Info, 
  Edit, 
  Trash2, 
  Copy,
  Activity,
  Award,
  TrendingUp,
  X,
  ChevronDown,
  ChevronUp,
  Eye,
  Calendar,
  Timer,
  Repeat
} from 'lucide-react';
import { useFitnessData } from '@/hooks/useFitnessData';
import { Exercise, ExerciseCategory, MuscleGroup, Equipment, Difficulty } from '@/types/fitness';

interface ExerciseLibraryProps {
  onSelectExercise?: (exercise: Exercise) => void;
  selectedExercises?: Exercise[];
  mode?: 'library' | 'selection';
}

interface ExerciseFilters {
  search: string;
  category: ExerciseCategory | 'all';
  muscleGroup: MuscleGroup | 'all';
  equipment: Equipment | 'all';
  difficulty: Difficulty | 'all';
  favorites: boolean;
}

interface ExerciseStats {
  totalSessions: number;
  bestWeight: number;
  bestReps: number;
  lastPerformed: Date | null;
  averageWeight: number;
  totalVolume: number;
  progressTrend: 'up' | 'down' | 'stable';
}

export default function ExerciseLibrary({ 
  onSelectExercise, 
  selectedExercises = [], 
  mode = 'library' 
}: ExerciseLibraryProps) {
  const { exercises, workouts, addExercise, updateExercise, deleteExercise, favoriteExercise } = useFitnessData();
  
  const [filters, setFilters] = useState<ExerciseFilters>({
    search: '',
    category: 'all',
    muscleGroup: 'all',
    equipment: 'all',
    difficulty: 'all',
    favorites: false
  });

  const [showFilters, setShowFilters] = useState(false);
  const [selectedExercise, setSelectedExercise] = useState<Exercise | null>(null);
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [showEditDialog, setShowEditDialog] = useState(false);
  const [showDetailsDialog, setShowDetailsDialog] = useState(false);
  const [editingExercise, setEditingExercise] = useState<Exercise | null>(null);
  const [sortBy, setSortBy] = useState<'name' | 'category' | 'difficulty' | 'recent'>('name');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  const [newExercise, setNewExercise] = useState<Partial<Exercise>>({
    name: '',
    category: 'strength',
    muscleGroups: [],
    equipment: 'bodyweight',
    difficulty: 'beginner',
    instructions: '',
    tips: '',
    targetReps: '',
    targetSets: 3,
    restTime: 60
  });

  // Filter and sort exercises
  const filteredExercises = exercises.filter(exercise => {
    const matchesSearch = exercise.name.toLowerCase().includes(filters.search.toLowerCase()) ||
                         exercise.muscleGroups.some(mg => mg.toLowerCase().includes(filters.search.toLowerCase()));
    const matchesCategory = filters.category === 'all' || exercise.category === filters.category;
    const matchesMuscleGroup = filters.muscleGroup === 'all' || exercise.muscleGroups.includes(filters.muscleGroup);
    const matchesEquipment = filters.equipment === 'all' || exercise.equipment === filters.equipment;
    const matchesDifficulty = filters.difficulty === 'all' || exercise.difficulty === filters.difficulty;
    const matchesFavorites = !filters.favorites || exercise.isFavorite;

    return matchesSearch && matchesCategory && matchesMuscleGroup && 
           matchesEquipment && matchesDifficulty && matchesFavorites;
  }).sort((a, b) => {
    switch (sortBy) {
      case 'name':
        return a.name.localeCompare(b.name);
      case 'category':
        return a.category.localeCompare(b.category);
      case 'difficulty':
        const difficultyOrder = { beginner: 1, intermediate: 2, advanced: 3 };
        return difficultyOrder[a.difficulty] - difficultyOrder[b.difficulty];
      case 'recent':
        const aLastUsed = getExerciseStats(a.id).lastPerformed?.getTime() || 0;
        const bLastUsed = getExerciseStats(b.id).lastPerformed?.getTime() || 0;
        return bLastUsed - aLastUsed;
      default:
        return 0;
    }
  });

  // Group exercises by category for better organization
  const exercisesByCategory = filteredExercises.reduce((acc, exercise) => {
    if (!acc[exercise.category]) {
      acc[exercise.category] = [];
    }
    acc[exercise.category].push(exercise);
    return acc;
  }, {} as Record<ExerciseCategory, Exercise[]>);

  // Get exercise statistics from workout history
  function getExerciseStats(exerciseId: string): ExerciseStats {
    const exerciseWorkouts = workouts.filter(workout => 
      workout.exercises.some(ex => ex.exerciseId === exerciseId)
    );

    if (exerciseWorkouts.length === 0) {
      return {
        totalSessions: 0,
        bestWeight: 0,
        bestReps: 0,
        lastPerformed: null,
        averageWeight: 0,
        totalVolume: 0,
        progressTrend: 'stable'
      };
    }

    const allSets = exerciseWorkouts.flatMap(workout => 
      workout.exercises
        .filter(ex => ex.exerciseId === exerciseId)
        .flatMap(ex => ex.sets)
    );

    const weights = allSets.map(set => set.weight || 0);
    const reps = allSets.map(set => set.reps);
    const volumes = allSets.map(set => (set.weight || 0) * set.reps);

    const lastPerformed = new Date(Math.max(...exerciseWorkouts.map(w => w.date.getTime())));
    
    // Calculate progress trend (simplified)
    const recentWorkouts = exerciseWorkouts.slice(-3);
    const olderWorkouts = exerciseWorkouts.slice(-6, -3);
    const recentAvg = recentWorkouts.length > 0 ? 
      recentWorkouts.reduce((sum, w) => sum + (w.exercises.find(e => e.exerciseId === exerciseId)?.sets[0]?.weight || 0), 0) / recentWorkouts.length : 0;
    const olderAvg = olderWorkouts.length > 0 ? 
      olderWorkouts.reduce((sum, w) => sum + (w.exercises.find(e => e.exerciseId === exerciseId)?.sets[0]?.weight || 0), 0) / olderWorkouts.length : 0;
    
    let progressTrend: 'up' | 'down' | 'stable' = 'stable';
    if (recentAvg > olderAvg * 1.05) progressTrend = 'up';
    else if (recentAvg < olderAvg * 0.95) progressTrend = 'down';

    return {
      totalSessions: exerciseWorkouts.length,
      bestWeight: Math.max(...weights),
      bestReps: Math.max(...reps),
      lastPerformed,
      averageWeight: weights.reduce((sum, w) => sum + w, 0) / weights.length,
      totalVolume: volumes.reduce((sum, v) => sum + v, 0),
      progressTrend
    };
  }

  const handleAddExercise = () => {
    if (newExercise.name && newExercise.category && newExercise.muscleGroups?.length) {
      const exercise: Exercise = {
        id: Date.now().toString(),
        name: newExercise.name,
        category: newExercise.category as ExerciseCategory,
        muscleGroups: newExercise.muscleGroups as MuscleGroup[],
        equipment: newExercise.equipment as Equipment,
        difficulty: newExercise.difficulty as Difficulty,
        instructions: newExercise.instructions || '',
        tips: newExercise.tips || '',
        targetReps: newExercise.targetReps || '',
        targetSets: newExercise.targetSets || 3,
        restTime: newExercise.restTime || 60,
        isFavorite: false,
        isCustom: true
      };

      addExercise(exercise);
      setNewExercise({
        name: '',
        category: 'strength',
        muscleGroups: [],
        equipment: 'bodyweight',
        difficulty: 'beginner',
        instructions: '',
        tips: '',
        targetReps: '',
        targetSets: 3,
        restTime: 60
      });
      setShowAddDialog(false);
    }
  };

  const handleEditExercise = () => {
    if (editingExercise) {
      updateExercise(editingExercise);
      setEditingExercise(null);
      setShowEditDialog(false);
    }
  };

  const handleDeleteExercise = (exerciseId: string) => {
    deleteExercise(exerciseId);
  };

  const toggleFavorite = (exerciseId: string) => {
    favoriteExercise(exerciseId);
  };

  const getDifficultyColor = (difficulty: Difficulty) => {
    switch (difficulty) {
      case 'beginner': return 'bg-green-500';
      case 'intermediate': return 'bg-yellow-500';
      case 'advanced': return 'bg-red-500';
      default: return 'bg-gray-500';
    }
  };

  const getCategoryIcon = (category: ExerciseCategory) => {
    switch (category) {
      case 'strength': return Dumbbell;
      case 'cardio': return Heart;
      case 'flexibility': return Activity;
      case 'sports': return Target;
      case 'rehabilitation': return Heart;
      default: return Dumbbell;
    }
  };

  const clearFilters = () => {
    setFilters({
      search: '',
      category: 'all',
      muscleGroup: 'all',
      equipment: 'all',
      difficulty: 'all',
      favorites: false
    });
  };

  const isExerciseSelected = (exercise: Exercise) => {
    return selectedExercises.some(ex => ex.id === exercise.id);
  };

  const handleExerciseClick = (exercise: Exercise) => {
    if (mode === 'selection' && onSelectExercise) {
      onSelectExercise(exercise);
    } else {
      setSelectedExercise(exercise);
      setShowDetailsDialog(true);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold">Exercise Library</h2>
          <p className="text-muted-foreground">
            {mode === 'selection' ? 'Select exercises for your workout' : 'Browse and manage exercises'}
          </p>
        </div>
        
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setViewMode(viewMode === 'grid' ? 'list' : 'grid')}
          >
            {viewMode === 'grid' ? 'List View' : 'Grid View'}
          </Button>
          
          {mode === 'library' && (
            <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
              <DialogTrigger asChild>
                <Button>
                  <Plus className="h-4 w-4 mr-2" />
                  Add Exercise
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl">
                <DialogHeader>
                  <DialogTitle>Add New Exercise</DialogTitle>
                  <DialogDescription>
                    Create a custom exercise for your library
                  </DialogDescription>
                </DialogHeader>
                
                <div className="grid gap-4 py-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="name">Exercise Name</Label>
                      <Input
                        id="name"
                        value={newExercise.name}
                        onChange={(e) => setNewExercise({ ...newExercise, name: e.target.value })}
                        placeholder="e.g., Push-ups"
                      />
                    </div>
                    <div>
                      <Label htmlFor="category">Category</Label>
                      <Select
                        value={newExercise.category}
                        onValueChange={(value) => setNewExercise({ ...newExercise, category: value as ExerciseCategory })}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="strength">Strength</SelectItem>
                          <SelectItem value="cardio">Cardio</SelectItem>
                          <SelectItem value="flexibility">Flexibility</SelectItem>
                          <SelectItem value="sports">Sports</SelectItem>
                          <SelectItem value="rehabilitation">Rehabilitation</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-4">
                    <div>
                      <Label htmlFor="equipment">Equipment</Label>
                      <Select
                        value={newExercise.equipment}
                        onValueChange={(value) => setNewExercise({ ...newExercise, equipment: value as Equipment })}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="bodyweight">Bodyweight</SelectItem>
                          <SelectItem value="dumbbells">Dumbbells</SelectItem>
                          <SelectItem value="barbell">Barbell</SelectItem>
                          <SelectItem value="machine">Machine</SelectItem>
                          <SelectItem value="cable">Cable</SelectItem>
                          <SelectItem value="resistance-band">Resistance Band</SelectItem>
                          <SelectItem value="kettlebell">Kettlebell</SelectItem>
                          <SelectItem value="other">Other</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label htmlFor="difficulty">Difficulty</Label>
                      <Select
                        value={newExercise.difficulty}
                        onValueChange={(value) => setNewExercise({ ...newExercise, difficulty: value as Difficulty })}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="beginner">Beginner</SelectItem>
                          <SelectItem value="intermediate">Intermediate</SelectItem>
                          <SelectItem value="advanced">Advanced</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label htmlFor="targetSets">Target Sets</Label>
                      <Input
                        id="targetSets"
                        type="number"
                        value={newExercise.targetSets}
                        onChange={(e) => setNewExercise({ ...newExercise, targetSets: parseInt(e.target.value) || 3 })}
                        min="1"
                        max="10"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="targetReps">Target Reps</Label>
                      <Input
                        id="targetReps"
                        value={newExercise.targetReps}
                        onChange={(e) => setNewExercise({ ...newExercise, targetReps: e.target.value })}
                        placeholder="e.g., 8-12 or 30 seconds"
                      />
                    </div>
                    <div>
                      <Label htmlFor="restTime">Rest Time (seconds)</Label>
                      <Input
                        id="restTime"
                        type="number"
                        value={newExercise.restTime}
                        onChange={(e) => setNewExercise({ ...newExercise, restTime: parseInt(e.target.value) || 60 })}
                        min="15"
                        max="300"
                      />
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="instructions">Instructions</Label>
                    <Textarea
                      id="instructions"
                      value={newExercise.instructions}
                      onChange={(e) => setNewExercise({ ...newExercise, instructions: e.target.value })}
                      placeholder="Step-by-step instructions for performing the exercise..."
                      rows={3}
                    />
                  </div>

                  <div>
                    <Label htmlFor="tips">Tips & Notes</Label>
                    <Textarea
                      id="tips"
                      value={newExercise.tips}
                      onChange={(e) => setNewExercise({ ...newExercise, tips: e.target.value })}
                      placeholder="Additional tips, form cues, or safety notes..."
                      rows={2}
                    />
                  </div>
                </div>

                <DialogFooter>
                  <Button variant="outline" onClick={() => setShowAddDialog(false)}>
                    Cancel
                  </Button>
                  <Button onClick={handleAddExercise}>
                    Add Exercise
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          )}
        </div>
      </div>

      {/* Search and Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search exercises..."
                  value={filters.search}
                  onChange={(e) => setFilters({ ...filters, search: e.target.value })}
                  className="pl-10"
                />
              </div>
            </div>
            
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowFilters(!showFilters)}
              >
                <Filter className="h-4 w-4 mr-2" />
                Filters
                {showFilters ? <ChevronUp className="h-4 w-4 ml-2" /> : <ChevronDown className="h-4 w-4 ml-2" />}
              </Button>
              
              <Select value={sortBy} onValueChange={(value) => setSortBy(value as any)}>
                <SelectTrigger className="w-32">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="name">Name</SelectItem>
                  <SelectItem value="category">Category</SelectItem>
                  <SelectItem value="difficulty">Difficulty</SelectItem>
                  <SelectItem value="recent">Recent</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {showFilters && (
            <div className="mt-4 pt-4 border-t">
              <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-4">
                <div>
                  <Label>Category</Label>
                  <Select
                    value={filters.category}
                    onValueChange={(value) => setFilters({ ...filters, category: value as any })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Categories</SelectItem>
                      <SelectItem value="strength">Strength</SelectItem>
                      <SelectItem value="cardio">Cardio</SelectItem>
                      <SelectItem value="flexibility">Flexibility</SelectItem>
                      <SelectItem value="sports">Sports</SelectItem>
                      <SelectItem value="rehabilitation">Rehabilitation</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label>Equipment</Label>
                  <Select
                    value={filters.equipment}
                    onValueChange={(value) => setFilters({ ...filters, equipment: value as any })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Equipment</SelectItem>
                      <SelectItem value="bodyweight">Bodyweight</SelectItem>
                      <SelectItem value="dumbbells">Dumbbells</SelectItem>
                      <SelectItem value="barbell">Barbell</SelectItem>
                      <SelectItem value="machine">Machine</SelectItem>
                      <SelectItem value="cable">Cable</SelectItem>
                      <SelectItem value="resistance-band">Resistance Band</SelectItem>
                      <SelectItem value="kettlebell">Kettlebell</SelectItem>
                      <SelectItem value="other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label>Difficulty</Label>
                  <Select
                    value={filters.difficulty}
                    onValueChange={(value) => setFilters({ ...filters, difficulty: value as any })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Levels</SelectItem>
                      <SelectItem value="beginner">Beginner</SelectItem>
                      <SelectItem value="intermediate">Intermediate</SelectItem>
                      <SelectItem value="advanced">Advanced</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="flex items-end">
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="favorites"
                      checked={filters.favorites}
                      onCheckedChange={(checked) => setFilters({ ...filters, favorites: checked as boolean })}
                    />
                    <Label htmlFor="favorites">Favorites only</Label>
                  </div>
                </div>

                <div className="flex items-end">
                  <Button variant="outline" size="sm" onClick={clearFilters}>
                    <X className="h-4 w-4 mr-2" />
                    Clear
                  </Button>
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Exercise Count */}
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          Showing {filteredExercises.length} of {exercises.length} exercises
        </p>
        
        {mode === 'selection' && selectedExercises.length > 0 && (
          <Badge variant="secondary">
            {selectedExercises.length} selected
          </Badge>
        )}
      </div>

      {/* Exercise Grid/List */}
      {viewMode === 'grid' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredExercises.map((exercise) => {
            const stats = getExerciseStats(exercise.id);
            const IconComponent = getCategoryIcon(exercise.category);
            const isSelected = isExerciseSelected(exercise);

            return (
              <Card 
                key={exercise.id} 
                className={`cursor-pointer transition-all hover:shadow-md ${
                  isSelected ? 'ring-2 ring-primary' : ''
                } ${mode === 'selection' ? 'hover:ring-1 hover:ring-primary' : ''}`}
                onClick={() => handleExerciseClick(exercise)}
              >
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-2">
                      <IconComponent className="h-5 w-5 text-primary" />
                      <div>
                        <CardTitle className="text-base">{exercise.name}</CardTitle>
                        <CardDescription className="text-sm">
                          {exercise.muscleGroups.join(', ')}
                        </CardDescription>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-1">
                      {exercise.isFavorite && (
                        <Star className="h-4 w-4 text-yellow-500 fill-current" />
                      )}
                      {mode === 'library' && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleFavorite(exercise.id);
                          }}
                        >
                          <Star className={`h-4 w-4 ${exercise.isFavorite ? 'text-yellow-500 fill-current' : 'text-muted-foreground'}`} />
                        </Button>
                      )}
                    </div>
                  </div>
                </CardHeader>
                
                <CardContent className="pt-0">
                  <div className="space-y-3">
                    <div className="flex items-center gap-2 text-sm">
                      <Badge variant="outline" className="text-xs">
                        {exercise.category}
                      </Badge>
                      <Badge variant="outline" className="text-xs">
                        {exercise.equipment}
                      </Badge>
                      <div className={`w-2 h-2 rounded-full ${getDifficultyColor(exercise.difficulty)}`} />
                      <span className="text-xs text-muted-foreground capitalize">
                        {exercise.difficulty}
                      </span>
                    </div>

                    {stats.totalSessions > 0 && (
                      <div className="space-y-2">
                        <div className="flex items-center justify-between text-xs text-muted-foreground">
                          <span>Sessions: {stats.totalSessions}</span>
                          <span>Best: {stats.bestWeight}kg × {stats.bestReps}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          {stats.progressTrend === 'up' && <TrendingUp className="h-3 w-3 text-green-500" />}
                          {stats.progressTrend === 'down' && <TrendingUp className="h-3 w-3 text-red-500 rotate-180" />}
                          {stats.progressTrend === 'stable' && <Minus className="h-3 w-3 text-gray-500" />}
                          <span className="text-xs text-muted-foreground">
                            {stats.progressTrend === 'up' ? 'Improving' : 
                             stats.progressTrend === 'down' ? 'Declining' : 'Stable'}
                          </span>
                        </div>
                      </div>
                    )}

                    <div className="flex items-center justify-between text-xs text-muted-foreground">
                      <span>{exercise.targetSets} sets × {exercise.targetReps}</span>
                      <span>{exercise.restTime}s rest</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      ) : (
        <Card>
          <CardContent className="p-0">
            <div className="divide-y">
              {filteredExercises.map((exercise) => {
                const stats = getExerciseStats(exercise.id);
                const IconComponent = getCategoryIcon(exercise.category);
                const isSelected = isExerciseSelected(exercise);

                return (
                  <div 
                    key={exercise.id}
                    className={`p-4 cursor-pointer transition-all hover:bg-muted/50 ${
                      isSelected ? 'bg-primary/5 border-l-4 border-l-primary' : ''
                    }`}
                    onClick={() => handleExerciseClick(exercise)}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <IconComponent className="h-5 w-5 text-primary" />
                        <div>
                          <div className="flex items-center gap-2">
                            <h3 className="font-medium">{exercise.name}</h3>
                            {exercise.isFavorite && (
                              <Star className="h-4 w-4 text-yellow-500 fill-current" />
                            )}
                          </div>
                          <p className="text-sm text-muted-foreground">
                            {exercise.muscleGroups.join(', ')} • {exercise.equipment}
                          </p>
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-4 text-sm text-muted-foreground">
                        <div className="text-right">
                          <div>{exercise.targetSets} sets × {exercise.targetReps}</div>
                          <div className="text-xs">{exercise.restTime}s rest</div>
                        </div>
                        
                        {stats.totalSessions > 0 && (
                          <div className="text-right">
                            <div>{stats.totalSessions} sessions</div>
                            <div className="text-xs">Best: {stats.bestWeight}kg × {stats.bestReps}</div>
                          </div>
                        )}
                        
                        <div className="flex items-center gap-2">
                          <div className={`w-2 h-2 rounded-full ${getDifficultyColor(exercise.difficulty)}`} />
                          <Badge variant="outline" className="text-xs">
                            {exercise.category}
                          </Badge>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Exercise Details Dialog */}
      <Dialog open={showDetailsDialog} onOpenChange={setShowDetailsDialog}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          {selectedExercise && (
            <>
              <DialogHeader>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    {(() => {
                      const IconComponent = getCategoryIcon(selectedExercise.category);
                      return <IconComponent className="h-6 w-6 text-primary" />;
                    })()}
                    <div>
                      <DialogTitle className="text-xl">{selectedExercise.name}</DialogTitle>
                      <DialogDescription>
                        {selectedExercise.muscleGroups.join(', ')}
                      </DialogDescription>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    {mode === 'library' && (
                      <>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => toggleFavorite(selectedExercise.id)}
                        >
                          <Star className={`h-4 w-4 ${selectedExercise.isFavorite ? 'text-yellow-500 fill-current' : 'text-muted-foreground'}`} />
                        </Button>
                        
                        {selectedExercise.isCustom && (
                          <>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => {
                                setEditingExercise(selectedExercise);
                                setShowEditDialog(true);
                                setShowDetailsDialog(false);
                              }}
                            >
                              <Edit className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => {
                                handleDeleteExercise(selectedExercise.id);
                                setShowDetailsDialog(false);
                              }}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </>
                        )}
                      </>
                    )}
                  </div>
                </div>
              </DialogHeader>
              
              <div className="space-y-6">
                {/* Exercise Info */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  <div className="text-center">
                    <div className="text-2xl font-bold text-primary">{selectedExercise.targetSets}</div>
                    <div className="text-xs text-muted-foreground">Sets</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-primary">{selectedExercise.targetReps}</div>
                    <div className="text-xs text-muted-foreground">Reps</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-primary">{selectedExercise.restTime}s</div>
                    <div className="text-xs text-muted-foreground">Rest</div>
                  </div>
                  <div className="text-center">
                    <div className={`inline-block w-4 h-4 rounded-full ${getDifficultyColor(selectedExercise.difficulty)} mb-1`} />
                    <div className="text-xs text-muted-foreground capitalize">{selectedExercise.difficulty}</div>
                  </div>
                </div>

                {/* Exercise Stats */}
                {(() => {
                  const stats = getExerciseStats(selectedExercise.id);
                  if (stats.totalSessions > 0) {
                    return (
                      <Card>
                        <CardHeader>
                          <CardTitle className="text-base">Your Stats</CardTitle>
                        </CardHeader>
                        <CardContent>
                          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                            <div className="text-center">
                              <div className="text-xl font-bold">{stats.totalSessions}</div>
                              <div className="text-xs text-muted-foreground">Sessions</div>
                            </div>
                            <div className="text-center">
                              <div className="text-xl font-bold">{stats.bestWeight}kg</div>
                              <div className="text-xs text-muted-foreground">Best Weight</div>
                            </div>
                            <div className="text-center">
                              <div className="text-xl font-bold">{stats.bestReps}</div>
                              <div className="text-xs text-muted-foreground">Best Reps</div>
                            </div>
                            <div className="text-center">
                              <div className="text-xl font-bold">{Math.round(stats.totalVolume)}</div>
                              <div className="text-xs text-muted-foreground">Total Volume</div>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    );
                  }
                  return null;
                })()}

                {/* Instructions */}
                {selectedExercise.instructions && (
                  <div>
                    <h3 className="font-semibold mb-2 flex items-center gap-2">
                      <BookOpen className="h-4 w-4" />
                      Instructions
                    </h3>
                    <p className="text-sm text-muted-foreground leading-relaxed">
                      {selectedExercise.instructions}
                    </p>
                  </div>
                )}

                {/* Tips */}
                {selectedExercise.tips && (
                  <div>
                    <h3 className="font-semibold mb-2 flex items-center gap-2">
                      <Info className="h-4 w-4" />
                      Tips & Notes
                    </h3>
                    <p className="text-sm text-muted-foreground leading-relaxed">
                      {selectedExercise.tips}
                    </p>
                  </div>
                )}

                {/* Tags */}
                <div>
                  <h3 className="font-semibold mb-2">Tags</h3>
                  <div className="flex flex-wrap gap-2">
                    <Badge variant="outline">{selectedExercise.category}</Badge>
                    <Badge variant="outline">{selectedExercise.equipment}</Badge>
                    <Badge variant="outline" className="capitalize">{selectedExercise.difficulty}</Badge>
                    {selectedExercise.muscleGroups.map((muscle) => (
                      <Badge key={muscle} variant="secondary">{muscle}</Badge>
                    ))}
                  </div>
                </div>
              </div>

              {mode === 'selection' && (
                <DialogFooter>
                  <Button variant="outline" onClick={() => setShowDetailsDialog(false)}>
                    Close
                  </Button>
                  <Button onClick={() => {
                    if (onSelectExercise) {
                      onSelectExercise(selectedExercise);
                    }
                    setShowDetailsDialog(false);
                  }}>
                    {isExerciseSelected(selectedExercise) ? 'Selected' : 'Select Exercise'}
                  </Button>
                </DialogFooter>
              )}
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* Edit Exercise Dialog */}
      <Dialog open={showEditDialog} onOpenChange={setShowEditDialog}>
        <DialogContent className="max-w-2xl">
          {editingExercise && (
            <>
              <DialogHeader>
                <DialogTitle>Edit Exercise</DialogTitle>
                <DialogDescription>
                  Modify the exercise details
                </DialogDescription>
              </DialogHeader>
              
              <div className="grid gap-4 py-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="edit-name">Exercise Name</Label>
                    <Input
                      id="edit-name"
                      value={editingExercise.name}
                      onChange={(e) => setEditingExercise({ ...editingExercise, name: e.target.value })}
                    />
                  </div>
                  <div>
                    <Label htmlFor="edit-category">Category</Label>
                    <Select
                      value={editingExercise.category}
                      onValueChange={(value) => setEditingExercise({ ...editingExercise, category: value as ExerciseCategory })}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="strength">Strength</SelectItem>
                        <SelectItem value="cardio">Cardio</SelectItem>
                        <SelectItem value="flexibility">Flexibility</SelectItem>
                        <SelectItem value="sports">Sports</SelectItem>
                        <SelectItem value="rehabilitation">Rehabilitation</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <Label htmlFor="edit-equipment">Equipment</Label>
                    <Select
                      value={editingExercise.equipment}
                      onValueChange={(value) => setEditingExercise({ ...editingExercise, equipment: value as Equipment })}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="bodyweight">Bodyweight</SelectItem>
                        <SelectItem value="dumbbells">Dumbbells</SelectItem>
                        <SelectItem value="barbell">Barbell</SelectItem>
                        <SelectItem value="machine">Machine</SelectItem>
                        <SelectItem value="cable">Cable</SelectItem>
                        <SelectItem value="resistance-band">Resistance Band</SelectItem>
                        <SelectItem value="kettlebell">Kettlebell</SelectItem>
                        <SelectItem value="other">Other</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="edit-difficulty">Difficulty</Label>
                    <Select
                      value={editingExercise.difficulty}
                      onValueChange={(value) => setEditingExercise({ ...editingExercise, difficulty: value as Difficulty })}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="beginner">Beginner</SelectItem>
                        <SelectItem value="intermediate">Intermediate</SelectItem>
                        <SelectItem value="advanced">Advanced</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="edit-targetSets">Target Sets</Label>
                    <Input
                      id="edit-targetSets"
                      type="number"
                      value={editingExercise.targetSets}
                      onChange={(e) => setEditingExercise({ ...editingExercise, targetSets: parseInt(e.target.value) || 3 })}
                      min="1"
                      max="10"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="edit-targetReps">Target Reps</Label>
                    <Input
                      id="edit-targetReps"
                      value={editingExercise.targetReps}
                      onChange={(e) => setEditingExercise({ ...editingExercise, targetReps: e.target.value })}
                    />
                  </div>
                  <div>
                    <Label htmlFor="edit-restTime">Rest Time (seconds)</Label>
                    <Input
                      id="edit-restTime"
                      type="number"
                      value={editingExercise.restTime}
                      onChange={(e) => setEditingExercise({ ...editingExercise, restTime: parseInt(e.target.value) || 60 })}
                      min="15"
                      max="300"
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="edit-instructions">Instructions</Label>
                  <Textarea
                    id="edit-instructions"
                    value={editingExercise.instructions}
                    onChange={(e) => setEditingExercise({ ...editingExercise, instructions: e.target.value })}
                    rows={3}
                  />
                </div>

                <div>
                  <Label htmlFor="edit-tips">Tips & Notes</Label>
                  <Textarea
                    id="edit-tips"
                    value={editingExercise.tips}
                    onChange={(e) => setEditingExercise({ ...editingExercise, tips: e.target.value })}
                    rows={2}
                  />
                </div>
              </div>

              <DialogFooter>
                <Button variant="outline" onClick={() => setShowEditDialog(false)}>
                  Cancel
                </Button>
                <Button onClick={handleEditExercise}>
                  Save Changes
                </Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* Empty State */}
      {filteredExercises.length === 0 && (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <Dumbbell className="h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">No exercises found</h3>
            <p className="text-muted-foreground text-center mb-4">
              {filters.search || filters.category !== 'all' || filters.muscleGroup !== 'all' || 
               filters.equipment !== 'all' || filters.difficulty !== 'all' || filters.favorites
                ? 'Try adjusting your filters to see more exercises.'
                : 'Get started by adding your first exercise to the library.'}
            </p>
            {(filters.search || filters.category !== 'all' || filters.muscleGroup !== 'all' || 
              filters.equipment !== 'all' || filters.difficulty !== 'all' || filters.favorites) && (
              <Button variant="outline" onClick={clearFilters}>
                Clear Filters
              </Button>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
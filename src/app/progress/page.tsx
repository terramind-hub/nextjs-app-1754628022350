'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { 
  TrendingUp, 
  Target, 
  Calendar, 
  Trophy, 
  Activity, 
  BarChart3, 
  Dumbbell, 
  Clock, 
  Flame, 
  Plus,
  Edit,
  Trash2,
  CheckCircle2,
  AlertCircle,
  Star,
  Award,
  Zap
} from 'lucide-react';
import { useFitnessData } from '@/hooks/useFitnessData';
import { format, subDays, subWeeks, subMonths, startOfWeek, endOfWeek, eachDayOfInterval } from 'date-fns';
import { LineChart, Line, AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

interface Goal {
  id: string;
  title: string;
  description: string;
  target: number;
  current: number;
  unit: string;
  category: 'weight' | 'strength' | 'endurance' | 'body' | 'nutrition';
  deadline: string;
  priority: 'low' | 'medium' | 'high';
  status: 'active' | 'completed' | 'paused';
  createdAt: string;
}

interface ProgressMetric {
  date: string;
  weight?: number;
  bodyFat?: number;
  muscle?: number;
  workouts?: number;
  calories?: number;
  steps?: number;
  sleep?: number;
}

export default function ProgressPage() {
  const { workouts, exercises, goals: fitnessGoals, updateGoals } = useFitnessData();
  const [timeRange, setTimeRange] = useState('30d');
  const [selectedMetric, setSelectedMetric] = useState('weight');
  const [goals, setGoals] = useState<Goal[]>([]);
  const [isAddGoalOpen, setIsAddGoalOpen] = useState(false);
  const [editingGoal, setEditingGoal] = useState<Goal | null>(null);
  const [newGoal, setNewGoal] = useState({
    title: '',
    description: '',
    target: '',
    unit: '',
    category: 'weight' as Goal['category'],
    deadline: '',
    priority: 'medium' as Goal['priority']
  });

  // Load goals from localStorage
  useEffect(() => {
    const savedGoals = localStorage.getItem('fitness-goals');
    if (savedGoals) {
      setGoals(JSON.parse(savedGoals));
    } else {
      // Set default goals
      const defaultGoals: Goal[] = [
        {
          id: '1',
          title: 'Lose Weight',
          description: 'Reach target weight for better health',
          target: 75,
          current: 82,
          unit: 'kg',
          category: 'weight',
          deadline: format(new Date(Date.now() + 90 * 24 * 60 * 60 * 1000), 'yyyy-MM-dd'),
          priority: 'high',
          status: 'active',
          createdAt: format(new Date(), 'yyyy-MM-dd')
        },
        {
          id: '2',
          title: 'Bench Press Goal',
          description: 'Increase bench press to 100kg',
          target: 100,
          current: 85,
          unit: 'kg',
          category: 'strength',
          deadline: format(new Date(Date.now() + 60 * 24 * 60 * 60 * 1000), 'yyyy-MM-dd'),
          priority: 'medium',
          status: 'active',
          createdAt: format(new Date(), 'yyyy-MM-dd')
        },
        {
          id: '3',
          title: 'Weekly Workouts',
          description: 'Complete 5 workouts per week',
          target: 5,
          current: 3,
          unit: 'workouts',
          category: 'endurance',
          deadline: format(new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), 'yyyy-MM-dd'),
          priority: 'high',
          status: 'active',
          createdAt: format(new Date(), 'yyyy-MM-dd')
        }
      ];
      setGoals(defaultGoals);
      localStorage.setItem('fitness-goals', JSON.stringify(defaultGoals));
    }
  }, []);

  // Generate mock progress data
  const generateProgressData = (): ProgressMetric[] => {
    const days = timeRange === '7d' ? 7 : timeRange === '30d' ? 30 : timeRange === '90d' ? 90 : 365;
    const data: ProgressMetric[] = [];
    
    for (let i = days - 1; i >= 0; i--) {
      const date = format(subDays(new Date(), i), 'yyyy-MM-dd');
      data.push({
        date,
        weight: 82 - (i * 0.05) + Math.random() * 2 - 1,
        bodyFat: 18 - (i * 0.02) + Math.random() * 1 - 0.5,
        muscle: 65 + (i * 0.03) + Math.random() * 1 - 0.5,
        workouts: Math.floor(Math.random() * 2),
        calories: 2000 + Math.random() * 400 - 200,
        steps: 8000 + Math.random() * 4000,
        sleep: 7 + Math.random() * 2 - 1
      });
    }
    
    return data;
  };

  const progressData = generateProgressData();

  // Calculate statistics
  const calculateStats = () => {
    const recentWorkouts = workouts.filter(w => 
      new Date(w.date) >= subDays(new Date(), parseInt(timeRange.replace('d', '')))
    );
    
    const totalWorkouts = recentWorkouts.length;
    const totalExercises = recentWorkouts.reduce((sum, w) => sum + w.exercises.length, 0);
    const totalSets = recentWorkouts.reduce((sum, w) => 
      sum + w.exercises.reduce((exerciseSum, e) => exerciseSum + e.sets.length, 0), 0
    );
    const totalVolume = recentWorkouts.reduce((sum, w) => 
      sum + w.exercises.reduce((exerciseSum, e) => 
        exerciseSum + e.sets.reduce((setSum, s) => setSum + (s.weight * s.reps), 0), 0
      ), 0
    );

    const avgWorkoutsPerWeek = totalWorkouts / (parseInt(timeRange.replace('d', '')) / 7);
    const avgDuration = recentWorkouts.reduce((sum, w) => sum + (w.duration || 0), 0) / totalWorkouts || 0;

    return {
      totalWorkouts,
      totalExercises,
      totalSets,
      totalVolume,
      avgWorkoutsPerWeek: Math.round(avgWorkoutsPerWeek * 10) / 10,
      avgDuration: Math.round(avgDuration)
    };
  };

  const stats = calculateStats();

  // Goal management functions
  const handleAddGoal = () => {
    if (!newGoal.title || !newGoal.target) return;

    const goal: Goal = {
      id: Date.now().toString(),
      title: newGoal.title,
      description: newGoal.description,
      target: parseFloat(newGoal.target),
      current: 0,
      unit: newGoal.unit,
      category: newGoal.category,
      deadline: newGoal.deadline,
      priority: newGoal.priority,
      status: 'active',
      createdAt: format(new Date(), 'yyyy-MM-dd')
    };

    const updatedGoals = [...goals, goal];
    setGoals(updatedGoals);
    localStorage.setItem('fitness-goals', JSON.stringify(updatedGoals));
    
    setNewGoal({
      title: '',
      description: '',
      target: '',
      unit: '',
      category: 'weight',
      deadline: '',
      priority: 'medium'
    });
    setIsAddGoalOpen(false);
  };

  const handleUpdateGoal = (goalId: string, updates: Partial<Goal>) => {
    const updatedGoals = goals.map(goal => 
      goal.id === goalId ? { ...goal, ...updates } : goal
    );
    setGoals(updatedGoals);
    localStorage.setItem('fitness-goals', JSON.stringify(updatedGoals));
  };

  const handleDeleteGoal = (goalId: string) => {
    const updatedGoals = goals.filter(goal => goal.id !== goalId);
    setGoals(updatedGoals);
    localStorage.setItem('fitness-goals', JSON.stringify(updatedGoals));
  };

  const getGoalProgress = (goal: Goal) => {
    return Math.min((goal.current / goal.target) * 100, 100);
  };

  const getPriorityColor = (priority: Goal['priority']) => {
    switch (priority) {
      case 'high': return 'text-red-600 bg-red-50 border-red-200';
      case 'medium': return 'text-yellow-600 bg-yellow-50 border-yellow-200';
      case 'low': return 'text-green-600 bg-green-50 border-green-200';
      default: return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  const getCategoryIcon = (category: Goal['category']) => {
    switch (category) {
      case 'weight': return <Target className="h-4 w-4" />;
      case 'strength': return <Dumbbell className="h-4 w-4" />;
      case 'endurance': return <Activity className="h-4 w-4" />;
      case 'body': return <BarChart3 className="h-4 w-4" />;
      case 'nutrition': return <Flame className="h-4 w-4" />;
      default: return <Target className="h-4 w-4" />;
    }
  };

  const chartColors = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];

  return (
    <div className="container mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold">Progress Tracking</h1>
          <p className="text-muted-foreground">Monitor your fitness journey and achieve your goals</p>
        </div>
        <div className="flex gap-2">
          <Select value={timeRange} onValueChange={setTimeRange}>
            <SelectTrigger className="w-32">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="7d">7 Days</SelectItem>
              <SelectItem value="30d">30 Days</SelectItem>
              <SelectItem value="90d">90 Days</SelectItem>
              <SelectItem value="365d">1 Year</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Workouts</CardTitle>
            <Dumbbell className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalWorkouts}</div>
            <p className="text-xs text-muted-foreground">
              {stats.avgWorkoutsPerWeek} per week average
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Volume</CardTitle>
            <BarChart3 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalVolume.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">kg lifted total</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Sets</CardTitle>
            <Target className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalSets}</div>
            <p className="text-xs text-muted-foreground">across all workouts</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg Duration</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.avgDuration}m</div>
            <p className="text-xs text-muted-foreground">per workout</p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="charts" className="space-y-4">
        <TabsList>
          <TabsTrigger value="charts">Progress Charts</TabsTrigger>
          <TabsTrigger value="goals">Goals & Targets</TabsTrigger>
          <TabsTrigger value="achievements">Achievements</TabsTrigger>
        </TabsList>

        <TabsContent value="charts" className="space-y-4">
          {/* Metric Selection */}
          <Card>
            <CardHeader>
              <CardTitle>Progress Metrics</CardTitle>
              <CardDescription>Track your key fitness metrics over time</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2 mb-4">
                {[
                  { key: 'weight', label: 'Weight', icon: Target },
                  { key: 'bodyFat', label: 'Body Fat %', icon: BarChart3 },
                  { key: 'muscle', label: 'Muscle Mass', icon: Dumbbell },
                  { key: 'workouts', label: 'Workouts', icon: Activity }
                ].map(({ key, label, icon: Icon }) => (
                  <Button
                    key={key}
                    variant={selectedMetric === key ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setSelectedMetric(key)}
                    className="flex items-center gap-2"
                  >
                    <Icon className="h-4 w-4" />
                    {label}
                  </Button>
                ))}
              </div>

              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={progressData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis 
                      dataKey="date" 
                      tickFormatter={(date) => format(new Date(date), 'MMM dd')}
                    />
                    <YAxis />
                    <Tooltip 
                      labelFormatter={(date) => format(new Date(date), 'MMM dd, yyyy')}
                      formatter={(value: number) => [
                        selectedMetric === 'weight' ? `${value.toFixed(1)} kg` :
                        selectedMetric === 'bodyFat' ? `${value.toFixed(1)}%` :
                        selectedMetric === 'muscle' ? `${value.toFixed(1)} kg` :
                        `${value} workouts`,
                        selectedMetric === 'weight' ? 'Weight' :
                        selectedMetric === 'bodyFat' ? 'Body Fat' :
                        selectedMetric === 'muscle' ? 'Muscle Mass' :
                        'Workouts'
                      ]}
                    />
                    <Line 
                      type="monotone" 
                      dataKey={selectedMetric} 
                      stroke="#3b82f6" 
                      strokeWidth={2}
                      dot={{ fill: '#3b82f6', strokeWidth: 2, r: 4 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          {/* Workout Frequency Chart */}
          <Card>
            <CardHeader>
              <CardTitle>Workout Frequency</CardTitle>
              <CardDescription>Weekly workout distribution</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={progressData.slice(-7)}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis 
                      dataKey="date" 
                      tickFormatter={(date) => format(new Date(date), 'EEE')}
                    />
                    <YAxis />
                    <Tooltip 
                      labelFormatter={(date) => format(new Date(date), 'EEEE, MMM dd')}
                      formatter={(value: number) => [`${value} workouts`, 'Workouts']}
                    />
                    <Bar dataKey="workouts" fill="#10b981" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="goals" className="space-y-4">
          {/* Goals Header */}
          <div className="flex justify-between items-center">
            <div>
              <h2 className="text-2xl font-bold">Fitness Goals</h2>
              <p className="text-muted-foreground">Set and track your fitness objectives</p>
            </div>
            <Dialog open={isAddGoalOpen} onOpenChange={setIsAddGoalOpen}>
              <DialogTrigger asChild>
                <Button>
                  <Plus className="h-4 w-4 mr-2" />
                  Add Goal
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Add New Goal</DialogTitle>
                  <DialogDescription>
                    Create a new fitness goal to track your progress
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="title">Goal Title</Label>
                    <Input
                      id="title"
                      value={newGoal.title}
                      onChange={(e) => setNewGoal({ ...newGoal, title: e.target.value })}
                      placeholder="e.g., Lose 10kg"
                    />
                  </div>
                  <div>
                    <Label htmlFor="description">Description</Label>
                    <Textarea
                      id="description"
                      value={newGoal.description}
                      onChange={(e) => setNewGoal({ ...newGoal, description: e.target.value })}
                      placeholder="Describe your goal..."
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="target">Target Value</Label>
                      <Input
                        id="target"
                        type="number"
                        value={newGoal.target}
                        onChange={(e) => setNewGoal({ ...newGoal, target: e.target.value })}
                        placeholder="100"
                      />
                    </div>
                    <div>
                      <Label htmlFor="unit">Unit</Label>
                      <Input
                        id="unit"
                        value={newGoal.unit}
                        onChange={(e) => setNewGoal({ ...newGoal, unit: e.target.value })}
                        placeholder="kg, reps, minutes..."
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="category">Category</Label>
                      <Select value={newGoal.category} onValueChange={(value: Goal['category']) => setNewGoal({ ...newGoal, category: value })}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="weight">Weight</SelectItem>
                          <SelectItem value="strength">Strength</SelectItem>
                          <SelectItem value="endurance">Endurance</SelectItem>
                          <SelectItem value="body">Body Composition</SelectItem>
                          <SelectItem value="nutrition">Nutrition</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label htmlFor="priority">Priority</Label>
                      <Select value={newGoal.priority} onValueChange={(value: Goal['priority']) => setNewGoal({ ...newGoal, priority: value })}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="low">Low</SelectItem>
                          <SelectItem value="medium">Medium</SelectItem>
                          <SelectItem value="high">High</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <div>
                    <Label htmlFor="deadline">Deadline</Label>
                    <Input
                      id="deadline"
                      type="date"
                      value={newGoal.deadline}
                      onChange={(e) => setNewGoal({ ...newGoal, deadline: e.target.value })}
                    />
                  </div>
                </div>
                <DialogFooter>
                  <Button variant="outline" onClick={() => setIsAddGoalOpen(false)}>
                    Cancel
                  </Button>
                  <Button onClick={handleAddGoal}>Add Goal</Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>

          {/* Goals List */}
          <div className="grid gap-4">
            {goals.map((goal) => (
              <Card key={goal.id} className="relative">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <div className="p-2 rounded-lg bg-primary/10">
                        {getCategoryIcon(goal.category)}
                      </div>
                      <div>
                        <CardTitle className="text-lg">{goal.title}</CardTitle>
                        <CardDescription>{goal.description}</CardDescription>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge className={getPriorityColor(goal.priority)}>
                        {goal.priority}
                      </Badge>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDeleteGoal(goal.id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between text-sm">
                      <span>Progress</span>
                      <span className="font-medium">
                        {goal.current} / {goal.target} {goal.unit}
                      </span>
                    </div>
                    <Progress value={getGoalProgress(goal)} className="h-2" />
                    <div className="flex items-center justify-between text-sm text-muted-foreground">
                      <span>Deadline: {format(new Date(goal.deadline), 'MMM dd, yyyy')}</span>
                      <span>{Math.round(getGoalProgress(goal))}% complete</span>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          const newCurrent = prompt(`Update current value (${goal.unit}):`, goal.current.toString());
                          if (newCurrent && !isNaN(parseFloat(newCurrent))) {
                            handleUpdateGoal(goal.id, { current: parseFloat(newCurrent) });
                          }
                        }}
                      >
                        <Edit className="h-4 w-4 mr-1" />
                        Update Progress
                      </Button>
                      {getGoalProgress(goal) >= 100 && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleUpdateGoal(goal.id, { status: 'completed' })}
                          className="text-green-600"
                        >
                          <CheckCircle2 className="h-4 w-4 mr-1" />
                          Mark Complete
                        </Button>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {goals.length === 0 && (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-12">
                <Target className="h-12 w-12 text-muted-foreground mb-4" />
                <h3 className="text-lg font-semibold mb-2">No Goals Set</h3>
                <p className="text-muted-foreground text-center mb-4">
                  Start tracking your progress by setting your first fitness goal
                </p>
                <Button onClick={() => setIsAddGoalOpen(true)}>
                  <Plus className="h-4 w-4 mr-2" />
                  Add Your First Goal
                </Button>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="achievements" className="space-y-4">
          {/* Achievements */}
          <div>
            <h2 className="text-2xl font-bold mb-2">Achievements</h2>
            <p className="text-muted-foreground mb-6">Celebrate your fitness milestones</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {/* Sample achievements */}
            {[
              {
                title: 'First Workout',
                description: 'Completed your first workout',
                icon: <Dumbbell className="h-6 w-6" />,
                earned: true,
                date: '2024-01-15'
              },
              {
                title: 'Week Warrior',
                description: 'Worked out 5 times in a week',
                icon: <Calendar className="h-6 w-6" />,
                earned: true,
                date: '2024-01-22'
              },
              {
                title: 'Strength Milestone',
                description: 'Lifted 1000kg total volume',
                icon: <Trophy className="h-6 w-6" />,
                earned: true,
                date: '2024-02-01'
              },
              {
                title: 'Consistency King',
                description: 'Worked out 30 days in a row',
                icon: <Star className="h-6 w-6" />,
                earned: false,
                date: null
              },
              {
                title: 'Goal Crusher',
                description: 'Completed 5 fitness goals',
                icon: <Award className="h-6 w-6" />,
                earned: false,
                date: null
              },
              {
                title: 'Power Lifter',
                description: 'Bench press 100kg',
                icon: <Zap className="h-6 w-6" />,
                earned: false,
                date: null
              }
            ].map((achievement, index) => (
              <Card key={index} className={`relative ${achievement.earned ? 'bg-gradient-to-br from-yellow-50 to-orange-50 border-yellow-200' : 'opacity-60'}`}>
                <CardHeader>
                  <div className="flex items-center gap-3">
                    <div className={`p-3 rounded-full ${achievement.earned ? 'bg-yellow-100 text-yellow-600' : 'bg-gray-100 text-gray-400'}`}>
                      {achievement.icon}
                    </div>
                    <div>
                      <CardTitle className="text-lg">{achievement.title}</CardTitle>
                      <CardDescription>{achievement.description}</CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  {achievement.earned ? (
                    <div className="flex items-center gap-2 text-sm text-green-600">
                      <CheckCircle2 className="h-4 w-4" />
                      Earned on {format(new Date(achievement.date!), 'MMM dd, yyyy')}
                    </div>
                  ) : (
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <AlertCircle className="h-4 w-4" />
                      Not yet achieved
                    </div>
                  )}
                </CardContent>
                {achievement.earned && (
                  <div className="absolute top-2 right-2">
                    <Trophy className="h-5 w-5 text-yellow-500" />
                  </div>
                )}
              </Card>
            ))}
          </div>

          {/* Progress Summary */}
          <Card>
            <CardHeader>
              <CardTitle>Achievement Progress</CardTitle>
              <CardDescription>Your overall achievement statistics</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="text-center">
                  <div className="text-3xl font-bold text-yellow-600">3</div>
                  <div className="text-sm text-muted-foreground">Achievements Earned</div>
                </div>
                <div className="text-center">
                  <div className="text-3xl font-bold text-blue-600">50%</div>
                  <div className="text-sm text-muted-foreground">Completion Rate</div>
                </div>
                <div className="text-center">
                  <div className="text-3xl font-bold text-green-600">3</div>
                  <div className="text-sm text-muted-foreground">Remaining Goals</div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
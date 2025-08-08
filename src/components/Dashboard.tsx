'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Activity, 
  Target, 
  TrendingUp, 
  Calendar, 
  Dumbbell, 
  Apple, 
  Trophy, 
  Plus, 
  Clock, 
  Flame,
  BarChart3,
  Heart,
  Zap,
  Award,
  CheckCircle2,
  ArrowUp,
  ArrowDown,
  Minus
} from 'lucide-react';
import { useFitnessData } from '@/hooks/useFitnessData';
import { format, subDays, startOfWeek, endOfWeek, isToday } from 'date-fns';
import { LineChart, Line, AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

interface DashboardStats {
  totalWorkouts: number;
  totalExercises: number;
  totalVolume: number;
  avgDuration: number;
  weeklyWorkouts: number;
  caloriesBurned: number;
  activeGoals: number;
  completedGoals: number;
}

interface QuickAction {
  id: string;
  title: string;
  description: string;
  icon: any;
  action: () => void;
  color: string;
}

interface ActivityData {
  date: string;
  workouts: number;
  duration: number;
  volume: number;
  calories: number;
}

export default function Dashboard() {
  const { workouts, exercises, goals, nutritionEntries } = useFitnessData();
  const [timeRange, setTimeRange] = useState<'week' | 'month' | 'year'>('week');
  const [stats, setStats] = useState<DashboardStats>({
    totalWorkouts: 0,
    totalExercises: 0,
    totalVolume: 0,
    avgDuration: 0,
    weeklyWorkouts: 0,
    caloriesBurned: 0,
    activeGoals: 0,
    completedGoals: 0
  });

  // Calculate dashboard statistics
  useEffect(() => {
    const now = new Date();
    const weekStart = startOfWeek(now);
    const weekEnd = endOfWeek(now);

    // Filter workouts for current week
    const weeklyWorkouts = workouts.filter(workout => {
      const workoutDate = new Date(workout.date);
      return workoutDate >= weekStart && workoutDate <= weekEnd;
    });

    // Calculate total volume (weight * reps * sets)
    const totalVolume = workouts.reduce((total, workout) => {
      return total + workout.exercises.reduce((workoutTotal, exercise) => {
        return workoutTotal + exercise.sets.reduce((exerciseTotal, set) => {
          return exerciseTotal + (set.weight || 0) * (set.reps || 0);
        }, 0);
      }, 0);
    }, 0);

    // Calculate average duration
    const completedWorkouts = workouts.filter(w => w.status === 'completed');
    const avgDuration = completedWorkouts.length > 0 
      ? completedWorkouts.reduce((total, w) => total + (w.duration || 0), 0) / completedWorkouts.length
      : 0;

    // Calculate calories burned (rough estimate: 5 calories per minute of workout)
    const caloriesBurned = completedWorkouts.reduce((total, w) => total + (w.duration || 0) * 5, 0);

    // Count goals
    const activeGoals = goals.filter(g => g.status === 'active').length;
    const completedGoals = goals.filter(g => g.status === 'completed').length;

    setStats({
      totalWorkouts: workouts.length,
      totalExercises: exercises.length,
      totalVolume: Math.round(totalVolume),
      avgDuration: Math.round(avgDuration),
      weeklyWorkouts: weeklyWorkouts.length,
      caloriesBurned: Math.round(caloriesBurned),
      activeGoals,
      completedGoals
    });
  }, [workouts, exercises, goals]);

  // Generate activity data for charts
  const generateActivityData = (): ActivityData[] => {
    const days = timeRange === 'week' ? 7 : timeRange === 'month' ? 30 : 365;
    const data: ActivityData[] = [];

    for (let i = days - 1; i >= 0; i--) {
      const date = subDays(new Date(), i);
      const dayWorkouts = workouts.filter(w => 
        format(new Date(w.date), 'yyyy-MM-dd') === format(date, 'yyyy-MM-dd')
      );

      const dayVolume = dayWorkouts.reduce((total, workout) => {
        return total + workout.exercises.reduce((workoutTotal, exercise) => {
          return workoutTotal + exercise.sets.reduce((exerciseTotal, set) => {
            return exerciseTotal + (set.weight || 0) * (set.reps || 0);
          }, 0);
        }, 0);
      }, 0);

      const dayDuration = dayWorkouts.reduce((total, w) => total + (w.duration || 0), 0);

      data.push({
        date: format(date, timeRange === 'week' ? 'EEE' : 'MMM dd'),
        workouts: dayWorkouts.length,
        duration: dayDuration,
        volume: dayVolume,
        calories: dayDuration * 5
      });
    }

    return data;
  };

  const activityData = generateActivityData();

  // Recent workouts for quick overview
  const recentWorkouts = workouts
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 5);

  // Active goals for dashboard
  const activeGoals = goals
    .filter(g => g.status === 'active')
    .slice(0, 4);

  // Today's nutrition summary
  const todayNutrition = nutritionEntries.filter(entry => 
    isToday(new Date(entry.date))
  );

  const todayCalories = todayNutrition.reduce((total, entry) => total + entry.calories, 0);
  const todayProtein = todayNutrition.reduce((total, entry) => total + entry.protein, 0);
  const todayCarbs = todayNutrition.reduce((total, entry) => total + entry.carbs, 0);
  const todayFat = todayNutrition.reduce((total, entry) => total + entry.fat, 0);

  // Quick actions
  const quickActions: QuickAction[] = [
    {
      id: 'start-workout',
      title: 'Start Workout',
      description: 'Begin a new training session',
      icon: Dumbbell,
      action: () => window.location.href = '/workouts',
      color: 'bg-blue-500'
    },
    {
      id: 'log-nutrition',
      title: 'Log Meal',
      description: 'Track your nutrition intake',
      icon: Apple,
      action: () => window.location.href = '/nutrition',
      color: 'bg-green-500'
    },
    {
      id: 'add-exercise',
      title: 'Add Exercise',
      description: 'Create a new exercise',
      icon: Plus,
      action: () => window.location.href = '/exercises',
      color: 'bg-purple-500'
    },
    {
      id: 'view-progress',
      title: 'View Progress',
      description: 'Check your fitness journey',
      icon: TrendingUp,
      action: () => window.location.href = '/progress',
      color: 'bg-orange-500'
    }
  ];

  // Macro distribution for pie chart
  const macroData = [
    { name: 'Protein', value: todayProtein, color: '#3b82f6' },
    { name: 'Carbs', value: todayCarbs, color: '#10b981' },
    { name: 'Fat', value: todayFat, color: '#f59e0b' }
  ];

  const getStatChange = (current: number, previous: number) => {
    if (previous === 0) return { change: 0, trend: 'neutral' as const };
    const change = ((current - previous) / previous) * 100;
    const trend = change > 0 ? 'up' : change < 0 ? 'down' : 'neutral';
    return { change: Math.abs(change), trend };
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold">Dashboard</h1>
          <p className="text-muted-foreground">
            Welcome back! Here's your fitness overview for {format(new Date(), 'EEEE, MMMM do')}
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={() => setTimeRange('week')} 
                  className={timeRange === 'week' ? 'bg-primary text-primary-foreground' : ''}>
            Week
          </Button>
          <Button variant="outline" size="sm" onClick={() => setTimeRange('month')}
                  className={timeRange === 'month' ? 'bg-primary text-primary-foreground' : ''}>
            Month
          </Button>
          <Button variant="outline" size="sm" onClick={() => setTimeRange('year')}
                  className={timeRange === 'year' ? 'bg-primary text-primary-foreground' : ''}>
            Year
          </Button>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {quickActions.map((action) => {
          const IconComponent = action.icon;
          return (
            <Card key={action.id} className="cursor-pointer hover:shadow-md transition-shadow"
                  onClick={action.action}>
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <div className={`p-2 rounded-lg ${action.color} text-white`}>
                    <IconComponent className="h-5 w-5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-sm truncate">{action.title}</p>
                    <p className="text-xs text-muted-foreground truncate">{action.description}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Workouts</p>
                <p className="text-2xl font-bold">{stats.totalWorkouts}</p>
                <div className="flex items-center gap-1 mt-1">
                  <ArrowUp className="h-3 w-3 text-green-500" />
                  <span className="text-xs text-green-500">+12%</span>
                </div>
              </div>
              <div className="p-2 bg-blue-100 dark:bg-blue-900 rounded-lg">
                <Dumbbell className="h-5 w-5 text-blue-600 dark:text-blue-400" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">This Week</p>
                <p className="text-2xl font-bold">{stats.weeklyWorkouts}</p>
                <div className="flex items-center gap-1 mt-1">
                  <ArrowUp className="h-3 w-3 text-green-500" />
                  <span className="text-xs text-green-500">+25%</span>
                </div>
              </div>
              <div className="p-2 bg-green-100 dark:bg-green-900 rounded-lg">
                <Calendar className="h-5 w-5 text-green-600 dark:text-green-400" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Volume</p>
                <p className="text-2xl font-bold">{stats.totalVolume.toLocaleString()}</p>
                <div className="flex items-center gap-1 mt-1">
                  <ArrowUp className="h-3 w-3 text-green-500" />
                  <span className="text-xs text-green-500">+8%</span>
                </div>
              </div>
              <div className="p-2 bg-purple-100 dark:bg-purple-900 rounded-lg">
                <BarChart3 className="h-5 w-5 text-purple-600 dark:text-purple-400" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Calories Burned</p>
                <p className="text-2xl font-bold">{stats.caloriesBurned.toLocaleString()}</p>
                <div className="flex items-center gap-1 mt-1">
                  <ArrowUp className="h-3 w-3 text-green-500" />
                  <span className="text-xs text-green-500">+15%</span>
                </div>
              </div>
              <div className="p-2 bg-orange-100 dark:bg-orange-900 rounded-lg">
                <Flame className="h-5 w-5 text-orange-600 dark:text-orange-400" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts and Progress */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Activity Chart */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Activity className="h-5 w-5" />
              Activity Overview
            </CardTitle>
            <CardDescription>
              Your workout activity over the selected time period
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={activityData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis />
                  <Tooltip />
                  <Area 
                    type="monotone" 
                    dataKey="workouts" 
                    stroke="#3b82f6" 
                    fill="#3b82f6" 
                    fillOpacity={0.3}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Today's Nutrition */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Apple className="h-5 w-5" />
              Today's Nutrition
            </CardTitle>
            <CardDescription>
              Macronutrient breakdown for today
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="text-center">
                <p className="text-2xl font-bold">{todayCalories}</p>
                <p className="text-sm text-muted-foreground">calories consumed</p>
              </div>
              
              {macroData.some(m => m.value > 0) ? (
                <div className="h-32">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={macroData.filter(m => m.value > 0)}
                        cx="50%"
                        cy="50%"
                        innerRadius={30}
                        outerRadius={60}
                        dataKey="value"
                      >
                        {macroData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              ) : (
                <div className="h-32 flex items-center justify-center text-muted-foreground">
                  No nutrition data for today
                </div>
              )}

              <div className="grid grid-cols-3 gap-4 text-center">
                <div>
                  <p className="text-sm font-medium">Protein</p>
                  <p className="text-lg font-bold text-blue-600">{todayProtein}g</p>
                </div>
                <div>
                  <p className="text-sm font-medium">Carbs</p>
                  <p className="text-lg font-bold text-green-600">{todayCarbs}g</p>
                </div>
                <div>
                  <p className="text-sm font-medium">Fat</p>
                  <p className="text-lg font-bold text-orange-600">{todayFat}g</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Activity and Goals */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Recent Workouts */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="h-5 w-5" />
              Recent Workouts
            </CardTitle>
            <CardDescription>
              Your latest training sessions
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {recentWorkouts.length > 0 ? (
                recentWorkouts.map((workout) => (
                  <div key={workout.id} className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex-1">
                      <p className="font-medium">{workout.name}</p>
                      <p className="text-sm text-muted-foreground">
                        {format(new Date(workout.date), 'MMM dd, yyyy')} • {workout.exercises.length} exercises
                      </p>
                    </div>
                    <div className="text-right">
                      <Badge variant={workout.status === 'completed' ? 'default' : 'secondary'}>
                        {workout.status}
                      </Badge>
                      {workout.duration && (
                        <p className="text-sm text-muted-foreground mt-1">
                          {Math.round(workout.duration)}min
                        </p>
                      )}
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  <Dumbbell className="h-12 w-12 mx-auto mb-2 opacity-50" />
                  <p>No workouts yet</p>
                  <p className="text-sm">Start your first workout to see it here</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Active Goals */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Target className="h-5 w-5" />
              Active Goals
            </CardTitle>
            <CardDescription>
              Track your fitness objectives
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {activeGoals.length > 0 ? (
                activeGoals.map((goal) => {
                  const progress = (goal.current / goal.target) * 100;
                  return (
                    <div key={goal.id} className="space-y-2">
                      <div className="flex items-center justify-between">
                        <p className="font-medium">{goal.title}</p>
                        <Badge variant={goal.priority === 'high' ? 'destructive' : 
                                     goal.priority === 'medium' ? 'default' : 'secondary'}>
                          {goal.priority}
                        </Badge>
                      </div>
                      <Progress value={Math.min(progress, 100)} className="h-2" />
                      <div className="flex justify-between text-sm text-muted-foreground">
                        <span>{goal.current} / {goal.target} {goal.unit}</span>
                        <span>{Math.round(progress)}%</span>
                      </div>
                    </div>
                  );
                })
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  <Target className="h-12 w-12 mx-auto mb-2 opacity-50" />
                  <p>No active goals</p>
                  <p className="text-sm">Set your first goal to track progress</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Achievement Summary */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Trophy className="h-5 w-5" />
            Achievement Summary
          </CardTitle>
          <CardDescription>
            Your fitness milestones and accomplishments
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center p-4 border rounded-lg">
              <Award className="h-8 w-8 mx-auto mb-2 text-yellow-500" />
              <p className="font-bold text-lg">{stats.completedGoals}</p>
              <p className="text-sm text-muted-foreground">Goals Completed</p>
            </div>
            <div className="text-center p-4 border rounded-lg">
              <Zap className="h-8 w-8 mx-auto mb-2 text-blue-500" />
              <p className="font-bold text-lg">{stats.avgDuration}min</p>
              <p className="text-sm text-muted-foreground">Avg Workout</p>
            </div>
            <div className="text-center p-4 border rounded-lg">
              <Heart className="h-8 w-8 mx-auto mb-2 text-red-500" />
              <p className="font-bold text-lg">{stats.weeklyWorkouts}</p>
              <p className="text-sm text-muted-foreground">Weekly Sessions</p>
            </div>
            <div className="text-center p-4 border rounded-lg">
              <TrendingUp className="h-8 w-8 mx-auto mb-2 text-green-500" />
              <p className="font-bold text-lg">{stats.activeGoals}</p>
              <p className="text-sm text-muted-foreground">Active Goals</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
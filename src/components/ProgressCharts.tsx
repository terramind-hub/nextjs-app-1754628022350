'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { TrendingUp, Target, Calendar, Trophy, Activity, BarChart3, Dumbbell, Clock, Flame, Award, Zap, ArrowUp, ArrowDown, Minus, Eye, Filter, Download, RefreshCw } from 'lucide-react';
import { useFitnessData } from '@/hooks/useFitnessData';
import { format, subDays, subWeeks, subMonths, startOfWeek, endOfWeek, eachDayOfInterval, startOfMonth, endOfMonth, isWithinInterval } from 'date-fns';
import { LineChart, Line, AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, RadialBarChart, RadialBar, ComposedChart } from 'recharts';

interface ProgressChartsProps {
  className?: string;
}

interface ChartData {
  date: string;
  workouts: number;
  volume: number;
  duration: number;
  calories: number;
  weight?: number;
  bodyFat?: number;
}

interface MetricData {
  name: string;
  value: number;
  change: number;
  trend: 'up' | 'down' | 'neutral';
  color: string;
}

interface ExerciseProgress {
  exercise: string;
  category: string;
  maxWeight: number;
  totalVolume: number;
  sessions: number;
  lastPerformed: string;
  progress: number;
}

export default function ProgressCharts({ className }: ProgressChartsProps) {
  const { workouts, exercises, goals } = useFitnessData();
  const [timeRange, setTimeRange] = useState<'7d' | '30d' | '90d' | '1y'>('30d');
  const [selectedMetric, setSelectedMetric] = useState<'volume' | 'workouts' | 'duration' | 'calories'>('volume');
  const [selectedExercises, setSelectedExercises] = useState<string[]>([]);
  const [showComparison, setShowComparison] = useState(false);

  // Generate chart data based on time range
  const generateChartData = (): ChartData[] => {
    const now = new Date();
    let startDate: Date;
    let interval: 'day' | 'week' | 'month' = 'day';

    switch (timeRange) {
      case '7d':
        startDate = subDays(now, 7);
        interval = 'day';
        break;
      case '30d':
        startDate = subDays(now, 30);
        interval = 'day';
        break;
      case '90d':
        startDate = subDays(now, 90);
        interval = 'week';
        break;
      case '1y':
        startDate = subDays(now, 365);
        interval = 'month';
        break;
      default:
        startDate = subDays(now, 30);
        interval = 'day';
    }

    const data: ChartData[] = [];
    
    if (interval === 'day') {
      const days = eachDayOfInterval({ start: startDate, end: now });
      days.forEach(date => {
        const dayWorkouts = workouts.filter(w => 
          format(new Date(w.date), 'yyyy-MM-dd') === format(date, 'yyyy-MM-dd')
        );
        
        const totalVolume = dayWorkouts.reduce((sum, workout) => {
          return sum + workout.exercises.reduce((exerciseSum, exercise) => {
            return exerciseSum + exercise.sets.reduce((setSum, set) => {
              return setSum + (set.weight || 0) * (set.reps || 0);
            }, 0);
          }, 0);
        }, 0);

        const totalDuration = dayWorkouts.reduce((sum, w) => sum + (w.duration || 0), 0);
        const totalCalories = dayWorkouts.reduce((sum, w) => sum + (w.caloriesBurned || 0), 0);

        data.push({
          date: format(date, 'MMM dd'),
          workouts: dayWorkouts.length,
          volume: Math.round(totalVolume),
          duration: Math.round(totalDuration / 60), // Convert to minutes
          calories: totalCalories
        });
      });
    } else if (interval === 'week') {
      for (let i = 0; i < 13; i++) {
        const weekStart = startOfWeek(subWeeks(now, i));
        const weekEnd = endOfWeek(weekStart);
        
        const weekWorkouts = workouts.filter(w => 
          isWithinInterval(new Date(w.date), { start: weekStart, end: weekEnd })
        );
        
        const totalVolume = weekWorkouts.reduce((sum, workout) => {
          return sum + workout.exercises.reduce((exerciseSum, exercise) => {
            return exerciseSum + exercise.sets.reduce((setSum, set) => {
              return setSum + (set.weight || 0) * (set.reps || 0);
            }, 0);
          }, 0);
        }, 0);

        const totalDuration = weekWorkouts.reduce((sum, w) => sum + (w.duration || 0), 0);
        const totalCalories = weekWorkouts.reduce((sum, w) => sum + (w.caloriesBurned || 0), 0);

        data.unshift({
          date: format(weekStart, 'MMM dd'),
          workouts: weekWorkouts.length,
          volume: Math.round(totalVolume),
          duration: Math.round(totalDuration / 60),
          calories: totalCalories
        });
      }
    } else {
      for (let i = 0; i < 12; i++) {
        const monthStart = startOfMonth(subMonths(now, i));
        const monthEnd = endOfMonth(monthStart);
        
        const monthWorkouts = workouts.filter(w => 
          isWithinInterval(new Date(w.date), { start: monthStart, end: monthEnd })
        );
        
        const totalVolume = monthWorkouts.reduce((sum, workout) => {
          return sum + workout.exercises.reduce((exerciseSum, exercise) => {
            return exerciseSum + exercise.sets.reduce((setSum, set) => {
              return setSum + (set.weight || 0) * (set.reps || 0);
            }, 0);
          }, 0);
        }, 0);

        const totalDuration = monthWorkouts.reduce((sum, w) => sum + (w.duration || 0), 0);
        const totalCalories = monthWorkouts.reduce((sum, w) => sum + (w.caloriesBurned || 0), 0);

        data.unshift({
          date: format(monthStart, 'MMM yyyy'),
          workouts: monthWorkouts.length,
          volume: Math.round(totalVolume),
          duration: Math.round(totalDuration / 60),
          calories: totalCalories
        });
      }
    }

    return data;
  };

  // Calculate key metrics with trends
  const calculateMetrics = (): MetricData[] => {
    const chartData = generateChartData();
    const currentPeriod = chartData.slice(-7);
    const previousPeriod = chartData.slice(-14, -7);

    const calculateAverage = (data: ChartData[], key: keyof ChartData) => {
      const values = data.map(d => d[key] as number).filter(v => v > 0);
      return values.length > 0 ? values.reduce((sum, val) => sum + val, 0) / values.length : 0;
    };

    const calculateChange = (current: number, previous: number) => {
      if (previous === 0) return current > 0 ? 100 : 0;
      return ((current - previous) / previous) * 100;
    };

    const getTrend = (change: number): 'up' | 'down' | 'neutral' => {
      if (Math.abs(change) < 5) return 'neutral';
      return change > 0 ? 'up' : 'down';
    };

    const currentWorkouts = calculateAverage(currentPeriod, 'workouts');
    const previousWorkouts = calculateAverage(previousPeriod, 'workouts');
    const workoutsChange = calculateChange(currentWorkouts, previousWorkouts);

    const currentVolume = calculateAverage(currentPeriod, 'volume');
    const previousVolume = calculateAverage(previousPeriod, 'volume');
    const volumeChange = calculateChange(currentVolume, previousVolume);

    const currentDuration = calculateAverage(currentPeriod, 'duration');
    const previousDuration = calculateAverage(previousPeriod, 'duration');
    const durationChange = calculateChange(currentDuration, previousDuration);

    const currentCalories = calculateAverage(currentPeriod, 'calories');
    const previousCalories = calculateAverage(previousPeriod, 'calories');
    const caloriesChange = calculateChange(currentCalories, previousCalories);

    return [
      {
        name: 'Workouts/Week',
        value: currentWorkouts,
        change: workoutsChange,
        trend: getTrend(workoutsChange),
        color: '#3b82f6'
      },
      {
        name: 'Total Volume',
        value: currentVolume,
        change: volumeChange,
        trend: getTrend(volumeChange),
        color: '#10b981'
      },
      {
        name: 'Avg Duration',
        value: currentDuration,
        change: durationChange,
        trend: getTrend(durationChange),
        color: '#f59e0b'
      },
      {
        name: 'Calories/Session',
        value: currentCalories,
        change: caloriesChange,
        trend: getTrend(caloriesChange),
        color: '#ef4444'
      }
    ];
  };

  // Get exercise progress data
  const getExerciseProgress = (): ExerciseProgress[] => {
    const exerciseMap = new Map<string, ExerciseProgress>();

    workouts.forEach(workout => {
      workout.exercises.forEach(workoutExercise => {
        const exercise = exercises.find(e => e.id === workoutExercise.exerciseId);
        if (!exercise) return;

        const key = exercise.name;
        if (!exerciseMap.has(key)) {
          exerciseMap.set(key, {
            exercise: exercise.name,
            category: exercise.category,
            maxWeight: 0,
            totalVolume: 0,
            sessions: 0,
            lastPerformed: workout.date,
            progress: 0
          });
        }

        const progress = exerciseMap.get(key)!;
        progress.sessions++;
        progress.lastPerformed = workout.date > progress.lastPerformed ? workout.date : progress.lastPerformed;

        workoutExercise.sets.forEach(set => {
          if (set.weight && set.reps) {
            progress.maxWeight = Math.max(progress.maxWeight, set.weight);
            progress.totalVolume += set.weight * set.reps;
          }
        });
      });
    });

    // Calculate progress percentage (simplified)
    const progressArray = Array.from(exerciseMap.values());
    progressArray.forEach(exercise => {
      const recentSessions = workouts
        .filter(w => new Date(w.date) >= subDays(new Date(), 30))
        .filter(w => w.exercises.some(e => {
          const ex = exercises.find(ex => ex.id === e.exerciseId);
          return ex?.name === exercise.exercise;
        }));
      
      exercise.progress = Math.min(100, (recentSessions.length / 8) * 100); // 8 sessions per month target
    });

    return progressArray
      .sort((a, b) => b.totalVolume - a.totalVolume)
      .slice(0, 10);
  };

  // Get goal progress data
  const getGoalProgress = () => {
    return goals.map(goal => {
      let progress = 0;
      
      if (goal.type === 'workout_frequency') {
        const recentWorkouts = workouts.filter(w => 
          new Date(w.date) >= subDays(new Date(), 7)
        ).length;
        progress = Math.min(100, (recentWorkouts / goal.target) * 100);
      } else if (goal.type === 'weight_loss' || goal.type === 'weight_gain') {
        // Simplified progress calculation
        progress = Math.min(100, (goal.current / goal.target) * 100);
      }

      return {
        ...goal,
        progress: Math.round(progress)
      };
    });
  };

  const chartData = generateChartData();
  const metrics = calculateMetrics();
  const exerciseProgress = getExerciseProgress();
  const goalProgress = getGoalProgress();

  const chartColors = {
    volume: '#10b981',
    workouts: '#3b82f6',
    duration: '#f59e0b',
    calories: '#ef4444'
  };

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-background border rounded-lg p-3 shadow-lg">
          <p className="font-medium">{label}</p>
          {payload.map((entry: any, index: number) => (
            <p key={index} style={{ color: entry.color }}>
              {entry.dataKey}: {entry.value}
              {entry.dataKey === 'volume' && ' lbs'}
              {entry.dataKey === 'duration' && ' min'}
              {entry.dataKey === 'calories' && ' cal'}
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Header Controls */}
      <div className="flex flex-col sm:flex-row gap-4 justify-between items-start sm:items-center">
        <div>
          <h2 className="text-2xl font-bold">Progress Analytics</h2>
          <p className="text-muted-foreground">Track your fitness journey with detailed insights</p>
        </div>
        
        <div className="flex flex-wrap gap-2">
          <Select value={timeRange} onValueChange={(value: any) => setTimeRange(value)}>
            <SelectTrigger className="w-32">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="7d">7 Days</SelectItem>
              <SelectItem value="30d">30 Days</SelectItem>
              <SelectItem value="90d">90 Days</SelectItem>
              <SelectItem value="1y">1 Year</SelectItem>
            </SelectContent>
          </Select>
          
          <Button variant="outline" size="sm">
            <Download className="h-4 w-4 mr-2" />
            Export
          </Button>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {metrics.map((metric, index) => {
          const TrendIcon = metric.trend === 'up' ? ArrowUp : metric.trend === 'down' ? ArrowDown : Minus;
          const trendColor = metric.trend === 'up' ? 'text-green-500' : metric.trend === 'down' ? 'text-red-500' : 'text-gray-500';
          
          return (
            <Card key={index}>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">{metric.name}</p>
                    <p className="text-2xl font-bold">
                      {metric.name.includes('Duration') ? `${Math.round(metric.value)}m` : 
                       metric.name.includes('Volume') ? `${Math.round(metric.value)}` :
                       metric.name.includes('Calories') ? `${Math.round(metric.value)}` :
                       Math.round(metric.value * 10) / 10}
                    </p>
                  </div>
                  <div className={`flex items-center ${trendColor}`}>
                    <TrendIcon className="h-4 w-4 mr-1" />
                    <span className="text-sm font-medium">
                      {Math.abs(metric.change).toFixed(1)}%
                    </span>
                  </div>
                </div>
                <div className="mt-4">
                  <Progress 
                    value={Math.min(100, Math.abs(metric.change))} 
                    className="h-2"
                  />
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Main Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Primary Chart */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Performance Trends</CardTitle>
                <CardDescription>Track your progress over time</CardDescription>
              </div>
              <Select value={selectedMetric} onValueChange={(value: any) => setSelectedMetric(value)}>
                <SelectTrigger className="w-40">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="volume">Total Volume</SelectItem>
                  <SelectItem value="workouts">Workouts</SelectItem>
                  <SelectItem value="duration">Duration</SelectItem>
                  <SelectItem value="calories">Calories</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardHeader>
          <CardContent>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                  <XAxis 
                    dataKey="date" 
                    tick={{ fontSize: 12 }}
                    tickLine={false}
                  />
                  <YAxis 
                    tick={{ fontSize: 12 }}
                    tickLine={false}
                    axisLine={false}
                  />
                  <Tooltip content={<CustomTooltip />} />
                  <Area
                    type="monotone"
                    dataKey={selectedMetric}
                    stroke={chartColors[selectedMetric]}
                    fill={chartColors[selectedMetric]}
                    fillOpacity={0.2}
                    strokeWidth={2}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Exercise Progress */}
        <Card>
          <CardHeader>
            <CardTitle>Top Exercises</CardTitle>
            <CardDescription>Your most performed exercises</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {exerciseProgress.slice(0, 5).map((exercise, index) => (
                <div key={index} className="flex items-center justify-between">
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-1">
                      <p className="text-sm font-medium">{exercise.exercise}</p>
                      <Badge variant="secondary" className="text-xs">
                        {exercise.sessions} sessions
                      </Badge>
                    </div>
                    <div className="flex items-center justify-between text-xs text-muted-foreground mb-2">
                      <span>Max: {exercise.maxWeight}lbs</span>
                      <span>Volume: {Math.round(exercise.totalVolume)}</span>
                    </div>
                    <Progress value={exercise.progress} className="h-2" />
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Goal Progress */}
        <Card>
          <CardHeader>
            <CardTitle>Goal Progress</CardTitle>
            <CardDescription>Track your fitness goals</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {goalProgress.slice(0, 4).map((goal, index) => (
                <div key={index} className="space-y-2">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-medium">{goal.title}</p>
                    <span className="text-sm text-muted-foreground">
                      {goal.progress}%
                    </span>
                  </div>
                  <Progress value={goal.progress} className="h-2" />
                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <span>{goal.current} / {goal.target}</span>
                    <Badge 
                      variant={goal.progress >= 100 ? "default" : goal.progress >= 75 ? "secondary" : "outline"}
                      className="text-xs"
                    >
                      {goal.progress >= 100 ? "Complete" : goal.progress >= 75 ? "Almost there" : "In progress"}
                    </Badge>
                  </div>
                </div>
              ))}
              
              {goalProgress.length === 0 && (
                <div className="text-center py-8 text-muted-foreground">
                  <Target className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>No goals set yet</p>
                  <p className="text-sm">Set some goals to track your progress</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Detailed Analytics */}
      <Tabs defaultValue="volume" className="space-y-4">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="volume">Volume Analysis</TabsTrigger>
          <TabsTrigger value="frequency">Frequency</TabsTrigger>
          <TabsTrigger value="strength">Strength</TabsTrigger>
          <TabsTrigger value="consistency">Consistency</TabsTrigger>
        </TabsList>

        <TabsContent value="volume" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Volume by Category</CardTitle>
                <CardDescription>Training volume distribution</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={[
                          { name: 'Chest', value: 25, fill: '#3b82f6' },
                          { name: 'Back', value: 20, fill: '#10b981' },
                          { name: 'Legs', value: 30, fill: '#f59e0b' },
                          { name: 'Arms', value: 15, fill: '#ef4444' },
                          { name: 'Shoulders', value: 10, fill: '#8b5cf6' }
                        ]}
                        cx="50%"
                        cy="50%"
                        outerRadius={80}
                        dataKey="value"
                        label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                      />
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Weekly Volume Trend</CardTitle>
                <CardDescription>Volume progression over weeks</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartData.slice(-8)}>
                      <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                      <XAxis dataKey="date" tick={{ fontSize: 12 }} />
                      <YAxis tick={{ fontSize: 12 }} />
                      <Tooltip content={<CustomTooltip />} />
                      <Bar dataKey="volume" fill="#10b981" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="frequency" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Workout Frequency</CardTitle>
              <CardDescription>How often you train each muscle group</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                    <XAxis dataKey="date" tick={{ fontSize: 12 }} />
                    <YAxis tick={{ fontSize: 12 }} />
                    <Tooltip content={<CustomTooltip />} />
                    <Bar dataKey="workouts" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="strength" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Strength Progression</CardTitle>
              <CardDescription>Track your strength gains over time</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {exerciseProgress.slice(0, 6).map((exercise, index) => (
                  <div key={index} className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex-1">
                      <h4 className="font-medium">{exercise.exercise}</h4>
                      <p className="text-sm text-muted-foreground">{exercise.category}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-bold">{exercise.maxWeight} lbs</p>
                      <p className="text-sm text-muted-foreground">Max Weight</p>
                    </div>
                    <div className="text-right ml-4">
                      <p className="font-bold">{Math.round(exercise.totalVolume)}</p>
                      <p className="text-sm text-muted-foreground">Total Volume</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="consistency" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Training Consistency</CardTitle>
              <CardDescription>Your workout consistency over time</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-7 gap-2 mb-6">
                {Array.from({ length: 49 }, (_, i) => {
                  const date = subDays(new Date(), 48 - i);
                  const hasWorkout = workouts.some(w => 
                    format(new Date(w.date), 'yyyy-MM-dd') === format(date, 'yyyy-MM-dd')
                  );
                  
                  return (
                    <div
                      key={i}
                      className={`aspect-square rounded-sm ${
                        hasWorkout 
                          ? 'bg-green-500' 
                          : 'bg-gray-200 dark:bg-gray-700'
                      }`}
                      title={format(date, 'MMM dd, yyyy')}
                    />
                  );
                })}
              </div>
              
              <div className="flex items-center justify-between text-sm text-muted-foreground">
                <span>Less</span>
                <div className="flex items-center gap-1">
                  <div className="w-3 h-3 rounded-sm bg-gray-200 dark:bg-gray-700" />
                  <div className="w-3 h-3 rounded-sm bg-green-200" />
                  <div className="w-3 h-3 rounded-sm bg-green-400" />
                  <div className="w-3 h-3 rounded-sm bg-green-500" />
                  <div className="w-3 h-3 rounded-sm bg-green-600" />
                </div>
                <span>More</span>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
'use client';

import { useEffect, useState } from 'react';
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
  Flame
} from 'lucide-react';
import { useFitnessData } from '@/hooks/useFitnessData';
import { format } from 'date-fns';

export default function HomePage() {
  const { 
    workouts, 
    goals, 
    nutritionEntries, 
    getWeeklyStats, 
    getTodayStats,
    getRecentWorkouts 
  } = useFitnessData();
  
  const [mounted, setMounted] = useState(false);
  
  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
      </div>
    );
  }

  const weeklyStats = getWeeklyStats();
  const todayStats = getTodayStats();
  const recentWorkouts = getRecentWorkouts(5);
  const activeGoals = goals.filter(goal => !goal.completed);

  return (
    <div className="container mx-auto p-6 space-y-8">
      {/* Welcome Section */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-4xl font-bold bg-gradient-to-r from-primary to-blue-600 bg-clip-text text-transparent">
            Welcome Back!
          </h1>
          <p className="text-muted-foreground mt-2">
            {format(new Date(), 'EEEE, MMMM do, yyyy')}
          </p>
        </div>
        <div className="flex gap-2">
          <Button className="gap-2">
            <Plus className="h-4 w-4" />
            Quick Workout
          </Button>
          <Button variant="outline" className="gap-2">
            <Apple className="h-4 w-4" />
            Log Meal
          </Button>
        </div>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="stat-card">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Today's Workouts</CardTitle>
            <Dumbbell className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{todayStats.workouts}</div>
            <p className="text-xs text-muted-foreground">
              {todayStats.duration} minutes total
            </p>
          </CardContent>
        </Card>

        <Card className="stat-card">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Calories Burned</CardTitle>
            <Flame className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{todayStats.caloriesBurned}</div>
            <p className="text-xs text-muted-foreground">
              +{weeklyStats.avgCaloriesPerDay} avg/day
            </p>
          </CardContent>
        </Card>

        <Card className="stat-card">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Weekly Progress</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{weeklyStats.workoutsCompleted}</div>
            <p className="text-xs text-muted-foreground">
              of {weeklyStats.workoutsPlanned} planned
            </p>
          </CardContent>
        </Card>

        <Card className="stat-card">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Goals</CardTitle>
            <Target className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{activeGoals.length}</div>
            <p className="text-xs text-muted-foreground">
              {goals.filter(g => g.completed).length} completed
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Main Content Tabs */}
      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="workouts">Recent Workouts</TabsTrigger>
          <TabsTrigger value="goals">Goals</TabsTrigger>
          <TabsTrigger value="nutrition">Nutrition</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Weekly Progress Chart */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Activity className="h-5 w-5" />
                  Weekly Activity
                </CardTitle>
                <CardDescription>
                  Your workout consistency this week
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day, index) => {
                    const hasWorkout = weeklyStats.dailyWorkouts[index] > 0;
                    return (
                      <div key={day} className="flex items-center justify-between">
                        <span className="text-sm font-medium w-12">{day}</span>
                        <div className="flex-1 mx-4">
                          <Progress 
                            value={hasWorkout ? 100 : 0} 
                            className="h-2"
                          />
                        </div>
                        <span className="text-sm text-muted-foreground w-8">
                          {weeklyStats.dailyWorkouts[index] || 0}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>

            {/* Quick Actions */}
            <Card>
              <CardHeader>
                <CardTitle>Quick Actions</CardTitle>
                <CardDescription>
                  Jump into your fitness routine
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <Button className="w-full justify-start gap-3" variant="outline">
                  <Dumbbell className="h-4 w-4" />
                  Start New Workout
                </Button>
                <Button className="w-full justify-start gap-3" variant="outline">
                  <Apple className="h-4 w-4" />
                  Log Nutrition
                </Button>
                <Button className="w-full justify-start gap-3" variant="outline">
                  <Target className="h-4 w-4" />
                  Set New Goal
                </Button>
                <Button className="w-full justify-start gap-3" variant="outline">
                  <TrendingUp className="h-4 w-4" />
                  View Progress
                </Button>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="workouts" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Recent Workouts</CardTitle>
              <CardDescription>
                Your latest training sessions
              </CardDescription>
            </CardHeader>
            <CardContent>
              {recentWorkouts.length === 0 ? (
                <div className="text-center py-8">
                  <Dumbbell className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground">No workouts yet</p>
                  <Button className="mt-4">Start Your First Workout</Button>
                </div>
              ) : (
                <div className="space-y-4">
                  {recentWorkouts.map((workout) => (
                    <div key={workout.id} className="workout-card p-4 rounded-lg border">
                      <div className="flex justify-between items-start mb-2">
                        <h3 className="font-semibold">{workout.name}</h3>
                        <Badge variant="secondary">
                          {format(new Date(workout.date), 'MMM dd')}
                        </Badge>
                      </div>
                      <div className="flex items-center gap-4 text-sm text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          {workout.duration} min
                        </span>
                        <span className="flex items-center gap-1">
                          <Dumbbell className="h-3 w-3" />
                          {workout.exercises.length} exercises
                        </span>
                        <span className="flex items-center gap-1">
                          <Flame className="h-3 w-3" />
                          {workout.caloriesBurned} cal
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="goals" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Active Goals</CardTitle>
              <CardDescription>
                Track your fitness objectives
              </CardDescription>
            </CardHeader>
            <CardContent>
              {activeGoals.length === 0 ? (
                <div className="text-center py-8">
                  <Target className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground">No active goals</p>
                  <Button className="mt-4">Set Your First Goal</Button>
                </div>
              ) : (
                <div className="space-y-4">
                  {activeGoals.map((goal) => (
                    <div key={goal.id} className="p-4 rounded-lg border">
                      <div className="flex justify-between items-start mb-3">
                        <div>
                          <h3 className="font-semibold">{goal.title}</h3>
                          <p className="text-sm text-muted-foreground">{goal.description}</p>
                        </div>
                        <Badge variant={goal.type === 'weight_loss' ? 'destructive' : 'default'}>
                          {goal.type.replace('_', ' ')}
                        </Badge>
                      </div>
                      <div className="space-y-2">
                        <div className="flex justify-between text-sm">
                          <span>Progress</span>
                          <span>{goal.currentValue} / {goal.targetValue} {goal.unit}</span>
                        </div>
                        <Progress 
                          value={(goal.currentValue / goal.targetValue) * 100} 
                          className="h-2"
                        />
                      </div>
                      <p className="text-xs text-muted-foreground mt-2">
                        Target: {format(new Date(goal.targetDate), 'MMM dd, yyyy')}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="nutrition" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Today's Nutrition</CardTitle>
              <CardDescription>
                Track your daily intake
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                <div className="text-center">
                  <div className="text-2xl font-bold text-primary">{todayStats.calories}</div>
                  <div className="text-xs text-muted-foreground">Calories</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-blue-600">{todayStats.protein}g</div>
                  <div className="text-xs text-muted-foreground">Protein</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-green-600">{todayStats.carbs}g</div>
                  <div className="text-xs text-muted-foreground">Carbs</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-yellow-600">{todayStats.fat}g</div>
                  <div className="text-xs text-muted-foreground">Fat</div>
                </div>
              </div>
              
              {nutritionEntries.filter(entry => 
                format(new Date(entry.date), 'yyyy-MM-dd') === format(new Date(), 'yyyy-MM-dd')
              ).length === 0 ? (
                <div className="text-center py-8">
                  <Apple className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground">No meals logged today</p>
                  <Button className="mt-4">Log Your First Meal</Button>
                </div>
              ) : (
                <div className="space-y-3">
                  {nutritionEntries
                    .filter(entry => 
                      format(new Date(entry.date), 'yyyy-MM-dd') === format(new Date(), 'yyyy-MM-dd')
                    )
                    .map((entry) => (
                      <div key={entry.id} className="flex justify-between items-center p-3 rounded-lg border">
                        <div>
                          <h4 className="font-medium">{entry.foodName}</h4>
                          <p className="text-sm text-muted-foreground">{entry.mealType}</p>
                        </div>
                        <div className="text-right">
                          <div className="font-semibold">{entry.calories} cal</div>
                          <div className="text-xs text-muted-foreground">
                            {entry.protein}p • {entry.carbs}c • {entry.fat}f
                          </div>
                        </div>
                      </div>
                    ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
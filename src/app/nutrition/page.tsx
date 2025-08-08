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
import { Plus, Apple, Utensils, Coffee, Clock, Target, TrendingUp, Calendar, Flame, Droplets, Zap, BarChart3, Edit, Trash2, Search, Filter, Star, AlertCircle, CheckCircle2 } from 'lucide-react';
import { useFitnessData } from '@/hooks/useFitnessData';
import { format, startOfDay, endOfDay, subDays, isToday } from 'date-fns';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';

interface NutritionEntry {
  id: string;
  date: string;
  meal: 'breakfast' | 'lunch' | 'dinner' | 'snack';
  food: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  fiber?: number;
  sugar?: number;
  sodium?: number;
  quantity: number;
  unit: string;
  notes?: string;
}

interface NutritionGoals {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  fiber: number;
  water: number; // in ml
}

interface WaterEntry {
  id: string;
  date: string;
  amount: number; // in ml
  time: string;
}

interface FoodItem {
  id: string;
  name: string;
  category: string;
  calories: number; // per 100g
  protein: number;
  carbs: number;
  fat: number;
  fiber: number;
  sugar: number;
  sodium: number;
  isCustom: boolean;
  isFavorite: boolean;
}

const defaultGoals: NutritionGoals = {
  calories: 2000,
  protein: 150,
  carbs: 250,
  fat: 67,
  fiber: 25,
  water: 2000
};

const commonFoods: FoodItem[] = [
  {
    id: '1',
    name: 'Chicken Breast',
    category: 'Protein',
    calories: 165,
    protein: 31,
    carbs: 0,
    fat: 3.6,
    fiber: 0,
    sugar: 0,
    sodium: 74,
    isCustom: false,
    isFavorite: false
  },
  {
    id: '2',
    name: 'Brown Rice',
    category: 'Grains',
    calories: 111,
    protein: 2.6,
    carbs: 23,
    fat: 0.9,
    fiber: 1.8,
    sugar: 0.4,
    sodium: 5,
    isCustom: false,
    isFavorite: false
  },
  {
    id: '3',
    name: 'Broccoli',
    category: 'Vegetables',
    calories: 34,
    protein: 2.8,
    carbs: 7,
    fat: 0.4,
    fiber: 2.6,
    sugar: 1.5,
    sodium: 33,
    isCustom: false,
    isFavorite: false
  },
  {
    id: '4',
    name: 'Banana',
    category: 'Fruits',
    calories: 89,
    protein: 1.1,
    carbs: 23,
    fat: 0.3,
    fiber: 2.6,
    sugar: 12,
    sodium: 1,
    isCustom: false,
    isFavorite: false
  },
  {
    id: '5',
    name: 'Greek Yogurt',
    category: 'Dairy',
    calories: 59,
    protein: 10,
    carbs: 3.6,
    fat: 0.4,
    fiber: 0,
    sugar: 3.2,
    sodium: 36,
    isCustom: false,
    isFavorite: false
  },
  {
    id: '6',
    name: 'Almonds',
    category: 'Nuts',
    calories: 579,
    protein: 21,
    carbs: 22,
    fat: 50,
    fiber: 12,
    sugar: 4.4,
    sodium: 1,
    isCustom: false,
    isFavorite: false
  }
];

export default function NutritionPage() {
  const { nutritionEntries, setNutritionEntries, waterEntries, setWaterEntries } = useFitnessData();
  const [selectedDate, setSelectedDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [nutritionGoals, setNutritionGoals] = useState<NutritionGoals>(defaultGoals);
  const [foodItems, setFoodItems] = useState<FoodItem[]>(commonFoods);
  const [isAddEntryOpen, setIsAddEntryOpen] = useState(false);
  const [isAddFoodOpen, setIsAddFoodOpen] = useState(false);
  const [isGoalsOpen, setIsGoalsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedMeal, setSelectedMeal] = useState<string>('breakfast');
  const [selectedFood, setSelectedFood] = useState<FoodItem | null>(null);
  const [quantity, setQuantity] = useState('100');
  const [unit, setUnit] = useState('g');
  const [notes, setNotes] = useState('');
  const [waterAmount, setWaterAmount] = useState('250');

  // Load saved data
  useEffect(() => {
    const savedGoals = localStorage.getItem('nutritionGoals');
    if (savedGoals) {
      setNutritionGoals(JSON.parse(savedGoals));
    }

    const savedFoods = localStorage.getItem('customFoods');
    if (savedFoods) {
      const customFoods = JSON.parse(savedFoods);
      setFoodItems([...commonFoods, ...customFoods]);
    }
  }, []);

  // Save goals when changed
  useEffect(() => {
    localStorage.setItem('nutritionGoals', JSON.stringify(nutritionGoals));
  }, [nutritionGoals]);

  const todayEntries = nutritionEntries.filter(entry => entry.date === selectedDate);
  const todayWater = waterEntries.filter(entry => entry.date === selectedDate);

  const dailyTotals = todayEntries.reduce(
    (totals, entry) => ({
      calories: totals.calories + entry.calories,
      protein: totals.protein + entry.protein,
      carbs: totals.carbs + entry.carbs,
      fat: totals.fat + entry.fat,
      fiber: totals.fiber + (entry.fiber || 0)
    }),
    { calories: 0, protein: 0, carbs: 0, fat: 0, fiber: 0 }
  );

  const totalWater = todayWater.reduce((total, entry) => total + entry.amount, 0);

  const macroData = [
    { name: 'Protein', value: dailyTotals.protein * 4, color: '#3b82f6' },
    { name: 'Carbs', value: dailyTotals.carbs * 4, color: '#10b981' },
    { name: 'Fat', value: dailyTotals.fat * 9, color: '#f59e0b' }
  ];

  const weeklyData = Array.from({ length: 7 }, (_, i) => {
    const date = format(subDays(new Date(selectedDate), 6 - i), 'yyyy-MM-dd');
    const dayEntries = nutritionEntries.filter(entry => entry.date === date);
    const dayWater = waterEntries.filter(entry => entry.date === date);
    
    const dayTotals = dayEntries.reduce(
      (totals, entry) => ({
        calories: totals.calories + entry.calories,
        protein: totals.protein + entry.protein,
        water: dayWater.reduce((total, w) => total + w.amount, 0)
      }),
      { calories: 0, protein: 0, water: 0 }
    );

    return {
      date: format(new Date(date), 'MMM dd'),
      calories: dayTotals.calories,
      protein: dayTotals.protein,
      water: dayTotals.water / 1000 // Convert to liters
    };
  });

  const filteredFoods = foodItems.filter(food => {
    const matchesSearch = food.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || food.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const categories = ['all', ...Array.from(new Set(foodItems.map(food => food.category)))];

  const handleAddEntry = () => {
    if (!selectedFood) return;

    const quantityNum = parseFloat(quantity) || 100;
    const multiplier = quantityNum / 100;

    const newEntry: NutritionEntry = {
      id: Date.now().toString(),
      date: selectedDate,
      meal: selectedMeal as any,
      food: selectedFood.name,
      calories: Math.round(selectedFood.calories * multiplier),
      protein: Math.round(selectedFood.protein * multiplier * 10) / 10,
      carbs: Math.round(selectedFood.carbs * multiplier * 10) / 10,
      fat: Math.round(selectedFood.fat * multiplier * 10) / 10,
      fiber: Math.round((selectedFood.fiber || 0) * multiplier * 10) / 10,
      sugar: Math.round((selectedFood.sugar || 0) * multiplier * 10) / 10,
      sodium: Math.round((selectedFood.sodium || 0) * multiplier * 10) / 10,
      quantity: quantityNum,
      unit,
      notes
    };

    setNutritionEntries([...nutritionEntries, newEntry]);
    setIsAddEntryOpen(false);
    setSelectedFood(null);
    setQuantity('100');
    setNotes('');
  };

  const handleAddWater = () => {
    const amount = parseFloat(waterAmount) || 250;
    const newEntry: WaterEntry = {
      id: Date.now().toString(),
      date: selectedDate,
      amount,
      time: format(new Date(), 'HH:mm')
    };

    setWaterEntries([...waterEntries, newEntry]);
    setWaterAmount('250');
  };

  const handleAddCustomFood = (foodData: Partial<FoodItem>) => {
    const newFood: FoodItem = {
      id: Date.now().toString(),
      name: foodData.name || '',
      category: foodData.category || 'Custom',
      calories: foodData.calories || 0,
      protein: foodData.protein || 0,
      carbs: foodData.carbs || 0,
      fat: foodData.fat || 0,
      fiber: foodData.fiber || 0,
      sugar: foodData.sugar || 0,
      sodium: foodData.sodium || 0,
      isCustom: true,
      isFavorite: false
    };

    const updatedFoods = [...foodItems, newFood];
    setFoodItems(updatedFoods);
    
    const customFoods = updatedFoods.filter(food => food.isCustom);
    localStorage.setItem('customFoods', JSON.stringify(customFoods));
    
    setIsAddFoodOpen(false);
  };

  const handleDeleteEntry = (entryId: string) => {
    setNutritionEntries(nutritionEntries.filter(entry => entry.id !== entryId));
  };

  const getMealIcon = (meal: string) => {
    switch (meal) {
      case 'breakfast': return <Coffee className="h-4 w-4" />;
      case 'lunch': return <Utensils className="h-4 w-4" />;
      case 'dinner': return <Utensils className="h-4 w-4" />;
      case 'snack': return <Apple className="h-4 w-4" />;
      default: return <Utensils className="h-4 w-4" />;
    }
  };

  const getProgressColor = (current: number, goal: number) => {
    const percentage = (current / goal) * 100;
    if (percentage >= 100) return 'bg-green-500';
    if (percentage >= 80) return 'bg-yellow-500';
    return 'bg-blue-500';
  };

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold">Nutrition Tracking</h1>
          <p className="text-muted-foreground">Monitor your daily nutrition and hydration</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="w-auto"
          />
          <Dialog open={isGoalsOpen} onOpenChange={setIsGoalsOpen}>
            <DialogTrigger asChild>
              <Button variant="outline">
                <Target className="h-4 w-4 mr-2" />
                Goals
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Nutrition Goals</DialogTitle>
                <DialogDescription>
                  Set your daily nutrition targets
                </DialogDescription>
              </DialogHeader>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="calories">Calories</Label>
                  <Input
                    id="calories"
                    type="number"
                    value={nutritionGoals.calories}
                    onChange={(e) => setNutritionGoals({
                      ...nutritionGoals,
                      calories: parseInt(e.target.value) || 0
                    })}
                  />
                </div>
                <div>
                  <Label htmlFor="protein">Protein (g)</Label>
                  <Input
                    id="protein"
                    type="number"
                    value={nutritionGoals.protein}
                    onChange={(e) => setNutritionGoals({
                      ...nutritionGoals,
                      protein: parseInt(e.target.value) || 0
                    })}
                  />
                </div>
                <div>
                  <Label htmlFor="carbs">Carbs (g)</Label>
                  <Input
                    id="carbs"
                    type="number"
                    value={nutritionGoals.carbs}
                    onChange={(e) => setNutritionGoals({
                      ...nutritionGoals,
                      carbs: parseInt(e.target.value) || 0
                    })}
                  />
                </div>
                <div>
                  <Label htmlFor="fat">Fat (g)</Label>
                  <Input
                    id="fat"
                    type="number"
                    value={nutritionGoals.fat}
                    onChange={(e) => setNutritionGoals({
                      ...nutritionGoals,
                      fat: parseInt(e.target.value) || 0
                    })}
                  />
                </div>
                <div>
                  <Label htmlFor="fiber">Fiber (g)</Label>
                  <Input
                    id="fiber"
                    type="number"
                    value={nutritionGoals.fiber}
                    onChange={(e) => setNutritionGoals({
                      ...nutritionGoals,
                      fiber: parseInt(e.target.value) || 0
                    })}
                  />
                </div>
                <div>
                  <Label htmlFor="water">Water (ml)</Label>
                  <Input
                    id="water"
                    type="number"
                    value={nutritionGoals.water}
                    onChange={(e) => setNutritionGoals({
                      ...nutritionGoals,
                      water: parseInt(e.target.value) || 0
                    })}
                  />
                </div>
              </div>
              <DialogFooter>
                <Button onClick={() => setIsGoalsOpen(false)}>Save Goals</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Daily Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Calories</CardTitle>
            <Flame className="h-4 w-4 text-orange-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{dailyTotals.calories}</div>
            <div className="text-xs text-muted-foreground">
              of {nutritionGoals.calories} goal
            </div>
            <Progress 
              value={(dailyTotals.calories / nutritionGoals.calories) * 100} 
              className="mt-2"
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Protein</CardTitle>
            <Zap className="h-4 w-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{dailyTotals.protein}g</div>
            <div className="text-xs text-muted-foreground">
              of {nutritionGoals.protein}g goal
            </div>
            <Progress 
              value={(dailyTotals.protein / nutritionGoals.protein) * 100} 
              className="mt-2"
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Carbs</CardTitle>
            <Apple className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{dailyTotals.carbs}g</div>
            <div className="text-xs text-muted-foreground">
              of {nutritionGoals.carbs}g goal
            </div>
            <Progress 
              value={(dailyTotals.carbs / nutritionGoals.carbs) * 100} 
              className="mt-2"
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Water</CardTitle>
            <Droplets className="h-4 w-4 text-blue-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{(totalWater / 1000).toFixed(1)}L</div>
            <div className="text-xs text-muted-foreground">
              of {(nutritionGoals.water / 1000).toFixed(1)}L goal
            </div>
            <Progress 
              value={(totalWater / nutritionGoals.water) * 100} 
              className="mt-2"
            />
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Macro Breakdown */}
        <Card>
          <CardHeader>
            <CardTitle>Macro Breakdown</CardTitle>
            <CardDescription>Calories from macronutrients</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={macroData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={100}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {macroData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value: number) => [`${value} cal`, 'Calories']} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="flex justify-center space-x-4 mt-4">
              {macroData.map((macro, index) => (
                <div key={index} className="flex items-center space-x-2">
                  <div 
                    className="w-3 h-3 rounded-full" 
                    style={{ backgroundColor: macro.color }}
                  />
                  <span className="text-sm">{macro.name}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Weekly Trends */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Weekly Trends</CardTitle>
            <CardDescription>Your nutrition over the past week</CardDescription>
          </CardHeader>
          <CardContent>
            <Tabs defaultValue="calories" className="w-full">
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="calories">Calories</TabsTrigger>
                <TabsTrigger value="protein">Protein</TabsTrigger>
                <TabsTrigger value="water">Water</TabsTrigger>
              </TabsList>
              <TabsContent value="calories" className="mt-4">
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={weeklyData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="date" />
                      <YAxis />
                      <Tooltip />
                      <Bar dataKey="calories" fill="#f59e0b" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </TabsContent>
              <TabsContent value="protein" className="mt-4">
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={weeklyData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="date" />
                      <YAxis />
                      <Tooltip />
                      <Line type="monotone" dataKey="protein" stroke="#3b82f6" strokeWidth={2} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </TabsContent>
              <TabsContent value="water" className="mt-4">
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={weeklyData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="date" />
                      <YAxis />
                      <Tooltip />
                      <Bar dataKey="water" fill="#06b6d4" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </div>

      {/* Food Log */}
      <Card>
        <CardHeader>
          <div className="flex justify-between items-center">
            <div>
              <CardTitle>Food Log</CardTitle>
              <CardDescription>
                {isToday(new Date(selectedDate)) ? "Today's" : format(new Date(selectedDate), 'MMMM d, yyyy')} meals
              </CardDescription>
            </div>
            <div className="flex gap-2">
              <Dialog open={isAddEntryOpen} onOpenChange={setIsAddEntryOpen}>
                <DialogTrigger asChild>
                  <Button>
                    <Plus className="h-4 w-4 mr-2" />
                    Add Food
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-2xl">
                  <DialogHeader>
                    <DialogTitle>Add Food Entry</DialogTitle>
                    <DialogDescription>
                      Search for a food item and add it to your log
                    </DialogDescription>
                  </DialogHeader>
                  <div className="space-y-4">
                    <div className="flex gap-2">
                      <div className="relative flex-1">
                        <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                        <Input
                          placeholder="Search foods..."
                          value={searchTerm}
                          onChange={(e) => setSearchTerm(e.target.value)}
                          className="pl-10"
                        />
                      </div>
                      <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                        <SelectTrigger className="w-40">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {categories.map(category => (
                            <SelectItem key={category} value={category}>
                              {category === 'all' ? 'All Categories' : category}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-h-64 overflow-y-auto">
                      {filteredFoods.map(food => (
                        <Card 
                          key={food.id} 
                          className={`cursor-pointer transition-colors ${
                            selectedFood?.id === food.id ? 'ring-2 ring-primary' : ''
                          }`}
                          onClick={() => setSelectedFood(food)}
                        >
                          <CardContent className="p-3">
                            <div className="flex justify-between items-start">
                              <div>
                                <h4 className="font-medium">{food.name}</h4>
                                <p className="text-sm text-muted-foreground">{food.category}</p>
                              </div>
                              {food.isFavorite && <Star className="h-4 w-4 text-yellow-500" />}
                            </div>
                            <div className="mt-2 text-xs text-muted-foreground">
                              {food.calories} cal • {food.protein}g protein per 100g
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>

                    {selectedFood && (
                      <div className="border-t pt-4 space-y-4">
                        <h4 className="font-medium">Add {selectedFood.name}</h4>
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <Label htmlFor="meal">Meal</Label>
                            <Select value={selectedMeal} onValueChange={setSelectedMeal}>
                              <SelectTrigger>
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="breakfast">Breakfast</SelectItem>
                                <SelectItem value="lunch">Lunch</SelectItem>
                                <SelectItem value="dinner">Dinner</SelectItem>
                                <SelectItem value="snack">Snack</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                          <div>
                            <Label htmlFor="quantity">Quantity</Label>
                            <div className="flex gap-2">
                              <Input
                                id="quantity"
                                type="number"
                                value={quantity}
                                onChange={(e) => setQuantity(e.target.value)}
                                className="flex-1"
                              />
                              <Select value={unit} onValueChange={setUnit}>
                                <SelectTrigger className="w-20">
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="g">g</SelectItem>
                                  <SelectItem value="oz">oz</SelectItem>
                                  <SelectItem value="cup">cup</SelectItem>
                                  <SelectItem value="piece">piece</SelectItem>
                                </SelectContent>
                              </Select>
                            </div>
                          </div>
                        </div>
                        <div>
                          <Label htmlFor="notes">Notes (optional)</Label>
                          <Textarea
                            id="notes"
                            value={notes}
                            onChange={(e) => setNotes(e.target.value)}
                            placeholder="Any additional notes..."
                          />
                        </div>
                        <div className="bg-muted p-3 rounded-lg">
                          <h5 className="font-medium mb-2">Nutrition Preview</h5>
                          <div className="grid grid-cols-2 gap-2 text-sm">
                            <div>Calories: {Math.round(selectedFood.calories * (parseFloat(quantity) || 100) / 100)}</div>
                            <div>Protein: {Math.round(selectedFood.protein * (parseFloat(quantity) || 100) / 100 * 10) / 10}g</div>
                            <div>Carbs: {Math.round(selectedFood.carbs * (parseFloat(quantity) || 100) / 100 * 10) / 10}g</div>
                            <div>Fat: {Math.round(selectedFood.fat * (parseFloat(quantity) || 100) / 100 * 10) / 10}g</div>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                  <DialogFooter>
                    <Button variant="outline" onClick={() => setIsAddFoodOpen(true)}>
                      Add Custom Food
                    </Button>
                    <Button onClick={handleAddEntry} disabled={!selectedFood}>
                      Add to Log
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>

              <Button variant="outline" onClick={handleAddWater}>
                <Droplets className="h-4 w-4 mr-2" />
                Add Water
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="all" className="w-full">
            <TabsList>
              <TabsTrigger value="all">All Meals</TabsTrigger>
              <TabsTrigger value="breakfast">Breakfast</TabsTrigger>
              <TabsTrigger value="lunch">Lunch</TabsTrigger>
              <TabsTrigger value="dinner">Dinner</TabsTrigger>
              <TabsTrigger value="snack">Snacks</TabsTrigger>
            </TabsList>
            
            {['all', 'breakfast', 'lunch', 'dinner', 'snack'].map(meal => (
              <TabsContent key={meal} value={meal} className="mt-4">
                <div className="space-y-3">
                  {todayEntries
                    .filter(entry => meal === 'all' || entry.meal === meal)
                    .map(entry => (
                      <Card key={entry.id}>
                        <CardContent className="p-4">
                          <div className="flex justify-between items-start">
                            <div className="flex items-start space-x-3">
                              {getMealIcon(entry.meal)}
                              <div>
                                <h4 className="font-medium">{entry.food}</h4>
                                <p className="text-sm text-muted-foreground">
                                  {entry.quantity} {entry.unit} • {entry.meal}
                                </p>
                                {entry.notes && (
                                  <p className="text-xs text-muted-foreground mt-1">{entry.notes}</p>
                                )}
                              </div>
                            </div>
                            <div className="text-right">
                              <div className="font-medium">{entry.calories} cal</div>
                              <div className="text-xs text-muted-foreground">
                                P: {entry.protein}g • C: {entry.carbs}g • F: {entry.fat}g
                              </div>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleDeleteEntry(entry.id)}
                                className="mt-1"
                              >
                                <Trash2 className="h-3 w-3" />
                              </Button>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  
                  {todayEntries.filter(entry => meal === 'all' || entry.meal === meal).length === 0 && (
                    <div className="text-center py-8 text-muted-foreground">
                      No {meal === 'all' ? 'food entries' : meal} logged for this day
                    </div>
                  )}
                </div>
              </TabsContent>
            ))}
          </Tabs>
        </CardContent>
      </Card>

      {/* Water Log */}
      {todayWater.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Water Intake</CardTitle>
            <CardDescription>Today's hydration log</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-2">
              {todayWater.map(entry => (
                <div key={entry.id} className="flex items-center space-x-2 p-2 bg-muted rounded-lg">
                  <Droplets className="h-4 w-4 text-blue-500" />
                  <div className="text-sm">
                    <div className="font-medium">{entry.amount}ml</div>
                    <div className="text-xs text-muted-foreground">{entry.time}</div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Add Custom Food Dialog */}
      <Dialog open={isAddFoodOpen} onOpenChange={setIsAddFoodOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add Custom Food</DialogTitle>
            <DialogDescription>
              Create a custom food item with nutrition information
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={(e) => {
            e.preventDefault();
            const formData = new FormData(e.currentTarget);
            handleAddCustomFood({
              name: formData.get('name') as string,
              category: formData.get('category') as string,
              calories: parseFloat(formData.get('calories') as string) || 0,
              protein: parseFloat(formData.get('protein') as string) || 0,
              carbs: parseFloat(formData.get('carbs') as string) || 0,
              fat: parseFloat(formData.get('fat') as string) || 0,
              fiber: parseFloat(formData.get('fiber') as string) || 0,
              sugar: parseFloat(formData.get('sugar') as string) || 0,
              sodium: parseFloat(formData.get('sodium') as string) || 0
            });
          }}>
            <div className="grid grid-cols-2 gap-4">
              <div className="col-span-2">
                <Label htmlFor="name">Food Name</Label>
                <Input id="name" name="name" required />
              </div>
              <div className="col-span-2">
                <Label htmlFor="category">Category</Label>
                <Input id="category" name="category" placeholder="e.g., Custom, Protein, etc." />
              </div>
              <div>
                <Label htmlFor="calories">Calories (per 100g)</Label>
                <Input id="calories" name="calories" type="number" step="0.1" />
              </div>
              <div>
                <Label htmlFor="protein">Protein (g)</Label>
                <Input id="protein" name="protein" type="number" step="0.1" />
              </div>
              <div>
                <Label htmlFor="carbs">Carbs (g)</Label>
                <Input id="carbs" name="carbs" type="number" step="0.1" />
              </div>
              <div>
                <Label htmlFor="fat">Fat (g)</Label>
                <Input id="fat" name="fat" type="number" step="0.1" />
              </div>
              <div>
                <Label htmlFor="fiber">Fiber (g)</Label>
                <Input id="fiber" name="fiber" type="number" step="0.1" />
              </div>
              <div>
                <Label htmlFor="sugar">Sugar (g)</Label>
                <Input id="sugar" name="sugar" type="number" step="0.1" />
              </div>
            </div>
            <DialogFooter className="mt-4">
              <Button type="button" variant="outline" onClick={() => setIsAddFoodOpen(false)}>
                Cancel
              </Button>
              <Button type="submit">Add Food</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
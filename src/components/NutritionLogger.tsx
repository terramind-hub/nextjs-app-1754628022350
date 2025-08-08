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
import { Plus, Apple, Utensils, Coffee, Clock, Target, TrendingUp, Calendar, Flame, Droplets, Zap, BarChart3, Edit, Trash2, Search, Filter, Star, AlertCircle, CheckCircle2, X, Save, RotateCcw, Timer, Award, Activity } from 'lucide-react';
import { useFitnessData } from '@/hooks/useFitnessData';
import { format, startOfDay, endOfDay, subDays, isToday, startOfWeek, endOfWeek } from 'date-fns';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, AreaChart, Area } from 'recharts';

interface NutritionEntry {
  id: string;
  date: Date;
  meal: 'breakfast' | 'lunch' | 'dinner' | 'snack';
  food: string;
  quantity: number;
  unit: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  fiber?: number;
  sugar?: number;
  sodium?: number;
}

interface NutritionGoals {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  fiber: number;
  water: number;
}

interface WaterEntry {
  id: string;
  date: Date;
  amount: number; // in ml
  time: Date;
}

interface FoodItem {
  id: string;
  name: string;
  category: string;
  calories: number; // per 100g
  protein: number;
  carbs: number;
  fat: number;
  fiber?: number;
  sugar?: number;
  sodium?: number;
  isCustom?: boolean;
}

interface NutritionLoggerProps {
  selectedDate?: Date;
  onDateChange?: (date: Date) => void;
}

export default function NutritionLogger({ selectedDate = new Date(), onDateChange }: NutritionLoggerProps) {
  const { nutritionEntries, waterEntries, addNutritionEntry, addWaterEntry, deleteNutritionEntry, updateNutritionEntry } = useFitnessData();
  
  // State management
  const [currentDate, setCurrentDate] = useState(selectedDate);
  const [isAddingEntry, setIsAddingEntry] = useState(false);
  const [isAddingWater, setIsAddingWater] = useState(false);
  const [isAddingCustomFood, setIsAddingCustomFood] = useState(false);
  const [editingEntry, setEditingEntry] = useState<NutritionEntry | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedMeal, setSelectedMeal] = useState<'breakfast' | 'lunch' | 'dinner' | 'snack'>('breakfast');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [waterAmount, setWaterAmount] = useState(250);
  const [quickWaterAmounts] = useState([250, 500, 750, 1000]);
  
  // Nutrition goals
  const [nutritionGoals, setNutritionGoals] = useState<NutritionGoals>(() => {
    const saved = localStorage.getItem('nutrition-goals');
    return saved ? JSON.parse(saved) : {
      calories: 2000,
      protein: 150,
      carbs: 250,
      fat: 65,
      fiber: 25,
      water: 2000
    };
  });

  // Food database
  const [customFoods, setCustomFoods] = useState<FoodItem[]>(() => {
    const saved = localStorage.getItem('custom-foods');
    return saved ? JSON.parse(saved) : [];
  });

  const commonFoods: FoodItem[] = [
    // Proteins
    { id: '1', name: 'Chicken Breast', category: 'protein', calories: 165, protein: 31, carbs: 0, fat: 3.6 },
    { id: '2', name: 'Salmon', category: 'protein', calories: 208, protein: 22, carbs: 0, fat: 12 },
    { id: '3', name: 'Eggs', category: 'protein', calories: 155, protein: 13, carbs: 1.1, fat: 11 },
    { id: '4', name: 'Greek Yogurt', category: 'protein', calories: 59, protein: 10, carbs: 3.6, fat: 0.4 },
    { id: '5', name: 'Tofu', category: 'protein', calories: 76, protein: 8, carbs: 1.9, fat: 4.8 },
    
    // Carbohydrates
    { id: '6', name: 'Brown Rice', category: 'carbs', calories: 111, protein: 2.6, carbs: 23, fat: 0.9 },
    { id: '7', name: 'Oats', category: 'carbs', calories: 389, protein: 16.9, carbs: 66, fat: 6.9 },
    { id: '8', name: 'Sweet Potato', category: 'carbs', calories: 86, protein: 1.6, carbs: 20, fat: 0.1 },
    { id: '9', name: 'Quinoa', category: 'carbs', calories: 120, protein: 4.4, carbs: 22, fat: 1.9 },
    { id: '10', name: 'Whole Wheat Bread', category: 'carbs', calories: 247, protein: 13, carbs: 41, fat: 4.2 },
    
    // Vegetables
    { id: '11', name: 'Broccoli', category: 'vegetables', calories: 34, protein: 2.8, carbs: 7, fat: 0.4 },
    { id: '12', name: 'Spinach', category: 'vegetables', calories: 23, protein: 2.9, carbs: 3.6, fat: 0.4 },
    { id: '13', name: 'Carrots', category: 'vegetables', calories: 41, protein: 0.9, carbs: 10, fat: 0.2 },
    { id: '14', name: 'Bell Peppers', category: 'vegetables', calories: 31, protein: 1, carbs: 7, fat: 0.3 },
    { id: '15', name: 'Tomatoes', category: 'vegetables', calories: 18, protein: 0.9, carbs: 3.9, fat: 0.2 },
    
    // Fruits
    { id: '16', name: 'Banana', category: 'fruits', calories: 89, protein: 1.1, carbs: 23, fat: 0.3 },
    { id: '17', name: 'Apple', category: 'fruits', calories: 52, protein: 0.3, carbs: 14, fat: 0.2 },
    { id: '18', name: 'Berries', category: 'fruits', calories: 57, protein: 0.7, carbs: 14, fat: 0.3 },
    { id: '19', name: 'Orange', category: 'fruits', calories: 47, protein: 0.9, carbs: 12, fat: 0.1 },
    { id: '20', name: 'Avocado', category: 'fruits', calories: 160, protein: 2, carbs: 9, fat: 15 },
    
    // Fats
    { id: '21', name: 'Almonds', category: 'fats', calories: 579, protein: 21, carbs: 22, fat: 50 },
    { id: '22', name: 'Olive Oil', category: 'fats', calories: 884, protein: 0, carbs: 0, fat: 100 },
    { id: '23', name: 'Peanut Butter', category: 'fats', calories: 588, protein: 25, carbs: 20, fat: 50 },
    { id: '24', name: 'Walnuts', category: 'fats', calories: 654, protein: 15, carbs: 14, fat: 65 },
    
    // Dairy
    { id: '25', name: 'Milk', category: 'dairy', calories: 42, protein: 3.4, carbs: 5, fat: 1 },
    { id: '26', name: 'Cheese', category: 'dairy', calories: 113, protein: 7, carbs: 1, fat: 9 },
    { id: '27', name: 'Cottage Cheese', category: 'dairy', calories: 98, protein: 11, carbs: 3.4, fat: 4.3 },
    
    // Beverages
    { id: '28', name: 'Protein Shake', category: 'beverages', calories: 120, protein: 25, carbs: 3, fat: 1 },
    { id: '29', name: 'Green Tea', category: 'beverages', calories: 2, protein: 0, carbs: 0, fat: 0 },
    { id: '30', name: 'Coffee', category: 'beverages', calories: 2, protein: 0.3, carbs: 0, fat: 0 }
  ];

  // Form state
  const [entryForm, setEntryForm] = useState({
    food: '',
    quantity: '',
    unit: 'g',
    meal: 'breakfast' as const
  });

  const [customFoodForm, setCustomFoodForm] = useState({
    name: '',
    category: 'protein',
    calories: '',
    protein: '',
    carbs: '',
    fat: '',
    fiber: '',
    sugar: '',
    sodium: ''
  });

  // Save goals to localStorage
  useEffect(() => {
    localStorage.setItem('nutrition-goals', JSON.stringify(nutritionGoals));
  }, [nutritionGoals]);

  // Save custom foods to localStorage
  useEffect(() => {
    localStorage.setItem('custom-foods', JSON.stringify(customFoods));
  }, [customFoods]);

  // Update current date when selectedDate prop changes
  useEffect(() => {
    setCurrentDate(selectedDate);
  }, [selectedDate]);

  // Get today's entries and water
  const todayEntries = nutritionEntries.filter(entry => 
    isToday(new Date(entry.date))
  );

  const todayWater = waterEntries.filter(entry => 
    isToday(new Date(entry.date))
  ).reduce((total, entry) => total + entry.amount, 0);

  // Calculate daily totals
  const dailyTotals = todayEntries.reduce((totals, entry) => ({
    calories: totals.calories + entry.calories,
    protein: totals.protein + entry.protein,
    carbs: totals.carbs + entry.carbs,
    fat: totals.fat + entry.fat,
    fiber: totals.fiber + (entry.fiber || 0),
    sugar: totals.sugar + (entry.sugar || 0),
    sodium: totals.sodium + (entry.sodium || 0)
  }), {
    calories: 0,
    protein: 0,
    carbs: 0,
    fat: 0,
    fiber: 0,
    sugar: 0,
    sodium: 0
  });

  // Generate weekly nutrition data
  const weeklyData = Array.from({ length: 7 }, (_, i) => {
    const date = subDays(new Date(), 6 - i);
    const dayEntries = nutritionEntries.filter(entry => 
      format(new Date(entry.date), 'yyyy-MM-dd') === format(date, 'yyyy-MM-dd')
    );
    const dayWater = waterEntries.filter(entry => 
      format(new Date(entry.date), 'yyyy-MM-dd') === format(date, 'yyyy-MM-dd')
    ).reduce((total, entry) => total + entry.amount, 0);

    const dayTotals = dayEntries.reduce((totals, entry) => ({
      calories: totals.calories + entry.calories,
      protein: totals.protein + entry.protein,
      carbs: totals.carbs + entry.carbs,
      fat: totals.fat + entry.fat
    }), { calories: 0, protein: 0, carbs: 0, fat: 0 });

    return {
      date: format(date, 'MMM dd'),
      ...dayTotals,
      water: dayWater
    };
  });

  // All available foods
  const allFoods = [...commonFoods, ...customFoods];

  // Filter foods
  const filteredFoods = allFoods.filter(food => {
    const matchesSearch = food.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || food.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  // Food categories
  const categories = ['all', 'protein', 'carbs', 'vegetables', 'fruits', 'fats', 'dairy', 'beverages'];

  // Handle adding nutrition entry
  const handleAddEntry = (foodItem: FoodItem) => {
    const quantityNum = parseFloat(entryForm.quantity);
    if (!quantityNum || quantityNum <= 0) return;

    const multiplier = quantityNum / 100; // Convert to per 100g basis

    const newEntry: NutritionEntry = {
      id: Date.now().toString(),
      date: currentDate,
      meal: entryForm.meal,
      food: foodItem.name,
      quantity: quantityNum,
      unit: entryForm.unit,
      calories: Math.round(foodItem.calories * multiplier),
      protein: Math.round(foodItem.protein * multiplier * 10) / 10,
      carbs: Math.round(foodItem.carbs * multiplier * 10) / 10,
      fat: Math.round(foodItem.fat * multiplier * 10) / 10,
      fiber: foodItem.fiber ? Math.round(foodItem.fiber * multiplier * 10) / 10 : undefined,
      sugar: foodItem.sugar ? Math.round(foodItem.sugar * multiplier * 10) / 10 : undefined,
      sodium: foodItem.sodium ? Math.round(foodItem.sodium * multiplier * 10) / 10 : undefined
    };

    addNutritionEntry(newEntry);
    setEntryForm({ food: '', quantity: '', unit: 'g', meal: 'breakfast' });
    setIsAddingEntry(false);
  };

  // Handle adding water
  const handleAddWater = (amount: number) => {
    const newEntry: WaterEntry = {
      id: Date.now().toString(),
      date: currentDate,
      amount,
      time: new Date()
    };

    addWaterEntry(newEntry);
    setWaterAmount(250);
    setIsAddingWater(false);
  };

  // Handle adding custom food
  const handleAddCustomFood = () => {
    if (!customFoodForm.name || !customFoodForm.calories) return;

    const newFood: FoodItem = {
      id: Date.now().toString(),
      name: customFoodForm.name,
      category: customFoodForm.category,
      calories: parseFloat(customFoodForm.calories),
      protein: parseFloat(customFoodForm.protein) || 0,
      carbs: parseFloat(customFoodForm.carbs) || 0,
      fat: parseFloat(customFoodForm.fat) || 0,
      fiber: customFoodForm.fiber ? parseFloat(customFoodForm.fiber) : undefined,
      sugar: customFoodForm.sugar ? parseFloat(customFoodForm.sugar) : undefined,
      sodium: customFoodForm.sodium ? parseFloat(customFoodForm.sodium) : undefined,
      isCustom: true
    };

    const updatedFoods = [...customFoods, newFood];
    setCustomFoods(updatedFoods);
    setCustomFoodForm({
      name: '',
      category: 'protein',
      calories: '',
      protein: '',
      carbs: '',
      fat: '',
      fiber: '',
      sugar: '',
      sodium: ''
    });
    setIsAddingCustomFood(false);
  };

  // Handle deleting entry
  const handleDeleteEntry = (entryId: string) => {
    deleteNutritionEntry(entryId);
  };

  // Get meal icon
  const getMealIcon = (meal: string) => {
    switch (meal) {
      case 'breakfast': return Coffee;
      case 'lunch': return Utensils;
      case 'dinner': return Utensils;
      case 'snack': return Apple;
      default: return Utensils;
    }
  };

  // Get progress color
  const getProgressColor = (current: number, goal: number) => {
    const percentage = (current / goal) * 100;
    if (percentage >= 100) return 'bg-green-500';
    if (percentage >= 80) return 'bg-yellow-500';
    return 'bg-blue-500';
  };

  // Macro distribution data
  const macroData = [
    { name: 'Protein', value: dailyTotals.protein * 4, color: '#ef4444' },
    { name: 'Carbs', value: dailyTotals.carbs * 4, color: '#3b82f6' },
    { name: 'Fat', value: dailyTotals.fat * 9, color: '#f59e0b' }
  ];

  const chartColors = ['#ef4444', '#3b82f6', '#f59e0b', '#10b981', '#8b5cf6'];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Nutrition</h2>
          <p className="text-muted-foreground">
            Track your daily nutrition and hydration
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Dialog open={isAddingEntry} onOpenChange={setIsAddingEntry}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                Add Food
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Add Food Entry</DialogTitle>
                <DialogDescription>
                  Search for foods and add them to your daily log
                </DialogDescription>
              </DialogHeader>
              
              <div className="space-y-4">
                {/* Entry Form */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 p-4 bg-muted rounded-lg">
                  <div>
                    <Label htmlFor="meal">Meal</Label>
                    <Select value={entryForm.meal} onValueChange={(value: any) => setEntryForm(prev => ({ ...prev, meal: value }))}>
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
                    <Input
                      id="quantity"
                      type="number"
                      value={entryForm.quantity}
                      onChange={(e) => setEntryForm(prev => ({ ...prev, quantity: e.target.value }))}
                      placeholder="100"
                    />
                  </div>
                  <div>
                    <Label htmlFor="unit">Unit</Label>
                    <Select value={entryForm.unit} onValueChange={(value) => setEntryForm(prev => ({ ...prev, unit: value }))}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="g">grams</SelectItem>
                        <SelectItem value="oz">ounces</SelectItem>
                        <SelectItem value="cup">cups</SelectItem>
                        <SelectItem value="piece">pieces</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="flex items-end">
                    <Button 
                      onClick={() => setIsAddingCustomFood(true)}
                      variant="outline"
                      className="w-full"
                    >
                      <Plus className="h-4 w-4 mr-2" />
                      Custom Food
                    </Button>
                  </div>
                </div>

                {/* Search and Filter */}
                <div className="flex gap-4">
                  <div className="flex-1">
                    <div className="relative">
                      <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                      <Input
                        placeholder="Search foods..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="pl-10"
                      />
                    </div>
                  </div>
                  <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                    <SelectTrigger className="w-48">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {categories.map(category => (
                        <SelectItem key={category} value={category}>
                          {category.charAt(0).toUpperCase() + category.slice(1)}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Food List */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-h-96 overflow-y-auto">
                  {filteredFoods.map(food => (
                    <Card key={food.id} className="cursor-pointer hover:shadow-md transition-shadow">
                      <CardContent className="p-4">
                        <div className="flex items-center justify-between mb-2">
                          <h4 className="font-medium">{food.name}</h4>
                          <Badge variant="secondary">{food.category}</Badge>
                        </div>
                        <div className="grid grid-cols-4 gap-2 text-sm text-muted-foreground mb-3">
                          <div>
                            <div className="font-medium text-foreground">{food.calories}</div>
                            <div>cal</div>
                          </div>
                          <div>
                            <div className="font-medium text-foreground">{food.protein}g</div>
                            <div>protein</div>
                          </div>
                          <div>
                            <div className="font-medium text-foreground">{food.carbs}g</div>
                            <div>carbs</div>
                          </div>
                          <div>
                            <div className="font-medium text-foreground">{food.fat}g</div>
                            <div>fat</div>
                          </div>
                        </div>
                        <Button 
                          onClick={() => handleAddEntry(food)}
                          disabled={!entryForm.quantity}
                          className="w-full"
                          size="sm"
                        >
                          Add to {entryForm.meal}
                        </Button>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            </DialogContent>
          </Dialog>

          <Dialog open={isAddingWater} onOpenChange={setIsAddingWater}>
            <DialogTrigger asChild>
              <Button variant="outline">
                <Droplets className="h-4 w-4 mr-2" />
                Add Water
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Add Water</DialogTitle>
                <DialogDescription>
                  Log your water intake
                </DialogDescription>
              </DialogHeader>
              
              <div className="space-y-4">
                <div>
                  <Label htmlFor="water-amount">Amount (ml)</Label>
                  <Input
                    id="water-amount"
                    type="number"
                    value={waterAmount}
                    onChange={(e) => setWaterAmount(parseInt(e.target.value) || 0)}
                    placeholder="250"
                  />
                </div>
                
                <div className="grid grid-cols-2 gap-2">
                  {quickWaterAmounts.map(amount => (
                    <Button
                      key={amount}
                      variant="outline"
                      onClick={() => setWaterAmount(amount)}
                      className={waterAmount === amount ? 'bg-primary text-primary-foreground' : ''}
                    >
                      {amount}ml
                    </Button>
                  ))}
                </div>
              </div>

              <DialogFooter>
                <Button variant="outline" onClick={() => setIsAddingWater(false)}>
                  Cancel
                </Button>
                <Button onClick={() => handleAddWater(waterAmount)}>
                  Add Water
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Custom Food Dialog */}
      <Dialog open={isAddingCustomFood} onOpenChange={setIsAddingCustomFood}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add Custom Food</DialogTitle>
            <DialogDescription>
              Create a custom food item with nutritional information
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="food-name">Food Name</Label>
                <Input
                  id="food-name"
                  value={customFoodForm.name}
                  onChange={(e) => setCustomFoodForm(prev => ({ ...prev, name: e.target.value }))}
                  placeholder="Enter food name"
                />
              </div>
              <div>
                <Label htmlFor="food-category">Category</Label>
                <Select value={customFoodForm.category} onValueChange={(value) => setCustomFoodForm(prev => ({ ...prev, category: value }))}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.filter(cat => cat !== 'all').map(category => (
                      <SelectItem key={category} value={category}>
                        {category.charAt(0).toUpperCase() + category.slice(1)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="food-calories">Calories (per 100g)</Label>
                <Input
                  id="food-calories"
                  type="number"
                  value={customFoodForm.calories}
                  onChange={(e) => setCustomFoodForm(prev => ({ ...prev, calories: e.target.value }))}
                  placeholder="0"
                />
              </div>
              <div>
                <Label htmlFor="food-protein">Protein (g)</Label>
                <Input
                  id="food-protein"
                  type="number"
                  value={customFoodForm.protein}
                  onChange={(e) => setCustomFoodForm(prev => ({ ...prev, protein: e.target.value }))}
                  placeholder="0"
                />
              </div>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="food-carbs">Carbs (g)</Label>
                <Input
                  id="food-carbs"
                  type="number"
                  value={customFoodForm.carbs}
                  onChange={(e) => setCustomFoodForm(prev => ({ ...prev, carbs: e.target.value }))}
                  placeholder="0"
                />
              </div>
              <div>
                <Label htmlFor="food-fat">Fat (g)</Label>
                <Input
                  id="food-fat"
                  type="number"
                  value={customFoodForm.fat}
                  onChange={(e) => setCustomFoodForm(prev => ({ ...prev, fat: e.target.value }))}
                  placeholder="0"
                />
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsAddingCustomFood(false)}>
              Cancel
            </Button>
            <Button onClick={handleAddCustomFood}>
              Add Food
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Daily Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Calories */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <Flame className="h-4 w-4 text-orange-500" />
              Calories
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-2xl font-bold">{dailyTotals.calories}</span>
                <span className="text-sm text-muted-foreground">/ {nutritionGoals.calories}</span>
              </div>
              <Progress 
                value={(dailyTotals.calories / nutritionGoals.calories) * 100} 
                className="h-2"
              />
              <div className="text-xs text-muted-foreground">
                {nutritionGoals.calories - dailyTotals.calories > 0 
                  ? `${nutritionGoals.calories - dailyTotals.calories} remaining`
                  : `${dailyTotals.calories - nutritionGoals.calories} over goal`
                }
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Protein */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <Zap className="h-4 w-4 text-red-500" />
              Protein
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-2xl font-bold">{dailyTotals.protein}g</span>
                <span className="text-sm text-muted-foreground">/ {nutritionGoals.protein}g</span>
              </div>
              <Progress 
                value={(dailyTotals.protein / nutritionGoals.protein) * 100} 
                className="h-2"
              />
              <div className="text-xs text-muted-foreground">
                {nutritionGoals.protein - dailyTotals.protein > 0 
                  ? `${Math.round(nutritionGoals.protein - dailyTotals.protein)}g remaining`
                  : `${Math.round(dailyTotals.protein - nutritionGoals.protein)}g over goal`
                }
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Carbs */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <Activity className="h-4 w-4 text-blue-500" />
              Carbs
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-2xl font-bold">{dailyTotals.carbs}g</span>
                <span className="text-sm text-muted-foreground">/ {nutritionGoals.carbs}g</span>
              </div>
              <Progress 
                value={(dailyTotals.carbs / nutritionGoals.carbs) * 100} 
                className="h-2"
              />
              <div className="text-xs text-muted-foreground">
                {nutritionGoals.carbs - dailyTotals.carbs > 0 
                  ? `${Math.round(nutritionGoals.carbs - dailyTotals.carbs)}g remaining`
                  : `${Math.round(dailyTotals.carbs - nutritionGoals.carbs)}g over goal`
                }
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Water */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <Droplets className="h-4 w-4 text-blue-500" />
              Water
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-2xl font-bold">{todayWater}ml</span>
                <span className="text-sm text-muted-foreground">/ {nutritionGoals.water}ml</span>
              </div>
              <Progress 
                value={(todayWater / nutritionGoals.water) * 100} 
                className="h-2"
              />
              <div className="text-xs text-muted-foreground">
                {nutritionGoals.water - todayWater > 0 
                  ? `${nutritionGoals.water - todayWater}ml remaining`
                  : 'Goal reached!'
                }
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Food Log */}
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="h-5 w-5" />
                Today's Food Log
              </CardTitle>
              <CardDescription>
                {format(currentDate, 'EEEE, MMMM d, yyyy')}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Tabs defaultValue="all" className="w-full">
                <TabsList className="grid w-full grid-cols-5">
                  <TabsTrigger value="all">All</TabsTrigger>
                  <TabsTrigger value="breakfast">Breakfast</TabsTrigger>
                  <TabsTrigger value="lunch">Lunch</TabsTrigger>
                  <TabsTrigger value="dinner">Dinner</TabsTrigger>
                  <TabsTrigger value="snack">Snacks</TabsTrigger>
                </TabsList>
                
                {['all', 'breakfast', 'lunch', 'dinner', 'snack'].map(meal => (
                  <TabsContent key={meal} value={meal} className="space-y-4">
                    {todayEntries
                      .filter(entry => meal === 'all' || entry.meal === meal)
                      .map(entry => {
                        const MealIcon = getMealIcon(entry.meal);
                        return (
                          <div key={entry.id} className="flex items-center justify-between p-4 border rounded-lg">
                            <div className="flex items-center gap-3">
                              <MealIcon className="h-5 w-5 text-muted-foreground" />
                              <div>
                                <div className="font-medium">{entry.food}</div>
                                <div className="text-sm text-muted-foreground">
                                  {entry.quantity}{entry.unit} • {entry.meal}
                                </div>
                              </div>
                            </div>
                            <div className="flex items-center gap-4">
                              <div className="text-right">
                                <div className="font-medium">{entry.calories} cal</div>
                                <div className="text-sm text-muted-foreground">
                                  P: {entry.protein}g • C: {entry.carbs}g • F: {entry.fat}g
                                </div>
                              </div>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleDeleteEntry(entry.id)}
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                          </div>
                        );
                      })}
                    
                    {todayEntries.filter(entry => meal === 'all' || entry.meal === meal).length === 0 && (
                      <div className="text-center py-8 text-muted-foreground">
                        No entries for {meal === 'all' ? 'today' : meal}
                      </div>
                    )}
                  </TabsContent>
                ))}
              </Tabs>
            </CardContent>
          </Card>

          {/* Weekly Progress */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="h-5 w-5" />
                Weekly Progress
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={weeklyData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="calories" fill="#ef4444" name="Calories" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Macro Distribution */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Target className="h-5 w-5" />
                Macro Distribution
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-48">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={macroData}
                      cx="50%"
                      cy="50%"
                      innerRadius={40}
                      outerRadius={80}
                      dataKey="value"
                    >
                      {macroData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(value: number) => [`${Math.round(value)} cal`, '']} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="space-y-2 mt-4">
                {macroData.map((macro, index) => (
                  <div key={macro.name} className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div 
                        className="w-3 h-3 rounded-full" 
                        style={{ backgroundColor: macro.color }}
                      />
                      <span className="text-sm">{macro.name}</span>
                    </div>
                    <span className="text-sm font-medium">{Math.round(macro.value)} cal</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Quick Stats */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5" />
                Quick Stats
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Fat</span>
                <span className="font-medium">{dailyTotals.fat}g / {nutritionGoals.fat}g</span>
              </div>
              <Progress value={(dailyTotals.fat / nutritionGoals.fat) * 100} className="h-2" />
              
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Fiber</span>
                <span className="font-medium">{dailyTotals.fiber}g / {nutritionGoals.fiber}g</span>
              </div>
              <Progress value={(dailyTotals.fiber / nutritionGoals.fiber) * 100} className="h-2" />
              
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Sugar</span>
                <span className="font-medium">{dailyTotals.sugar}g</span>
              </div>
              
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Sodium</span>
                <span className="font-medium">{dailyTotals.sodium}mg</span>
              </div>
            </CardContent>
          </Card>

          {/* Water Intake */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Droplets className="h-5 w-5" />
                Water Intake
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="text-center">
                  <div className="text-3xl font-bold text-blue-500">{todayWater}ml</div>
                  <div className="text-sm text-muted-foreground">
                    {Math.round((todayWater / nutritionGoals.water) * 100)}% of daily goal
                  </div>
                </div>
                
                <Progress value={(todayWater / nutritionGoals.water) * 100} className="h-3" />
                
                <div className="grid grid-cols-2 gap-2">
                  {quickWaterAmounts.map(amount => (
                    <Button
                      key={amount}
                      variant="outline"
                      size="sm"
                      onClick={() => handleAddWater(amount)}
                    >
                      +{amount}ml
                    </Button>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
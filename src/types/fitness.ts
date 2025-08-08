// Core fitness tracking types and interfaces

// User Profile Types
export interface UserProfile {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  dateOfBirth?: string;
  gender?: 'male' | 'female' | 'other';
  height?: number; // in cm
  weight?: number; // in kg
  activityLevel: ActivityLevel;
  fitnessGoal: FitnessGoal;
  preferences: UserPreferences;
  createdAt: string;
  updatedAt: string;
}

export type ActivityLevel = 'sedentary' | 'lightly_active' | 'moderately_active' | 'very_active' | 'extremely_active';
export type FitnessGoal = 'lose_weight' | 'maintain_weight' | 'gain_weight' | 'build_muscle' | 'improve_endurance' | 'general_fitness';

export interface UserPreferences {
  units: 'metric' | 'imperial';
  theme: 'light' | 'dark' | 'system';
  notifications: NotificationSettings;
  privacy: PrivacySettings;
}

export interface NotificationSettings {
  workoutReminders: boolean;
  goalAchievements: boolean;
  weeklyProgress: boolean;
  nutritionReminders: boolean;
}

export interface PrivacySettings {
  profileVisibility: 'public' | 'friends' | 'private';
  shareWorkouts: boolean;
  shareProgress: boolean;
}

// Exercise Types
export interface Exercise {
  id: string;
  name: string;
  description: string;
  instructions: string[];
  category: ExerciseCategory;
  muscleGroups: MuscleGroup[];
  equipment: Equipment[];
  difficulty: Difficulty;
  imageUrl?: string;
  videoUrl?: string;
  tips?: string[];
  variations?: string[];
  isFavorite?: boolean;
  isCustom?: boolean;
  createdBy?: string;
  createdAt: string;
  updatedAt: string;
}

export type ExerciseCategory = 
  | 'strength'
  | 'cardio'
  | 'flexibility'
  | 'balance'
  | 'sports'
  | 'functional'
  | 'rehabilitation'
  | 'warm_up'
  | 'cool_down';

export type MuscleGroup = 
  | 'chest'
  | 'back'
  | 'shoulders'
  | 'biceps'
  | 'triceps'
  | 'forearms'
  | 'abs'
  | 'obliques'
  | 'lower_back'
  | 'glutes'
  | 'quadriceps'
  | 'hamstrings'
  | 'calves'
  | 'full_body'
  | 'core'
  | 'upper_body'
  | 'lower_body';

export type Equipment = 
  | 'bodyweight'
  | 'dumbbells'
  | 'barbell'
  | 'kettlebell'
  | 'resistance_bands'
  | 'pull_up_bar'
  | 'bench'
  | 'cable_machine'
  | 'smith_machine'
  | 'treadmill'
  | 'stationary_bike'
  | 'rowing_machine'
  | 'elliptical'
  | 'medicine_ball'
  | 'foam_roller'
  | 'yoga_mat'
  | 'suspension_trainer'
  | 'battle_ropes'
  | 'plyo_box'
  | 'stability_ball';

export type Difficulty = 'beginner' | 'intermediate' | 'advanced' | 'expert';

// Workout Types
export interface Workout {
  id: string;
  name: string;
  description?: string;
  date: string;
  startTime?: string;
  endTime?: string;
  duration?: number; // in seconds
  exercises: WorkoutExercise[];
  notes?: string;
  tags?: string[];
  isTemplate?: boolean;
  templateId?: string;
  status: WorkoutStatus;
  caloriesBurned?: number;
  totalVolume?: number; // total weight lifted
  averageHeartRate?: number;
  maxHeartRate?: number;
  restTime?: number; // total rest time in seconds
  createdAt: string;
  updatedAt: string;
}

export type WorkoutStatus = 'planned' | 'in_progress' | 'paused' | 'completed' | 'cancelled';

export interface WorkoutExercise {
  id: string;
  exerciseId: string;
  exercise: Exercise;
  sets: WorkoutSet[];
  notes?: string;
  restTime?: number; // rest time between sets in seconds
  order: number;
  isCompleted?: boolean;
  personalRecord?: boolean;
}

export interface WorkoutSet {
  id: string;
  setNumber: number;
  reps?: number;
  weight?: number; // in kg
  duration?: number; // in seconds for time-based exercises
  distance?: number; // in meters for distance-based exercises
  restTime?: number; // rest time after this set in seconds
  isCompleted: boolean;
  isWarmup?: boolean;
  isDropSet?: boolean;
  rpe?: number; // Rate of Perceived Exertion (1-10)
  notes?: string;
}

// Workout Template Types
export interface WorkoutTemplate {
  id: string;
  name: string;
  description?: string;
  exercises: TemplateExercise[];
  tags?: string[];
  difficulty: Difficulty;
  estimatedDuration?: number; // in minutes
  targetMuscleGroups: MuscleGroup[];
  equipment: Equipment[];
  isPublic?: boolean;
  createdBy?: string;
  usageCount?: number;
  rating?: number;
  createdAt: string;
  updatedAt: string;
}

export interface TemplateExercise {
  id: string;
  exerciseId: string;
  exercise: Exercise;
  sets: TemplateSet[];
  restTime?: number;
  order: number;
  notes?: string;
}

export interface TemplateSet {
  id: string;
  setNumber: number;
  targetReps?: number;
  targetWeight?: number;
  targetDuration?: number;
  targetDistance?: number;
  isWarmup?: boolean;
  notes?: string;
}

// Nutrition Types
export interface NutritionEntry {
  id: string;
  date: string;
  meal: MealType;
  foodId: string;
  food: FoodItem;
  quantity: number; // in grams or ml
  servingSize?: number;
  servingUnit?: string;
  calories: number;
  macros: Macronutrients;
  micronutrients?: Micronutrients;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export type MealType = 'breakfast' | 'lunch' | 'dinner' | 'snack' | 'pre_workout' | 'post_workout';

export interface FoodItem {
  id: string;
  name: string;
  brand?: string;
  category: FoodCategory;
  barcode?: string;
  servingSize: number; // default serving size in grams
  servingUnit: string; // 'g', 'ml', 'piece', 'cup', etc.
  caloriesPerServing: number;
  macrosPerServing: Macronutrients;
  micronutrientsPerServing?: Micronutrients;
  isCustom?: boolean;
  isVerified?: boolean;
  createdBy?: string;
  createdAt: string;
  updatedAt: string;
}

export type FoodCategory = 
  | 'fruits'
  | 'vegetables'
  | 'grains'
  | 'protein'
  | 'dairy'
  | 'fats'
  | 'beverages'
  | 'snacks'
  | 'supplements'
  | 'condiments'
  | 'prepared_foods'
  | 'fast_food'
  | 'desserts'
  | 'alcohol';

export interface Macronutrients {
  protein: number; // in grams
  carbohydrates: number; // in grams
  fat: number; // in grams
  fiber?: number; // in grams
  sugar?: number; // in grams
  sodium?: number; // in mg
}

export interface Micronutrients {
  vitaminA?: number; // in mcg
  vitaminC?: number; // in mg
  vitaminD?: number; // in mcg
  vitaminE?: number; // in mg
  vitaminK?: number; // in mcg
  thiamine?: number; // in mg
  riboflavin?: number; // in mg
  niacin?: number; // in mg
  vitaminB6?: number; // in mg
  folate?: number; // in mcg
  vitaminB12?: number; // in mcg
  calcium?: number; // in mg
  iron?: number; // in mg
  magnesium?: number; // in mg
  phosphorus?: number; // in mg
  potassium?: number; // in mg
  zinc?: number; // in mg
}

export interface NutritionGoals {
  calories: number;
  protein: number; // in grams
  carbohydrates: number; // in grams
  fat: number; // in grams
  fiber?: number; // in grams
  sodium?: number; // in mg
  water?: number; // in ml
}

export interface WaterEntry {
  id: string;
  date: string;
  amount: number; // in ml
  time: string;
  source?: 'water' | 'tea' | 'coffee' | 'juice' | 'sports_drink' | 'other';
  notes?: string;
  createdAt: string;
}

// Goal Types
export interface Goal {
  id: string;
  title: string;
  description?: string;
  category: GoalCategory;
  type: GoalType;
  target: number;
  current: number;
  unit: string;
  deadline?: string;
  priority: Priority;
  status: GoalStatus;
  milestones?: Milestone[];
  rewards?: string[];
  notes?: string;
  createdAt: string;
  updatedAt: string;
  completedAt?: string;
}

export type GoalCategory = 
  | 'weight'
  | 'strength'
  | 'endurance'
  | 'flexibility'
  | 'body_composition'
  | 'nutrition'
  | 'habits'
  | 'performance'
  | 'health_metrics';

export type GoalType = 'increase' | 'decrease' | 'maintain' | 'achieve';
export type Priority = 'low' | 'medium' | 'high' | 'critical';
export type GoalStatus = 'active' | 'paused' | 'completed' | 'cancelled' | 'overdue';

export interface Milestone {
  id: string;
  title: string;
  target: number;
  isCompleted: boolean;
  completedAt?: string;
  reward?: string;
}

// Progress Tracking Types
export interface ProgressEntry {
  id: string;
  date: string;
  type: ProgressType;
  value: number;
  unit: string;
  notes?: string;
  photoUrl?: string;
  createdAt: string;
}

export type ProgressType = 
  | 'weight'
  | 'body_fat'
  | 'muscle_mass'
  | 'measurements'
  | 'strength'
  | 'endurance'
  | 'flexibility'
  | 'resting_heart_rate'
  | 'blood_pressure'
  | 'sleep_quality'
  | 'energy_level'
  | 'mood';

export interface BodyMeasurements {
  id: string;
  date: string;
  weight?: number; // in kg
  bodyFat?: number; // percentage
  muscleMass?: number; // in kg
  chest?: number; // in cm
  waist?: number; // in cm
  hips?: number; // in cm
  thighs?: number; // in cm
  arms?: number; // in cm
  neck?: number; // in cm
  shoulders?: number; // in cm
  forearms?: number; // in cm
  calves?: number; // in cm
  notes?: string;
  createdAt: string;
}

// Achievement Types
export interface Achievement {
  id: string;
  title: string;
  description: string;
  category: AchievementCategory;
  icon: string;
  rarity: AchievementRarity;
  points: number;
  requirements: AchievementRequirement[];
  isUnlocked: boolean;
  unlockedAt?: string;
  progress?: number; // percentage
}

export type AchievementCategory = 
  | 'workouts'
  | 'strength'
  | 'endurance'
  | 'consistency'
  | 'goals'
  | 'nutrition'
  | 'social'
  | 'milestones';

export type AchievementRarity = 'common' | 'uncommon' | 'rare' | 'epic' | 'legendary';

export interface AchievementRequirement {
  type: string;
  value: number;
  unit?: string;
  timeframe?: string;
}

// Settings Types
export interface AppSettings {
  units: 'metric' | 'imperial';
  theme: 'light' | 'dark' | 'system';
  language: string;
  timezone: string;
  notifications: NotificationSettings;
  privacy: PrivacySettings;
  backup: BackupSettings;
  display: DisplaySettings;
}

export interface BackupSettings {
  autoBackup: boolean;
  backupFrequency: 'daily' | 'weekly' | 'monthly';
  cloudSync: boolean;
  lastBackup?: string;
}

export interface DisplaySettings {
  compactMode: boolean;
  showTips: boolean;
  animationsEnabled: boolean;
  chartType: 'line' | 'bar' | 'area';
  defaultView: 'dashboard' | 'workouts' | 'progress';
}

// API Response Types
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
  timestamp: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  hasNext: boolean;
  hasPrev: boolean;
}

// Filter and Search Types
export interface WorkoutFilters {
  dateRange?: {
    start: string;
    end: string;
  };
  status?: WorkoutStatus[];
  tags?: string[];
  duration?: {
    min?: number;
    max?: number;
  };
  muscleGroups?: MuscleGroup[];
  equipment?: Equipment[];
}

export interface ExerciseFilters {
  category?: ExerciseCategory[];
  muscleGroups?: MuscleGroup[];
  equipment?: Equipment[];
  difficulty?: Difficulty[];
  favorites?: boolean;
  custom?: boolean;
}

export interface NutritionFilters {
  dateRange?: {
    start: string;
    end: string;
  };
  meals?: MealType[];
  categories?: FoodCategory[];
  calories?: {
    min?: number;
    max?: number;
  };
}

// Chart and Analytics Types
export interface ChartData {
  date: string;
  value: number;
  label?: string;
  color?: string;
}

export interface WorkoutStats {
  totalWorkouts: number;
  totalDuration: number; // in seconds
  averageDuration: number; // in seconds
  totalVolume: number; // total weight lifted
  averageVolume: number;
  caloriesBurned: number;
  averageCalories: number;
  workoutsThisWeek: number;
  workoutsThisMonth: number;
  longestStreak: number;
  currentStreak: number;
}

export interface ExerciseStats {
  totalSessions: number;
  totalSets: number;
  totalReps: number;
  totalVolume: number;
  maxWeight: number;
  averageWeight: number;
  lastPerformed?: string;
  personalRecords: PersonalRecord[];
  progressTrend: 'improving' | 'stable' | 'declining';
}

export interface PersonalRecord {
  id: string;
  exerciseId: string;
  type: 'max_weight' | 'max_reps' | 'max_volume' | 'best_time' | 'longest_distance';
  value: number;
  unit: string;
  date: string;
  workoutId: string;
  notes?: string;
}

// Export utility types
export type DeepPartial<T> = {
  [P in keyof T]?: T[P] extends object ? DeepPartial<T[P]> : T[P];
};

export type Optional<T, K extends keyof T> = Omit<T, K> & Partial<Pick<T, K>>;

export type RequiredFields<T, K extends keyof T> = T & Required<Pick<T, K>>;

// Form types for creating/editing
export type CreateWorkoutData = Optional<Workout, 'id' | 'createdAt' | 'updatedAt' | 'status'>;
export type UpdateWorkoutData = Partial<Omit<Workout, 'id' | 'createdAt'>>;

export type CreateExerciseData = Optional<Exercise, 'id' | 'createdAt' | 'updatedAt' | 'isFavorite' | 'isCustom'>;
export type UpdateExerciseData = Partial<Omit<Exercise, 'id' | 'createdAt'>>;

export type CreateNutritionEntryData = Optional<NutritionEntry, 'id' | 'createdAt' | 'updatedAt'>;
export type UpdateNutritionEntryData = Partial<Omit<NutritionEntry, 'id' | 'createdAt'>>;

export type CreateGoalData = Optional<Goal, 'id' | 'createdAt' | 'updatedAt' | 'status' | 'current'>;
export type UpdateGoalData = Partial<Omit<Goal, 'id' | 'createdAt'>>;

// Event types for real-time updates
export interface WorkoutEvent {
  type: 'workout_started' | 'workout_paused' | 'workout_resumed' | 'workout_completed' | 'exercise_completed' | 'set_completed';
  workoutId: string;
  data?: any;
  timestamp: string;
}

export interface ProgressEvent {
  type: 'goal_achieved' | 'milestone_reached' | 'personal_record' | 'achievement_unlocked';
  data: any;
  timestamp: string;
}

// Storage and sync types
export interface SyncStatus {
  lastSync?: string;
  pendingChanges: number;
  isOnline: boolean;
  isSyncing: boolean;
  conflicts: SyncConflict[];
}

export interface SyncConflict {
  id: string;
  type: string;
  localData: any;
  remoteData: any;
  timestamp: string;
}

// Component prop types
export interface BaseComponentProps {
  className?: string;
  children?: React.ReactNode;
}

export interface WorkoutComponentProps extends BaseComponentProps {
  workout?: Workout;
  onWorkoutChange?: (workout: Workout) => void;
  onWorkoutComplete?: (workout: Workout) => void;
}

export interface ExerciseComponentProps extends BaseComponentProps {
  exercise?: Exercise;
  onExerciseSelect?: (exercise: Exercise) => void;
  onExerciseChange?: (exercise: Exercise) => void;
  selectable?: boolean;
  showStats?: boolean;
}

export interface NutritionComponentProps extends BaseComponentProps {
  date?: string;
  onEntryAdd?: (entry: NutritionEntry) => void;
  onEntryUpdate?: (entry: NutritionEntry) => void;
  onEntryDelete?: (entryId: string) => void;
}

export interface ProgressComponentProps extends BaseComponentProps {
  timeRange?: 'week' | 'month' | 'quarter' | 'year';
  metrics?: string[];
  onTimeRangeChange?: (range: string) => void;
}
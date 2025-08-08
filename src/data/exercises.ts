import { Exercise, ExerciseCategory, MuscleGroup, Equipment, Difficulty } from '@/types/fitness';

/**
 * Comprehensive exercise database with detailed information for each exercise
 * Includes categories, muscle groups, equipment requirements, and instructions
 */
export const exercises: Exercise[] = [
  // CHEST EXERCISES
  {
    id: 'chest-1',
    name: 'Barbell Bench Press',
    category: 'chest',
    primaryMuscles: ['chest'],
    secondaryMuscles: ['shoulders', 'triceps'],
    equipment: 'barbell',
    difficulty: 'intermediate',
    instructions: [
      'Lie flat on bench with feet firmly on the ground',
      'Grip barbell with hands slightly wider than shoulder-width',
      'Lower bar to chest with control, touching lightly',
      'Press bar up explosively, extending arms fully',
      'Keep core tight and maintain natural arch in back'
    ],
    tips: [
      'Keep shoulder blades retracted throughout movement',
      'Maintain consistent bar path',
      'Use spotter for heavy weights'
    ],
    isCompound: true,
    isFavorite: false,
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date('2024-01-01')
  },
  {
    id: 'chest-2',
    name: 'Dumbbell Bench Press',
    category: 'chest',
    primaryMuscles: ['chest'],
    secondaryMuscles: ['shoulders', 'triceps'],
    equipment: 'dumbbells',
    difficulty: 'intermediate',
    instructions: [
      'Lie on bench holding dumbbells at chest level',
      'Press dumbbells up and slightly inward',
      'Lower with control to chest level',
      'Maintain stable core throughout movement'
    ],
    tips: [
      'Allow greater range of motion than barbell',
      'Keep wrists straight and strong',
      'Control the weight on the way down'
    ],
    isCompound: true,
    isFavorite: false,
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date('2024-01-01')
  },
  {
    id: 'chest-3',
    name: 'Push-ups',
    category: 'chest',
    primaryMuscles: ['chest'],
    secondaryMuscles: ['shoulders', 'triceps', 'core'],
    equipment: 'bodyweight',
    difficulty: 'beginner',
    instructions: [
      'Start in plank position with hands under shoulders',
      'Lower body until chest nearly touches ground',
      'Push back up to starting position',
      'Keep body in straight line throughout'
    ],
    tips: [
      'Engage core to prevent sagging hips',
      'Full range of motion for best results',
      'Modify on knees if needed'
    ],
    isCompound: true,
    isFavorite: true,
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date('2024-01-01')
  },
  {
    id: 'chest-4',
    name: 'Incline Dumbbell Press',
    category: 'chest',
    primaryMuscles: ['chest'],
    secondaryMuscles: ['shoulders', 'triceps'],
    equipment: 'dumbbells',
    difficulty: 'intermediate',
    instructions: [
      'Set bench to 30-45 degree incline',
      'Hold dumbbells at upper chest level',
      'Press up and slightly inward',
      'Lower with control to starting position'
    ],
    tips: [
      'Focus on upper chest activation',
      'Keep core engaged',
      'Use full range of motion'
    ],
    isCompound: true,
    isFavorite: false,
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date('2024-01-01')
  },
  {
    id: 'chest-5',
    name: 'Dumbbell Flyes',
    category: 'chest',
    primaryMuscles: ['chest'],
    secondaryMuscles: ['shoulders'],
    equipment: 'dumbbells',
    difficulty: 'intermediate',
    instructions: [
      'Lie on bench with dumbbells extended above chest',
      'Lower weights in wide arc with slight bend in elbows',
      'Feel stretch in chest at bottom',
      'Bring weights back together above chest'
    ],
    tips: [
      'Maintain slight bend in elbows throughout',
      'Focus on chest stretch and contraction',
      'Use lighter weight than pressing movements'
    ],
    isCompound: false,
    isFavorite: false,
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date('2024-01-01')
  },

  // BACK EXERCISES
  {
    id: 'back-1',
    name: 'Deadlift',
    category: 'back',
    primaryMuscles: ['back', 'glutes'],
    secondaryMuscles: ['hamstrings', 'traps', 'core'],
    equipment: 'barbell',
    difficulty: 'advanced',
    instructions: [
      'Stand with feet hip-width apart, bar over mid-foot',
      'Bend at hips and knees to grip bar',
      'Keep chest up and back straight',
      'Drive through heels to stand up',
      'Lower bar with control to starting position'
    ],
    tips: [
      'Keep bar close to body throughout movement',
      'Engage lats to protect lower back',
      'Master form before adding weight'
    ],
    isCompound: true,
    isFavorite: true,
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date('2024-01-01')
  },
  {
    id: 'back-2',
    name: 'Pull-ups',
    category: 'back',
    primaryMuscles: ['back'],
    secondaryMuscles: ['biceps', 'shoulders'],
    equipment: 'bodyweight',
    difficulty: 'intermediate',
    instructions: [
      'Hang from bar with overhand grip',
      'Pull body up until chin clears bar',
      'Lower with control to full arm extension',
      'Maintain tight core throughout'
    ],
    tips: [
      'Focus on pulling with back muscles',
      'Avoid swinging or kipping',
      'Use assistance if needed to build strength'
    ],
    isCompound: true,
    isFavorite: true,
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date('2024-01-01')
  },
  {
    id: 'back-3',
    name: 'Bent-over Barbell Row',
    category: 'back',
    primaryMuscles: ['back'],
    secondaryMuscles: ['biceps', 'shoulders'],
    equipment: 'barbell',
    difficulty: 'intermediate',
    instructions: [
      'Stand with feet hip-width apart holding barbell',
      'Hinge at hips to lean forward 45 degrees',
      'Pull bar to lower chest/upper abdomen',
      'Squeeze shoulder blades together',
      'Lower with control'
    ],
    tips: [
      'Keep core tight to protect lower back',
      'Pull with elbows close to body',
      'Focus on squeezing back muscles'
    ],
    isCompound: true,
    isFavorite: false,
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date('2024-01-01')
  },
  {
    id: 'back-4',
    name: 'Lat Pulldown',
    category: 'back',
    primaryMuscles: ['back'],
    secondaryMuscles: ['biceps', 'shoulders'],
    equipment: 'cable',
    difficulty: 'beginner',
    instructions: [
      'Sit at lat pulldown machine with wide grip',
      'Pull bar down to upper chest',
      'Squeeze shoulder blades together',
      'Control the weight back to starting position'
    ],
    tips: [
      'Lean back slightly for better angle',
      'Focus on pulling with back, not arms',
      'Full range of motion for best results'
    ],
    isCompound: true,
    isFavorite: false,
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date('2024-01-01')
  },
  {
    id: 'back-5',
    name: 'Dumbbell Row',
    category: 'back',
    primaryMuscles: ['back'],
    secondaryMuscles: ['biceps', 'shoulders'],
    equipment: 'dumbbells',
    difficulty: 'beginner',
    instructions: [
      'Place one knee and hand on bench for support',
      'Hold dumbbell in opposite hand',
      'Pull weight to hip, squeezing back muscles',
      'Lower with control'
    ],
    tips: [
      'Keep torso parallel to ground',
      'Pull elbow back, not out to side',
      'Focus on back muscle contraction'
    ],
    isCompound: false,
    isFavorite: false,
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date('2024-01-01')
  },

  // LEGS EXERCISES
  {
    id: 'legs-1',
    name: 'Squat',
    category: 'legs',
    primaryMuscles: ['quadriceps', 'glutes'],
    secondaryMuscles: ['hamstrings', 'calves', 'core'],
    equipment: 'barbell',
    difficulty: 'intermediate',
    instructions: [
      'Stand with feet shoulder-width apart',
      'Lower body by bending knees and hips',
      'Keep chest up and knees tracking over toes',
      'Descend until thighs parallel to ground',
      'Drive through heels to return to standing'
    ],
    tips: [
      'Keep weight on heels and mid-foot',
      'Maintain neutral spine throughout',
      'Go as deep as mobility allows'
    ],
    isCompound: true,
    isFavorite: true,
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date('2024-01-01')
  },
  {
    id: 'legs-2',
    name: 'Romanian Deadlift',
    category: 'legs',
    primaryMuscles: ['hamstrings', 'glutes'],
    secondaryMuscles: ['back', 'core'],
    equipment: 'barbell',
    difficulty: 'intermediate',
    instructions: [
      'Stand holding barbell with overhand grip',
      'Keep knees slightly bent throughout',
      'Hinge at hips, lowering bar along legs',
      'Feel stretch in hamstrings',
      'Drive hips forward to return to standing'
    ],
    tips: [
      'Keep bar close to legs throughout',
      'Focus on hip hinge movement',
      'Maintain neutral spine'
    ],
    isCompound: true,
    isFavorite: false,
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date('2024-01-01')
  },
  {
    id: 'legs-3',
    name: 'Lunges',
    category: 'legs',
    primaryMuscles: ['quadriceps', 'glutes'],
    secondaryMuscles: ['hamstrings', 'calves'],
    equipment: 'bodyweight',
    difficulty: 'beginner',
    instructions: [
      'Step forward into lunge position',
      'Lower back knee toward ground',
      'Keep front knee over ankle',
      'Push through front heel to return',
      'Alternate legs or complete one side first'
    ],
    tips: [
      'Keep torso upright throughout',
      'Take large enough step forward',
      'Control the descent'
    ],
    isCompound: true,
    isFavorite: false,
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date('2024-01-01')
  },
  {
    id: 'legs-4',
    name: 'Leg Press',
    category: 'legs',
    primaryMuscles: ['quadriceps', 'glutes'],
    secondaryMuscles: ['hamstrings'],
    equipment: 'machine',
    difficulty: 'beginner',
    instructions: [
      'Sit in leg press machine with feet on platform',
      'Lower weight by bending knees to 90 degrees',
      'Press through heels to extend legs',
      'Control the weight throughout movement'
    ],
    tips: [
      'Keep knees aligned with toes',
      'Use full range of motion',
      'Maintain contact with back pad'
    ],
    isCompound: true,
    isFavorite: false,
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date('2024-01-01')
  },
  {
    id: 'legs-5',
    name: 'Calf Raises',
    category: 'legs',
    primaryMuscles: ['calves'],
    secondaryMuscles: [],
    equipment: 'bodyweight',
    difficulty: 'beginner',
    instructions: [
      'Stand with balls of feet on elevated surface',
      'Lower heels below platform level',
      'Rise up onto toes as high as possible',
      'Hold briefly at top, then lower slowly'
    ],
    tips: [
      'Use full range of motion',
      'Control both up and down phases',
      'Add weight for increased difficulty'
    ],
    isCompound: false,
    isFavorite: false,
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date('2024-01-01')
  },

  // SHOULDERS EXERCISES
  {
    id: 'shoulders-1',
    name: 'Overhead Press',
    category: 'shoulders',
    primaryMuscles: ['shoulders'],
    secondaryMuscles: ['triceps', 'core'],
    equipment: 'barbell',
    difficulty: 'intermediate',
    instructions: [
      'Stand with feet hip-width apart',
      'Hold barbell at shoulder level',
      'Press weight straight overhead',
      'Lower with control to starting position'
    ],
    tips: [
      'Keep core tight throughout',
      'Press in straight line overhead',
      'Avoid arching back excessively'
    ],
    isCompound: true,
    isFavorite: false,
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date('2024-01-01')
  },
  {
    id: 'shoulders-2',
    name: 'Dumbbell Shoulder Press',
    category: 'shoulders',
    primaryMuscles: ['shoulders'],
    secondaryMuscles: ['triceps'],
    equipment: 'dumbbells',
    difficulty: 'beginner',
    instructions: [
      'Sit or stand with dumbbells at shoulder level',
      'Press weights overhead until arms extended',
      'Lower with control to starting position',
      'Keep core engaged throughout'
    ],
    tips: [
      'Maintain neutral wrist position',
      'Press up and slightly inward',
      'Control the eccentric portion'
    ],
    isCompound: true,
    isFavorite: false,
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date('2024-01-01')
  },
  {
    id: 'shoulders-3',
    name: 'Lateral Raises',
    category: 'shoulders',
    primaryMuscles: ['shoulders'],
    secondaryMuscles: [],
    equipment: 'dumbbells',
    difficulty: 'beginner',
    instructions: [
      'Stand with dumbbells at sides',
      'Raise weights out to sides until parallel to ground',
      'Hold briefly at top',
      'Lower with control'
    ],
    tips: [
      'Keep slight bend in elbows',
      'Lead with pinkies, not thumbs',
      'Use lighter weight for proper form'
    ],
    isCompound: false,
    isFavorite: false,
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date('2024-01-01')
  },
  {
    id: 'shoulders-4',
    name: 'Front Raises',
    category: 'shoulders',
    primaryMuscles: ['shoulders'],
    secondaryMuscles: [],
    equipment: 'dumbbells',
    difficulty: 'beginner',
    instructions: [
      'Stand with dumbbells in front of thighs',
      'Raise one or both weights forward to shoulder height',
      'Keep arms straight with slight elbow bend',
      'Lower with control'
    ],
    tips: [
      'Avoid using momentum',
      'Keep core tight',
      'Focus on front deltoid activation'
    ],
    isCompound: false,
    isFavorite: false,
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date('2024-01-01')
  },
  {
    id: 'shoulders-5',
    name: 'Rear Delt Flyes',
    category: 'shoulders',
    primaryMuscles: ['shoulders'],
    secondaryMuscles: ['back'],
    equipment: 'dumbbells',
    difficulty: 'beginner',
    instructions: [
      'Bend forward at hips holding dumbbells',
      'Raise weights out to sides with slight elbow bend',
      'Squeeze shoulder blades together',
      'Lower with control'
    ],
    tips: [
      'Keep chest up and core tight',
      'Focus on rear deltoid activation',
      'Use lighter weights'
    ],
    isCompound: false,
    isFavorite: false,
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date('2024-01-01')
  },

  // ARMS EXERCISES
  {
    id: 'arms-1',
    name: 'Barbell Curl',
    category: 'arms',
    primaryMuscles: ['biceps'],
    secondaryMuscles: ['forearms'],
    equipment: 'barbell',
    difficulty: 'beginner',
    instructions: [
      'Stand with feet hip-width apart holding barbell',
      'Keep elbows at sides throughout movement',
      'Curl weight up by flexing biceps',
      'Lower with control to starting position'
    ],
    tips: [
      'Avoid swinging or using momentum',
      'Keep wrists straight and strong',
      'Focus on bicep contraction'
    ],
    isCompound: false,
    isFavorite: false,
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date('2024-01-01')
  },
  {
    id: 'arms-2',
    name: 'Dumbbell Curl',
    category: 'arms',
    primaryMuscles: ['biceps'],
    secondaryMuscles: ['forearms'],
    equipment: 'dumbbells',
    difficulty: 'beginner',
    instructions: [
      'Stand with dumbbells at sides',
      'Curl weights up alternating or together',
      'Keep elbows stationary at sides',
      'Lower with control'
    ],
    tips: [
      'Supinate wrists at top for peak contraction',
      'Control both concentric and eccentric phases',
      'Avoid swinging'
    ],
    isCompound: false,
    isFavorite: false,
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date('2024-01-01')
  },
  {
    id: 'arms-3',
    name: 'Tricep Dips',
    category: 'arms',
    primaryMuscles: ['triceps'],
    secondaryMuscles: ['shoulders', 'chest'],
    equipment: 'bodyweight',
    difficulty: 'intermediate',
    instructions: [
      'Position hands on bench or parallel bars',
      'Lower body by bending elbows',
      'Keep elbows close to body',
      'Push back up to starting position'
    ],
    tips: [
      'Keep torso upright',
      'Control the descent',
      'Use legs for assistance if needed'
    ],
    isCompound: true,
    isFavorite: false,
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date('2024-01-01')
  },
  {
    id: 'arms-4',
    name: 'Close-Grip Bench Press',
    category: 'arms',
    primaryMuscles: ['triceps'],
    secondaryMuscles: ['chest', 'shoulders'],
    equipment: 'barbell',
    difficulty: 'intermediate',
    instructions: [
      'Lie on bench with narrow grip on barbell',
      'Lower bar to chest keeping elbows close',
      'Press weight back up',
      'Focus on tricep activation'
    ],
    tips: [
      'Keep elbows tucked to sides',
      'Use narrower grip than regular bench press',
      'Control the weight throughout'
    ],
    isCompound: true,
    isFavorite: false,
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date('2024-01-01')
  },
  {
    id: 'arms-5',
    name: 'Hammer Curls',
    category: 'arms',
    primaryMuscles: ['biceps'],
    secondaryMuscles: ['forearms'],
    equipment: 'dumbbells',
    difficulty: 'beginner',
    instructions: [
      'Hold dumbbells with neutral grip (palms facing each other)',
      'Curl weights up keeping wrists neutral',
      'Keep elbows at sides',
      'Lower with control'
    ],
    tips: [
      'Maintain neutral wrist position throughout',
      'Focus on brachialis and bicep activation',
      'Avoid swinging'
    ],
    isCompound: false,
    isFavorite: false,
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date('2024-01-01')
  },

  // CORE EXERCISES
  {
    id: 'core-1',
    name: 'Plank',
    category: 'core',
    primaryMuscles: ['core'],
    secondaryMuscles: ['shoulders', 'glutes'],
    equipment: 'bodyweight',
    difficulty: 'beginner',
    instructions: [
      'Start in push-up position on forearms',
      'Keep body in straight line from head to heels',
      'Engage core and hold position',
      'Breathe normally throughout hold'
    ],
    tips: [
      'Avoid sagging hips or raising butt',
      'Keep neck neutral',
      'Start with shorter holds and build up'
    ],
    isCompound: true,
    isFavorite: true,
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date('2024-01-01')
  },
  {
    id: 'core-2',
    name: 'Crunches',
    category: 'core',
    primaryMuscles: ['core'],
    secondaryMuscles: [],
    equipment: 'bodyweight',
    difficulty: 'beginner',
    instructions: [
      'Lie on back with knees bent',
      'Place hands behind head lightly',
      'Lift shoulders off ground by contracting abs',
      'Lower with control'
    ],
    tips: [
      'Avoid pulling on neck',
      'Focus on quality over quantity',
      'Keep lower back pressed to ground'
    ],
    isCompound: false,
    isFavorite: false,
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date('2024-01-01')
  },
  {
    id: 'core-3',
    name: 'Russian Twists',
    category: 'core',
    primaryMuscles: ['core'],
    secondaryMuscles: [],
    equipment: 'bodyweight',
    difficulty: 'beginner',
    instructions: [
      'Sit with knees bent and feet off ground',
      'Lean back slightly maintaining straight back',
      'Rotate torso side to side',
      'Keep core engaged throughout'
    ],
    tips: [
      'Keep chest up and shoulders back',
      'Control the rotation',
      'Add weight for increased difficulty'
    ],
    isCompound: false,
    isFavorite: false,
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date('2024-01-01')
  },
  {
    id: 'core-4',
    name: 'Mountain Climbers',
    category: 'core',
    primaryMuscles: ['core'],
    secondaryMuscles: ['shoulders', 'legs'],
    equipment: 'bodyweight',
    difficulty: 'intermediate',
    instructions: [
      'Start in plank position',
      'Bring one knee toward chest',
      'Quickly switch legs',
      'Maintain plank position throughout'
    ],
    tips: [
      'Keep hips level',
      'Maintain steady rhythm',
      'Keep core tight'
    ],
    isCompound: true,
    isFavorite: false,
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date('2024-01-01')
  },
  {
    id: 'core-5',
    name: 'Dead Bug',
    category: 'core',
    primaryMuscles: ['core'],
    secondaryMuscles: [],
    equipment: 'bodyweight',
    difficulty: 'beginner',
    instructions: [
      'Lie on back with arms extended toward ceiling',
      'Bring knees to 90-degree angle',
      'Lower opposite arm and leg slowly',
      'Return to starting position and switch sides'
    ],
    tips: [
      'Keep lower back pressed to ground',
      'Move slowly and controlled',
      'Focus on core stability'
    ],
    isCompound: false,
    isFavorite: false,
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date('2024-01-01')
  },

  // CARDIO EXERCISES
  {
    id: 'cardio-1',
    name: 'Running',
    category: 'cardio',
    primaryMuscles: ['legs'],
    secondaryMuscles: ['core'],
    equipment: 'none',
    difficulty: 'beginner',
    instructions: [
      'Start with proper running posture',
      'Land on midfoot, not heel',
      'Keep arms relaxed at sides',
      'Maintain steady breathing rhythm'
    ],
    tips: [
      'Start slowly and build endurance',
      'Focus on form over speed',
      'Stay hydrated'
    ],
    isCompound: true,
    isFavorite: true,
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date('2024-01-01')
  },
  {
    id: 'cardio-2',
    name: 'Burpees',
    category: 'cardio',
    primaryMuscles: ['legs', 'chest', 'core'],
    secondaryMuscles: ['shoulders', 'arms'],
    equipment: 'bodyweight',
    difficulty: 'intermediate',
    instructions: [
      'Start standing, then squat down',
      'Place hands on ground and jump feet back to plank',
      'Perform push-up (optional)',
      'Jump feet back to squat position',
      'Jump up with arms overhead'
    ],
    tips: [
      'Maintain good form even when tired',
      'Modify by stepping instead of jumping',
      'Focus on smooth transitions'
    ],
    isCompound: true,
    isFavorite: false,
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date('2024-01-01')
  },
  {
    id: 'cardio-3',
    name: 'Jumping Jacks',
    category: 'cardio',
    primaryMuscles: ['legs'],
    secondaryMuscles: ['shoulders', 'core'],
    equipment: 'bodyweight',
    difficulty: 'beginner',
    instructions: [
      'Start with feet together, arms at sides',
      'Jump feet apart while raising arms overhead',
      'Jump back to starting position',
      'Maintain steady rhythm'
    ],
    tips: [
      'Land softly on balls of feet',
      'Keep core engaged',
      'Modify by stepping if needed'
    ],
    isCompound: true,
    isFavorite: false,
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date('2024-01-01')
  },
  {
    id: 'cardio-4',
    name: 'High Knees',
    category: 'cardio',
    primaryMuscles: ['legs'],
    secondaryMuscles: ['core'],
    equipment: 'bodyweight',
    difficulty: 'beginner',
    instructions: [
      'Stand with feet hip-width apart',
      'Run in place bringing knees up high',
      'Pump arms naturally',
      'Maintain quick tempo'
    ],
    tips: [
      'Bring knees to hip level or higher',
      'Stay on balls of feet',
      'Keep core tight'
    ],
    isCompound: true,
    isFavorite: false,
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date('2024-01-01')
  },
  {
    id: 'cardio-5',
    name: 'Cycling',
    category: 'cardio',
    primaryMuscles: ['legs'],
    secondaryMuscles: ['core'],
    equipment: 'machine',
    difficulty: 'beginner',
    instructions: [
      'Adjust bike seat to proper height',
      'Maintain steady pedaling rhythm',
      'Keep core engaged',
      'Adjust resistance as needed'
    ],
    tips: [
      'Keep knees aligned with feet',
      'Maintain upright posture',
      'Vary intensity for best results'
    ],
    isCompound: true,
    isFavorite: false,
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date('2024-01-01')
  }
];

/**
 * Exercise categories with metadata
 */
export const exerciseCategories: { value: ExerciseCategory; label: string; description: string }[] = [
  {
    value: 'chest',
    label: 'Chest',
    description: 'Exercises targeting the pectoral muscles'
  },
  {
    value: 'back',
    label: 'Back',
    description: 'Exercises for latissimus dorsi, rhomboids, and other back muscles'
  },
  {
    value: 'legs',
    label: 'Legs',
    description: 'Lower body exercises including quads, hamstrings, glutes, and calves'
  },
  {
    value: 'shoulders',
    label: 'Shoulders',
    description: 'Deltoid and shoulder stabilizer exercises'
  },
  {
    value: 'arms',
    label: 'Arms',
    description: 'Bicep, tricep, and forearm exercises'
  },
  {
    value: 'core',
    label: 'Core',
    description: 'Abdominal and core stability exercises'
  },
  {
    value: 'cardio',
    label: 'Cardio',
    description: 'Cardiovascular and conditioning exercises'
  }
];

/**
 * Muscle groups with detailed information
 */
export const muscleGroups: { value: MuscleGroup; label: string; description: string }[] = [
  {
    value: 'chest',
    label: 'Chest',
    description: 'Pectoralis major and minor'
  },
  {
    value: 'back',
    label: 'Back',
    description: 'Latissimus dorsi, rhomboids, middle traps'
  },
  {
    value: 'shoulders',
    label: 'Shoulders',
    description: 'Anterior, medial, and posterior deltoids'
  },
  {
    value: 'biceps',
    label: 'Biceps',
    description: 'Biceps brachii and brachialis'
  },
  {
    value: 'triceps',
    label: 'Triceps',
    description: 'Triceps brachii'
  },
  {
    value: 'forearms',
    label: 'Forearms',
    description: 'Wrist flexors and extensors'
  },
  {
    value: 'core',
    label: 'Core',
    description: 'Rectus abdominis, obliques, transverse abdominis'
  },
  {
    value: 'quadriceps',
    label: 'Quadriceps',
    description: 'Rectus femoris, vastus lateralis, medialis, intermedius'
  },
  {
    value: 'hamstrings',
    label: 'Hamstrings',
    description: 'Biceps femoris, semitendinosus, semimembranosus'
  },
  {
    value: 'glutes',
    label: 'Glutes',
    description: 'Gluteus maximus, medius, and minimus'
  },
  {
    value: 'calves',
    label: 'Calves',
    description: 'Gastrocnemius and soleus'
  },
  {
    value: 'traps',
    label: 'Traps',
    description: 'Upper, middle, and lower trapezius'
  }
];

/**
 * Equipment types with descriptions
 */
export const equipmentTypes: { value: Equipment; label: string; description: string }[] = [
  {
    value: 'barbell',
    label: 'Barbell',
    description: 'Olympic barbell with weight plates'
  },
  {
    value: 'dumbbells',
    label: 'Dumbbells',
    description: 'Free weights for unilateral training'
  },
  {
    value: 'bodyweight',
    label: 'Bodyweight',
    description: 'No equipment needed, using body resistance'
  },
  {
    value: 'cable',
    label: 'Cable Machine',
    description: 'Cable pulley system with adjustable resistance'
  },
  {
    value: 'machine',
    label: 'Machine',
    description: 'Weight machines with guided movement patterns'
  },
  {
    value: 'kettlebell',
    label: 'Kettlebell',
    description: 'Cast iron weights with handles for dynamic movements'
  },
  {
    value: 'resistance_bands',
    label: 'Resistance Bands',
    description: 'Elastic bands providing variable resistance'
  },
  {
    value: 'none',
    label: 'None',
    description: 'No equipment required'
  }
];

/**
 * Difficulty levels with progression guidelines
 */
export const difficultyLevels: { value: Difficulty; label: string; description: string; color: string }[] = [
  {
    value: 'beginner',
    label: 'Beginner',
    description: 'Perfect for those new to exercise or learning proper form',
    color: 'bg-green-500'
  },
  {
    value: 'intermediate',
    label: 'Intermediate',
    description: 'For those with some experience and good form foundation',
    color: 'bg-yellow-500'
  },
  {
    value: 'advanced',
    label: 'Advanced',
    description: 'Requires excellent form and significant strength/experience',
    color: 'bg-red-500'
  }
];

/**
 * Get exercises by category
 */
export const getExercisesByCategory = (category: ExerciseCategory): Exercise[] => {
  return exercises.filter(exercise => exercise.category === category);
};

/**
 * Get exercises by muscle group
 */
export const getExercisesByMuscleGroup = (muscleGroup: MuscleGroup): Exercise[] => {
  return exercises.filter(exercise => 
    exercise.primaryMuscles.includes(muscleGroup) || 
    exercise.secondaryMuscles.includes(muscleGroup)
  );
};

/**
 * Get exercises by equipment
 */
export const getExercisesByEquipment = (equipment: Equipment): Exercise[] => {
  return exercises.filter(exercise => exercise.equipment === equipment);
};

/**
 * Get exercises by difficulty
 */
export const getExercisesByDifficulty = (difficulty: Difficulty): Exercise[] => {
  return exercises.filter(exercise => exercise.difficulty === difficulty);
};

/**
 * Get favorite exercises
 */
export const getFavoriteExercises = (): Exercise[] => {
  return exercises.filter(exercise => exercise.isFavorite);
};

/**
 * Get compound exercises
 */
export const getCompoundExercises = (): Exercise[] => {
  return exercises.filter(exercise => exercise.isCompound);
};

/**
 * Search exercises by name or muscle groups
 */
export const searchExercises = (query: string): Exercise[] => {
  const searchTerm = query.toLowerCase().trim();
  if (!searchTerm) return exercises;

  return exercises.filter(exercise => 
    exercise.name.toLowerCase().includes(searchTerm) ||
    exercise.category.toLowerCase().includes(searchTerm) ||
    exercise.primaryMuscles.some(muscle => muscle.toLowerCase().includes(searchTerm)) ||
    exercise.secondaryMuscles.some(muscle => muscle.toLowerCase().includes(searchTerm)) ||
    exercise.equipment.toLowerCase().includes(searchTerm)
  );
};

/**
 * Get random exercises for workout suggestions
 */
export const getRandomExercises = (count: number = 5, category?: ExerciseCategory): Exercise[] => {
  const sourceExercises = category ? getExercisesByCategory(category) : exercises;
  const shuffled = [...sourceExercises].sort(() => 0.5 - Math.random());
  return shuffled.slice(0, count);
};

/**
 * Get exercise by ID
 */
export const getExerciseById = (id: string): Exercise | undefined => {
  return exercises.find(exercise => exercise.id === id);
};

/**
 * Default export for convenience
 */
export default exercises;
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
import { User, Settings, Target, Activity, Calendar, Trophy, Edit, Save, Camera, Mail, Phone, MapPin, Cake, Ruler, Weight, Heart, Zap, Clock, BarChart3, Star, Award, Shield, Bell, Lock, Eye, EyeOff, Trash2, Download, Upload } from 'lucide-react';
import { useFitnessData } from '@/hooks/useFitnessData';
import { format, differenceInYears } from 'date-fns';

interface UserProfile {
  id: string;
  name: string;
  email: string;
  phone: string;
  dateOfBirth: string;
  gender: 'male' | 'female' | 'other';
  height: number; // cm
  weight: number; // kg
  activityLevel: 'sedentary' | 'lightly_active' | 'moderately_active' | 'very_active' | 'extremely_active';
  fitnessGoals: string[];
  bio: string;
  location: string;
  joinDate: string;
  profileImage?: string;
  preferences: {
    units: 'metric' | 'imperial';
    notifications: {
      workoutReminders: boolean;
      goalAchievements: boolean;
      weeklyReports: boolean;
      socialUpdates: boolean;
    };
    privacy: {
      profileVisibility: 'public' | 'friends' | 'private';
      showStats: boolean;
      showWorkouts: boolean;
    };
  };
}

interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  unlockedAt: string;
  category: 'workout' | 'goal' | 'streak' | 'milestone';
}

export default function ProfilePage() {
  const { workouts, goals } = useFitnessData();
  const [profile, setProfile] = useState<UserProfile>({
    id: '1',
    name: 'John Doe',
    email: 'john.doe@example.com',
    phone: '+1 (555) 123-4567',
    dateOfBirth: '1990-01-15',
    gender: 'male',
    height: 175,
    weight: 75,
    activityLevel: 'moderately_active',
    fitnessGoals: ['weight_loss', 'muscle_gain', 'endurance'],
    bio: 'Passionate about fitness and healthy living. Always looking to improve and challenge myself.',
    location: 'San Francisco, CA',
    joinDate: '2023-01-01',
    preferences: {
      units: 'metric',
      notifications: {
        workoutReminders: true,
        goalAchievements: true,
        weeklyReports: true,
        socialUpdates: false,
      },
      privacy: {
        profileVisibility: 'public',
        showStats: true,
        showWorkouts: true,
      },
    },
  });

  const [achievements] = useState<Achievement[]>([
    {
      id: '1',
      title: 'First Workout',
      description: 'Completed your first workout',
      icon: 'trophy',
      unlockedAt: '2023-01-02',
      category: 'milestone',
    },
    {
      id: '2',
      title: '7-Day Streak',
      description: 'Worked out for 7 consecutive days',
      icon: 'flame',
      unlockedAt: '2023-01-08',
      category: 'streak',
    },
    {
      id: '3',
      title: 'Goal Crusher',
      description: 'Achieved your first fitness goal',
      icon: 'target',
      unlockedAt: '2023-02-15',
      category: 'goal',
    },
    {
      id: '4',
      title: '50 Workouts',
      description: 'Completed 50 total workouts',
      icon: 'star',
      unlockedAt: '2023-03-20',
      category: 'milestone',
    },
  ]);

  const [isEditing, setIsEditing] = useState(false);
  const [editedProfile, setEditedProfile] = useState<UserProfile>(profile);
  const [showPassword, setShowPassword] = useState(false);
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    const savedProfile = localStorage.getItem('userProfile');
    if (savedProfile) {
      const parsed = JSON.parse(savedProfile);
      setProfile(parsed);
      setEditedProfile(parsed);
    }
  }, []);

  const handleSaveProfile = () => {
    setProfile(editedProfile);
    localStorage.setItem('userProfile', JSON.stringify(editedProfile));
    setIsEditing(false);
  };

  const handleCancelEdit = () => {
    setEditedProfile(profile);
    setIsEditing(false);
  };

  const calculateAge = (dateOfBirth: string) => {
    return differenceInYears(new Date(), new Date(dateOfBirth));
  };

  const calculateBMI = (weight: number, height: number) => {
    const heightInM = height / 100;
    return (weight / (heightInM * heightInM)).toFixed(1);
  };

  const getActivityLevelLabel = (level: string) => {
    const labels = {
      sedentary: 'Sedentary',
      lightly_active: 'Lightly Active',
      moderately_active: 'Moderately Active',
      very_active: 'Very Active',
      extremely_active: 'Extremely Active',
    };
    return labels[level as keyof typeof labels] || level;
  };

  const getGoalLabel = (goal: string) => {
    const labels = {
      weight_loss: 'Weight Loss',
      muscle_gain: 'Muscle Gain',
      endurance: 'Endurance',
      strength: 'Strength',
      flexibility: 'Flexibility',
      general_fitness: 'General Fitness',
    };
    return labels[goal as keyof typeof labels] || goal;
  };

  const getAchievementIcon = (iconName: string) => {
    const icons = {
      trophy: Trophy,
      flame: Zap,
      target: Target,
      star: Star,
      award: Award,
    };
    const IconComponent = icons[iconName as keyof typeof icons] || Trophy;
    return <IconComponent className="h-6 w-6" />;
  };

  const stats = {
    totalWorkouts: workouts.length,
    totalGoals: goals.length,
    completedGoals: goals.filter(g => g.current >= g.target).length,
    joinDays: Math.floor((new Date().getTime() - new Date(profile.joinDate).getTime()) / (1000 * 60 * 60 * 24)),
    currentStreak: 5, // This would be calculated based on workout history
    longestStreak: 12, // This would be calculated based on workout history
  };

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Profile</h1>
          <p className="text-muted-foreground">Manage your account and preferences</p>
        </div>
        <Button
          onClick={() => setIsEditing(!isEditing)}
          variant={isEditing ? "outline" : "default"}
        >
          {isEditing ? (
            <>
              <Settings className="mr-2 h-4 w-4" />
              Cancel
            </>
          ) : (
            <>
              <Edit className="mr-2 h-4 w-4" />
              Edit Profile
            </>
          )}
        </Button>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="personal">Personal Info</TabsTrigger>
          <TabsTrigger value="preferences">Preferences</TabsTrigger>
          <TabsTrigger value="achievements">Achievements</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          {/* Profile Header */}
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-start space-x-6">
                <div className="relative">
                  <div className="w-24 h-24 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white text-2xl font-bold">
                    {profile.name.split(' ').map(n => n[0]).join('')}
                  </div>
                  {isEditing && (
                    <Button
                      size="sm"
                      variant="outline"
                      className="absolute -bottom-2 -right-2 h-8 w-8 rounded-full p-0"
                    >
                      <Camera className="h-4 w-4" />
                    </Button>
                  )}
                </div>
                <div className="flex-1 space-y-2">
                  <div className="flex items-center space-x-3">
                    <h2 className="text-2xl font-bold">{profile.name}</h2>
                    <Badge variant="secondary">
                      Member since {format(new Date(profile.joinDate), 'MMM yyyy')}
                    </Badge>
                  </div>
                  <p className="text-muted-foreground">{profile.bio}</p>
                  <div className="flex items-center space-x-4 text-sm text-muted-foreground">
                    <div className="flex items-center space-x-1">
                      <MapPin className="h-4 w-4" />
                      <span>{profile.location}</span>
                    </div>
                    <div className="flex items-center space-x-1">
                      <Cake className="h-4 w-4" />
                      <span>{calculateAge(profile.dateOfBirth)} years old</span>
                    </div>
                    <div className="flex items-center space-x-1">
                      <Activity className="h-4 w-4" />
                      <span>{getActivityLevelLabel(profile.activityLevel)}</span>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Stats Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center space-x-2">
                  <Activity className="h-8 w-8 text-blue-500" />
                  <div>
                    <p className="text-2xl font-bold">{stats.totalWorkouts}</p>
                    <p className="text-sm text-muted-foreground">Total Workouts</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center space-x-2">
                  <Target className="h-8 w-8 text-green-500" />
                  <div>
                    <p className="text-2xl font-bold">{stats.completedGoals}/{stats.totalGoals}</p>
                    <p className="text-sm text-muted-foreground">Goals Achieved</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center space-x-2">
                  <Zap className="h-8 w-8 text-orange-500" />
                  <div>
                    <p className="text-2xl font-bold">{stats.currentStreak}</p>
                    <p className="text-sm text-muted-foreground">Current Streak</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center space-x-2">
                  <Calendar className="h-8 w-8 text-purple-500" />
                  <div>
                    <p className="text-2xl font-bold">{stats.joinDays}</p>
                    <p className="text-sm text-muted-foreground">Days Active</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Health Metrics */}
          <Card>
            <CardHeader>
              <CardTitle>Health Metrics</CardTitle>
              <CardDescription>Your current physical stats</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="space-y-2">
                  <div className="flex items-center space-x-2">
                    <Ruler className="h-5 w-5 text-blue-500" />
                    <span className="font-medium">Height</span>
                  </div>
                  <p className="text-2xl font-bold">{profile.height} cm</p>
                </div>
                <div className="space-y-2">
                  <div className="flex items-center space-x-2">
                    <Weight className="h-5 w-5 text-green-500" />
                    <span className="font-medium">Weight</span>
                  </div>
                  <p className="text-2xl font-bold">{profile.weight} kg</p>
                </div>
                <div className="space-y-2">
                  <div className="flex items-center space-x-2">
                    <Heart className="h-5 w-5 text-red-500" />
                    <span className="font-medium">BMI</span>
                  </div>
                  <p className="text-2xl font-bold">{calculateBMI(profile.weight, profile.height)}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Fitness Goals */}
          <Card>
            <CardHeader>
              <CardTitle>Fitness Goals</CardTitle>
              <CardDescription>What you're working towards</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2">
                {profile.fitnessGoals.map((goal) => (
                  <Badge key={goal} variant="outline" className="px-3 py-1">
                    {getGoalLabel(goal)}
                  </Badge>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="personal" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Personal Information</CardTitle>
              <CardDescription>Update your personal details</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Full Name</Label>
                  <Input
                    id="name"
                    value={isEditing ? editedProfile.name : profile.name}
                    onChange={(e) => setEditedProfile({ ...editedProfile, name: e.target.value })}
                    disabled={!isEditing}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    value={isEditing ? editedProfile.email : profile.email}
                    onChange={(e) => setEditedProfile({ ...editedProfile, email: e.target.value })}
                    disabled={!isEditing}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="phone">Phone</Label>
                  <Input
                    id="phone"
                    value={isEditing ? editedProfile.phone : profile.phone}
                    onChange={(e) => setEditedProfile({ ...editedProfile, phone: e.target.value })}
                    disabled={!isEditing}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="dateOfBirth">Date of Birth</Label>
                  <Input
                    id="dateOfBirth"
                    type="date"
                    value={isEditing ? editedProfile.dateOfBirth : profile.dateOfBirth}
                    onChange={(e) => setEditedProfile({ ...editedProfile, dateOfBirth: e.target.value })}
                    disabled={!isEditing}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="gender">Gender</Label>
                  <Select
                    value={isEditing ? editedProfile.gender : profile.gender}
                    onValueChange={(value) => setEditedProfile({ ...editedProfile, gender: value as any })}
                    disabled={!isEditing}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="male">Male</SelectItem>
                      <SelectItem value="female">Female</SelectItem>
                      <SelectItem value="other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="location">Location</Label>
                  <Input
                    id="location"
                    value={isEditing ? editedProfile.location : profile.location}
                    onChange={(e) => setEditedProfile({ ...editedProfile, location: e.target.value })}
                    disabled={!isEditing}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="height">Height (cm)</Label>
                  <Input
                    id="height"
                    type="number"
                    value={isEditing ? editedProfile.height : profile.height}
                    onChange={(e) => setEditedProfile({ ...editedProfile, height: parseInt(e.target.value) })}
                    disabled={!isEditing}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="weight">Weight (kg)</Label>
                  <Input
                    id="weight"
                    type="number"
                    value={isEditing ? editedProfile.weight : profile.weight}
                    onChange={(e) => setEditedProfile({ ...editedProfile, weight: parseInt(e.target.value) })}
                    disabled={!isEditing}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="activityLevel">Activity Level</Label>
                <Select
                  value={isEditing ? editedProfile.activityLevel : profile.activityLevel}
                  onValueChange={(value) => setEditedProfile({ ...editedProfile, activityLevel: value as any })}
                  disabled={!isEditing}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="sedentary">Sedentary (little or no exercise)</SelectItem>
                    <SelectItem value="lightly_active">Lightly Active (light exercise 1-3 days/week)</SelectItem>
                    <SelectItem value="moderately_active">Moderately Active (moderate exercise 3-5 days/week)</SelectItem>
                    <SelectItem value="very_active">Very Active (hard exercise 6-7 days/week)</SelectItem>
                    <SelectItem value="extremely_active">Extremely Active (very hard exercise, physical job)</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="bio">Bio</Label>
                <Textarea
                  id="bio"
                  value={isEditing ? editedProfile.bio : profile.bio}
                  onChange={(e) => setEditedProfile({ ...editedProfile, bio: e.target.value })}
                  disabled={!isEditing}
                  rows={3}
                />
              </div>

              {isEditing && (
                <div className="flex space-x-2">
                  <Button onClick={handleSaveProfile}>
                    <Save className="mr-2 h-4 w-4" />
                    Save Changes
                  </Button>
                  <Button variant="outline" onClick={handleCancelEdit}>
                    Cancel
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="preferences" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Units & Display</CardTitle>
              <CardDescription>Customize how data is displayed</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Measurement Units</Label>
                <Select
                  value={profile.preferences.units}
                  onValueChange={(value) => {
                    const updated = {
                      ...profile,
                      preferences: { ...profile.preferences, units: value as 'metric' | 'imperial' }
                    };
                    setProfile(updated);
                    localStorage.setItem('userProfile', JSON.stringify(updated));
                  }}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="metric">Metric (kg, cm)</SelectItem>
                    <SelectItem value="imperial">Imperial (lbs, ft/in)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Notifications</CardTitle>
              <CardDescription>Choose what notifications you want to receive</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>Workout Reminders</Label>
                  <p className="text-sm text-muted-foreground">Get reminded about scheduled workouts</p>
                </div>
                <Checkbox
                  checked={profile.preferences.notifications.workoutReminders}
                  onCheckedChange={(checked) => {
                    const updated = {
                      ...profile,
                      preferences: {
                        ...profile.preferences,
                        notifications: {
                          ...profile.preferences.notifications,
                          workoutReminders: checked as boolean
                        }
                      }
                    };
                    setProfile(updated);
                    localStorage.setItem('userProfile', JSON.stringify(updated));
                  }}
                />
              </div>

              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>Goal Achievements</Label>
                  <p className="text-sm text-muted-foreground">Celebrate when you reach your goals</p>
                </div>
                <Checkbox
                  checked={profile.preferences.notifications.goalAchievements}
                  onCheckedChange={(checked) => {
                    const updated = {
                      ...profile,
                      preferences: {
                        ...profile.preferences,
                        notifications: {
                          ...profile.preferences.notifications,
                          goalAchievements: checked as boolean
                        }
                      }
                    };
                    setProfile(updated);
                    localStorage.setItem('userProfile', JSON.stringify(updated));
                  }}
                />
              </div>

              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>Weekly Reports</Label>
                  <p className="text-sm text-muted-foreground">Get weekly progress summaries</p>
                </div>
                <Checkbox
                  checked={profile.preferences.notifications.weeklyReports}
                  onCheckedChange={(checked) => {
                    const updated = {
                      ...profile,
                      preferences: {
                        ...profile.preferences,
                        notifications: {
                          ...profile.preferences.notifications,
                          weeklyReports: checked as boolean
                        }
                      }
                    };
                    setProfile(updated);
                    localStorage.setItem('userProfile', JSON.stringify(updated));
                  }}
                />
              </div>

              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>Social Updates</Label>
                  <p className="text-sm text-muted-foreground">Updates from friends and community</p>
                </div>
                <Checkbox
                  checked={profile.preferences.notifications.socialUpdates}
                  onCheckedChange={(checked) => {
                    const updated = {
                      ...profile,
                      preferences: {
                        ...profile.preferences,
                        notifications: {
                          ...profile.preferences.notifications,
                          socialUpdates: checked as boolean
                        }
                      }
                    };
                    setProfile(updated);
                    localStorage.setItem('userProfile', JSON.stringify(updated));
                  }}
                />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Privacy</CardTitle>
              <CardDescription>Control who can see your information</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Profile Visibility</Label>
                <Select
                  value={profile.preferences.privacy.profileVisibility}
                  onValueChange={(value) => {
                    const updated = {
                      ...profile,
                      preferences: {
                        ...profile.preferences,
                        privacy: {
                          ...profile.preferences.privacy,
                          profileVisibility: value as 'public' | 'friends' | 'private'
                        }
                      }
                    };
                    setProfile(updated);
                    localStorage.setItem('userProfile', JSON.stringify(updated));
                  }}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="public">Public</SelectItem>
                    <SelectItem value="friends">Friends Only</SelectItem>
                    <SelectItem value="private">Private</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>Show Stats</Label>
                  <p className="text-sm text-muted-foreground">Allow others to see your fitness statistics</p>
                </div>
                <Checkbox
                  checked={profile.preferences.privacy.showStats}
                  onCheckedChange={(checked) => {
                    const updated = {
                      ...profile,
                      preferences: {
                        ...profile.preferences,
                        privacy: {
                          ...profile.preferences.privacy,
                          showStats: checked as boolean
                        }
                      }
                    };
                    setProfile(updated);
                    localStorage.setItem('userProfile', JSON.stringify(updated));
                  }}
                />
              </div>

              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>Show Workouts</Label>
                  <p className="text-sm text-muted-foreground">Allow others to see your workout history</p>
                </div>
                <Checkbox
                  checked={profile.preferences.privacy.showWorkouts}
                  onCheckedChange={(checked) => {
                    const updated = {
                      ...profile,
                      preferences: {
                        ...profile.preferences,
                        privacy: {
                          ...profile.preferences.privacy,
                          showWorkouts: checked as boolean
                        }
                      }
                    };
                    setProfile(updated);
                    localStorage.setItem('userProfile', JSON.stringify(updated));
                  }}
                />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Data Management</CardTitle>
              <CardDescription>Export or delete your data</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex space-x-2">
                <Button variant="outline">
                  <Download className="mr-2 h-4 w-4" />
                  Export Data
                </Button>
                <Button variant="outline">
                  <Upload className="mr-2 h-4 w-4" />
                  Import Data
                </Button>
              </div>
              <div className="pt-4 border-t">
                <Button variant="destructive">
                  <Trash2 className="mr-2 h-4 w-4" />
                  Delete Account
                </Button>
                <p className="text-sm text-muted-foreground mt-2">
                  This action cannot be undone. All your data will be permanently deleted.
                </p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="achievements" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Achievements</CardTitle>
              <CardDescription>Your fitness milestones and accomplishments</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {achievements.map((achievement) => (
                  <Card key={achievement.id} className="relative overflow-hidden">
                    <CardContent className="pt-6">
                      <div className="flex items-start space-x-3">
                        <div className="p-2 bg-primary/10 rounded-lg">
                          {getAchievementIcon(achievement.icon)}
                        </div>
                        <div className="flex-1">
                          <h3 className="font-semibold">{achievement.title}</h3>
                          <p className="text-sm text-muted-foreground">{achievement.description}</p>
                          <p className="text-xs text-muted-foreground mt-2">
                            Unlocked {format(new Date(achievement.unlockedAt), 'MMM d, yyyy')}
                          </p>
                        </div>
                      </div>
                      <Badge
                        variant="secondary"
                        className="absolute top-2 right-2 text-xs"
                      >
                        {achievement.category}
                      </Badge>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Progress Towards Next Achievements</CardTitle>
              <CardDescription>See what you're working towards</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">100 Workouts</span>
                  <span className="text-sm text-muted-foreground">{stats.totalWorkouts}/100</span>
                </div>
                <Progress value={(stats.totalWorkouts / 100) * 100} className="h-2" />
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">30-Day Streak</span>
                  <span className="text-sm text-muted-foreground">{stats.currentStreak}/30</span>
                </div>
                <Progress value={(stats.currentStreak / 30) * 100} className="h-2" />
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">Goal Master (10 Goals)</span>
                  <span className="text-sm text-muted-foreground">{stats.completedGoals}/10</span>
                </div>
                <Progress value={(stats.completedGoals / 10) * 100} className="h-2" />
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
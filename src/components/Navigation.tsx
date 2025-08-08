'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { 
  Home, 
  Dumbbell, 
  BookOpen, 
  TrendingUp, 
  Apple, 
  User, 
  Menu, 
  X,
  Activity,
  Target,
  Calendar,
  Settings,
  Bell,
  Search,
  Plus,
  Trophy,
  Flame,
  Clock,
  BarChart3
} from 'lucide-react';
import { ThemeToggle } from '@/components/ThemeToggle';
import { useFitnessData } from '@/hooks/useFitnessData';
import { cn } from '@/lib/utils';

interface NavigationItem {
  name: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: string;
  description?: string;
}

interface QuickAction {
  name: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  color: string;
}

export default function Navigation() {
  const pathname = usePathname();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const { workouts, goals, nutritionEntries } = useFitnessData();

  // Calculate badges for navigation items
  const todayWorkouts = workouts.filter(w => 
    new Date(w.date).toDateString() === new Date().toDateString()
  ).length;

  const activeGoals = goals.filter(g => !g.completed).length;

  const todayNutrition = nutritionEntries.filter(entry =>
    new Date(entry.date).toDateString() === new Date().toDateString()
  ).length;

  const navigationItems: NavigationItem[] = [
    {
      name: 'Dashboard',
      href: '/',
      icon: Home,
      description: 'Overview and quick stats'
    },
    {
      name: 'Workouts',
      href: '/workouts',
      icon: Dumbbell,
      badge: todayWorkouts > 0 ? todayWorkouts.toString() : undefined,
      description: 'Track and log workouts'
    },
    {
      name: 'Exercises',
      href: '/exercises',
      icon: BookOpen,
      description: 'Exercise library and guides'
    },
    {
      name: 'Progress',
      href: '/progress',
      icon: TrendingUp,
      badge: activeGoals > 0 ? activeGoals.toString() : undefined,
      description: 'Charts and goal tracking'
    },
    {
      name: 'Nutrition',
      href: '/nutrition',
      icon: Apple,
      badge: todayNutrition > 0 ? todayNutrition.toString() : undefined,
      description: 'Food and calorie logging'
    },
    {
      name: 'Profile',
      href: '/profile',
      icon: User,
      description: 'Settings and preferences'
    }
  ];

  const quickActions: QuickAction[] = [
    {
      name: 'Start Workout',
      href: '/workouts',
      icon: Play,
      color: 'bg-blue-500 hover:bg-blue-600'
    },
    {
      name: 'Log Food',
      href: '/nutrition',
      icon: Plus,
      color: 'bg-green-500 hover:bg-green-600'
    },
    {
      name: 'View Progress',
      href: '/progress',
      icon: BarChart3,
      color: 'bg-purple-500 hover:bg-purple-600'
    }
  ];

  const isActive = (href: string) => {
    if (href === '/') {
      return pathname === '/';
    }
    return pathname.startsWith(href);
  };

  const closeMobileMenu = () => {
    setIsMobileMenuOpen(false);
  };

  // Close mobile menu when route changes
  useEffect(() => {
    closeMobileMenu();
  }, [pathname]);

  const NavLink = ({ item, mobile = false }: { item: NavigationItem; mobile?: boolean }) => {
    const active = isActive(item.href);
    const Icon = item.icon;

    return (
      <Link
        href={item.href}
        onClick={mobile ? closeMobileMenu : undefined}
        className={cn(
          'nav-link group flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-all duration-200',
          active
            ? 'active bg-primary text-primary-foreground shadow-sm'
            : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground',
          mobile && 'w-full justify-start'
        )}
      >
        <Icon className={cn(
          'h-4 w-4 transition-transform duration-200',
          active ? 'scale-110' : 'group-hover:scale-105'
        )} />
        <span className={mobile ? 'flex-1' : 'hidden lg:block'}>
          {item.name}
        </span>
        {item.badge && (
          <Badge 
            variant={active ? 'secondary' : 'default'} 
            className="h-5 px-1.5 text-xs"
          >
            {item.badge}
          </Badge>
        )}
      </Link>
    );
  };

  const QuickActionButton = ({ action }: { action: QuickAction }) => {
    const Icon = action.icon;
    
    return (
      <Link href={action.href}>
        <Button
          size="sm"
          className={cn(
            'h-8 w-8 p-0 text-white transition-all duration-200 hover:scale-105',
            action.color
          )}
        >
          <Icon className="h-4 w-4" />
        </Button>
      </Link>
    );
  };

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex h-screen w-64 flex-col border-r bg-card/50 backdrop-blur-sm">
        {/* Header */}
        <div className="flex h-16 items-center gap-2 border-b px-4">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary">
            <Activity className="h-4 w-4 text-primary-foreground" />
          </div>
          <div className="flex flex-col">
            <h1 className="text-lg font-bold">FitTracker</h1>
            <p className="text-xs text-muted-foreground">Your fitness journey</p>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 space-y-1 p-4">
          <div className="space-y-1">
            {navigationItems.map((item) => (
              <NavLink key={item.href} item={item} />
            ))}
          </div>

          {/* Quick Actions */}
          <div className="pt-6">
            <h3 className="mb-2 px-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Quick Actions
            </h3>
            <div className="flex gap-2 px-3">
              {quickActions.map((action) => (
                <QuickActionButton key={action.name} action={action} />
              ))}
            </div>
          </div>

          {/* Stats */}
          <div className="pt-6">
            <div className="rounded-lg bg-muted/50 p-3">
              <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Today's Stats
              </h3>
              <div className="space-y-2 text-sm">
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-2">
                    <Dumbbell className="h-3 w-3" />
                    Workouts
                  </span>
                  <Badge variant="outline" className="h-5">
                    {todayWorkouts}
                  </Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-2">
                    <Target className="h-3 w-3" />
                    Goals
                  </span>
                  <Badge variant="outline" className="h-5">
                    {activeGoals}
                  </Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-2">
                    <Apple className="h-3 w-3" />
                    Meals
                  </span>
                  <Badge variant="outline" className="h-5">
                    {todayNutrition}
                  </Badge>
                </div>
              </div>
            </div>
          </div>
        </nav>

        {/* Footer */}
        <div className="border-t p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                <Settings className="h-4 w-4" />
              </Button>
              <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                <Bell className="h-4 w-4" />
              </Button>
            </div>
            <ThemeToggle />
          </div>
        </div>
      </aside>

      {/* Mobile Header */}
      <header className="sticky top-0 z-50 flex h-16 items-center gap-4 border-b bg-background/95 px-4 backdrop-blur supports-[backdrop-filter]:bg-background/60 md:hidden">
        <Sheet open={isMobileMenuOpen} onOpenChange={setIsMobileMenuOpen}>
          <SheetTrigger asChild>
            <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
              <Menu className="h-4 w-4" />
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="w-80 p-0">
            <SheetHeader className="border-b p-4">
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary">
                  <Activity className="h-4 w-4 text-primary-foreground" />
                </div>
                <div>
                  <SheetTitle className="text-left">FitTracker</SheetTitle>
                  <SheetDescription className="text-left">
                    Your fitness journey
                  </SheetDescription>
                </div>
              </div>
            </SheetHeader>

            <nav className="flex-1 space-y-1 p-4">
              <div className="space-y-1">
                {navigationItems.map((item) => (
                  <NavLink key={item.href} item={item} mobile />
                ))}
              </div>

              {/* Quick Actions Mobile */}
              <div className="pt-6">
                <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Quick Actions
                </h3>
                <div className="grid grid-cols-3 gap-2">
                  {quickActions.map((action) => {
                    const Icon = action.icon;
                    return (
                      <Link key={action.name} href={action.href} onClick={closeMobileMenu}>
                        <Button
                          variant="outline"
                          className="h-16 w-full flex-col gap-1 text-xs"
                        >
                          <Icon className="h-4 w-4" />
                          {action.name}
                        </Button>
                      </Link>
                    );
                  })}
                </div>
              </div>

              {/* Stats Mobile */}
              <div className="pt-6">
                <div className="rounded-lg bg-muted/50 p-3">
                  <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Today's Stats
                  </h3>
                  <div className="grid grid-cols-3 gap-2 text-center text-sm">
                    <div className="space-y-1">
                      <Dumbbell className="mx-auto h-4 w-4 text-muted-foreground" />
                      <div className="font-medium">{todayWorkouts}</div>
                      <div className="text-xs text-muted-foreground">Workouts</div>
                    </div>
                    <div className="space-y-1">
                      <Target className="mx-auto h-4 w-4 text-muted-foreground" />
                      <div className="font-medium">{activeGoals}</div>
                      <div className="text-xs text-muted-foreground">Goals</div>
                    </div>
                    <div className="space-y-1">
                      <Apple className="mx-auto h-4 w-4 text-muted-foreground" />
                      <div className="font-medium">{todayNutrition}</div>
                      <div className="text-xs text-muted-foreground">Meals</div>
                    </div>
                  </div>
                </div>
              </div>
            </nav>

            <div className="border-t p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                    <Settings className="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                    <Bell className="h-4 w-4" />
                  </Button>
                </div>
                <ThemeToggle />
              </div>
            </div>
          </SheetContent>
        </Sheet>

        <div className="flex flex-1 items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary">
            <Activity className="h-4 w-4 text-primary-foreground" />
          </div>
          <h1 className="text-lg font-bold">FitTracker</h1>
        </div>

        <div className="flex items-center gap-2">
          <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
            <Search className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
            <Bell className="h-4 w-4" />
          </Button>
          <ThemeToggle />
        </div>
      </header>
    </>
  );
}
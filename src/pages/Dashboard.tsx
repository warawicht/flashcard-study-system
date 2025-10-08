import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDatabase } from '@/components/DatabaseProvider';
import { Button } from '@/components/Button';
import { 
  Brain, 
  Library, 
  Plus, 
  Clock, 
  Target, 
  TrendingUp, 
  Calendar,
  BarChart3,
  Activity,
  Trophy,
  ChevronRight,
  Flame,
  BookOpen,
  Star,
  Award
} from 'lucide-react';
import { cn, formatDate, getRelativeTime, calculatePercentage } from '@/lib/utils';
import { 
  LineChart, 
  Line, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer
} from 'recharts';

interface StudySessionData {
  date: string;
  cards: number;
  minutes: number;
  accuracy: number;
}

interface DeckProgress {
  deckId: string;
  deckName: string;
  dueCards: number;
  totalCards: number;
  progress: number;
  lastStudied: Date;
  color: string;
}

interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: React.ReactNode;
  unlocked: boolean;
  progress: number;
  maxProgress: number;
  category: string;
}

export function Dashboard() {
  const navigate = useNavigate();

  // Get database data safely
  let databaseData = { decks: undefined, stats: undefined, isLoading: true, error: null };
  try {
    databaseData = useDatabase();
    console.log('Dashboard - useDatabase hook succeeded:', databaseData);
  } catch (error) {
    console.error('Dashboard - useDatabase hook failed:', error);
    databaseData = { decks: [], stats: { cardsStudiedToday: 0, studyTimeToday: 0, streakDays: 0, totalCards: 0, accuracyRate: 0 }, isLoading: false, error };
  }
  
  const { decks, stats, isLoading } = databaseData;
  const [recentActivity, setRecentActivity] = useState<StudySessionData[]>([]);
  const [achievements, setAchievements] = useState<Achievement[]>([]);
  
  // Temporary fallback to show content even if database is loading
  const displayData = {
    decks: decks || [],
    stats: stats || {
      cardsStudiedToday: 0,
      studyTimeToday: 0,
      streakDays: 0,
      totalCards: 0,
      accuracyRate: 0
    },
    isLoading: false // Force show content
  };

  if (isLoading && decks === undefined) {
    return (
      <div style={{ 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'center', 
        minHeight: '400vh',
        flexDirection: 'column'
      }}>
        <div style={{ 
          width: '32px', 
          height: '32px', 
          border: '2px solid #e5e7eb',
          borderTop: '2px solid #3b82f6',
          borderRadius: '50%',
          animation: 'spin 1s linear infinite'
        }}></div>
        <p style={{ marginLeft: '16px', color: '#6b7280', marginTop: '16px' }}>Loading dashboard...</p>
      </div>
    );
  }

  const { decks: displayDecks, stats: displayStats } = displayData;
  const dueCards = displayDecks.reduce((sum, deck) => sum + (deck.reviewCards || 0), 0);
  const newCards = displayDecks.reduce((sum, deck) => sum + (deck.newCards || 0), 0);
  const totalDue = dueCards + newCards;

  // Generate mock recent activity data
  useEffect(() => {
    const mockActivity: StudySessionData[] = [
      { date: formatDate(new Date(Date.now() - 6 * 24 * 60 * 60 * 1000)), cards: 45, minutes: 25, accuracy: 85 },
      { date: formatDate(new Date(Date.now() - 5 * 24 * 60 * 60 * 1000)), cards: 32, minutes: 18, accuracy: 92 },
      { date: formatDate(new Date(Date.now() - 4 * 24 * 60 * 60 * 1000)), cards: 28, minutes: 15, accuracy: 88 },
      { date: formatDate(new Date(Date.now() - 3 * 24 * 60 * 60 * 1000)), cards: 50, minutes: 30, accuracy: 90 },
      { date: formatDate(new Date(Date.now() - 2 * 24 * 60 * 60 * 1000)), cards: 38, minutes: 22, accuracy: 86 },
      { date: formatDate(new Date(Date.now() - 1 * 24 * 60 * 60 * 1000)), cards: 42, minutes: 24, accuracy: 91 },
      { date: formatDate(new Date()), cards: displayStats?.cardsStudiedToday || 0, minutes: Math.floor((displayStats?.studyTimeToday || 0) / 60), accuracy: displayStats?.accuracyRate || 0 },
    ];
    setRecentActivity(mockActivity);
  }, [displayStats]);

  // Generate achievements based on stats
  useEffect(() => {
    const mockAchievements: Achievement[] = [
      {
        id: '1',
        title: 'First Steps',
        description: 'Study your first flashcard',
        icon: <Star style={{ width: '20px', height: '20px' }} />,
        unlocked: (displayStats?.cardsStudiedToday || 0) > 0,
        progress: Math.min((displayStats?.cardsStudiedToday || 0), 1),
        maxProgress: 1,
        category: 'milestone'
      },
      {
        id: '2',
        title: 'Consistent Learner',
        description: 'Study for 7 days in a row',
        icon: <Flame style={{ width: '20px', height: '20px' }} />,
        unlocked: (displayStats?.streakDays || 0) >= 7,
        progress: Math.min(displayStats?.streakDays || 0, 7),
        maxProgress: 7,
        category: 'streak'
      },
      {
        id: '3',
        title: 'Knowledge Master',
        description: 'Study 100 cards in total',
        icon: <Trophy style={{ width: '20px', height: '20px' }} />,
        unlocked: (displayStats?.totalCards || 0) >= 100,
        progress: Math.min(displayStats?.totalCards || 0, 100),
        maxProgress: 100,
        category: 'volume'
      },
      {
        id: '4',
        title: 'Perfect Score',
        description: 'Achieve 95% accuracy in a session',
        icon: <Award style={{ width: '20px', height: '20px' }} />,
        unlocked: (displayStats?.accuracyRate || 0) >= 95,
        progress: Math.min(displayStats?.accuracyRate || 0, 95),
        maxProgress: 95,
        category: 'accuracy'
      }
    ];
    setAchievements(mockAchievements);
  }, [displayStats]);

  // Calculate deck progress
  const deckProgress: DeckProgress[] = useMemo(() => {
    return displayDecks.slice(0, 5).map(deck => ({
      deckId: deck.id || '1',
      deckName: deck.name || 'Sample Deck',
      dueCards: (deck.reviewCards || 0) + (deck.newCards || 0),
      totalCards: deck.cardCount || 0,
      progress: deck.cardCount > 0 ? calculatePercentage(deck.cardCount - (deck.reviewCards || 0) - (deck.newCards || 0), deck.cardCount) : 0,
      lastStudied: new Date(Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000),
      color: deck.color || '#3b82f6'
    }));
  }, [displayDecks]);

  // Prepare chart data
  const chartData = recentActivity.map(activity => ({
    ...activity,
    date: activity.date.split(' ')[0],
    efficiency: activity.cards > 0 ? Math.round((activity.cards / activity.minutes) * 10) / 10 : 0
  }));



  const quickActions = [
    {
      title: 'Quick Study',
      description: `${totalDue} cards ready to study`,
      icon: Brain,
      action: () => totalDue > 0 ? navigate('/decks') : navigate('/create'),
      disabled: displayDecks.length === 0,
      variant: totalDue > 0 ? 'default' : 'outline' as const
    },
    {
      title: 'Continue Learning',
      description: (displayStats?.cardsStudiedToday || 0) > 0 ? `${displayStats.cardsStudiedToday || 0} cards today` : 'Start your learning journey',
      icon: Activity,
      action: () => navigate('/study'),
      disabled: displayDecks.length === 0,
      variant: 'outline' as const
    },
    {
      title: 'Create Cards',
      description: 'Add new flashcards to learn',
      icon: Plus,
      action: () => navigate('/create'),
      disabled: false,
      variant: 'outline' as const
    }
  ];

  return (
    <div style={{ 
      minHeight: '100vh', 
      padding: '24px',
      backgroundColor: '#ffffff',
      fontFamily: 'system-ui, -apple-system, sans-serif'
    }}>
      {/* Header */}
      <div style={{ marginBottom: '32px' }}>
        <h1 style={{ fontSize: '32px', fontWeight: 'bold', marginBottom: '8px', color: '#111827' }}>Dashboard</h1>
        <p style={{ color: '#6b7280', fontSize: '16px' }}>
          Welcome back! Ready to continue your learning journey?
        </p>
      </div>

      {/* Quick Stats */}
      <div style={{ marginBottom: '32px' }}>
        <h2 style={{ fontSize: '20px', fontWeight: '600', marginBottom: '16px', color: '#111827' }}>Quick Stats</h2>
        <div style={{ 
          display: 'grid', 
          gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', 
          gap: '16px' 
        }}>
        <div style={{ 
          backgroundColor: '#ffffff',
          border: '1px solid #e5e7eb',
          borderRadius: '8px',
          padding: '24px',
          boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06)'
        }}>
          <div style={{ marginBottom: '8px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
              <p style={{ fontSize: '14px', fontWeight: '500', color: '#6b7280' }}>Due Today</p>
              <Clock style={{ width: '16px', height: '16px', color: '#6b7280' }} />
            </div>
            <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#111827' }}>{dueCards}</div>
            <p style={{ fontSize: '12px', color: '#6b7280', marginTop: '4px' }}>
              {newCards} new cards ready
            </p>
          </div>
        </div>

        <div style={{ 
          backgroundColor: '#ffffff',
          border: '1px solid #e5e7eb',
          borderRadius: '8px',
          padding: '24px',
          boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06)'
        }}>
          <div style={{ marginBottom: '8px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
              <p style={{ fontSize: '14px', fontWeight: '500', color: '#6b7280' }}>Studied Today</p>
              <Calendar style={{ width: '16px', height: '16px', color: '#6b7280' }} />
            </div>
            <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#111827' }}>{displayStats?.cardsStudiedToday || 0}</div>
            <p style={{ fontSize: '12px', color: '#6b7280', marginTop: '4px' }}>
              {Math.floor((displayStats?.studyTimeToday || 0) / 60)} minutes
            </p>
          </div>
        </div>

        <div style={{ 
          backgroundColor: '#ffffff',
          border: '1px solid #e5e7eb',
          borderRadius: '8px',
          padding: '24px',
          boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06)'
        }}>
          <div style={{ marginBottom: '8px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
              <p style={{ fontSize: '14px', fontWeight: '500', color: '#6b7280' }}>Current Streak</p>
              <TrendingUp style={{ width: '16px', height: '16px', color: '#6b7280' }} />
            </div>
            <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#111827' }}>{displayStats?.streakDays || 0}</div>
            <p style={{ fontSize: '12px', color: '#6b7280', marginTop: '4px' }}>
              days in a row
            </p>
          </div>
        </div>

        <div style={{ 
          backgroundColor: '#ffffff',
          border: '1px solid #e5e7eb',
          borderRadius: '8px',
          padding: '24px',
          boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06)'
        }}>
          <div style={{ marginBottom: '8px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
              <p style={{ fontSize: '14px', fontWeight: '500', color: '#6b7280' }}>Total Cards</p>
              <Target style={{ width: '16px', height: '16px', color: '#6b7280' }} />
            </div>
            <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#111827' }}>{displayStats?.totalCards || 0}</div>
            <p style={{ fontSize: '12px', color: '#6b7280', marginTop: '4px' }}>
              across {displayDecks.length} decks
            </p>
          </div>
        </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="space-y-4">
        <h2 className="text-xl font-semibold">Quick Actions</h2>
        <div className="grid gap-4 md:grid-cols-3">
          {quickActions.map((action) => {
            const Icon = action.icon;
            return (
              <div key={action.title} className="card group hover:shadow-md transition-shadow">
                <div className="p-6 space-y-4">
                  <div className="flex items-center space-x-4">
                    <div className={cn(
                      "p-2 rounded-lg",
                      action.disabled 
                        ? "bg-muted text-muted-foreground" 
                        : "bg-primary/10 text-primary"
                    )}>
                      <Icon className="h-6 w-6" />
                    </div>
                    <div className="flex-1">
                      <h3 className="font-semibold">{action.title}</h3>
                      <p className="text-sm text-muted-foreground">{action.description}</p>
                    </div>
                  </div>
                  <Button 
                    className="w-full"
                    variant={action.variant}
                    onClick={action.action}
                    disabled={action.disabled}
                  >
                    {action.disabled ? 'No cards available' : action.title}
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Study Progress Charts */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Weekly Activity Chart */}
        <div className="card">
          <div className="p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold">Weekly Activity</h3>
              <BarChart3 className="h-5 w-5 text-muted-foreground" />
            </div>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                <XAxis 
                  dataKey="date" 
                  tick={{ fontSize: 12 }}
                  className="text-muted-foreground"
                />
                <YAxis tick={{ fontSize: 12 }} className="text-muted-foreground" />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: 'hsl(var(--card))',
                    border: '1px solid hsl(var(--border))',
                    borderRadius: '6px'
                  }}
                />
                <Bar 
                  dataKey="cards" 
                  fill="hsl(var(--primary))"
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Accuracy Trend Chart */}
        <div className="card">
          <div className="p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold">Accuracy Trend</h3>
              <TrendingUp className="h-5 w-5 text-muted-foreground" />
            </div>
            <ResponsiveContainer width="100%" height={200}>
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                <XAxis 
                  dataKey="date" 
                  tick={{ fontSize: 12 }}
                  className="text-muted-foreground"
                />
                <YAxis 
                  tick={{ fontSize: 12 }}
                  domain={[0, 100]}
                  className="text-muted-foreground"
                />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: 'hsl(var(--card))',
                    border: '1px solid hsl(var(--border))',
                    borderRadius: '6px'
                  }}
                />
                <Line 
                  type="monotone" 
                  dataKey="accuracy" 
                  stroke="hsl(var(--primary))"
                  strokeWidth={2}
                  dot={{ fill: 'hsl(var(--primary))', r: 4 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Deck Progress and Achievements */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Deck Progress */}
        <div className="lg:col-span-2 card">
          <div className="p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold">Deck Progress</h3>
              <Button variant="ghost" size="sm" onClick={() => navigate('/decks')}>
                View All
                <ChevronRight className="h-4 w-4 ml-1" />
              </Button>
            </div>
            <div className="space-y-3">
              {deckProgress.map((deck) => (
                <div key={deck.deckId} className="flex items-center space-x-4 p-3 rounded-lg bg-muted/50 hover:bg-muted transition-colors cursor-pointer" onClick={() => navigate(`/study/${deck.deckId}`)}>
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: deck.color }} />
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-1">
                      <h4 className="font-medium text-sm">{deck.deckName}</h4>
                      <span className="text-xs text-muted-foreground">
                        {deck.dueCards} due
                      </span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <div className="flex-1 bg-background rounded-full h-2 overflow-hidden">
                        <div 
                          className="h-full bg-primary transition-all duration-300"
                          style={{ width: `${deck.progress}%` }}
                        />
                      </div>
                      <span className="text-xs text-muted-foreground">
                        {deck.progress}%
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">
                      {getRelativeTime(deck.lastStudied)}
                    </p>
                  </div>
                </div>
              ))}
              {deckProgress.length === 0 && (
                <div className="text-center py-8 text-muted-foreground">
                  <BookOpen className="h-8 w-8 mx-auto mb-2 opacity-50" />
                  <p className="text-sm">No decks yet. Create your first deck to get started!</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Achievements */}
        <div className="card">
          <div className="p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold">Achievements</h3>
              <Trophy className="h-5 w-5 text-muted-foreground" />
            </div>
            <div className="space-y-3">
              {achievements.map((achievement) => (
                <div 
                  key={achievement.id} 
                  className={cn(
                    "p-3 rounded-lg border transition-all",
                    achievement.unlocked 
                      ? "bg-primary/5 border-primary/20" 
                      : "bg-muted/30 border-muted"
                  )}
                >
                  <div className="flex items-center space-x-3">
                    <div className={cn(
                      "p-2 rounded-lg",
                      achievement.unlocked 
                        ? "bg-primary/10 text-primary" 
                        : "bg-muted text-muted-foreground"
                    )}>
                      {achievement.icon}
                    </div>
                    <div className="flex-1">
                      <h4 className="font-medium text-sm">{achievement.title}</h4>
                      <p className="text-xs text-muted-foreground">{achievement.description}</p>
                      <div className="mt-2">
                        <div className="flex items-center justify-between text-xs mb-1">
                          <span className="text-muted-foreground">Progress</span>
                          <span className={cn(
                            achievement.unlocked ? "text-primary" : "text-muted-foreground"
                          )}>
                            {Math.min(achievement.progress, achievement.maxProgress)}/{achievement.maxProgress}
                          </span>
                        </div>
                        <div className="bg-background rounded-full h-1.5 overflow-hidden">
                          <div 
                            className={cn(
                              "h-full transition-all duration-300",
                              achievement.unlocked ? "bg-primary" : "bg-muted"
                            )}
                            style={{ 
                              width: `${Math.min((achievement.progress / achievement.maxProgress) * 100, 100)}%` 
                            }}
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Upcoming Reviews */}
      {totalDue > 0 && (
        <div className="card">
          <div className="p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold">Upcoming Reviews</h3>
              <Clock className="h-5 w-5 text-muted-foreground" />
            </div>
            <div className="grid gap-4 md:grid-cols-3">
              <div className="text-center p-4 rounded-lg bg-blue-500/10 border border-blue-500/20">
                <div className="text-2xl font-bold text-blue-600">{dueCards}</div>
                <div className="text-sm text-muted-foreground">Due Today</div>
              </div>
              <div className="text-center p-4 rounded-lg bg-green-500/10 border border-green-500/20">
                <div className="text-2xl font-bold text-green-600">{newCards}</div>
                <div className="text-sm text-muted-foreground">New Cards</div>
              </div>
              <div className="text-center p-4 rounded-lg bg-purple-500/10 border border-purple-500/20">
                <div className="text-2xl font-bold text-purple-600">{totalDue}</div>
                <div className="text-sm text-muted-foreground">Total Ready</div>
              </div>
            </div>
            <div className="flex space-x-3">
              <Button 
                className="flex-1" 
                onClick={() => navigate('/decks')}
                disabled={displayDecks.length === 0}
              >
                Start Review Session
              </Button>
              <Button 
                variant="outline" 
                onClick={() => navigate('/statistics')}
              >
                View Statistics
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Recent Decks */}
      {displayDecks.length > 0 && (
        <div className="space-y-4">
          <h2 className="text-xl font-semibold">Your Decks</h2>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {displayDecks.slice(0, 6).map((deck) => (
              <div key={deck.id} className="deck-card" onClick={() => navigate(`/study/${deck.id}`)}>
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <h3 className="font-semibold">{deck.name}</h3>
                    <div 
                      className="w-3 h-3 rounded-full" 
                      style={{ backgroundColor: deck.color }}
                    />
                  </div>
                  <p className="text-sm text-muted-foreground line-clamp-2">
                    {deck.description}
                  </p>
                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <span>{deck.cardCount} cards</span>
                    <span>{deck.reviewCards} due</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
          {displayDecks.length > 6 && (
            <div className="text-center">
              <Button variant="outline" onClick={() => navigate('/decks')}>
                View All Decks
              </Button>
            </div>
          )}
        </div>
      )}

      {/* Empty State */}
      {displayDecks.length === 0 && (
        <div className="text-center py-12 space-y-4">
          <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto">
            <Library className="h-8 w-8 text-muted-foreground" />
          </div>
          <div className="space-y-2">
            <h3 className="text-lg font-semibold">No decks yet</h3>
            <p className="text-muted-foreground">
              Create your first deck to start learning!
            </p>
          </div>
          <Button onClick={() => navigate('/create')}>
            <Plus className="h-4 w-4 mr-2" />
            Create Your First Deck
          </Button>
        </div>
      )}
    </div>
  );
}

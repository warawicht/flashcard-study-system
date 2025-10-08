import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useDatabase } from '@/components/DatabaseProvider';
import { Button } from '@/components/Button';
import { Brain, Library, Plus, Clock, Target, TrendingUp, Calendar } from 'lucide-react';
import { cn } from '@/lib/utils';

export function Dashboard() {
  const navigate = useNavigate();
  const { decks, stats, isLoading } = useDatabase();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  const dueCards = decks.reduce((sum, deck) => sum + deck.reviewCards, 0);
  const newCards = decks.reduce((sum, deck) => sum + deck.newCards, 0);

  const quickActions = [
    {
      title: 'Study Now',
      description: `${dueCards} cards due for review`,
      icon: Brain,
      action: () => navigate('/decks'),
      disabled: dueCards === 0,
      variant: dueCards > 0 ? 'default' : 'outline' as const
    },
    {
      title: 'Create Cards',
      description: 'Add new flashcards',
      icon: Plus,
      action: () => navigate('/create'),
      disabled: false,
      variant: 'outline' as const
    },
    {
      title: 'Browse Decks',
      description: `${decks.length} decks available`,
      icon: Library,
      action: () => navigate('/decks'),
      disabled: decks.length === 0,
      variant: 'outline' as const
    }
  ];

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
        <p className="text-muted-foreground">
          Welcome back! Ready to continue your learning journey?
        </p>
      </div>

      {/* Quick Stats */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <div className="card">
          <div className="p-6 space-y-2">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-muted-foreground">Due Today</p>
              <Clock className="h-4 w-4 text-muted-foreground" />
            </div>
            <div className="text-2xl font-bold">{dueCards}</div>
            <p className="text-xs text-muted-foreground">
              {newCards} new cards ready
            </p>
          </div>
        </div>

        <div className="card">
          <div className="p-6 space-y-2">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-muted-foreground">Studied Today</p>
              <Calendar className="h-4 w-4 text-muted-foreground" />
            </div>
            <div className="text-2xl font-bold">{stats?.cardsStudiedToday || 0}</div>
            <p className="text-xs text-muted-foreground">
              {Math.floor((stats?.studyTimeToday || 0) / 60)} minutes
            </p>
          </div>
        </div>

        <div className="card">
          <div className="p-6 space-y-2">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-muted-foreground">Current Streak</p>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </div>
            <div className="text-2xl font-bold">{stats?.streakDays || 0}</div>
            <p className="text-xs text-muted-foreground">
              days in a row
            </p>
          </div>
        </div>

        <div className="card">
          <div className="p-6 space-y-2">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-muted-foreground">Total Cards</p>
              <Target className="h-4 w-4 text-muted-foreground" />
            </div>
            <div className="text-2xl font-bold">{stats?.totalCards || 0}</div>
            <p className="text-xs text-muted-foreground">
              across {decks.length} decks
            </p>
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

      {/* Recent Decks */}
      {decks.length > 0 && (
        <div className="space-y-4">
          <h2 className="text-xl font-semibold">Your Decks</h2>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {decks.slice(0, 6).map((deck) => (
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
          {decks.length > 6 && (
            <div className="text-center">
              <Button variant="outline" onClick={() => navigate('/decks')}>
                View All Decks
              </Button>
            </div>
          )}
        </div>
      )}

      {/* Empty State */}
      {decks.length === 0 && (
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

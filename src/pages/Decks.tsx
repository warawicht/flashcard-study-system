import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDatabase } from '@/components/DatabaseProvider';
import { Button } from '@/components/Button';
import { Plus, Search, Play, Edit, Trash2, BookOpen, Clock, CheckCircle } from 'lucide-react';
import { cn } from '@/lib/utils';

export function Decks() {
  const navigate = useNavigate();
  const { decks, deleteDeck } = useDatabase();
  const [searchQuery, setSearchQuery] = useState('');
  const [deletingDeckId, setDeletingDeckId] = useState<string | null>(null);

  const filteredDecks = decks.filter(deck =>
    deck.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    deck.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
    deck.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const handleStudyDeck = (deckId: string) => {
    navigate(`/study/${deckId}`);
  };

  const handleEditDeck = (deckId: string) => {
    // TODO: Implement deck editing
    console.log('Edit deck:', deckId);
  };

  const handleDeleteDeck = async (deckId: string) => {
    if (window.confirm('Are you sure you want to delete this deck? This action cannot be undone.')) {
      setDeletingDeckId(deckId);
      try {
        await deleteDeck(deckId);
      } catch (error) {
        console.error('Failed to delete deck:', error);
        alert('Failed to delete deck. Please try again.');
      } finally {
        setDeletingDeckId(null);
      }
    }
  };

  const getDeckStatus = (deck: any) => {
    if (deck.reviewCards > 0) return { status: 'due', color: 'text-orange-600', bgColor: 'bg-orange-100 dark:bg-orange-900/20' };
    if (deck.newCards > 0) return { status: 'new', color: 'text-blue-600', bgColor: 'bg-blue-100 dark:bg-blue-900/20' };
    return { status: 'completed', color: 'text-green-600', bgColor: 'bg-green-100 dark:bg-green-900/20' };
  };

  if (decks.length === 0) {
    return (
      <div className="p-6">
        <div className="text-center py-12 space-y-4">
          <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto">
            <BookOpen className="h-8 w-8 text-muted-foreground" />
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
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Decks</h1>
          <p className="text-muted-foreground">
            Manage and study your flashcard decks
          </p>
        </div>
        <Button onClick={() => navigate('/create')}>
          <Plus className="h-4 w-4 mr-2" />
          New Deck
        </Button>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <input
          type="text"
          placeholder="Search decks..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full pl-10 pr-4 py-2 border border-input rounded-md bg-background focus:outline-none focus:ring-2 focus:ring-ring"
        />
      </div>

      {/* Decks Grid */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {filteredDecks.map((deck) => {
          const deckStatus = getDeckStatus(deck);
          
          return (
            <div key={deck.id} className="card group hover:shadow-lg transition-all duration-200">
              <div className="p-6 space-y-4">
                {/* Header */}
                <div className="flex items-start justify-between">
                  <div className="flex items-center space-x-3">
                    <div 
                      className="w-3 h-3 rounded-full flex-shrink-0" 
                      style={{ backgroundColor: deck.color }}
                    />
                    <div>
                      <h3 className="font-semibold text-lg">{deck.name}</h3>
                      {deckStatus.status !== 'completed' && (
                        <span className={cn(
                          "inline-flex items-center px-2 py-1 rounded-full text-xs font-medium mt-1",
                          deckStatus.bgColor,
                          deckStatus.color
                        )}>
                          {deckStatus.status === 'due' && <Clock className="w-3 h-3 mr-1" />}
                          {deckStatus.status === 'new' && <Plus className="w-3 h-3 mr-1" />}
                          {deckStatus.status === 'completed' && <CheckCircle className="w-3 h-3 mr-1" />}
                          {deckStatus.status}
                        </span>
                      )}
                    </div>
                  </div>
                  
                  {/* Actions */}
                  <div className="flex items-center space-x-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleEditDeck(deck.id)}
                    >
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDeleteDeck(deck.id)}
                      disabled={deletingDeckId === deck.id}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>

                {/* Description */}
                <p className="text-sm text-muted-foreground line-clamp-2">
                  {deck.description || 'No description provided'}
                </p>

                {/* Tags */}
                {deck.tags.length > 0 && (
                  <div className="flex flex-wrap gap-1">
                    {deck.tags.slice(0, 3).map((tag, index) => (
                      <span key={index} className="tag">
                        {tag}
                      </span>
                    ))}
                    {deck.tags.length > 3 && (
                      <span className="tag">
                        +{deck.tags.length - 3}
                      </span>
                    )}
                  </div>
                )}

                {/* Stats */}
                <div className="grid grid-cols-3 gap-4 text-center">
                  <div>
                    <div className="text-lg font-semibold">{deck.cardCount}</div>
                    <div className="text-xs text-muted-foreground">Total</div>
                  </div>
                  <div>
                    <div className="text-lg font-semibold text-orange-600">{deck.reviewCards}</div>
                    <div className="text-xs text-muted-foreground">Due</div>
                  </div>
                  <div>
                    <div className="text-lg font-semibold text-blue-600">{deck.newCards}</div>
                    <div className="text-xs text-muted-foreground">New</div>
                  </div>
                </div>

                {/* Action Button */}
                <Button 
                  className="w-full"
                  onClick={() => handleStudyDeck(deck.id)}
                  disabled={deck.cardCount === 0}
                >
                  <Play className="h-4 w-4 mr-2" />
                  Study
                </Button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Empty State for Search */}
      {filteredDecks.length === 0 && searchQuery && (
        <div className="text-center py-12 space-y-4">
          <Search className="h-12 w-12 text-muted-foreground mx-auto" />
          <div className="space-y-2">
            <h3 className="text-lg font-semibold">No decks found</h3>
            <p className="text-muted-foreground">
              Try adjusting your search terms
            </p>
          </div>
          <Button variant="outline" onClick={() => setSearchQuery('')}>
            Clear Search
          </Button>
        </div>
      )}
    </div>
  );
}

import React, { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useDatabase } from '@/components/DatabaseProvider';
import { Button } from '@/components/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/Card';
import { ArrowLeft, Plus, Upload, X, Image as ImageIcon, Volume2 } from 'lucide-react';
import { generateId } from '@/lib/utils';

export function CreateCard() {
  const { deckId } = useParams<{ deckId?: string }>();
  const navigate = useNavigate();
  const { createFlashcard, createDeck, decks } = useDatabase();
  
  const [selectedDeckId, setSelectedDeckId] = useState(deckId || '');
  const [showNewDeckForm, setShowNewDeckForm] = useState(false);
  const [newDeckName, setNewDeckName] = useState('');
  const [newDeckDescription, setNewDeckDescription] = useState('');
  
  const [cardData, setCardData] = useState({
    front: { text: '', image: '', audio: '' },
    back: { text: '', image: '', audio: '' },
    tags: [] as string[],
    currentTag: ''
  });

  const handleCreateDeck = async () => {
    if (!newDeckName.trim()) return;
    
    try {
      const deckId = await createDeck({
        name: newDeckName,
        description: newDeckDescription,
        color: '#' + Math.floor(Math.random()*16777215).toString(16),
        tags: [],
        cardCount: 0,
        newCards: 0,
        learningCards: 0,
        reviewCards: 0,
        settings: {
          newCardsPerDay: 20,
          maxReviewsPerDay: 100,
          easeFactor: 2.5,
          startingInterval: 1,
          graduatingInterval: 7,
          easyInterval: 21,
          intervalModifier: 1.0,
          hardInterval: 1.2
        }
      });
      
      setSelectedDeckId(deckId);
      setShowNewDeckForm(false);
      setNewDeckName('');
      setNewDeckDescription('');
    } catch (error) {
      console.error('Failed to create deck:', error);
      alert('Failed to create deck. Please try again.');
    }
  };

  const handleCreateCard = async () => {
    if (!selectedDeckId || !cardData.front.text.trim() || !cardData.back.text.trim()) {
      alert('Please fill in both front and back text fields');
      return;
    }

    try {
      await createFlashcard({
        front: cardData.front,
        back: cardData.back,
        deckId: selectedDeckId,
        tags: cardData.tags,
        difficulty: 2,
        interval: 1,
        repetitions: 0,
        easeFactor: 2.5,
        nextReviewDate: new Date(),
        reviewHistory: []
      });

      // Reset form
      setCardData({
        front: { text: '', image: '', audio: '' },
        back: { text: '', image: '', audio: '' },
        tags: [],
        currentTag: ''
      });
    } catch (error) {
      console.error('Failed to create card:', error);
      alert('Failed to create card. Please try again.');
    }
  };

  const handleAddTag = () => {
    if (cardData.currentTag.trim() && !cardData.tags.includes(cardData.currentTag.trim())) {
      setCardData(prev => ({
        ...prev,
        tags: [...prev.tags, prev.currentTag.trim()],
        currentTag: ''
      }));
    }
  };

  const handleRemoveTag = (tagToRemove: string) => {
    setCardData(prev => ({
      ...prev,
      tags: prev.tags.filter(tag => tag !== tagToRemove)
    }));
  };

  const handleImageUpload = (side: 'front' | 'back') => {
    // TODO: Implement image upload
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.onchange = (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = (e) => {
          setCardData(prev => ({
            ...prev,
            [side]: {
              ...prev[side],
              image: e.target?.result as string
            }
          }));
        };
        reader.readAsDataURL(file);
      }
    };
    input.click();
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center space-x-4">
        <Button variant="ghost" onClick={() => navigate('/decks')}>
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back
        </Button>
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Create Flashcard</h1>
          <p className="text-muted-foreground">
            Add new cards to your decks
          </p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Deck Selection */}
        <Card>
          <CardHeader>
            <CardTitle>Select Deck</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {decks.length === 0 ? (
              <div className="text-center py-4">
                <p className="text-muted-foreground mb-4">No decks available</p>
                <Button onClick={() => setShowNewDeckForm(true)}>
                  <Plus className="h-4 w-4 mr-2" />
                  Create First Deck
                </Button>
              </div>
            ) : (
              <>
                <select
                  value={selectedDeckId}
                  onChange={(e) => setSelectedDeckId(e.target.value)}
                  className="w-full p-2 border border-input rounded-md bg-background"
                >
                  <option value="">Select a deck...</option>
                  {decks.map((deck) => (
                    <option key={deck.id} value={deck.id}>
                      {deck.name} ({deck.cardCount} cards)
                    </option>
                  ))}
                </select>
                
                <Button 
                  variant="outline" 
                  onClick={() => setShowNewDeckForm(true)}
                  className="w-full"
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Create New Deck
                </Button>
              </>
            )}

            {showNewDeckForm && (
              <div className="space-y-3 p-4 border border-border rounded-lg">
                <input
                  type="text"
                  placeholder="Deck name"
                  value={newDeckName}
                  onChange={(e) => setNewDeckName(e.target.value)}
                  className="w-full p-2 border border-input rounded-md bg-background"
                />
                <textarea
                  placeholder="Deck description (optional)"
                  value={newDeckDescription}
                  onChange={(e) => setNewDeckDescription(e.target.value)}
                  className="w-full p-2 border border-input rounded-md bg-background min-h-[60px]"
                />
                <div className="flex space-x-2">
                  <Button onClick={handleCreateDeck} disabled={!newDeckName.trim()}>
                    Create Deck
                  </Button>
                  <Button variant="outline" onClick={() => setShowNewDeckForm(false)}>
                    Cancel
                  </Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Tags */}
        <Card>
          <CardHeader>
            <CardTitle>Tags</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex space-x-2">
              <input
                type="text"
                placeholder="Add a tag..."
                value={cardData.currentTag}
                onChange={(e) => setCardData(prev => ({ ...prev, currentTag: e.target.value }))}
                onKeyPress={(e) => e.key === 'Enter' && handleAddTag()}
                className="flex-1 p-2 border border-input rounded-md bg-background"
              />
              <Button onClick={handleAddTag} disabled={!cardData.currentTag.trim()}>
                Add
              </Button>
            </div>
            
            <div className="flex flex-wrap gap-2">
              {cardData.tags.map((tag) => (
                <span key={tag} className="tag flex items-center space-x-1">
                  {tag}
                  <button
                    onClick={() => handleRemoveTag(tag)}
                    className="ml-1 text-muted-foreground hover:text-foreground"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </span>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Card Content */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Front of Card */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              Front of Card
              <div className="flex space-x-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleImageUpload('front')}
                >
                  <ImageIcon className="h-4 w-4 mr-2" />
                  Add Image
                </Button>
                <Button variant="outline" size="sm">
                  <Volume2 className="h-4 w-4 mr-2" />
                  Add Audio
                </Button>
              </div>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <textarea
              placeholder="Enter the front text..."
              value={cardData.front.text}
              onChange={(e) => setCardData(prev => ({
                ...prev,
                front: { ...prev.front, text: e.target.value }
              }))}
              className="w-full p-3 border border-input rounded-md bg-background min-h-[120px] resize-none"
            />
            
            {cardData.front.image && (
              <div className="relative">
                <img 
                  src={cardData.front.image} 
                  alt="Front" 
                  className="w-full rounded-lg border border-border"
                />
                <button
                  onClick={() => setCardData(prev => ({
                    ...prev,
                    front: { ...prev.front, image: '' }
                  }))}
                  className="absolute top-2 right-2 p-1 bg-destructive text-destructive-foreground rounded-full"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Back of Card */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              Back of Card
              <div className="flex space-x-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleImageUpload('back')}
                >
                  <ImageIcon className="h-4 w-4 mr-2" />
                  Add Image
                </Button>
                <Button variant="outline" size="sm">
                  <Volume2 className="h-4 w-4 mr-2" />
                  Add Audio
                </Button>
              </div>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <textarea
              placeholder="Enter the back text..."
              value={cardData.back.text}
              onChange={(e) => setCardData(prev => ({
                ...prev,
                back: { ...prev.back, text: e.target.value }
              }))}
              className="w-full p-3 border border-input rounded-md bg-background min-h-[120px] resize-none"
            />
            
            {cardData.back.image && (
              <div className="relative">
                <img 
                  src={cardData.back.image} 
                  alt="Back" 
                  className="w-full rounded-lg border border-border"
                />
                <button
                  onClick={() => setCardData(prev => ({
                    ...prev,
                    back: { ...prev.back, image: '' }
                  }))}
                  className="absolute top-2 right-2 p-1 bg-destructive text-destructive-foreground rounded-full"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Actions */}
      <div className="flex justify-end space-x-4">
        <Button variant="outline" onClick={() => navigate('/decks')}>
          Cancel
        </Button>
        <Button 
          onClick={handleCreateCard}
          disabled={!selectedDeckId || !cardData.front.text.trim() || !cardData.back.text.trim()}
        >
          Create Card
        </Button>
      </div>
    </div>
  );
}

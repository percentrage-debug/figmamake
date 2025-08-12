"use client";

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Button } from '../ui/button';
import { Card } from '../ui/card';
import { ArrowLeft, Check, Lock, ChevronRight } from 'lucide-react';
import { UserPreferences } from './OnboardingFlow';

interface CardOption {
  id: string;
  name: string;
  emoji: string;
  description: string;
  available: boolean;
  preview: React.ReactNode;
}

interface CardCustomizationScreenProps {
  onNext: () => void;
  onBack: () => void;
  onUpdatePreferences: (updates: Partial<UserPreferences>) => void;
  preferences: UserPreferences;
}

export function CardCustomizationScreen({ onNext, onBack, onUpdatePreferences, preferences }: CardCustomizationScreenProps) {
  const [selectedCards, setSelectedCards] = useState<string[]>(preferences.selectedCards);
  const [showPreview, setShowPreview] = useState(false);

  const hapticFeedback = (intensity: 'light' | 'medium' = 'medium') => {
    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      navigator.vibrate(intensity === 'light' ? 20 : 40);
    }
  };

  const cardOptions: CardOption[] = [
    {
      id: 'wallet',
      name: 'Wallet',
      emoji: '💰',
      description: 'Track income & expenses',
      available: true,
      preview: (
        <div className="bg-green-100 dark:bg-green-900/20 p-3 rounded-lg">
          <div className="text-sm text-green-700 dark:text-green-300">Balance</div>
          <div className="text-lg font-medium">$2,454.50</div>
          <div className="text-xs text-green-600 dark:text-green-400">+12.3% this month</div>
        </div>
      )
    },
    {
      id: 'health',
      name: 'Health',
      emoji: '🏃‍♂️',
      description: 'Steps & heart rate',
      available: true,
      preview: (
        <div className="bg-blue-100 dark:bg-blue-900/20 p-3 rounded-lg">
          <div className="text-sm text-blue-700 dark:text-blue-300">Steps Today</div>
          <div className="text-lg font-medium">7,279</div>
          <div className="text-xs text-blue-600 dark:text-blue-400">72% of goal</div>
        </div>
      )
    },
    {
      id: 'mood',
      name: 'Mood',
      emoji: '🌤️',
      description: 'Daily mood tracking',
      available: true,
      preview: (
        <div className="bg-yellow-100 dark:bg-yellow-900/20 p-3 rounded-lg">
          <div className="text-sm text-yellow-700 dark:text-yellow-300">Mood Today</div>
          <div className="text-lg font-medium">😊 Happy</div>
          <div className="text-xs text-yellow-600 dark:text-yellow-400">3 day streak</div>
        </div>
      )
    },
    {
      id: 'weight',
      name: 'Weight',
      emoji: '⚖️',
      description: 'Weight tracking & goals',
      available: true,
      preview: (
        <div className="bg-purple-100 dark:bg-purple-900/20 p-3 rounded-lg">
          <div className="text-sm text-purple-700 dark:text-purple-300">Current Weight</div>
          <div className="text-lg font-medium">165.0 lbs</div>
          <div className="text-xs text-purple-600 dark:text-purple-400">-2.5 lbs this month</div>
        </div>
      )
    },
    {
      id: 'steps',
      name: 'Steps',
      emoji: '👟',
      description: 'Daily step counter',
      available: false,
      preview: (
        <div className="bg-muted p-3 rounded-lg opacity-50">
          <div className="text-sm text-muted-foreground">Coming Soon</div>
          <div className="text-lg font-medium">Steps</div>
        </div>
      )
    },
    {
      id: 'journal',
      name: 'Journal',
      emoji: '📝',
      description: 'Daily journaling',
      available: false,
      preview: (
        <div className="bg-muted p-3 rounded-lg opacity-50">
          <div className="text-sm text-muted-foreground">Coming Soon</div>
          <div className="text-lg font-medium">Journal</div>
        </div>
      )
    }
  ];

  const toggleCard = (cardId: string) => {
    const card = cardOptions.find(c => c.id === cardId);
    if (!card?.available) {
      hapticFeedback('light');
      return;
    }

    hapticFeedback();
    
    setSelectedCards(prev => {
      if (prev.includes(cardId)) {
        return prev.filter(id => id !== cardId);
      } else if (prev.length < 2) {
        return [...prev, cardId];
      } else {
        // Replace the first selected card
        return [prev[1], cardId];
      }
    });
  };

  const handleContinue = () => {
    onUpdatePreferences({ selectedCards });
    setShowPreview(true);
    
    setTimeout(() => {
      onNext();
    }, 1500);
  };

  if (showPreview) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="flex flex-col min-h-screen justify-center items-center text-center space-y-6"
      >
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
          className="w-16 h-16 bg-green-100 dark:bg-green-900/20 rounded-full flex items-center justify-center"
        >
          <Check className="w-8 h-8 text-green-500" />
        </motion.div>
        
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <h2 className="text-xl text-foreground mb-2">Perfect Choice!</h2>
          <p className="text-muted-foreground">
            Your home will feature {selectedCards.map(id => cardOptions.find(c => c.id === id)?.name).join(' & ')}
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="grid grid-cols-2 gap-4 w-full max-w-xs"
        >
          {selectedCards.map((cardId, index) => {
            const card = cardOptions.find(c => c.id === cardId);
            return card ? (
              <motion.div
                key={cardId}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.8 + (index * 0.1) }}
              >
                {card.preview}
              </motion.div>
            ) : null;
          })}
        </motion.div>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      transition={{ duration: 0.4, ease: "easeOut" }}
      className="space-y-6 pt-8"
    >
      {/* Header */}
      <div className="flex items-center gap-4 mb-8">
        <motion.button
          onClick={onBack}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          className="p-2 rounded-full bg-card hover:bg-accent transition-colors duration-200"
        >
          <ArrowLeft className="w-5 h-5" />
        </motion.button>
        
        <div className="flex-1">
          <motion.h1
            className="text-foreground"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            Customize Your Home
          </motion.h1>
          <motion.p
            className="text-muted-foreground text-sm"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            Choose 2 cards for your dashboard
          </motion.p>
        </div>
      </div>

      {/* Preview Section */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
      >
        <Card className="p-4 bg-card border-border/50 shadow-sm mb-6">
          <h3 className="text-sm text-muted-foreground mb-3">Your home will look like this:</h3>
          <div className="space-y-3">
            {/* Today's Schedule - Always present */}
            <div className="bg-accent/30 p-3 rounded-lg">
              <div className="text-sm text-muted-foreground">Today's Schedule</div>
              <div className="text-xs text-muted-foreground mt-1">Always included</div>
            </div>
            
            {/* Selected cards */}
            <div className="grid grid-cols-2 gap-3">
              {selectedCards.map((cardId, index) => {
                const card = cardOptions.find(c => c.id === cardId);
                return card ? (
                  <motion.div
                    key={cardId}
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.1 * index }}
                  >
                    {card.preview}
                  </motion.div>
                ) : (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="bg-muted/50 p-3 rounded-lg border-2 border-dashed border-muted-foreground/30"
                  >
                    <div className="text-sm text-muted-foreground">Select a card</div>
                  </motion.div>
                );
              })}
              
              {/* Fill empty slots */}
              {Array.from({ length: 2 - selectedCards.length }).map((_, index) => (
                <motion.div
                  key={`empty-${index}`}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="bg-muted/50 p-3 rounded-lg border-2 border-dashed border-muted-foreground/30"
                >
                  <div className="text-sm text-muted-foreground">Select a card</div>
                </motion.div>
              ))}
            </div>
          </div>
        </Card>
      </motion.div>

      {/* Card Selection */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="space-y-4"
      >
        <h3 className="text-sm text-muted-foreground">Available Cards</h3>
        <div className="grid grid-cols-2 gap-3">
          {cardOptions.map((card, index) => (
            <motion.div
              key={card.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 * index }}
              whileHover={{ scale: card.available ? 1.02 : 1 }}
              whileTap={{ scale: card.available ? 0.98 : 1 }}
              onClick={() => toggleCard(card.id)}
              className={`
                relative p-4 rounded-xl border-2 transition-all duration-200 cursor-pointer
                ${selectedCards.includes(card.id)
                  ? 'border-foreground bg-accent shadow-md' 
                  : card.available
                  ? 'border-border/50 bg-card hover:border-border hover:shadow-sm'
                  : 'border-border/30 bg-muted/50 cursor-not-allowed'
                }
              `}
            >
              {/* Selection indicator */}
              <AnimatePresence>
                {selectedCards.includes(card.id) && (
                  <motion.div
                    initial={{ scale: 0, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0, opacity: 0 }}
                    className="absolute top-2 right-2 w-5 h-5 bg-foreground rounded-full flex items-center justify-center"
                  >
                    <Check className="w-3 h-3 text-background" />
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Lock indicator for unavailable cards */}
              {!card.available && (
                <div className="absolute top-2 right-2 w-5 h-5 bg-muted-foreground rounded-full flex items-center justify-center">
                  <Lock className="w-3 h-3 text-background" />
                </div>
              )}

              <div className="text-center space-y-2">
                <div className="text-2xl">{card.emoji}</div>
                <div className="space-y-1">
                  <div className={`
                    text-sm font-medium
                    ${card.available ? 'text-foreground' : 'text-muted-foreground'}
                  `}>
                    {card.name}
                  </div>
                  <div className="text-xs text-muted-foreground">
                    {card.available ? card.description : 'Coming Soon'}
                  </div>
                </div>
              </div>

              {/* Ripple effect */}
              {selectedCards.includes(card.id) && (
                <motion.div
                  initial={{ scale: 0, opacity: 0.5 }}
                  animate={{ scale: 2, opacity: 0 }}
                  transition={{ duration: 0.6 }}
                  className="absolute inset-0 rounded-xl bg-foreground/20 pointer-events-none"
                />
              )}
            </motion.div>
          ))}
        </div>
      </motion.div>

      {/* Continue Button */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6 }}
        className="pt-6"
      >
        <Button
          onClick={handleContinue}
          disabled={selectedCards.length !== 2}
          className="w-full bg-foreground text-background hover:bg-foreground/90 transition-colors duration-200"
        >
          Continue with {selectedCards.length}/2 cards
          <ChevronRight className="w-4 h-4 ml-2" />
        </Button>
      </motion.div>
    </motion.div>
  );
}
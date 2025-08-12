"use client";

import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Button } from '../ui/button';
import { Card } from '../ui/card';
import { ArrowLeft, ChevronRight, Check } from 'lucide-react';
import { UserPreferences } from './OnboardingFlow';

interface PreferencesScreenProps {
  onNext: () => void;
  onBack: () => void;
  onUpdatePreferences: (updates: Partial<UserPreferences>) => void;
  preferences: UserPreferences;
}

interface FocusArea {
  id: string;
  name: string;
  emoji: string;
  description: string;
  color: string;
  available: boolean;
}

export function PreferencesScreen({ onNext, onBack, onUpdatePreferences, preferences }: PreferencesScreenProps) {
  const [selectedAreas, setSelectedAreas] = useState<string[]>(preferences.focusAreas || []);

  const hapticFeedback = () => {
    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      navigator.vibrate(30);
    }
  };

  const focusAreas: FocusArea[] = [
    {
      id: 'productivity',
      name: 'Productivity',
      emoji: '⚡',
      description: 'Tasks, goals & organization',
      color: 'from-blue-500 to-indigo-500',
      available: true
    },
    {
      id: 'health',
      name: 'Health',
      emoji: '🏃‍♂️',
      description: 'Fitness, nutrition & wellness',
      color: 'from-green-500 to-emerald-500',
      available: true
    },
    {
      id: 'finance',
      name: 'Finance',
      emoji: '💰',
      description: 'Budget, expenses & savings',
      color: 'from-yellow-500 to-orange-500',
      available: true
    },
    {
      id: 'mood',
      name: 'Mood Tracking',
      emoji: '🌤️',
      description: 'Emotional wellness & mindfulness',
      color: 'from-purple-500 to-pink-500',
      available: false
    },
    {
      id: 'learning',
      name: 'Learning',
      emoji: '📚',
      description: 'Skills, courses & knowledge',
      color: 'from-red-500 to-pink-500',
      available: false
    },
    {
      id: 'social',
      name: 'Social',
      emoji: '👥',
      description: 'Relationships & connections',
      color: 'from-cyan-500 to-teal-500',
      available: false
    }
  ];

  const toggleArea = (areaId: string) => {
    const area = focusAreas.find(a => a.id === areaId);
    if (!area?.available) {
      hapticFeedback();
      return;
    }

    hapticFeedback();
    setSelectedAreas(prev => 
      prev.includes(areaId) 
        ? prev.filter(id => id !== areaId)
        : [...prev, areaId]
    );
  };

  const handleContinue = () => {
    onUpdatePreferences({ focusAreas: selectedAreas });
    onNext();
  };

  const getUpcomingFeatures = () => {
    return selectedAreas
      .map(id => focusAreas.find(area => area.id === id && !area.available))
      .filter(Boolean);
  };

  const upcomingFeatures = getUpcomingFeatures();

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
            Your Focus Areas
          </motion.h1>
          <motion.p
            className="text-muted-foreground text-sm"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            What matters most to you?
          </motion.p>
        </div>
      </div>

      {/* Focus Areas Grid */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="grid grid-cols-2 gap-4 mb-6"
      >
        {focusAreas.map((area, index) => (
          <motion.div
            key={area.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 * index }}
            whileHover={{ scale: area.available ? 1.02 : 1 }}
            whileTap={{ scale: area.available ? 0.98 : 1 }}
            onClick={() => toggleArea(area.id)}
            className={`
              relative p-4 rounded-xl border-2 transition-all duration-200 cursor-pointer
              ${selectedAreas.includes(area.id)
                ? 'border-foreground bg-accent shadow-md' 
                : area.available
                ? 'border-border/50 bg-card hover:border-border hover:shadow-sm'
                : 'border-border/30 bg-muted/50 cursor-not-allowed opacity-75'
              }
            `}
          >
            {/* Selection indicator */}
            {selectedAreas.includes(area.id) && (
              <motion.div
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="absolute top-2 right-2 w-5 h-5 bg-foreground rounded-full flex items-center justify-center"
              >
                <Check className="w-3 h-3 text-background" />
              </motion.div>
            )}

            {/* Coming soon badge */}
            {!area.available && (
              <div className="absolute top-2 right-2 px-2 py-1 bg-muted-foreground/20 rounded-full">
                <span className="text-xs text-muted-foreground">Soon</span>
              </div>
            )}

            <div className="text-center space-y-3">
              <motion.div
                className={`w-12 h-12 mx-auto rounded-xl bg-gradient-to-br ${area.color} flex items-center justify-center shadow-lg`}
                whileHover={area.available ? { rotate: 5 } : {}}
                transition={{ duration: 0.2 }}
              >
                <span className="text-2xl">{area.emoji}</span>
              </motion.div>
              
              <div className="space-y-1">
                <div className={`
                  text-sm font-medium
                  ${area.available ? 'text-foreground' : 'text-muted-foreground'}
                `}>
                  {area.name}
                </div>
                <div className="text-xs text-muted-foreground">
                  {area.description}
                </div>
              </div>
            </div>

            {/* Ripple effect */}
            {selectedAreas.includes(area.id) && (
              <motion.div
                initial={{ scale: 0, opacity: 0.5 }}
                animate={{ scale: 2, opacity: 0 }}
                transition={{ duration: 0.6 }}
                className="absolute inset-0 rounded-xl bg-foreground/20 pointer-events-none"
              />
            )}
          </motion.div>
        ))}
      </motion.div>

      {/* Summary */}
      {selectedAreas.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
        >
          <Card className="p-4 bg-card border-border/50 shadow-sm">
            <h3 className="text-sm text-muted-foreground mb-3">Your personalized experience will include:</h3>
            <div className="space-y-2">
              {selectedAreas.map(areaId => {
                const area = focusAreas.find(a => a.id === areaId);
                if (!area) return null;
                
                return (
                  <motion.div
                    key={areaId}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.1 }}
                    className="flex items-center gap-3"
                  >
                    <div className="text-sm">{area.emoji}</div>
                    <div className="flex-1">
                      <div className="text-sm text-foreground">{area.name}</div>
                      {!area.available && (
                        <div className="text-xs text-muted-foreground">Coming soon</div>
                      )}
                    </div>
                    {area.available && (
                      <div className="w-2 h-2 bg-green-500 rounded-full" />
                    )}
                  </motion.div>
                );
              })}
            </div>
            
            {upcomingFeatures.length > 0 && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.7 }}
                className="mt-4 p-3 bg-accent/30 rounded-lg"
              >
                <div className="text-xs text-muted-foreground mb-1">Coming Soon</div>
                <div className="text-sm text-foreground">
                  {upcomingFeatures.length > 1 
                    ? `${upcomingFeatures.length} features you selected are in development!`
                    : `${upcomingFeatures[0]?.name} feature is in development!`
                  }
                </div>
              </motion.div>
            )}
          </Card>
        </motion.div>
      )}

      {/* Continue Button */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6 }}
        className="pt-6"
      >
        <Button
          onClick={handleContinue}
          disabled={selectedAreas.length === 0}
          className="w-full bg-foreground text-background hover:bg-foreground/90 transition-colors duration-200"
        >
          {selectedAreas.length === 0 
            ? 'Select at least one area' 
            : `Continue with ${selectedAreas.length} focus area${selectedAreas.length > 1 ? 's' : ''}`
          }
          <ChevronRight className="w-4 h-4 ml-2" />
        </Button>
      </motion.div>
    </motion.div>
  );
}
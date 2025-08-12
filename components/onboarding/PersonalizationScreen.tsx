"use client";

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Button } from '../ui/button';
import { Card } from '../ui/card';
import { Sparkles, Heart, Zap, Target } from 'lucide-react';
import { UserPreferences } from './OnboardingFlow';

interface PersonalizationScreenProps {
  onComplete: () => void;
  preferences: UserPreferences;
}

// Confetti component
const ConfettiPiece = ({ delay, color }: { delay: number; color: string }) => (
  <motion.div
    className={`absolute w-2 h-2 ${color} rounded-full`}
    style={{
      left: '50%',
      top: '50%',
    }}
    initial={{ 
      scale: 0, 
      x: 0, 
      y: 0,
      rotate: 0 
    }}
    animate={{
      scale: [0, 1, 0],
      x: (Math.random() - 0.5) * 300,
      y: (Math.random() - 0.5) * 300,
      rotate: Math.random() * 360
    }}
    transition={{
      duration: 2,
      delay,
      ease: "easeOut"
    }}
  />
);

export function PersonalizationScreen({ onComplete, preferences }: PersonalizationScreenProps) {
  const [currentStep, setCurrentStep] = useState<'generating' | 'summary' | 'ready'>('generating');
  const [showConfetti, setShowConfetti] = useState(false);

  useEffect(() => {
    // Simulate AI generation
    const timer = setTimeout(() => {
      setCurrentStep('summary');
    }, 2500);

    return () => clearTimeout(timer);
  }, []);

  const hapticFeedback = (intensity: 'light' | 'medium' | 'heavy' = 'medium') => {
    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      const patterns = {
        light: 20,
        medium: 40,
        heavy: 60
      };
      navigator.vibrate(patterns[intensity]);
    }
  };

  const handleGetStarted = () => {
    hapticFeedback('heavy');
    setShowConfetti(true);
    setCurrentStep('ready');
    
    setTimeout(() => {
      onComplete();
    }, 3000);
  };

  const getPersonalizedSummary = () => {
    const cards = preferences.selectedCards.map(id => {
      const cardNames: Record<string, string> = {
        wallet: 'Wallet',
        health: 'Health',
        mood: 'Mood',
        weight: 'Weight'
      };
      return cardNames[id] || id;
    }).join(' & ');

    const fitness = preferences.fitnessType 
      ? `${preferences.workoutSplit || ''} ${preferences.fitnessType} plan`
      : 'custom fitness tracking';

    const weight = preferences.weightGoal 
      ? `${preferences.weightGoal} weight goal tracking`
      : null;

    return {
      cards,
      fitness,
      weight,
      focusCount: preferences.focusAreas.length
    };
  };

  const summary = getPersonalizedSummary();

  const renderGenerating = () => (
    <motion.div
      key="generating"
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      className="flex flex-col items-center justify-center min-h-[60vh] text-center space-y-8"
    >
      {/* AI Animation */}
      <div className="relative">
        <motion.div
          className="w-24 h-24 bg-gradient-to-br from-purple-500 to-pink-500 rounded-2xl flex items-center justify-center shadow-lg"
          animate={{
            rotate: [0, 5, -5, 0],
            scale: [1, 1.05, 1],
          }}
          transition={{
            duration: 2,
            repeat: Infinity,
            ease: "easeInOut"
          }}
        >
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
          >
            <Sparkles className="w-12 h-12 text-white" />
          </motion.div>
        </motion.div>

        {/* Floating dots */}
        {[...Array(8)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute w-2 h-2 bg-purple-400 rounded-full"
            style={{
              top: '50%',
              left: '50%',
            }}
            animate={{
              x: [0, Math.cos(i * 45 * Math.PI / 180) * 60],
              y: [0, Math.sin(i * 45 * Math.PI / 180) * 60],
              opacity: [0, 1, 0],
              scale: [0, 1, 0]
            }}
            transition={{
              duration: 2,
              repeat: Infinity,
              delay: i * 0.2,
              ease: "easeInOut"
            }}
          />
        ))}
      </div>

      <div className="space-y-4">
        <motion.h2
          className="text-2xl text-foreground"
          animate={{
            opacity: [0.7, 1, 0.7]
          }}
          transition={{
            duration: 2,
            repeat: Infinity,
            ease: "easeInOut"
          }}
        >
          Personalizing your Life OS
        </motion.h2>
        
        <motion.div className="space-y-2">
          {[
            'Analyzing your preferences...',
            'Configuring your dashboard...',
            'Setting up your goals...',
            'Almost ready...'
          ].map((text, index) => (
            <motion.p
              key={text}
              className="text-muted-foreground text-sm"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: index * 0.6 }}
            >
              {text}
            </motion.p>
          ))}
        </motion.div>
      </div>
    </motion.div>
  );

  const renderSummary = () => (
    <motion.div
      key="summary"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="flex flex-col items-center text-center space-y-8"
    >
      {/* Success Icon */}
      <motion.div
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ type: "spring", stiffness: 200, delay: 0.2 }}
        className="relative"
      >
        <motion.div
          className="w-20 h-20 bg-gradient-to-br from-green-500 to-emerald-500 rounded-2xl flex items-center justify-center shadow-lg"
          animate={{
            boxShadow: [
              '0 10px 25px rgba(0,0,0,0.1)',
              '0 15px 35px rgba(16, 185, 129, 0.3)',
              '0 10px 25px rgba(0,0,0,0.1)'
            ]
          }}
          transition={{
            duration: 3,
            repeat: Infinity,
            ease: "easeInOut"
          }}
        >
          <Heart className="w-10 h-10 text-white" />
        </motion.div>
        
        {/* Success particles */}
        {[...Array(6)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute w-1 h-1 bg-green-400 rounded-full"
            style={{
              top: '50%',
              left: '50%',
            }}
            animate={{
              x: [0, Math.cos(i * 60 * Math.PI / 180) * 60],
              y: [0, Math.sin(i * 60 * Math.PI / 180) * 60],
              opacity: [0, 1, 0],
              scale: [0, 1, 0]
            }}
            transition={{
              duration: 2,
              repeat: Infinity,
              delay: 0.5 + (i * 0.2),
              ease: "easeOut"
            }}
          />
        ))}
      </motion.div>

      {/* AI Summary */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="space-y-4"
      >
        <h2 className="text-2xl text-foreground">
          Perfect, {preferences.name}! 🎉
        </h2>
        <p className="text-muted-foreground">
          Your Life OS is ready to help you thrive
        </p>
      </motion.div>

      {/* Personalized Summary */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6 }}
        className="w-full space-y-4"
      >
        <Card className="p-6 bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-900/10 dark:to-purple-900/10 border-border/50 shadow-sm">
          <h3 className="text-lg font-medium text-foreground mb-4 flex items-center gap-2">
            <Zap className="w-5 h-5 text-blue-500" />
            Your Personalized Setup
          </h3>
          
          <div className="space-y-3 text-sm">
            <div className="flex items-start gap-3">
              <div className="w-6 h-6 bg-blue-100 dark:bg-blue-900/20 rounded-full flex items-center justify-center mt-0.5">
                <span className="text-xs">📊</span>
              </div>
              <div>
                <div className="font-medium text-foreground">Dashboard Cards</div>
                <div className="text-muted-foreground">
                  You'll see {summary.cards} on your home screen
                </div>
              </div>
            </div>

            {summary.fitness && (
              <div className="flex items-start gap-3">
                <div className="w-6 h-6 bg-green-100 dark:bg-green-900/20 rounded-full flex items-center justify-center mt-0.5">
                  <span className="text-xs">💪</span>
                </div>
                <div>
                  <div className="font-medium text-foreground">Fitness Plan</div>
                  <div className="text-muted-foreground">
                    {summary.fitness} configured
                  </div>
                </div>
              </div>
            )}

            {summary.weight && (
              <div className="flex items-start gap-3">
                <div className="w-6 h-6 bg-purple-100 dark:bg-purple-900/20 rounded-full flex items-center justify-center mt-0.5">
                  <Target className="w-3 h-3 text-purple-500" />
                </div>
                <div>
                  <div className="font-medium text-foreground">Weight Goals</div>
                  <div className="text-muted-foreground">
                    {summary.weight} set up
                  </div>
                </div>
              </div>
            )}

            <div className="flex items-start gap-3">
              <div className="w-6 h-6 bg-yellow-100 dark:bg-yellow-900/20 rounded-full flex items-center justify-center mt-0.5">
                <span className="text-xs">🎯</span>
              </div>
              <div>
                <div className="font-medium text-foreground">Focus Areas</div>
                <div className="text-muted-foreground">
                  {summary.focusCount} area{summary.focusCount > 1 ? 's' : ''} selected for personalization
                </div>
              </div>
            </div>
          </div>
        </Card>
      </motion.div>

      {/* CTA Button */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.8 }}
        className="w-full pt-4"
      >
        <motion.div
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
        >
          <Button
            onClick={handleGetStarted}
            className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white transition-all duration-300 h-12 text-lg"
          >
            <Sparkles className="w-5 h-5 mr-2" />
            Launch My Life OS
          </Button>
        </motion.div>
      </motion.div>
    </motion.div>
  );

  const renderReady = () => (
    <motion.div
      key="ready"
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      className="flex flex-col items-center justify-center min-h-[60vh] text-center space-y-8 relative"
    >
      {/* Confetti */}
      <AnimatePresence>
        {showConfetti && (
          <div className="absolute inset-0 pointer-events-none overflow-hidden">
            {Array.from({ length: 30 }).map((_, i) => (
              <ConfettiPiece 
                key={i} 
                delay={i * 0.1} 
                color={[
                  'bg-blue-500', 'bg-purple-500', 'bg-green-500', 
                  'bg-yellow-500', 'bg-red-500', 'bg-pink-500'
                ][i % 6]}
              />
            ))}
          </div>
        )}
      </AnimatePresence>

      <motion.div
        animate={{
          scale: [1, 1.1, 1],
          rotate: [0, 5, -5, 0]
        }}
        transition={{
          duration: 2,
          repeat: Infinity,
          ease: "easeInOut"
        }}
        className="text-6xl"
      >
        🚀
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="space-y-4"
      >
        <h2 className="text-3xl text-foreground">
          Welcome to Life OS!
        </h2>
        <p className="text-muted-foreground">
          Your personalized productivity companion is ready
        </p>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, scale: 0 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.4, type: "spring", stiffness: 200 }}
        className="text-4xl"
      >
        ✨
      </motion.div>
    </motion.div>
  );

  return (
    <div className="min-h-screen flex items-center justify-center py-8">
      <div className="w-full max-w-md">
        <AnimatePresence mode="wait">
          {currentStep === 'generating' && renderGenerating()}
          {currentStep === 'summary' && renderSummary()}
          {currentStep === 'ready' && renderReady()}
        </AnimatePresence>
      </div>
    </div>
  );
}
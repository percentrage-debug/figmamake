"use client";

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { WelcomeScreen } from './WelcomeScreen';
import { CardCustomizationScreen } from './CardCustomizationScreen';
import { FitnessSetupScreen } from './FitnessSetupScreen';
import { PreferencesScreen } from './PreferencesScreen';
import { PersonalizationScreen } from './PersonalizationScreen';

export type OnboardingStep = 'welcome' | 'cards' | 'fitness' | 'preferences' | 'personalization';

export interface UserPreferences {
  name: string;
  email: string;
  selectedCards: string[];
  fitnessType: 'workout' | 'swimming' | 'cardio' | null;
  workoutSplit: '3-day' | '5-day' | '6-day' | null;
  workoutDays: string[];
  weightGoal: 'gaining' | 'losing' | null;
  targetWeight: number | null;
  weeklyGoal: number | null;
  focusAreas: string[];
}

interface OnboardingFlowProps {
  onComplete: (preferences: UserPreferences) => void;
}

export function OnboardingFlow({ onComplete }: OnboardingFlowProps) {
  const [currentStep, setCurrentStep] = useState<OnboardingStep>('welcome');
  const [preferences, setPreferences] = useState<UserPreferences>({
    name: '',
    email: '',
    selectedCards: ['wallet', 'health'],
    fitnessType: null,
    workoutSplit: null,
    workoutDays: [],
    weightGoal: null,
    targetWeight: null,
    weeklyGoal: null,
    focusAreas: []
  });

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

  const nextStep = () => {
    hapticFeedback('light');
    const steps: OnboardingStep[] = ['welcome', 'cards', 'fitness', 'preferences', 'personalization'];
    const currentIndex = steps.indexOf(currentStep);
    if (currentIndex < steps.length - 1) {
      setCurrentStep(steps[currentIndex + 1]);
    }
  };

  const previousStep = () => {
    hapticFeedback('light');
    const steps: OnboardingStep[] = ['welcome', 'cards', 'fitness', 'preferences', 'personalization'];
    const currentIndex = steps.indexOf(currentStep);
    if (currentIndex > 0) {
      setCurrentStep(steps[currentIndex - 1]);
    }
  };

  const updatePreferences = (updates: Partial<UserPreferences>) => {
    setPreferences(prev => ({ ...prev, ...updates }));
  };

  const handleComplete = () => {
    hapticFeedback('heavy');
    onComplete(preferences);
  };

  const getStepProgress = () => {
    const steps = ['welcome', 'cards', 'fitness', 'preferences', 'personalization'];
    return (steps.indexOf(currentStep) + 1) / steps.length;
  };

  return (
    <div className="min-h-screen bg-background overflow-hidden">
      {/* Progress bar */}
      <motion.div
        className="fixed top-0 left-0 right-0 h-1 bg-muted z-50"
        initial={{ opacity: 0 }}
        animate={{ opacity: currentStep !== 'welcome' ? 1 : 0 }}
        transition={{ duration: 0.3 }}
      >
        <motion.div
          className="h-full bg-foreground origin-left"
          initial={{ scaleX: 0 }}
          animate={{ scaleX: getStepProgress() }}
          transition={{ duration: 0.5, ease: "easeOut" }}
        />
      </motion.div>

      <div className="container mx-auto px-6 py-8 max-w-md">
        <AnimatePresence mode="wait">
          {currentStep === 'welcome' && (
            <WelcomeScreen
              key="welcome"
              onNext={nextStep}
              onUpdatePreferences={updatePreferences}
              preferences={preferences}
            />
          )}
          {currentStep === 'cards' && (
            <CardCustomizationScreen
              key="cards"
              onNext={nextStep}
              onBack={previousStep}
              onUpdatePreferences={updatePreferences}
              preferences={preferences}
            />
          )}
          {currentStep === 'fitness' && (
            <FitnessSetupScreen
              key="fitness"
              onNext={nextStep}
              onBack={previousStep}
              onUpdatePreferences={updatePreferences}
              preferences={preferences}
            />
          )}
          {currentStep === 'preferences' && (
            <PreferencesScreen
              key="preferences"
              onNext={nextStep}
              onBack={previousStep}
              onUpdatePreferences={updatePreferences}
              preferences={preferences}
            />
          )}
          {currentStep === 'personalization' && (
            <PersonalizationScreen
              key="personalization"
              onComplete={handleComplete}
              preferences={preferences}
            />
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
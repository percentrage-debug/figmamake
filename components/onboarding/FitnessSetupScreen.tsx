"use client";

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Card } from '../ui/card';
import { ArrowLeft, ChevronRight, Target, TrendingUp, TrendingDown } from 'lucide-react';
import { UserPreferences } from './OnboardingFlow';

interface FitnessSetupScreenProps {
  onNext: () => void;
  onBack: () => void;
  onUpdatePreferences: (updates: Partial<UserPreferences>) => void;
  preferences: UserPreferences;
}

export function FitnessSetupScreen({ onNext, onBack, onUpdatePreferences, preferences }: FitnessSetupScreenProps) {
  const [currentStep, setCurrentStep] = useState<'activity' | 'workout' | 'weight'>('activity');
  const [fitnessType, setFitnessType] = useState<'workout' | 'swimming' | 'cardio' | null>(preferences.fitnessType);
  const [workoutSplit, setWorkoutSplit] = useState<'3-day' | '5-day' | '6-day' | null>(preferences.workoutSplit);
  const [workoutDays, setWorkoutDays] = useState<string[]>(preferences.workoutDays || []);
  const [weightGoal, setWeightGoal] = useState<'gaining' | 'losing' | null>(preferences.weightGoal);
  const [targetWeight, setTargetWeight] = useState(preferences.targetWeight?.toString() || '');
  const [weeklyGoal, setWeeklyGoal] = useState(preferences.weeklyGoal?.toString() || '');

  const hapticFeedback = () => {
    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      navigator.vibrate(30);
    }
  };

  const hasWeightCard = preferences.selectedCards.includes('weight');

  const activityOptions = [
    {
      id: 'workout',
      name: 'Workout',
      emoji: '🏋️',
      description: 'Strength training & gym',
      color: 'from-red-500 to-orange-500'
    },
    {
      id: 'swimming',
      name: 'Swimming',
      emoji: '🏊',
      description: 'Pool workouts & laps',
      color: 'from-blue-500 to-cyan-500'
    },
    {
      id: 'cardio',
      name: 'Cardio',
      emoji: '🏃‍♂️',
      description: 'Running & endurance',
      color: 'from-green-500 to-emerald-500'
    }
  ];

  const splitOptions = [
    {
      id: '3-day',
      name: '3-Day Split',
      description: 'Full body focus',
      days: ['Push', 'Pull', 'Legs']
    },
    {
      id: '5-day',
      name: '5-Day Split',
      description: 'Muscle group focus',
      days: ['Push', 'Pull', 'Legs', 'Upper', 'Lower']
    },
    {
      id: '6-day',
      name: '6-Day Split',
      description: 'Advanced training',
      days: ['Push', 'Pull', 'Legs', 'Push', 'Pull', 'Legs']
    }
  ];

  const handleActivitySelect = (activity: 'workout' | 'swimming' | 'cardio') => {
    hapticFeedback();
    setFitnessType(activity);
    
    if (activity === 'workout') {
      setCurrentStep('workout');
    } else if (hasWeightCard) {
      setCurrentStep('weight');
    } else {
      handleContinue();
    }
  };

  const handleSplitSelect = (split: '3-day' | '5-day' | '6-day') => {
    hapticFeedback();
    setWorkoutSplit(split);
    const defaultDays = splitOptions.find(s => s.id === split)?.days || [];
    setWorkoutDays(defaultDays);
    
    if (hasWeightCard) {
      setCurrentStep('weight');
    } else {
      handleContinue();
    }
  };

  const handleDayNameChange = (index: number, value: string) => {
    const newDays = [...workoutDays];
    newDays[index] = value;
    setWorkoutDays(newDays);
  };

  const handleContinue = () => {
    onUpdatePreferences({
      fitnessType,
      workoutSplit,
      workoutDays,
      weightGoal,
      targetWeight: targetWeight ? parseFloat(targetWeight) : null,
      weeklyGoal: weeklyGoal ? parseFloat(weeklyGoal) : null
    });
    onNext();
  };

  const renderActivityStep = () => (
    <motion.div
      key="activity"
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="space-y-6"
    >
      <div className="text-center space-y-3 mb-8">
        <motion.h2
          className="text-xl text-foreground"
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          How do you like to stay active?
        </motion.h2>
        <motion.p
          className="text-muted-foreground"
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          Choose your preferred activity type
        </motion.p>
      </div>

      <div className="space-y-4">
        {activityOptions.map((option, index) => (
          <motion.div
            key={option.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 * index }}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => handleActivitySelect(option.id as any)}
            className="cursor-pointer"
          >
            <Card className="p-6 bg-card border-border/50 shadow-sm hover:shadow-md transition-all duration-200">
              <div className="flex items-center space-x-4">
                <motion.div
                  className={`w-14 h-14 rounded-xl bg-gradient-to-br ${option.color} flex items-center justify-center shadow-lg`}
                  whileHover={{ rotate: 5 }}
                  transition={{ duration: 0.2 }}
                >
                  <span className="text-2xl">{option.emoji}</span>
                </motion.div>
                
                <div className="flex-1">
                  <h3 className="text-lg font-medium text-foreground">{option.name}</h3>
                  <p className="text-sm text-muted-foreground">{option.description}</p>
                </div>
                
                <ChevronRight className="w-5 h-5 text-muted-foreground" />
              </div>
            </Card>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );

  const renderWorkoutStep = () => (
    <motion.div
      key="workout"
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="space-y-6"
    >
      <div className="text-center space-y-3 mb-8">
        <motion.h2
          className="text-xl text-foreground"
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          Choose your workout split
        </motion.h2>
        <motion.p
          className="text-muted-foreground"
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          How many days per week do you train?
        </motion.p>
      </div>

      <div className="space-y-4">
        {splitOptions.map((option, index) => (
          <motion.div
            key={option.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 * index }}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => handleSplitSelect(option.id as any)}
            className="cursor-pointer"
          >
            <Card className="p-6 bg-card border-border/50 shadow-sm hover:shadow-md transition-all duration-200">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-medium text-foreground">{option.name}</h3>
                  <p className="text-sm text-muted-foreground mb-2">{option.description}</p>
                  <div className="flex flex-wrap gap-2">
                    {option.days.map((day, i) => (
                      <div
                        key={i}
                        className="px-2 py-1 bg-accent rounded-md text-xs text-accent-foreground"
                      >
                        {day}
                      </div>
                    ))}
                  </div>
                </div>
                <ChevronRight className="w-5 h-5 text-muted-foreground" />
              </div>
            </Card>
          </motion.div>
        ))}
      </div>

      {workoutSplit && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-4"
        >
          <h3 className="text-sm text-muted-foreground">Customize your workout days:</h3>
          <Card className="p-4 bg-card border-border/50 shadow-sm space-y-3">
            {workoutDays.map((day, index) => (
              <div key={index} className="flex items-center space-x-3">
                <div className="text-sm text-muted-foreground w-12">
                  Day {index + 1}
                </div>
                <Input
                  value={day}
                  onChange={(e) => handleDayNameChange(index, e.target.value)}
                  className="bg-background border-border/50 focus:border-border transition-colors"
                  placeholder={`Day ${index + 1} focus`}
                />
              </div>
            ))}
          </Card>
          
          <Button
            onClick={() => hasWeightCard ? setCurrentStep('weight') : handleContinue()}
            className="w-full bg-foreground text-background hover:bg-foreground/90 transition-colors duration-200"
          >
            {hasWeightCard ? 'Continue to Weight Goals' : 'Complete Setup'}
            <ChevronRight className="w-4 h-4 ml-2" />
          </Button>
        </motion.div>
      )}
    </motion.div>
  );

  const renderWeightStep = () => (
    <motion.div
      key="weight"
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="space-y-6"
    >
      <div className="text-center space-y-3 mb-8">
        <motion.h2
          className="text-xl text-foreground"
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          What's your weight goal?
        </motion.h2>
        <motion.p
          className="text-muted-foreground"
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          Are you looking to gain or lose weight?
        </motion.p>
      </div>

      <div className="grid grid-cols-2 gap-4 mb-6">
        {[
          { id: 'gaining', name: 'Gaining', icon: TrendingUp, color: 'from-green-500 to-emerald-500' },
          { id: 'losing', name: 'Losing', icon: TrendingDown, color: 'from-red-500 to-orange-500' }
        ].map((option) => (
          <motion.div
            key={option.id}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => {
              hapticFeedback();
              setWeightGoal(option.id as any);
            }}
            className={`
              p-6 rounded-xl border-2 transition-all duration-200 cursor-pointer text-center
              ${weightGoal === option.id
                ? 'border-foreground bg-accent shadow-md' 
                : 'border-border/50 bg-card hover:border-border hover:shadow-sm'
              }
            `}
          >
            <motion.div
              className={`w-12 h-12 mx-auto mb-3 rounded-xl bg-gradient-to-br ${option.color} flex items-center justify-center shadow-lg`}
              whileHover={{ rotate: 5 }}
              transition={{ duration: 0.2 }}
            >
              <option.icon className="w-6 h-6 text-white" />
            </motion.div>
            <div className="font-medium text-foreground">{option.name}</div>
          </motion.div>
        ))}
      </div>

      {weightGoal && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-4"
        >
          <Card className="p-6 bg-card border-border/50 shadow-sm space-y-4">
            <div className="flex items-center gap-2 mb-4">
              <Target className="w-4 h-4 text-muted-foreground" />
              <span className="text-sm text-muted-foreground">Goal Details</span>
            </div>
            
            <div className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm text-muted-foreground">
                  Target Weight (lbs)
                </label>
                <Input
                  type="number"
                  value={targetWeight}
                  onChange={(e) => setTargetWeight(e.target.value)}
                  placeholder="165"
                  className="bg-background border-border/50 focus:border-border transition-colors"
                />
              </div>
              
              <div className="space-y-2">
                <label className="text-sm text-muted-foreground">
                  Weekly Goal (lbs per week)
                </label>
                <Input
                  type="number"
                  step="0.5"
                  value={weeklyGoal}
                  onChange={(e) => setWeeklyGoal(e.target.value)}
                  placeholder={weightGoal === 'gaining' ? '0.5' : '-1'}
                  className="bg-background border-border/50 focus:border-border transition-colors"
                />
              </div>
            </div>
          </Card>

          <Button
            onClick={handleContinue}
            disabled={!targetWeight || !weeklyGoal}
            className="w-full bg-foreground text-background hover:bg-foreground/90 transition-colors duration-200"
          >
            Complete Setup
            <ChevronRight className="w-4 h-4 ml-2" />
          </Button>
        </motion.div>
      )}
    </motion.div>
  );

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
          onClick={() => currentStep === 'activity' ? onBack() : setCurrentStep('activity')}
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
            Fitness & Health
          </motion.h1>
          <motion.p
            className="text-muted-foreground text-sm"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            Set up your activity preferences
          </motion.p>
        </div>
      </div>

      <AnimatePresence mode="wait">
        {currentStep === 'activity' && renderActivityStep()}
        {currentStep === 'workout' && renderWorkoutStep()}
        {currentStep === 'weight' && renderWeightStep()}
      </AnimatePresence>
    </motion.div>
  );
}
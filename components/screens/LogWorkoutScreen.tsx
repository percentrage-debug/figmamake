"use client";

import React, { useState } from 'react';
import { motion } from 'motion/react';
import { ArrowLeft, Dumbbell, Clock, Target, CheckCircle } from 'lucide-react';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Card } from '../ui/card';

interface Workout {
  id: string;
  type: string;
  duration: number;
  intensity: 'low' | 'moderate' | 'high';
  notes?: string;
  date: string;
  createdAt: string;
}

interface LogWorkoutScreenProps {
  onBack: () => void;
  onAddWorkout: (workout: Omit<Workout, 'id' | 'createdAt'>) => void;
  recentWorkouts: Workout[];
}

export function LogWorkoutScreen({ onBack, onAddWorkout, recentWorkouts }: LogWorkoutScreenProps) {
  const [workoutType, setWorkoutType] = useState('');
  const [duration, setDuration] = useState('');
  const [intensity, setIntensity] = useState<'low' | 'moderate' | 'high'>('moderate');
  const [notes, setNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  const hapticFeedback = () => {
    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      navigator.vibrate(30);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!workoutType || !duration) return;
    
    setIsSubmitting(true);
    hapticFeedback();
    
    const workout = {
      type: workoutType,
      duration: parseInt(duration),
      intensity,
      notes: notes || undefined,
      date: new Date().toISOString()
    };

    onAddWorkout(workout);

    // Show success animation
    setShowSuccess(true);
    
    setTimeout(() => {
      setWorkoutType('');
      setDuration('');
      setIntensity('moderate');
      setNotes('');
      setIsSubmitting(false);
      setShowSuccess(false);
      
      setTimeout(() => {
        onBack();
      }, 500);
    }, 1500);
  };

  const workoutTypes = [
    '🏃‍♂️ Running',
    '🚴‍♂️ Cycling', 
    '🏋️‍♂️ Weight Training',
    '🧘‍♀️ Yoga',
    '🏊‍♂️ Swimming',
    '🥊 Boxing',
    '🚶‍♂️ Walking',
    '💃 Dance'
  ];

  const intensityOptions = [
    { value: 'low', label: 'Light', color: 'bg-green-100 dark:bg-green-900/20 text-green-700 dark:text-green-300' },
    { value: 'moderate', label: 'Moderate', color: 'bg-yellow-100 dark:bg-yellow-900/20 text-yellow-700 dark:text-yellow-300' },
    { value: 'high', label: 'Intense', color: 'bg-red-100 dark:bg-red-900/20 text-red-700 dark:text-red-300' },
  ];

  if (showSuccess) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="flex flex-col items-center justify-center min-h-[60vh] text-center space-y-6"
      >
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
          className="w-20 h-20 bg-green-100 dark:bg-green-900/20 rounded-full flex items-center justify-center"
        >
          <CheckCircle className="w-10 h-10 text-green-500" />
        </motion.div>
        
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <h2 className="text-xl text-foreground mb-2">Workout Logged!</h2>
          <p className="text-muted-foreground">
            Great job on your {duration} minute {workoutType.split(' ')[1]?.toLowerCase() || 'workout'}!
          </p>
        </motion.div>

        {/* Celebration effect */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          {Array.from({ length: 15 }).map((_, i) => (
            <motion.div
              key={i}
              className="absolute w-2 h-2 bg-gradient-to-r from-green-400 to-blue-400 rounded-full"
              style={{
                left: `${Math.random() * 100}%`,
                top: `${Math.random() * 100}%`,
              }}
              initial={{ scale: 0, rotate: 0 }}
              animate={{ 
                scale: [0, 1, 0],
                rotate: 360,
                y: [0, -50, 50]
              }}
              transition={{
                duration: 1.5,
                delay: i * 0.1,
                ease: "easeOut"
              }}
            />
          ))}
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      transition={{ duration: 0.4, ease: "easeOut" }}
      className="space-y-6"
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
            Log Workout
          </motion.h1>
          <motion.p
            className="text-muted-foreground text-sm"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            Track your fitness activity
          </motion.p>
        </div>
      </div>

      {/* Form */}
      <motion.form
        onSubmit={handleSubmit}
        className="space-y-6"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
      >
        <Card className="p-6 bg-card border-border/50 shadow-sm space-y-6">
          {/* Workout Type */}
          <div className="space-y-3">
            <label className="text-sm text-muted-foreground flex items-center gap-2">
              <Dumbbell className="w-4 h-4" />
              Workout Type
            </label>
            <div className="grid grid-cols-2 gap-2">
              {workoutTypes.map((type) => (
                <motion.button
                  key={type}
                  type="button"
                  onClick={() => {
                    setWorkoutType(type);
                    hapticFeedback();
                  }}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className={`
                    p-3 rounded-lg text-sm text-left transition-all duration-200
                    ${workoutType === type 
                      ? 'bg-accent border border-border' 
                      : 'bg-muted/50 hover:bg-muted border border-transparent'
                    }
                  `}
                >
                  {type}
                </motion.button>
              ))}
            </div>
          </div>

          {/* Duration */}
          <div className="space-y-2">
            <label className="text-sm text-muted-foreground flex items-center gap-2">
              <Clock className="w-4 h-4" />
              Duration (minutes)
            </label>
            <Input
              type="number"
              value={duration}
              onChange={(e) => setDuration(e.target.value)}
              placeholder="30"
              className="bg-background border-border/50 focus:border-border transition-colors"
              required
            />
          </div>

          {/* Intensity */}
          <div className="space-y-3">
            <label className="text-sm text-muted-foreground flex items-center gap-2">
              <Target className="w-4 h-4" />
              Intensity
            </label>
            <div className="grid grid-cols-3 gap-2">
              {intensityOptions.map((option) => (
                <motion.button
                  key={option.value}
                  type="button"
                  onClick={() => {
                    setIntensity(option.value as any);
                    hapticFeedback();
                  }}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className={`
                    p-3 rounded-lg text-sm transition-all duration-200
                    ${intensity === option.value 
                      ? `${option.color} border border-foreground/20` 
                      : 'bg-muted/50 hover:bg-muted border border-transparent'
                    }
                  `}
                >
                  {option.label}
                </motion.button>
              ))}
            </div>
          </div>

          {/* Notes */}
          <div className="space-y-2">
            <label className="text-sm text-muted-foreground">Notes (optional)</label>
            <Input
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="How did it go?"
              className="bg-background border-border/50 focus:border-border transition-colors"
            />
          </div>
        </Card>

        {/* Recent Workouts */}
        {recentWorkouts.length > 0 && (
          <Card className="p-4 bg-card border-border/50 shadow-sm">
            <h3 className="text-sm text-muted-foreground mb-3">Recent Workouts</h3>
            <div className="space-y-2">
              {recentWorkouts.map((workout, index) => (
                <motion.div
                  key={workout.id}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.5 + (index * 0.1) }}
                  className="flex justify-between items-center text-sm"
                >
                  <span className="text-foreground">
                    {workout.type} • {workout.duration}min
                  </span>
                  <span className="text-muted-foreground">
                    {new Date(workout.date).toLocaleDateString('en-US', { 
                      month: 'short', 
                      day: 'numeric' 
                    })}
                  </span>
                </motion.div>
              ))}
            </div>
          </Card>
        )}

        {/* Submit Button */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
        >
          <Button
            type="submit"
            className="w-full bg-green-600 hover:bg-green-700 text-white transition-colors duration-200"
            disabled={!workoutType || !duration || isSubmitting}
          >
            <Dumbbell className="w-4 h-4 mr-2" />
            {isSubmitting ? 'Logging Workout...' : 'Log Workout'}
          </Button>
        </motion.div>
      </motion.form>
    </motion.div>
  );
}
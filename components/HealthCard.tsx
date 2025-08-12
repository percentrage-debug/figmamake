"use client";

import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Card } from './ui/card';
import { Heart, Activity } from 'lucide-react';

interface HealthCardProps {
  steps: number;
  stepGoal: number;
  heartRate: number;
  className?: string;
}

export function HealthCard({ 
  steps, 
  stepGoal, 
  heartRate, 
  className = "" 
}: HealthCardProps) {
  const [animatedSteps, setAnimatedSteps] = useState(0);
  const [animatedHeartRate, setAnimatedHeartRate] = useState(0);

  useEffect(() => {
    // Animate counters
    const duration = 1500;
    const stepsIncrement = steps / 30;
    const heartRateIncrement = heartRate / 30;
    let currentSteps = 0;
    let currentHeartRate = 0;
    let step = 0;

    const timer = setInterval(() => {
      currentSteps += stepsIncrement;
      currentHeartRate += heartRateIncrement;
      step++;
      
      if (step >= 30) {
        setAnimatedSteps(steps);
        setAnimatedHeartRate(heartRate);
        clearInterval(timer);
      } else {
        setAnimatedSteps(Math.round(currentSteps));
        setAnimatedHeartRate(Math.round(currentHeartRate));
      }
    }, duration / 30);

    return () => clearInterval(timer);
  }, [steps, heartRate]);

  const hapticFeedback = () => {
    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      navigator.vibrate(20);
    }
  };

  const stepPercentage = Math.min((animatedSteps / stepGoal) * 100, 100);

  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.4 }}
    >
      <motion.div
        whileHover={{ scale: 1.01, y: -1 }}
        whileTap={{ scale: 0.99 }}
        onClick={hapticFeedback}
        className="h-full cursor-pointer"
      >
        <Card className="p-4 h-full bg-card border-border/50 shadow-sm hover:shadow-md transition-all duration-300">
          <div className="mb-3">
            <span className="text-muted-foreground text-sm">Health</span>
          </div>

          {/* Steps Section */}
          <div className="mb-4">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-1">
                <Activity className="w-3 h-3 text-muted-foreground" />
                <span className="text-xs text-muted-foreground">Steps</span>
              </div>
              <span className="text-xs text-muted-foreground">
                {animatedSteps.toLocaleString()}
              </span>
            </div>
            
            {/* Step progress bar */}
            <div className="w-full bg-muted rounded-full h-1 mb-1 overflow-hidden">
              <motion.div
                className="h-full bg-foreground rounded-full"
                initial={{ width: 0 }}
                animate={{ width: `${stepPercentage}%` }}
                transition={{ 
                  duration: 1, 
                  ease: "easeOut",
                  delay: 0.3 
                }}
              />
            </div>

            <div className="text-xs text-muted-foreground">
              {stepPercentage.toFixed(0)}% of goal
            </div>
          </div>

          {/* Heart Rate Section */}
          <div>
            <div className="flex items-center gap-1 mb-1">
              <motion.div
                animate={{
                  scale: [1, 1.1, 1]
                }}
                transition={{
                  duration: 1,
                  repeat: Infinity,
                  ease: "easeInOut"
                }}
              >
                <Heart className="w-3 h-3 text-red-500 fill-current" />
              </motion.div>
              <span className="text-xs text-muted-foreground">Heart Rate</span>
            </div>
            
            <div className="flex items-baseline gap-1">
              <motion.span
                className="text-sm"
                key={animatedHeartRate}
                initial={{ scale: 1.05 }}
                animate={{ scale: 1 }}
                transition={{ duration: 0.2 }}
              >
                {animatedHeartRate}
              </motion.span>
              <span className="text-xs text-muted-foreground">bpm</span>
            </div>
          </div>
        </Card>
      </motion.div>
    </motion.div>
  );
}
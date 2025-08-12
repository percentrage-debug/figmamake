"use client";

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Card } from './ui/card';

interface TaskProgressCardProps {
  completed: number;
  total: number;
  className?: string;
  onClick?: () => void;
}

// Simple confetti component
const ConfettiPiece = ({ delay }: { delay: number }) => (
  <motion.div
    className="absolute w-1 h-1 bg-foreground/40 rounded-full"
    initial={{ 
      x: 0, 
      y: 0, 
      scale: 0,
      rotate: 0 
    }}
    animate={{
      x: (Math.random() - 0.5) * 100,
      y: (Math.random() - 0.5) * 100,
      scale: [0, 1, 0],
      rotate: Math.random() * 360
    }}
    transition={{
      duration: 1,
      delay,
      ease: "easeOut"
    }}
  />
);

export function TaskProgressCard({ completed, total, className = "", onClick }: TaskProgressCardProps) {
  const [showConfetti, setShowConfetti] = useState(false);
  const percentage = Math.round((completed / total) * 100);
  const isComplete = percentage === 100;

  const hapticFeedback = () => {
    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      navigator.vibrate(30);
    }
  };

  const handleCardTap = () => {
    hapticFeedback();
    if (isComplete) {
      setShowConfetti(true);
      setTimeout(() => setShowConfetti(false), 1500);
    }
    onClick?.();
  };

  const getMotivationalMessage = () => {
    if (percentage === 100) return "All tasks completed! 🎉";
    if (percentage >= 80) return "Almost there!";
    if (percentage >= 60) return "Great progress";
    if (percentage >= 40) return "Keep going";
    if (percentage >= 20) return "Getting started";
    return "Let's begin";
  };

  return (
    <motion.div
      className={`relative ${className}`}
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay: 0.1 }}
    >
      <motion.div
        whileHover={{ scale: 1.01, y: -1 }}
        whileTap={{ scale: 0.99 }}
        onClick={handleCardTap}
        className="cursor-pointer"
      >
        <Card className="p-6 bg-card border-border/50 shadow-sm hover:shadow-md transition-all duration-300 overflow-hidden relative">
          <div className="relative z-10">
            <div className="flex items-start justify-between mb-4">
              <div className="flex-1">
                <motion.p
                  className="text-muted-foreground mb-1 text-sm"
                  animate={isComplete ? {
                    color: ['rgb(113, 113, 130)', 'rgb(34, 197, 94)', 'rgb(113, 113, 130)']
                  } : {}}
                  transition={{
                    duration: 2,
                    repeat: isComplete ? Infinity : 0,
                    ease: "easeInOut"
                  }}
                >
                  {completed} of {total} tasks completed
                </motion.p>
                <motion.p
                  className="text-foreground"
                  animate={isComplete ? {
                    scale: [1, 1.02, 1]
                  } : {}}
                  transition={{
                    duration: 2,
                    repeat: isComplete ? Infinity : 0,
                    ease: "easeInOut"
                  }}
                >
                  {getMotivationalMessage()}
                </motion.p>
              </div>
              
              <motion.div
                className="text-2xl ml-4"
                animate={{
                  rotate: [0, 10, -10, 0]
                }}
                transition={{
                  duration: 4,
                  repeat: Infinity,
                  ease: "easeInOut"
                }}
              >
                {isComplete ? '✨' : '📝'}
              </motion.div>
            </div>

            {/* Progress bar */}
            <div className="mb-2">
              <div className="flex justify-between text-sm mb-2">
                <span className="text-muted-foreground">Progress</span>
                <motion.span
                  className="text-foreground"
                  key={percentage}
                  initial={{ scale: 1.1 }}
                  animate={{ scale: 1 }}
                  transition={{ duration: 0.2 }}
                >
                  {percentage}%
                </motion.span>
              </div>
              
              <div className="relative w-full bg-muted rounded-full h-2 overflow-hidden">
                <motion.div
                  className="h-full rounded-full bg-foreground relative overflow-hidden"
                  initial={{ width: 0 }}
                  animate={{ width: `${percentage}%` }}
                  transition={{ 
                    duration: 1, 
                    ease: "easeOut",
                    delay: 0.3 
                  }}
                >
                  {/* Subtle shine effect */}
                  <motion.div
                    className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent"
                    animate={{
                      x: ['-100%', '100%']
                    }}
                    transition={{
                      duration: 2,
                      repeat: Infinity,
                      ease: "linear"
                    }}
                  />
                </motion.div>
              </div>
            </div>
          </div>

          {/* Confetti */}
          <AnimatePresence>
            {showConfetti && (
              <div className="absolute inset-0 pointer-events-none overflow-hidden">
                {Array.from({ length: 10 }).map((_, i) => (
                  <ConfettiPiece key={i} delay={i * 0.05} />
                ))}
              </div>
            )}
          </AnimatePresence>
        </Card>
      </motion.div>
    </motion.div>
  );
}
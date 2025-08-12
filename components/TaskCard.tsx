"use client";

import React, { useState, useRef } from 'react';
import { motion, useMotionValue, useTransform, AnimatePresence } from 'motion/react';
import { Check, Edit3, Clock, Sparkles } from 'lucide-react';
import { Card } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';

interface TaskCardProps {
  id: string;
  headline: string;
  description: string;
  datetime: string;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  completed?: boolean;
  onComplete?: (id: string) => void;
  onEdit?: (id: string) => void;
  className?: string;
}

const priorityConfig = {
  low: { color: 'bg-green-400', glow: 'shadow-green-400/50', label: 'Low' },
  medium: { color: 'bg-blue-400', glow: 'shadow-blue-400/50', label: 'Medium' },
  high: { color: 'bg-yellow-400', glow: 'shadow-yellow-400/50', label: 'High' },
  urgent: { color: 'bg-red-400', glow: 'shadow-red-400/50', label: 'Urgent' }
};

// Confetti component
const ConfettiPiece = ({ delay }: { delay: number }) => (
  <motion.div
    className="absolute w-2 h-2 rounded"
    style={{
      backgroundColor: ['#ff6b6b', '#4ecdc4', '#45b7d1', '#96ceb4', '#feca57'][Math.floor(Math.random() * 5)]
    }}
    initial={{ 
      x: 0, 
      y: 0, 
      scale: 0,
      rotate: 0 
    }}
    animate={{
      x: (Math.random() - 0.5) * 300,
      y: (Math.random() - 0.5) * 300,
      scale: [0, 1, 0],
      rotate: Math.random() * 360
    }}
    transition={{
      duration: 1.5,
      delay,
      ease: "easeOut"
    }}
  />
);

// Checkmark drawing animation component
const CheckmarkDraw = ({ isVisible }: { isVisible: boolean }) => (
  <AnimatePresence>
    {isVisible && (
      <motion.div
        className="absolute inset-0 flex items-center justify-center pointer-events-none"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
      >
        <motion.svg
          width="60"
          height="60"
          viewBox="0 0 60 60"
          className="text-green-500"
        >
          <motion.path
            d="M20 30 L28 38 L42 22"
            stroke="currentColor"
            strokeWidth="4"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 0.5, ease: "easeInOut" }}
          />
        </motion.svg>
      </motion.div>
    )}
  </AnimatePresence>
);

export function TaskCard({
  id,
  headline,
  description,
  datetime,
  priority,
  completed = false,
  onComplete,
  onEdit,
  className = ""
}: TaskCardProps) {
  const [isCompleted, setIsCompleted] = useState(completed);
  const [showConfetti, setShowConfetti] = useState(false);
  const [showCheckmark, setShowCheckmark] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  
  // Transform values for swipe feedback
  const rotateX = useTransform(y, [-100, 100], [5, -5]);
  const rotateY = useTransform(x, [-100, 100], [-5, 5]);
  const scale = useTransform(x, [-150, 0, 150], [0.95, 1, 0.95]);
  
  // Background color transforms for swipe feedback
  const backgroundOpacity = useTransform(x, [-150, -50, 0, 50, 150], [0.8, 0.3, 0, 0.3, 0.8]);
  const leftActionOpacity = useTransform(x, [-150, -50, 0], [1, 0.7, 0]);
  const rightActionOpacity = useTransform(x, [0, 50, 150], [0, 0.7, 1]);

  const priorityInfo = priorityConfig[priority];

  // Simulate haptic feedback
  const hapticFeedback = () => {
    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      navigator.vibrate(50);
    }
  };

  // Simulate sound feedback
  const soundFeedback = (type: 'complete' | 'swipe' | 'tap') => {
    // In a real app, you'd play actual sounds
    console.log(`🔊 Playing ${type} sound`);
  };

  const handleComplete = () => {
    if (isCompleted) return;
    
    hapticFeedback();
    soundFeedback('complete');
    
    setShowCheckmark(true);
    
    setTimeout(() => {
      setIsCompleted(true);
      setShowConfetti(true);
      onComplete?.(id);
      
      // Hide confetti after animation
      setTimeout(() => setShowConfetti(false), 2000);
      setTimeout(() => setShowCheckmark(false), 1000);
    }, 500);
  };

  const handleEdit = () => {
    hapticFeedback();
    soundFeedback('tap');
    onEdit?.(id);
  };

  const handleDragEnd = () => {
    const currentX = x.get();
    setIsDragging(false);
    
    if (currentX < -100) {
      // Swipe left - complete
      handleComplete();
    } else if (currentX > 100) {
      // Swipe right - edit
      handleEdit();
    }
    
    // Reset position
    x.set(0);
    y.set(0);
  };

  const formatDateTime = (datetime: string) => {
    const date = new Date(datetime);
    const now = new Date();
    const diffMs = date.getTime() - now.getTime();
    const diffDays = Math.ceil(diffMs / (1000 * 60 * 60 * 24));
    
    if (diffDays === 0) return 'Today';
    if (diffDays === 1) return 'Tomorrow';
    if (diffDays === -1) return 'Yesterday';
    if (diffDays > 0) return `In ${diffDays} days`;
    return `${Math.abs(diffDays)} days ago`;
  };

  return (
    <div className={`relative ${className}`}>
      {/* Swipe action backgrounds */}
      <motion.div
        className="absolute inset-0 bg-green-500 rounded-lg flex items-center justify-start pl-6"
        style={{ opacity: leftActionOpacity }}
      >
        <Check className="w-6 h-6 text-white" />
        <span className="ml-2 text-white font-medium">Complete</span>
      </motion.div>
      
      <motion.div
        className="absolute inset-0 bg-blue-500 rounded-lg flex items-center justify-end pr-6"
        style={{ opacity: rightActionOpacity }}
      >
        <span className="mr-2 text-white font-medium">Edit</span>
        <Edit3 className="w-6 h-6 text-white" />
      </motion.div>

      {/* Main card */}
      <motion.div
        drag
        dragConstraints={{ left: 0, right: 0, top: 0, bottom: 0 }}
        dragElastic={0.2}
        onDragStart={() => {
          setIsDragging(true);
          hapticFeedback();
          soundFeedback('swipe');
        }}
        onDragEnd={handleDragEnd}
        style={{ 
          x, 
          y, 
          rotateX, 
          rotateY, 
          scale,
          transformStyle: "preserve-3d"
        }}
        whileTap={{ scale: 0.98 }}
        whileHover={{ 
          scale: 1.02,
          transition: { duration: 0.2 }
        }}
        className={`relative cursor-grab active:cursor-grabbing ${isDragging ? 'z-10' : ''}`}
      >
        <Card className={`
          p-6 transition-all duration-300 ease-out
          bg-card hover:bg-accent/50
          border-border hover:border-accent-foreground/20
          shadow-lg hover:shadow-xl
          ${isCompleted ? 'opacity-60 bg-muted' : ''}
          ${isDragging ? 'shadow-2xl' : ''}
        `}>
          {/* Priority dot with glow effect */}
          <div className="flex items-start justify-between mb-4">
            <div className="flex items-center gap-3">
              <motion.div
                className={`
                  w-3 h-3 rounded-full ${priorityInfo.color}
                  shadow-lg ${priorityInfo.glow}
                `}
                animate={{
                  boxShadow: [
                    `0 0 10px ${priorityInfo.glow.split('/')[0].replace('shadow-', '')}`,
                    `0 0 20px ${priorityInfo.glow.split('/')[0].replace('shadow-', '')}`,
                    `0 0 10px ${priorityInfo.glow.split('/')[0].replace('shadow-', '')}`
                  ]
                }}
                transition={{
                  duration: 2,
                  repeat: Infinity,
                  ease: "easeInOut"
                }}
              />
              <Badge variant="outline" className="text-xs">
                {priorityInfo.label}
              </Badge>
            </div>
            
            <div className="flex items-center gap-2 text-muted-foreground text-sm">
              <Clock className="w-4 h-4" />
              {formatDateTime(datetime)}
            </div>
          </div>

          {/* Content */}
          <div className="space-y-3">
            <h3 className={`
              font-medium transition-all duration-300
              ${isCompleted ? 'line-through text-muted-foreground' : 'text-foreground'}
            `}>
              {headline}
            </h3>
            
            <p className={`
              text-sm transition-all duration-300
              ${isCompleted ? 'line-through text-muted-foreground' : 'text-muted-foreground'}
            `}>
              {description}
            </p>
          </div>

          {/* Complete button */}
          <div className="flex justify-end mt-6">
            <Button
              onClick={handleComplete}
              disabled={isCompleted}
              variant={isCompleted ? "outline" : "default"}
              size="sm"
              className="transition-all duration-300"
            >
              {isCompleted ? (
                <>
                  <Check className="w-4 h-4 mr-2" />
                  Completed
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 mr-2" />
                  Complete
                </>
              )}
            </Button>
          </div>

          {/* Checkmark drawing overlay */}
          <CheckmarkDraw isVisible={showCheckmark} />
        </Card>
      </motion.div>

      {/* Confetti */}
      <AnimatePresence>
        {showConfetti && (
          <div className="absolute inset-0 pointer-events-none overflow-hidden">
            {Array.from({ length: 20 }).map((_, i) => (
              <ConfettiPiece key={i} delay={i * 0.1} />
            ))}
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
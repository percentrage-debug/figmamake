"use client";

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Plus, DollarSign, Dumbbell, Scale } from 'lucide-react';
import { Button } from './ui/button';

interface PowerTool {
  id: string;
  label: string;
  icon: React.ReactNode;
  screen: 'add-task' | 'log-expense' | 'log-workout' | 'add-weight';
}

interface PowerToolsSectionProps {
  onNavigate: (screen: 'add-task' | 'log-expense' | 'log-workout' | 'add-weight') => void;
  className?: string;
}

// Ripple effect component
const RippleEffect = ({ x, y }: { x: number; y: number }) => (
  <motion.div
    className="absolute rounded-full bg-foreground/20 pointer-events-none"
    style={{
      left: x - 15,
      top: y - 15,
      width: 30,
      height: 30,
    }}
    initial={{ scale: 0, opacity: 1 }}
    animate={{ scale: 3, opacity: 0 }}
    exit={{ opacity: 0 }}
    transition={{ duration: 0.4, ease: "easeOut" }}
  />
);

export function PowerToolsSection({ onNavigate, className = "" }: PowerToolsSectionProps) {
  const [ripples, setRipples] = useState<Array<{ id: string; x: number; y: number }>>([]);

  const hapticFeedback = () => {
    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      navigator.vibrate(40);
    }
  };

  const createRipple = (event: React.MouseEvent<HTMLButtonElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    
    const rippleId = Date.now().toString();
    setRipples(prev => [...prev, { id: rippleId, x, y }]);
    
    // Remove ripple after animation
    setTimeout(() => {
      setRipples(prev => prev.filter(ripple => ripple.id !== rippleId));
    }, 400);
  };

  const handleToolClick = (tool: PowerTool, event: React.MouseEvent<HTMLButtonElement>) => {
    hapticFeedback();
    createRipple(event);
    
    // Delay navigation for ripple effect
    setTimeout(() => {
      onNavigate(tool.screen);
    }, 150);
  };

  const powerTools: PowerTool[] = [
    {
      id: 'add-task',
      label: 'Add task',
      icon: <Plus className="w-5 h-5" />,
      screen: 'add-task'
    },
    {
      id: 'log-expense',
      label: 'Log Expense',
      icon: <DollarSign className="w-5 h-5" />,
      screen: 'log-expense'
    },
    {
      id: 'log-workout',
      label: 'Log Workout',
      icon: <Dumbbell className="w-5 h-5" />,
      screen: 'log-workout'
    },
    {
      id: 'add-weight',
      label: 'Add Weight',
      icon: <Scale className="w-5 h-5" />,
      screen: 'add-weight'
    }
  ];

  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.5 }}
    >
      <motion.h2
        className="mb-6 text-muted-foreground"
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 0.6 }}
      >
        Power Tools
      </motion.h2>

      <div className="grid grid-cols-2 gap-3">
        {powerTools.map((tool, index) => (
          <motion.div
            key={tool.id}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ 
              delay: 0.7 + (index * 0.1),
              type: "spring",
              stiffness: 400,
              damping: 25
            }}
            whileHover={{ scale: 1.02, y: -2 }}
            whileTap={{ scale: 0.98 }}
          >
            <Button
              onClick={(e) => handleToolClick(tool, e)}
              className="
                relative w-full h-14 flex items-center justify-start gap-3 px-4 
                bg-card hover:bg-accent/50 
                border border-border/50 hover:border-border
                text-foreground
                shadow-sm hover:shadow-md
                transition-all duration-300 ease-out
                overflow-hidden group
                rounded-lg
              "
              variant="ghost"
            >
              {/* Icon */}
              <motion.div
                className="relative z-10 flex-shrink-0"
                animate={{
                  rotate: [0, 5, -5, 0]
                }}
                transition={{
                  duration: 6,
                  repeat: Infinity,
                  ease: "easeInOut",
                  delay: index * 0.5
                }}
              >
                <div className="p-2 rounded-md bg-muted/50 group-hover:bg-muted transition-colors duration-300">
                  {tool.icon}
                </div>
              </motion.div>

              {/* Label */}
              <span className="relative z-10 text-sm">
                {tool.label}
              </span>

              {/* Ripple effects */}
              <AnimatePresence>
                {ripples.map((ripple) => (
                  <RippleEffect
                    key={ripple.id}
                    x={ripple.x}
                    y={ripple.y}
                  />
                ))}
              </AnimatePresence>

              {/* Subtle gradient on hover */}
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-accent/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
            </Button>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
}
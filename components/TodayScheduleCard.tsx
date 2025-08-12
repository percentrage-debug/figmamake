"use client";

import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Card } from './ui/card';
import { Clock, CheckCircle, ChevronRight } from 'lucide-react';

interface ScheduleItem {
  id: string;
  time: string | null;
  title: string;
  completed?: boolean;
}

interface TodayScheduleCardProps {
  scheduleItems: ScheduleItem[];
  onToggleComplete?: (id: string) => void;
  onClick?: () => void;
  className?: string;
}

export function TodayScheduleCard({ 
  scheduleItems, 
  onToggleComplete, 
  onClick,
  className = "" 
}: TodayScheduleCardProps) {
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 60000);

    return () => clearInterval(timer);
  }, []);

  const hapticFeedback = () => {
    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      navigator.vibrate(20);
    }
  };

  const isTimeActive = (timeStr: string | null) => {
    if (!timeStr) return false;
    
    const [time, period] = timeStr.split(' ');
    const [hours, minutes] = time.split(':').map(Number);
    
    let hour24 = hours;
    if (period === 'pm' && hours !== 12) hour24 += 12;
    if (period === 'am' && hours === 12) hour24 = 0;

    const taskTime = new Date();
    taskTime.setHours(hour24, minutes, 0, 0);
    
    const now = currentTime;
    const timeDiff = taskTime.getTime() - now.getTime();
    
    return Math.abs(timeDiff) <= 30 * 60 * 1000;
  };

  const handleToggleComplete = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    hapticFeedback();
    onToggleComplete?.(id);
  };

  const handleCardClick = () => {
    hapticFeedback();
    onClick?.();
  };

  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: 0.2 }}
    >
      <motion.div
        whileHover={{ scale: 1.01, y: -1 }}
        whileTap={{ scale: 0.99 }}
        onClick={handleCardClick}
        className="h-full cursor-pointer"
      >
        <Card className="p-4 h-full bg-card border-border/50 shadow-sm hover:shadow-md transition-all duration-300 relative">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-muted-foreground" />
              <span className="text-sm text-muted-foreground">Today</span>
            </div>
            <ChevronRight className="w-4 h-4 text-muted-foreground opacity-50" />
          </div>

          <div className="space-y-3">
            {scheduleItems.length === 0 ? (
              <div className="text-center py-6">
                <div className="text-muted-foreground text-sm">
                  No tasks for today
                </div>
                <div className="text-muted-foreground text-xs mt-1">
                  Add a task to get started
                </div>
              </div>
            ) : (
              scheduleItems.slice(0, 3).map((item, index) => {
                const isActive = isTimeActive(item.time);
                
                return (
                  <motion.div
                    key={item.id}
                    initial={{ opacity: 0, y: 5 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 * index }}
                    className={`
                      flex items-center gap-3 p-2 rounded-md transition-all duration-200
                      ${isActive ? 'bg-accent/50' : 'hover:bg-accent/30'}
                      ${item.completed ? 'opacity-60' : ''}
                    `}
                    onClick={(e) => e.stopPropagation()}
                  >
                    {/* Time indicator */}
                    <motion.div
                      className={`
                        flex-shrink-0 w-1 h-1 rounded-full
                        ${isActive ? 'bg-foreground' : 'bg-muted-foreground'}
                      `}
                      animate={isActive ? {
                        scale: [1, 1.5, 1],
                        opacity: [0.7, 1, 0.7]
                      } : {}}
                      transition={{
                        duration: 2,
                        repeat: isActive ? Infinity : 0,
                        ease: "easeInOut"
                      }}
                    />

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <span className={`
                          text-xs text-muted-foreground
                          ${isActive ? 'font-medium' : ''}
                        `}>
                          {item.time || 'No time set'}
                        </span>
                        
                        <motion.div
                          className="flex-shrink-0"
                          whileHover={{ scale: 1.1 }}
                          whileTap={{ scale: 0.9 }}
                          onClick={(e) => handleToggleComplete(e, item.id)}
                        >
                          {item.completed ? (
                            <CheckCircle className="w-4 h-4 text-green-500" />
                          ) : (
                            <div className="w-4 h-4 border border-muted-foreground/30 rounded-full hover:border-muted-foreground transition-colors duration-200" />
                          )}
                        </motion.div>
                      </div>
                      
                      <p className={`
                        text-sm transition-all duration-200
                        ${item.completed ? 'line-through text-muted-foreground' : 'text-foreground'}
                        ${isActive ? 'font-medium' : ''}
                      `}>
                        {item.title}
                      </p>
                    </div>
                  </motion.div>
                );
              })
            )}
            
            {scheduleItems.length > 3 && (
              <div className="text-xs text-muted-foreground text-center pt-2">
                +{scheduleItems.length - 3} more tasks
              </div>
            )}
          </div>
        </Card>
      </motion.div>
    </motion.div>
  );
}
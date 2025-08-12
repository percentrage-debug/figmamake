"use client";

import React, { useState } from 'react';
import { motion } from 'motion/react';
import { ArrowLeft, Plus, Calendar, Clock, Flag } from 'lucide-react';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Textarea } from '../ui/textarea';
import { Card } from '../ui/card';

interface Task {
  title: string;
  description: string;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  dueDate?: string;
  dueTime?: string;
  completed: boolean;
}

interface AddTaskScreenProps {
  onBack: () => void;
  onAddTask?: (task: Task) => void;
}

export function AddTaskScreen({ onBack, onAddTask }: AddTaskScreenProps) {
  const [taskTitle, setTaskTitle] = useState('');
  const [taskDescription, setTaskDescription] = useState('');
  const [priority, setPriority] = useState<'low' | 'medium' | 'high' | 'urgent'>('medium');
  const [dueDate, setDueDate] = useState(new Date().toISOString().split('T')[0]); // Default to today
  const [dueTime, setDueTime] = useState('');

  const hapticFeedback = () => {
    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      navigator.vibrate(30);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    hapticFeedback();
    
    const newTask: Task = {
      title: taskTitle,
      description: taskDescription,
      priority,
      dueDate: dueDate || undefined,
      dueTime: dueTime || undefined,
      completed: false
    };

    console.log('🆕 Creating new task:', newTask);
    onAddTask?.(newTask);

    // Show success animation and go back
    setTimeout(() => {
      onBack();
    }, 500);
  };

  const priorityOptions = [
    { value: 'low', label: 'Low', color: 'bg-muted' },
    { value: 'medium', label: 'Medium', color: 'bg-blue-100 dark:bg-blue-900/20' },
    { value: 'high', label: 'High', color: 'bg-orange-100 dark:bg-orange-900/20' },
    { value: 'urgent', label: 'Urgent', color: 'bg-red-100 dark:bg-red-900/20' },
  ];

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
            Add New Task
          </motion.h1>
          <motion.p
            className="text-muted-foreground text-sm"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            Create a new task to stay organized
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
          {/* Task Title */}
          <div className="space-y-2">
            <label className="text-sm text-muted-foreground">Task Title</label>
            <Input
              value={taskTitle}
              onChange={(e) => setTaskTitle(e.target.value)}
              placeholder="What needs to be done?"
              className="bg-background border-border/50 focus:border-border transition-colors"
              required
            />
          </div>

          {/* Task Description */}
          <div className="space-y-2">
            <label className="text-sm text-muted-foreground">Description</label>
            <Textarea
              value={taskDescription}
              onChange={(e) => setTaskDescription(e.target.value)}
              placeholder="Add more details..."
              className="bg-background border-border/50 focus:border-border transition-colors min-h-20 resize-none"
              rows={3}
            />
          </div>

          {/* Priority */}
          <div className="space-y-3">
            <label className="text-sm text-muted-foreground flex items-center gap-2">
              <Flag className="w-4 h-4" />
              Priority
            </label>
            <div className="grid grid-cols-4 gap-2">
              {priorityOptions.map((option) => (
                <motion.button
                  key={option.value}
                  type="button"
                  onClick={() => {
                    setPriority(option.value as any);
                    hapticFeedback();
                  }}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className={`
                    p-3 rounded-lg text-sm transition-all duration-200
                    ${priority === option.value 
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

          {/* Due Date and Time */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm text-muted-foreground flex items-center gap-2">
                <Calendar className="w-4 h-4" />
                Due Date
              </label>
              <Input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="bg-background border-border/50 focus:border-border transition-colors"
              />
            </div>
            
            <div className="space-y-2">
              <label className="text-sm text-muted-foreground flex items-center gap-2">
                <Clock className="w-4 h-4" />
                Due Time
              </label>
              <Input
                type="time"
                value={dueTime}
                onChange={(e) => setDueTime(e.target.value)}
                className="bg-background border-border/50 focus:border-border transition-colors"
              />
            </div>
          </div>
        </Card>

        {/* Submit Button */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
        >
          <Button
            type="submit"
            className="w-full bg-foreground text-background hover:bg-foreground/90 transition-colors duration-200"
            disabled={!taskTitle.trim()}
          >
            <Plus className="w-4 h-4 mr-2" />
            Create Task
          </Button>
        </motion.div>
      </motion.form>
    </motion.div>
  );
}
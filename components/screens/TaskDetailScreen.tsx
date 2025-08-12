"use client";

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowLeft, Search, Filter, Plus, MoreVertical, CheckCircle, Circle, Edit, Trash2, Clock, Flag } from 'lucide-react';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Card } from '../ui/card';
import { Badge } from '../ui/badge';

interface Task {
  id: string;
  title: string;
  description: string;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  dueDate?: string;
  dueTime?: string;
  completed: boolean;
  createdAt: string;
}

interface TaskDetailScreenProps {
  tasks: Task[];
  onBack: () => void;
  onToggleComplete: (id: string) => void;
  onUpdateTask: (task: Task) => void;
  onDeleteTask: (id: string) => void;
  onAddTask: () => void;
}

type FilterType = 'all' | 'pending' | 'completed' | 'today' | 'overdue';

export function TaskDetailScreen({ 
  tasks, 
  onBack, 
  onToggleComplete, 
  onUpdateTask, 
  onDeleteTask,
  onAddTask
}: TaskDetailScreenProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState<FilterType>('all');
  const [showFilters, setShowFilters] = useState(false);

  const hapticFeedback = () => {
    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      navigator.vibrate(30);
    }
  };

  const priorityConfig = {
    low: { label: 'Low', color: 'bg-muted text-muted-foreground' },
    medium: { label: 'Medium', color: 'bg-blue-100 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300' },
    high: { label: 'High', color: 'bg-orange-100 dark:bg-orange-900/20 text-orange-700 dark:text-orange-300' },
    urgent: { label: 'Urgent', color: 'bg-red-100 dark:bg-red-900/20 text-red-700 dark:text-red-300' }
  };

  const filterTasks = (tasks: Task[]) => {
    let filtered = tasks;

    // Apply search filter
    if (searchQuery) {
      filtered = filtered.filter(task =>
        task.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        task.description.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    // Apply status filter
    switch (activeFilter) {
      case 'pending':
        filtered = filtered.filter(task => !task.completed);
        break;
      case 'completed':
        filtered = filtered.filter(task => task.completed);
        break;
      case 'today':
        const today = new Date().toISOString().split('T')[0];
        filtered = filtered.filter(task => task.dueDate === today);
        break;
      case 'overdue':
        const now = new Date();
        filtered = filtered.filter(task => {
          if (!task.dueDate || task.completed) return false;
          const dueDate = new Date(task.dueDate);
          return dueDate < now;
        });
        break;
      default:
        break;
    }

    return filtered;
  };

  const handleToggleComplete = (id: string) => {
    hapticFeedback();
    onToggleComplete(id);
  };

  const handleDeleteTask = (id: string) => {
    hapticFeedback();
    onDeleteTask(id);
  };

  const formatDueDate = (dateStr?: string, timeStr?: string) => {
    if (!dateStr) return null;
    
    const date = new Date(dateStr);
    const today = new Date();
    const diffTime = date.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    let dateText = '';
    if (diffDays === 0) dateText = 'Today';
    else if (diffDays === 1) dateText = 'Tomorrow';
    else if (diffDays === -1) dateText = 'Yesterday';
    else if (diffDays > 0) dateText = `In ${diffDays} days`;
    else dateText = `${Math.abs(diffDays)} days ago`;
    
    if (timeStr) {
      const [hours, minutes] = timeStr.split(':');
      const hour = parseInt(hours);
      const ampm = hour >= 12 ? 'PM' : 'AM';
      const hour12 = hour % 12 || 12;
      dateText += ` at ${hour12}:${minutes} ${ampm}`;
    }
    
    return dateText;
  };

  const filteredTasks = filterTasks(tasks);
  const completedCount = tasks.filter(task => task.completed).length;
  const pendingCount = tasks.filter(task => !task.completed).length;

  const filters = [
    { key: 'all', label: 'All', count: tasks.length },
    { key: 'pending', label: 'Pending', count: pendingCount },
    { key: 'completed', label: 'Completed', count: completedCount },
    { key: 'today', label: 'Today', count: tasks.filter(t => t.dueDate === new Date().toISOString().split('T')[0]).length },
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
      <div className="flex items-center gap-4 mb-6">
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
            Tasks
          </motion.h1>
          <motion.p
            className="text-muted-foreground text-sm"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            {completedCount} of {tasks.length} completed
          </motion.p>
        </div>

        <Button
          onClick={() => {
            hapticFeedback();
            onAddTask();
          }}
          size="sm"
          className="bg-foreground text-background hover:bg-foreground/90"
        >
          <Plus className="w-4 h-4" />
        </Button>
      </div>

      {/* Search and Filter */}
      <motion.div
        className="space-y-4"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
      >
        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search tasks..."
            className="pl-10 bg-card border-border/50 focus:border-border transition-colors"
          />
        </div>

        {/* Filter chips */}
        <div className="flex gap-2 overflow-x-auto pb-2">
          {filters.map((filter) => (
            <motion.button
              key={filter.key}
              onClick={() => {
                setActiveFilter(filter.key as FilterType);
                hapticFeedback();
              }}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className={`
                flex-shrink-0 px-3 py-2 rounded-full text-sm transition-all duration-200
                ${activeFilter === filter.key
                  ? 'bg-foreground text-background'
                  : 'bg-muted hover:bg-muted/80 text-muted-foreground'
                }
              `}
            >
              {filter.label} ({filter.count})
            </motion.button>
          ))}
        </div>
      </motion.div>

      {/* Task List */}
      <motion.div
        className="space-y-3"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
      >
        <AnimatePresence>
          {filteredTasks.length === 0 ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center py-12"
            >
              <p className="text-muted-foreground mb-4">
                {searchQuery ? 'No tasks found' : tasks.length === 0 ? 'No tasks yet' : 'No tasks match your filter'}
              </p>
              {tasks.length === 0 && (
                <Button
                  onClick={onAddTask}
                  className="gap-2"
                >
                  <Plus className="w-4 h-4" />
                  Add your first task
                </Button>
              )}
            </motion.div>
          ) : (
            filteredTasks.map((task, index) => (
              <motion.div
                key={task.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10, scale: 0.95 }}
                transition={{ delay: index * 0.05 }}
                whileHover={{ scale: 1.01, y: -1 }}
              >
                <Card className={`
                  p-4 bg-card border-border/50 shadow-sm hover:shadow-md transition-all duration-200
                  ${task.completed ? 'opacity-60' : ''}
                `}>
                  <div className="flex items-start gap-3">
                    {/* Completion toggle */}
                    <motion.button
                      onClick={() => handleToggleComplete(task.id)}
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.9 }}
                      className="mt-1 flex-shrink-0"
                    >
                      {task.completed ? (
                        <CheckCircle className="w-5 h-5 text-green-500" />
                      ) : (
                        <Circle className="w-5 h-5 text-muted-foreground hover:text-foreground transition-colors" />
                      )}
                    </motion.button>

                    {/* Task content */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2 mb-2">
                        <h3 className={`
                          transition-all duration-200
                          ${task.completed ? 'line-through text-muted-foreground' : 'text-foreground'}
                        `}>
                          {task.title}
                        </h3>
                        
                        <Badge 
                          variant="secondary" 
                          className={`text-xs ${priorityConfig[task.priority].color}`}
                        >
                          {priorityConfig[task.priority].label}
                        </Badge>
                      </div>

                      {task.description && (
                        <p className={`
                          text-sm mb-2 transition-all duration-200
                          ${task.completed ? 'line-through text-muted-foreground' : 'text-muted-foreground'}
                        `}>
                          {task.description}
                        </p>
                      )}

                      {/* Due date */}
                      {(task.dueDate || task.dueTime) && (
                        <div className="flex items-center gap-1 text-xs text-muted-foreground mb-2">
                          <Clock className="w-3 h-3" />
                          <span>{formatDueDate(task.dueDate, task.dueTime)}</span>
                        </div>
                      )}
                    </div>

                    {/* Delete button */}
                    <motion.button
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.9 }}
                      onClick={() => handleDeleteTask(task.id)}
                      className="p-1 hover:bg-destructive/10 hover:text-destructive rounded transition-colors duration-200"
                    >
                      <Trash2 className="w-4 h-4 text-muted-foreground hover:text-destructive" />
                    </motion.button>
                  </div>
                </Card>
              </motion.div>
            ))
          )}
        </AnimatePresence>
      </motion.div>
    </motion.div>
  );
}
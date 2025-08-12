"use client";

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowLeft, Scale, TrendingUp, Calendar, CheckCircle, BarChart3, Trash2, AlertTriangle } from 'lucide-react';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Card } from '../ui/card';
import { LineChart, Line, XAxis, YAxis, ResponsiveContainer, Tooltip } from 'recharts';

interface WeightEntry {
  id: string;
  weight: number;
  unit: 'lbs' | 'kg';
  date: string;
  notes?: string;
  createdAt: string;
}

interface AddWeightScreenProps {
  onBack: () => void;
  onAddWeight: (entry: Omit<WeightEntry, 'id' | 'createdAt'>) => void;
  onDeleteWeight: (id: string) => void;
  recentEntries: WeightEntry[];
}

export function AddWeightScreen({ onBack, onAddWeight, onDeleteWeight, recentEntries }: AddWeightScreenProps) {
  const [weight, setWeight] = useState('');
  const [unit, setUnit] = useState<'lbs' | 'kg'>('lbs');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [notes, setNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);

  const hapticFeedback = () => {
    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      navigator.vibrate(30);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!weight) return;
    
    setIsSubmitting(true);
    hapticFeedback();
    
    const entry = {
      weight: parseFloat(weight),
      unit,
      date,
      notes: notes || undefined
    };

    onAddWeight(entry);

    // Show success animation
    setShowSuccess(true);
    
    setTimeout(() => {
      setWeight('');
      setUnit('lbs');
      setDate(new Date().toISOString().split('T')[0]);
      setNotes('');
      setIsSubmitting(false);
      setShowSuccess(false);
      
      setTimeout(() => {
        onBack();
      }, 500);
    }, 1500);
  };

  const handleDeleteWeight = (id: string) => {
    onDeleteWeight(id);
    setDeleteConfirm(null);
    hapticFeedback();
  };

  const getDifference = () => {
    if (!weight || recentEntries.length === 0) return null;
    const current = parseFloat(weight);
    const previous = recentEntries[0].weight;
    
    // Convert to same unit for comparison
    let convertedPrevious = previous;
    if (recentEntries[0].unit !== unit) {
      if (unit === 'kg' && recentEntries[0].unit === 'lbs') {
        convertedPrevious = previous * 0.453592;
      } else if (unit === 'lbs' && recentEntries[0].unit === 'kg') {
        convertedPrevious = previous * 2.20462;
      }
    }
    
    return current - convertedPrevious;
  };

  // Prepare chart data - sort by date and take last 10 entries
  const chartData = recentEntries
    .slice()
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
    .slice(-10)
    .map(entry => ({
      date: new Date(entry.date).toLocaleDateString('en-US', { 
        month: 'short', 
        day: 'numeric' 
      }),
      weight: entry.weight,
      unit: entry.unit,
      fullDate: entry.date
    }));

  // Convert all weights to the same unit for consistent chart display
  const normalizedChartData = chartData.map(entry => ({
    ...entry,
    weight: entry.unit === unit ? entry.weight : 
           (unit === 'kg' && entry.unit === 'lbs') ? entry.weight * 0.453592 :
           (unit === 'lbs' && entry.unit === 'kg') ? entry.weight * 2.20462 : entry.weight
  }));

  const difference = getDifference();
  const hasChartData = normalizedChartData.length >= 2;

  // Calculate weight trend
  const calculateTrend = () => {
    if (normalizedChartData.length < 2) return null;
    const first = normalizedChartData[0].weight;
    const last = normalizedChartData[normalizedChartData.length - 1].weight;
    return last - first;
  };

  const trend = calculateTrend();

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
          className="w-20 h-20 bg-blue-100 dark:bg-blue-900/20 rounded-full flex items-center justify-center"
        >
          <CheckCircle className="w-10 h-10 text-blue-500" />
        </motion.div>
        
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <h2 className="text-xl text-foreground mb-2">Weight Recorded!</h2>
          <p className="text-muted-foreground">
            {weight} {unit} has been added to your progress
          </p>
          {difference !== null && (
            <p className={`
              text-sm mt-2
              ${difference > 0 
                ? 'text-orange-600 dark:text-orange-400' 
                : difference < 0 
                ? 'text-green-600 dark:text-green-400'
                : 'text-muted-foreground'
              }
            `}>
              {difference > 0 ? '+' : ''}{difference.toFixed(1)} {unit} from last entry
            </p>
          )}
        </motion.div>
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
            Add Weight
          </motion.h1>
          <motion.p
            className="text-muted-foreground text-sm"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            Track your weight progress
          </motion.p>
        </div>
      </div>

      {/* Weight Progress Chart */}
      {hasChartData && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <Card className="p-6 bg-card border-border/50 shadow-sm mb-6">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <BarChart3 className="w-4 h-4 text-muted-foreground" />
                <span className="text-sm text-muted-foreground">Weight Progress</span>
              </div>
              {trend !== null && (
                <div className={`
                  flex items-center gap-1 text-sm
                  ${trend > 0 
                    ? 'text-orange-600 dark:text-orange-400' 
                    : trend < 0 
                    ? 'text-green-600 dark:text-green-400'
                    : 'text-muted-foreground'
                  }
                `}>
                  <TrendingUp className={`w-3 h-3 ${trend < 0 ? 'rotate-180' : ''}`} />
                  <span>
                    {trend > 0 ? '+' : ''}{trend.toFixed(1)} {unit}
                  </span>
                </div>
              )}
            </div>
            
            <div className="h-48 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={normalizedChartData}>
                  <XAxis 
                    dataKey="date" 
                    axisLine={false}
                    tickLine={false}
                    tick={{ fontSize: 12, fill: 'var(--color-muted-foreground)' }}
                  />
                  <YAxis 
                    domain={['dataMin - 5', 'dataMax + 5']}
                    axisLine={false}
                    tickLine={false}
                    tick={{ fontSize: 12, fill: 'var(--color-muted-foreground)' }}
                    tickFormatter={(value) => `${value.toFixed(0)} ${unit}`}
                  />
                  <Tooltip 
                    contentStyle={{
                      backgroundColor: 'var(--color-card)',
                      border: '1px solid var(--color-border)',
                      borderRadius: '8px',
                      boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)',
                    }}
                    labelStyle={{ color: 'var(--color-foreground)' }}
                    formatter={(value: any) => [`${value.toFixed(1)} ${unit}`, 'Weight']}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="weight" 
                    stroke="var(--color-primary)" 
                    strokeWidth={3}
                    dot={{ 
                      fill: 'var(--color-primary)', 
                      strokeWidth: 2, 
                      stroke: 'var(--color-background)',
                      r: 4 
                    }}
                    activeDot={{ 
                      r: 6, 
                      fill: 'var(--color-primary)',
                      stroke: 'var(--color-background)',
                      strokeWidth: 2
                    }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </motion.div>
      )}

      {/* Form */}
      <motion.form
        onSubmit={handleSubmit}
        className="space-y-6"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: hasChartData ? 0.4 : 0.3 }}
      >
        <Card className="p-6 bg-card border-border/50 shadow-sm space-y-6">
          {/* Weight Input */}
          <div className="space-y-3">
            <label className="text-sm text-muted-foreground flex items-center gap-2">
              <Scale className="w-4 h-4" />
              Weight
            </label>
            <div className="flex gap-3">
              <div className="flex-1">
                <Input
                  type="number"
                  step="0.1"
                  value={weight}
                  onChange={(e) => setWeight(e.target.value)}
                  placeholder="165.0"
                  className="bg-background border-border/50 focus:border-border transition-colors text-lg"
                  required
                />
              </div>
              <div className="flex bg-muted/50 rounded-lg p-1">
                {['lbs', 'kg'].map((u) => (
                  <motion.button
                    key={u}
                    type="button"
                    onClick={() => {
                      setUnit(u as any);
                      hapticFeedback();
                    }}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    className={`
                      px-3 py-2 text-sm rounded-md transition-all duration-200
                      ${unit === u 
                        ? 'bg-background shadow-sm' 
                        : 'hover:bg-muted/50'
                      }
                    `}
                  >
                    {u}
                  </motion.button>
                ))}
              </div>
            </div>
            
            {/* Weight difference indicator */}
            {difference !== null && (
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className={`
                  flex items-center gap-2 text-sm p-2 rounded-lg
                  ${difference > 0 
                    ? 'bg-orange-100 dark:bg-orange-900/20 text-orange-700 dark:text-orange-300' 
                    : difference < 0 
                    ? 'bg-green-100 dark:bg-green-900/20 text-green-700 dark:text-green-300'
                    : 'bg-muted text-muted-foreground'
                  }
                `}
              >
                <TrendingUp className={`w-4 h-4 ${difference < 0 ? 'rotate-180' : ''}`} />
                <span>
                  {difference > 0 ? '+' : ''}{difference.toFixed(1)} {unit} from last entry
                </span>
              </motion.div>
            )}
          </div>

          {/* Date */}
          <div className="space-y-2">
            <label className="text-sm text-muted-foreground flex items-center gap-2">
              <Calendar className="w-4 h-4" />
              Date
            </label>
            <Input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="bg-background border-border/50 focus:border-border transition-colors"
              required
            />
          </div>

          {/* Notes */}
          <div className="space-y-2">
            <label className="text-sm text-muted-foreground">Notes (optional)</label>
            <Input
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="How are you feeling?"
              className="bg-background border-border/50 focus:border-border transition-colors"
            />
          </div>
        </Card>

        {/* Previous Entries with Delete */}
        {recentEntries.length > 0 && (
          <Card className="p-4 bg-card border-border/50 shadow-sm">
            <h3 className="text-sm text-muted-foreground mb-3">Recent Entries</h3>
            <div className="space-y-2">
              {recentEntries.map((entry, index) => (
                <motion.div
                  key={entry.id}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.5 + (index * 0.1) }}
                  className="flex justify-between items-center text-sm group hover:bg-muted/50 rounded-lg p-2 -mx-2 transition-colors duration-200"
                >
                  <div className="flex-1">
                    <div className="flex justify-between items-center">
                      <span className="text-muted-foreground">
                        {new Date(entry.date).toLocaleDateString('en-US', { 
                          month: 'short', 
                          day: 'numeric' 
                        })}
                      </span>
                      <span className="font-medium">
                        {entry.weight} {entry.unit}
                      </span>
                    </div>
                    {entry.notes && (
                      <p className="text-xs text-muted-foreground mt-1">
                        {entry.notes}
                      </p>
                    )}
                  </div>
                  
                  <motion.button
                    type="button"
                    onClick={() => {
                      setDeleteConfirm(entry.id);
                      hapticFeedback();
                    }}
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    className="ml-3 p-1 rounded-full hover:bg-red-100 dark:hover:bg-red-900/20 text-red-500 opacity-0 group-hover:opacity-100 transition-opacity duration-200"
                  >
                    <Trash2 className="w-3 h-3" />
                  </motion.button>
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
            className="w-full bg-blue-600 hover:bg-blue-700 text-white transition-colors duration-200"
            disabled={!weight || isSubmitting}
          >
            <Scale className="w-4 h-4 mr-2" />
            {isSubmitting ? 'Adding Weight...' : 'Add Weight Entry'}
          </Button>
        </motion.div>
      </motion.form>

      {/* Delete Confirmation Modal */}
      <AnimatePresence>
        {deleteConfirm && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-6"
            onClick={() => setDeleteConfirm(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-card rounded-xl p-6 w-full max-w-sm border border-border shadow-lg"
            >
              <div className="flex items-start gap-4 mb-4">
                <div className="w-10 h-10 rounded-full bg-red-100 dark:bg-red-900/20 flex items-center justify-center">
                  <AlertTriangle className="w-5 h-5 text-red-500" />
                </div>
                <div className="flex-1">
                  <h3 className="font-medium text-foreground mb-1">
                    Delete Weight Entry
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    Are you sure you want to delete this weight entry? This action cannot be undone.
                  </p>
                </div>
              </div>
              
              <div className="flex gap-3">
                <Button
                  variant="outline"
                  onClick={() => setDeleteConfirm(null)}
                  className="flex-1"
                >
                  Cancel
                </Button>
                <Button
                  variant="destructive"
                  onClick={() => handleDeleteWeight(deleteConfirm)}
                  className="flex-1"
                >
                  Delete
                </Button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
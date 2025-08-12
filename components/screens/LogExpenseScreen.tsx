"use client";

import React, { useState } from 'react';
import { motion } from 'motion/react';
import { ArrowLeft, DollarSign, Tag, Receipt, CheckCircle, AlertCircle } from 'lucide-react';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Card } from '../ui/card';

interface Transaction {
  type: 'income' | 'expense';
  amount: number;
  description: string;
  category: string;
  date: string;
  recurring?: boolean;
}

interface LogExpenseScreenProps {
  onBack: () => void;
  onAddExpense: (transaction: Transaction) => void;
}

export function LogExpenseScreen({ onBack, onAddExpense }: LogExpenseScreenProps) {
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('');
  const [isIncome, setIsIncome] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [errors, setErrors] = useState<string[]>([]);

  const hapticFeedback = () => {
    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      navigator.vibrate(30);
    }
  };

  const validateForm = () => {
    const newErrors: string[] = [];
    
    if (!amount || parseFloat(amount) <= 0) {
      newErrors.push('Please enter a valid amount');
    }
    
    if (!description.trim()) {
      newErrors.push('Please enter a description');
    }
    
    if (!category) {
      newErrors.push('Please select a category');
    }
    
    setErrors(newErrors);
    return newErrors.length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    console.log('🔥 Form submit triggered!');
    console.log('Form data:', { amount, description, category, isIncome });
    
    // Validate form
    if (!validateForm()) {
      console.log('❌ Form validation failed:', errors);
      return;
    }
    
    console.log('✅ Form validation passed');
    
    setIsSubmitting(true);
    setErrors([]);
    hapticFeedback();
    
    try {
      const transaction: Transaction = {
        type: isIncome ? 'income' : 'expense',
        amount: parseFloat(amount),
        description: description.trim(),
        category,
        date: new Date().toISOString(),
        recurring: false
      };

      console.log('📝 Created transaction object:', transaction);
      
      // Call the parent function to add the transaction
      console.log('🚀 Calling onAddExpense...');
      onAddExpense(transaction);
      console.log('✅ onAddExpense called successfully');

      // Show success animation
      console.log('🎉 Showing success animation');
      setShowSuccess(true);
      
      // Reset form after success animation
      setTimeout(() => {
        console.log('🔄 Resetting form...');
        setAmount('');
        setDescription('');
        setCategory('');
        setIsIncome(false);
        setIsSubmitting(false);
        setShowSuccess(false);
        setErrors([]);
        
        // Navigate back
        setTimeout(() => {
          console.log('⬅️ Navigating back...');
          onBack();
        }, 300);
      }, 2000);
      
    } catch (error) {
      console.error('💥 Error adding transaction:', error);
      setIsSubmitting(false);
      setErrors(['Failed to add transaction. Please try again.']);
    }
  };

  // Quick test function
  const handleQuickTest = () => {
    console.log('🧪 Quick test triggered');
    setAmount('50');
    setDescription('Test expense');
    setCategory('🍽️ Food & Dining');
    console.log('🧪 Quick test data set');
  };

  const expenseCategories = [
    '🍽️ Food & Dining',
    '🚗 Transportation', 
    '🛍️ Shopping',
    '🏠 Home & Utilities',
    '💊 Health & Medical',
    '🎯 Entertainment',
    '📚 Education',
    '👕 Clothing'
  ];

  const incomeCategories = [
    '💼 Salary',
    '💻 Freelance',
    '📈 Investments',
    '🎁 Gifts',
    '💰 Other Income'
  ];

  const categories = isIncome ? incomeCategories : expenseCategories;
  const quickAmounts = isIncome ? ['500', '1000', '2000', '5000'] : ['10', '25', '50', '100'];
  
  const isFormValid = amount && parseFloat(amount) > 0 && description.trim() && category;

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
          <h2 className="text-xl text-foreground mb-2">
            {isIncome ? 'Income Added!' : 'Expense Logged!'}
          </h2>
          <p className="text-muted-foreground">
            ${amount} has been {isIncome ? 'added to' : 'deducted from'} your wallet
          </p>
        </motion.div>

        {/* Confetti effect */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          {Array.from({ length: 20 }).map((_, i) => (
            <motion.div
              key={i}
              className="absolute w-2 h-2 bg-gradient-to-r from-blue-400 to-purple-400 rounded-full"
              style={{
                left: `${Math.random() * 100}%`,
                top: `${Math.random() * 100}%`,
              }}
              initial={{ scale: 0, rotate: 0 }}
              animate={{ 
                scale: [0, 1, 0],
                rotate: 360,
                y: [0, -100, 100]
              }}
              transition={{
                duration: 2,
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
            {isIncome ? 'Add Income' : 'Log Expense'}
          </motion.h1>
          <motion.p
            className="text-muted-foreground text-sm"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            Track your {isIncome ? 'earnings' : 'spending'}
          </motion.p>
        </div>

        {/* Quick Test Button */}
        <Button
          onClick={handleQuickTest}
          variant="outline"
          size="sm"
          className="text-xs"
        >
          Quick Test
        </Button>
      </div>

      {/* Error Messages */}
      {errors.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4"
        >
          <div className="flex items-start gap-2">
            <AlertCircle className="w-4 h-4 text-red-500 mt-0.5" />
            <div>
              <p className="text-sm font-medium text-red-800 dark:text-red-200 mb-1">
                Please fix the following errors:
              </p>
              <ul className="text-sm text-red-700 dark:text-red-300 space-y-1">
                {errors.map((error, index) => (
                  <li key={index}>• {error}</li>
                ))}
              </ul>
            </div>
          </div>
        </motion.div>
      )}

      {/* Income/Expense Toggle */}
      <motion.div
        className="flex bg-muted/30 rounded-lg p-1 mb-6"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
      >
        {['Expense', 'Income'].map((type) => (
          <motion.button
            key={type}
            type="button"
            onClick={() => {
              console.log(`🔄 Switching to ${type}`);
              setIsIncome(type === 'Income');
              setCategory(''); // Reset category when switching
              setErrors([]); // Clear errors
              hapticFeedback();
            }}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className={`
              flex-1 py-2 px-4 text-sm rounded-md transition-all duration-200
              ${(type === 'Income') === isIncome
                ? 'bg-card shadow-sm text-foreground'
                : 'text-muted-foreground hover:text-foreground'
              }
            `}
          >
            {type}
          </motion.button>
        ))}
      </motion.div>

      {/* Form */}
      <motion.form
        onSubmit={handleSubmit}
        className="space-y-6"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
      >
        <Card className="p-6 bg-card border-border/50 shadow-sm space-y-6">
          {/* Amount */}
          <div className="space-y-3">
            <label className="text-sm text-muted-foreground flex items-center gap-2">
              <DollarSign className="w-4 h-4" />
              Amount <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">$</span>
              <Input
                type="number"
                step="0.01"
                min="0.01"
                value={amount}
                onChange={(e) => {
                  console.log('💰 Amount changed:', e.target.value);
                  setAmount(e.target.value);
                  setErrors([]); // Clear errors when user types
                }}
                placeholder="0.00"
                className="pl-8 bg-background border-border/50 focus:border-border transition-colors text-lg"
                required
              />
            </div>
            
            {/* Quick amount buttons */}
            <div className="grid grid-cols-4 gap-2">
              {quickAmounts.map((quickAmount) => (
                <motion.button
                  key={quickAmount}
                  type="button"
                  onClick={() => {
                    console.log(`💰 Quick amount selected: ${quickAmount}`);
                    setAmount(quickAmount);
                    setErrors([]);
                    hapticFeedback();
                  }}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className="p-2 text-sm rounded-md bg-muted/50 hover:bg-muted transition-colors duration-200"
                >
                  ${quickAmount}
                </motion.button>
              ))}
            </div>
          </div>

          {/* Description */}
          <div className="space-y-2">
            <label className="text-sm text-muted-foreground flex items-center gap-2">
              <Receipt className="w-4 h-4" />
              Description <span className="text-red-500">*</span>
            </label>
            <Input
              value={description}
              onChange={(e) => {
                console.log('📝 Description changed:', e.target.value);
                setDescription(e.target.value);
                setErrors([]);
              }}
              placeholder={`What was this ${isIncome ? 'income' : 'expense'} for?`}
              className="bg-background border-border/50 focus:border-border transition-colors"
              required
            />
          </div>

          {/* Category */}
          <div className="space-y-3">
            <label className="text-sm text-muted-foreground flex items-center gap-2">
              <Tag className="w-4 h-4" />
              Category <span className="text-red-500">*</span>
            </label>
            <div className="grid grid-cols-2 gap-2">
              {categories.map((cat) => (
                <motion.button
                  key={cat}
                  type="button"
                  onClick={() => {
                    console.log('🏷️ Category selected:', cat);
                    setCategory(cat);
                    setErrors([]);
                    hapticFeedback();
                  }}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className={`
                    p-3 rounded-lg text-sm text-left transition-all duration-200
                    ${category === cat 
                      ? 'bg-accent border border-border ring-2 ring-ring/20' 
                      : 'bg-muted/50 hover:bg-muted border border-transparent'
                    }
                  `}
                >
                  {cat}
                </motion.button>
              ))}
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
            className={`
              w-full transition-all duration-200 relative
              ${isFormValid
                ? isIncome 
                  ? 'bg-green-600 hover:bg-green-700 text-white'
                  : 'bg-red-600 hover:bg-red-700 text-white'
                : 'bg-muted text-muted-foreground cursor-not-allowed'
              }
            `}
            disabled={!isFormValid || isSubmitting}
            onClick={() => console.log('🔴 Submit button clicked!')}
          >
            <DollarSign className="w-4 h-4 mr-2" />
            {isSubmitting 
              ? `${isIncome ? 'Adding Income...' : 'Logging Expense...'}` 
              : `${isIncome ? 'Add Income' : 'Log Expense'}`
            }
          </Button>
          
          {!isFormValid && (
            <p className="text-xs text-muted-foreground mt-2 text-center">
              Please fill all required fields (marked with *). 
              {!amount && ' Amount required.'}
              {!description && ' Description required.'}
              {!category && ' Category required.'}
            </p>
          )}
        </motion.div>
      </motion.form>

      {/* Debug Info */}
      <div className="text-xs text-muted-foreground bg-muted/30 p-3 rounded-lg">
        <p>Debug: Form Valid = {isFormValid ? '✅' : '❌'}</p>
        <p>Amount: {amount || 'empty'}</p>
        <p>Description: {description || 'empty'}</p>
        <p>Category: {category || 'empty'}</p>
        <p>Type: {isIncome ? 'Income' : 'Expense'}</p>
      </div>
    </motion.div>
  );
}
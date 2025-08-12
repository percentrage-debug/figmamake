"use client";

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowLeft, Plus, TrendingUp, TrendingDown, DollarSign, Eye, EyeOff, Trash2, MoreVertical } from 'lucide-react';
import { Button } from '../ui/button';
import { Card } from '../ui/card';
import { Badge } from '../ui/badge';

interface Transaction {
  id: string;
  type: 'income' | 'expense';
  amount: number;
  description: string;
  category: string;
  date: string;
  recurring?: boolean;
}

interface FinanceScreenProps {
  balance: number;
  growth: number;
  transactions: Transaction[];
  onBack: () => void;
  onAddExpense: () => void;
  onDeleteTransaction: (id: string) => void;
}

export function FinanceScreen({ 
  balance, 
  growth, 
  transactions, 
  onBack, 
  onAddExpense, 
  onDeleteTransaction 
}: FinanceScreenProps) {
  const [isBalanceVisible, setIsBalanceVisible] = useState(true);
  const [activeTab, setActiveTab] = useState<'overview' | 'transactions' | 'analytics'>('overview');
  const [timeFilter, setTimeFilter] = useState<'week' | 'month' | 'year'>('month');

  const hapticFeedback = () => {
    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      navigator.vibrate(30);
    }
  };

  const toggleBalanceVisibility = () => {
    hapticFeedback();
    setIsBalanceVisible(!isBalanceVisible);
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
    }).format(amount);
  };

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    const now = new Date();
    const diffTime = now.getTime() - date.getTime();
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays === 0) return 'Today';
    if (diffDays === 1) return 'Yesterday';
    if (diffDays < 7) return `${diffDays} days ago`;
    
    return date.toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric' 
    });
  };

  const handleDeleteTransaction = (id: string) => {
    hapticFeedback();
    onDeleteTransaction(id);
  };

  // Calculate spending analytics
  const thisMonthExpenses = transactions
    .filter(t => t.type === 'expense')
    .reduce((sum, t) => sum + t.amount, 0);
  
  const thisMonthIncome = transactions
    .filter(t => t.type === 'income')
    .reduce((sum, t) => sum + t.amount, 0);

  const categoryTotals = transactions
    .filter(t => t.type === 'expense')
    .reduce((acc, t) => {
      acc[t.category] = (acc[t.category] || 0) + t.amount;
      return acc;
    }, {} as Record<string, number>);

  const topCategories = Object.entries(categoryTotals)
    .sort(([,a], [,b]) => b - a)
    .slice(0, 3);

  const tabs = [
    { key: 'overview', label: 'Overview' },
    { key: 'transactions', label: 'Transactions' },
    { key: 'analytics', label: 'Analytics' }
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
            Finance
          </motion.h1>
          <motion.p
            className="text-muted-foreground text-sm"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            {transactions.length} transactions
          </motion.p>
        </div>

        <Button
          onClick={onAddExpense}
          size="sm"
          className="bg-foreground text-background hover:bg-foreground/90"
        >
          <Plus className="w-4 h-4" />
        </Button>
      </div>

      {/* Balance Card */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
      >
        <Card className="p-6 bg-card border-border/50 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <span className="text-muted-foreground text-sm">Total Balance</span>
            <motion.button
              onClick={toggleBalanceVisibility}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="p-1 hover:bg-accent/50 rounded transition-colors duration-200"
            >
              {isBalanceVisible ? (
                <Eye className="w-4 h-4 text-muted-foreground" />
              ) : (
                <EyeOff className="w-4 h-4 text-muted-foreground" />
              )}
            </motion.button>
          </div>

          <motion.div
            className="mb-4"
            animate={isBalanceVisible ? {} : { filter: 'blur(6px)' }}
            transition={{ duration: 0.2 }}
          >
            <div className="text-2xl mb-2">
              {isBalanceVisible ? formatCurrency(balance) : '••••••'}
            </div>
            <div className={`
              flex items-center gap-2 text-sm
              ${growth > 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}
            `}>
              {growth > 0 ? (
                <TrendingUp className="w-4 h-4" />
              ) : (
                <TrendingDown className="w-4 h-4" />
              )}
              <span>{growth > 0 ? '+' : ''}{growth.toFixed(1)}% this month</span>
            </div>
          </motion.div>

          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <span className="text-muted-foreground">Income</span>
              <div className="text-green-600 dark:text-green-400">
                +{formatCurrency(thisMonthIncome)}
              </div>
            </div>
            <div>
              <span className="text-muted-foreground">Expenses</span>
              <div className="text-red-600 dark:text-red-400">
                -{formatCurrency(thisMonthExpenses)}
              </div>
            </div>
          </div>
        </Card>
      </motion.div>

      {/* Tabs */}
      <motion.div
        className="flex bg-muted/30 rounded-lg p-1"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
      >
        {tabs.map((tab) => (
          <motion.button
            key={tab.key}
            onClick={() => {
              setActiveTab(tab.key as any);
              hapticFeedback();
            }}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className={`
              flex-1 py-2 px-4 text-sm rounded-md transition-all duration-200
              ${activeTab === tab.key
                ? 'bg-card shadow-sm text-foreground'
                : 'text-muted-foreground hover:text-foreground'
              }
            `}
          >
            {tab.label}
          </motion.button>
        ))}
      </motion.div>

      {/* Tab Content */}
      <AnimatePresence mode="wait">
        {activeTab === 'overview' && (
          <motion.div
            key="overview"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.3 }}
            className="space-y-4"
          >
            {/* Top Categories */}
            {topCategories.length > 0 && (
              <Card className="p-4 bg-card border-border/50 shadow-sm">
                <h3 className="text-sm text-muted-foreground mb-3">Top Spending Categories</h3>
                <div className="space-y-3">
                  {topCategories.map(([category, amount], index) => (
                    <motion.div
                      key={category}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.1 }}
                      className="flex items-center justify-between"
                    >
                      <span className="text-sm">{category}</span>
                      <span className="text-sm font-medium">{formatCurrency(amount)}</span>
                    </motion.div>
                  ))}
                </div>
              </Card>
            )}

            {/* Recent Transactions */}
            <Card className="p-4 bg-card border-border/50 shadow-sm">
              <h3 className="text-sm text-muted-foreground mb-3">Recent Transactions</h3>
              {transactions.length === 0 ? (
                <div className="text-center py-6">
                  <p className="text-muted-foreground mb-4">No transactions yet</p>
                  <Button onClick={onAddExpense} variant="outline" size="sm">
                    <Plus className="w-4 h-4 mr-2" />
                    Add your first transaction
                  </Button>
                </div>
              ) : (
                <div className="space-y-3">
                  {transactions.slice(0, 4).map((transaction, index) => (
                    <motion.div
                      key={transaction.id}
                      initial={{ opacity: 0, y: 5 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.05 }}
                      className="flex items-center justify-between"
                    >
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-sm">{transaction.description}</span>
                          {transaction.recurring && (
                            <Badge variant="secondary" className="text-xs">
                              Recurring
                            </Badge>
                          )}
                        </div>
                        <span className="text-xs text-muted-foreground">
                          {transaction.category} • {formatDate(transaction.date)}
                        </span>
                      </div>
                      <span className={`
                        text-sm font-medium
                        ${transaction.type === 'income' 
                          ? 'text-green-600 dark:text-green-400' 
                          : 'text-red-600 dark:text-red-400'
                        }
                      `}>
                        {transaction.type === 'income' ? '+' : '-'}{formatCurrency(transaction.amount)}
                      </span>
                    </motion.div>
                  ))}
                </div>
              )}
            </Card>
          </motion.div>
        )}

        {activeTab === 'transactions' && (
          <motion.div
            key="transactions"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.3 }}
            className="space-y-3"
          >
            {transactions.length === 0 ? (
              <Card className="p-8 text-center bg-card border-border/50 shadow-sm">
                <p className="text-muted-foreground mb-4">No transactions yet</p>
                <Button onClick={onAddExpense}>
                  <Plus className="w-4 h-4 mr-2" />
                  Add your first transaction
                </Button>
              </Card>
            ) : (
              transactions.map((transaction, index) => (
                <motion.div
                  key={transaction.id}
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                  whileHover={{ scale: 1.01, y: -1 }}
                >
                  <Card className="p-4 bg-card border-border/50 shadow-sm hover:shadow-md transition-all duration-200">
                    <div className="flex items-center justify-between">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="font-medium">{transaction.description}</span>
                          {transaction.recurring && (
                            <Badge variant="secondary" className="text-xs">
                              Recurring
                            </Badge>
                          )}
                        </div>
                        <div className="flex items-center gap-2 text-xs text-muted-foreground">
                          <span>{transaction.category}</span>
                          <span>•</span>
                          <span>{formatDate(transaction.date)}</span>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className={`
                          font-medium
                          ${transaction.type === 'income' 
                            ? 'text-green-600 dark:text-green-400' 
                            : 'text-red-600 dark:text-red-400'
                          }
                        `}>
                          {transaction.type === 'income' ? '+' : '-'}{formatCurrency(transaction.amount)}
                        </span>
                        <motion.button
                          whileHover={{ scale: 1.1 }}
                          whileTap={{ scale: 0.9 }}
                          onClick={() => handleDeleteTransaction(transaction.id)}
                          className="p-1 hover:bg-destructive/10 hover:text-destructive rounded transition-colors duration-200"
                        >
                          <Trash2 className="w-3 h-3" />
                        </motion.button>
                      </div>
                    </div>
                  </Card>
                </motion.div>
              ))
            )}
          </motion.div>
        )}

        {activeTab === 'analytics' && (
          <motion.div
            key="analytics"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.3 }}
            className="space-y-4"
          >
            {Object.keys(categoryTotals).length === 0 ? (
              <Card className="p-8 text-center bg-card border-border/50 shadow-sm">
                <p className="text-muted-foreground mb-4">No expense data yet</p>
                <Button onClick={onAddExpense} variant="outline">
                  <Plus className="w-4 h-4 mr-2" />
                  Add expenses to see analytics
                </Button>
              </Card>
            ) : (
              <Card className="p-4 bg-card border-border/50 shadow-sm">
                <h3 className="text-sm text-muted-foreground mb-3">Spending by Category</h3>
                <div className="space-y-3">
                  {Object.entries(categoryTotals)
                    .sort(([,a], [,b]) => b - a)
                    .map(([category, amount], index) => {
                      const percentage = (amount / thisMonthExpenses) * 100;
                      return (
                        <motion.div
                          key={category}
                          initial={{ opacity: 0, x: -10 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: index * 0.1 }}
                        >
                          <div className="flex items-center justify-between mb-1">
                            <span className="text-sm">{category}</span>
                            <span className="text-sm font-medium">
                              {formatCurrency(amount)} ({percentage.toFixed(0)}%)
                            </span>
                          </div>
                          <div className="w-full bg-muted rounded-full h-2">
                            <motion.div
                              className="bg-foreground h-2 rounded-full"
                              initial={{ width: 0 }}
                              animate={{ width: `${percentage}%` }}
                              transition={{ delay: 0.5 + (index * 0.1), duration: 0.8 }}
                            />
                          </div>
                        </motion.div>
                      );
                    })}
                </div>
              </Card>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
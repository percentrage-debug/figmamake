"use client";

import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Card } from '../ui/card';
import { Mail, Sparkles, ChevronRight } from 'lucide-react';
import { UserPreferences } from './OnboardingFlow';
import { authAPI, supabase } from '../../utils/supabase/client';

interface WelcomeScreenProps {
  onNext: () => void;
  onUpdatePreferences: (updates: Partial<UserPreferences>) => void;
  preferences: UserPreferences;
}

export function WelcomeScreen({ onNext, onUpdatePreferences, preferences }: WelcomeScreenProps) {
  const [name, setName] = useState(preferences.name);
  const [email, setEmail] = useState(preferences.email);
  const [isLoading, setIsLoading] = useState(false);

  const hapticFeedback = () => {
    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      navigator.vibrate(30);
    }
  };

  const handleContinue = async () => {
    if (!name.trim()) return;
    
    setIsLoading(true);
    hapticFeedback();
    
    try {
      if (email.trim()) {
        // Create account with email and auto-generated password
        const tempPassword = crypto.randomUUID();
        await authAPI.signUp(email.trim(), tempPassword, name.trim());
      }
      
      onUpdatePreferences({ name: name.trim(), email: email.trim() });
      onNext();
    } catch (error) {
      console.error('Auth error:', error);
      // Continue with local storage if auth fails
      onUpdatePreferences({ name: name.trim(), email: email.trim() });
      onNext();
    } finally {
      setIsLoading(false);
    }
  };

  const handleSocialLogin = async (provider: string) => {
    hapticFeedback();
    setIsLoading(true);
    
    try {
      if (provider === 'google') {
        const { error } = await supabase.auth.signInWithOAuth({
          provider: 'google',
        });
        if (error) throw error;
      } else if (provider === 'apple') {
        const { error } = await supabase.auth.signInWithOAuth({
          provider: 'apple',
        });
        if (error) throw error;
      }
      
      // Get user info after successful OAuth
      const { data: { session } } = await supabase.auth.getSession();
      if (session?.user) {
        onUpdatePreferences({ 
          name: session.user.user_metadata?.name || session.user.email?.split('@')[0] || `${provider} User`,
          email: session.user.email || `user@${provider}.com`
        });
        onNext();
      }
    } catch (error) {
      console.error('Social login error:', error);
      // Fallback to mock data
      onUpdatePreferences({ 
        name: provider === 'google' ? 'Google User' : 'Apple User',
        email: `user@${provider}.com`
      });
      onNext();
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="flex flex-col min-h-screen justify-center items-center text-center space-y-8"
    >
      {/* Logo Animation */}
      <motion.div
        className="relative"
        initial={{ scale: 0, rotate: -180 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={{ 
          duration: 1.2, 
          ease: "easeOut",
          type: "spring",
          stiffness: 100 
        }}
      >
        <motion.div
          className="w-20 h-20 bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl flex items-center justify-center shadow-lg"
          animate={{
            boxShadow: [
              '0 10px 25px rgba(0,0,0,0.1)',
              '0 15px 35px rgba(0,0,0,0.15)',
              '0 10px 25px rgba(0,0,0,0.1)'
            ]
          }}
          transition={{
            duration: 3,
            repeat: Infinity,
            ease: "easeInOut"
          }}
        >
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ 
              duration: 8,
              repeat: Infinity,
              ease: "linear"
            }}
          >
            <Sparkles className="w-10 h-10 text-white" />
          </motion.div>
        </motion.div>
        
        {/* Floating particles */}
        {[...Array(6)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute w-1 h-1 bg-blue-400 rounded-full"
            style={{
              top: '50%',
              left: '50%',
            }}
            animate={{
              x: [0, Math.cos(i * 60 * Math.PI / 180) * 80],
              y: [0, Math.sin(i * 60 * Math.PI / 180) * 80],
              opacity: [0, 1, 0],
              scale: [0, 1, 0]
            }}
            transition={{
              duration: 2,
              repeat: Infinity,
              delay: 1 + (i * 0.2),
              ease: "easeOut"
            }}
          />
        ))}
      </motion.div>

      {/* Title */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5, duration: 0.6 }}
        className="space-y-3"
      >
        <motion.h1
          className="text-3xl text-foreground"
          animate={{
            scale: [1, 1.02, 1]
          }}
          transition={{
            duration: 4,
            repeat: Infinity,
            ease: "easeInOut"
          }}
        >
          Life OS
        </motion.h1>
        <motion.p
          className="text-muted-foreground"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8 }}
        >
          Your life, beautifully organized
        </motion.p>
      </motion.div>

      {/* Auth Form */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1, duration: 0.6 }}
        className="w-full space-y-6"
      >
        <Card className="p-6 bg-card border-border/50 shadow-sm space-y-4">
          <div className="space-y-2">
            <label className="text-sm text-muted-foreground">What should we call you?</label>
            <Input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter your name"
              className="bg-background border-border/50 focus:border-border transition-colors"
              disabled={isLoading}
            />
          </div>
          
          <div className="space-y-2">
            <label className="text-sm text-muted-foreground">Email (optional)</label>
            <Input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="your@email.com"
              className="bg-background border-border/50 focus:border-border transition-colors"
              disabled={isLoading}
            />
          </div>

          <motion.div
            whileHover={{ scale: 1.01 }}
            whileTap={{ scale: 0.99 }}
          >
            <Button
              onClick={handleContinue}
              disabled={!name.trim() || isLoading}
              className="w-full bg-foreground text-background hover:bg-foreground/90 transition-colors duration-200"
            >
              {isLoading ? (
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                  className="w-4 h-4 border-2 border-transparent border-t-background rounded-full"
                />
              ) : (
                <>
                  Continue
                  <ChevronRight className="w-4 h-4 ml-2" />
                </>
              )}
            </Button>
          </motion.div>
        </Card>

        {/* Social Login */}
        <div className="space-y-3">
          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-border/50" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-background px-4 text-muted-foreground">Or continue with</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <motion.div
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              <Button
                variant="outline"
                onClick={() => handleSocialLogin('google')}
                disabled={isLoading}
                className="w-full bg-card hover:bg-accent transition-colors duration-200"
              >
                <div className="w-4 h-4 bg-red-500 rounded-full mr-2" />
                Google
              </Button>
            </motion.div>
            
            <motion.div
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              <Button
                variant="outline"
                onClick={() => handleSocialLogin('apple')}
                disabled={isLoading}
                className="w-full bg-card hover:bg-accent transition-colors duration-200"
              >
                <div className="w-4 h-4 bg-gray-900 dark:bg-gray-100 rounded-sm mr-2" />
                Apple
              </Button>
            </motion.div>
          </div>
        </div>
      </motion.div>

      {/* Footer */}
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.5 }}
        className="text-xs text-muted-foreground px-8"
      >
        By continuing, you agree to our terms and privacy policy
      </motion.p>
    </motion.div>
  );
}
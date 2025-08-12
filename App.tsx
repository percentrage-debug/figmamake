"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { GreetingHeader } from "./components/GreetingHeader";
import { TaskProgressCard } from "./components/TaskProgressCard";
import { TodayScheduleCard } from "./components/TodayScheduleCard";
import { WalletCard } from "./components/WalletCard";
import { HealthCard } from "./components/HealthCard";
import { PowerToolsSection } from "./components/PowerToolsSection";
import { AddTaskScreen } from "./components/screens/AddTaskScreen";
import { LogExpenseScreen } from "./components/screens/LogExpenseScreen";
import { LogWorkoutScreen } from "./components/screens/LogWorkoutScreen";
import { AddWeightScreen } from "./components/screens/AddWeightScreen";
import { TaskDetailScreen } from "./components/screens/TaskDetailScreen";
import { FinanceScreen } from "./components/screens/FinanceScreen";
import {
  OnboardingFlow,
  UserPreferences,
} from "./components/onboarding/OnboardingFlow";
import { Button } from "./components/ui/button";
import { Moon, Sun, Cloud, CloudOff } from "lucide-react";
import {
  authAPI,
  tasksAPI,
  transactionsAPI,
  workoutsAPI,
  weightAPI,
  healthAPI,
  preferencesAPI,
  supabase,
} from "./utils/supabase/client";

interface ScheduleItem {
  id: string;
  time: string | null;
  title: string;
  completed: boolean;
}

interface Task {
  id: string;
  title: string;
  description: string;
  priority: "low" | "medium" | "high" | "urgent";
  dueDate?: string;
  dueTime?: string;
  completed: boolean;
  createdAt: string;
}

interface Transaction {
  id: string;
  type: "income" | "expense";
  amount: number;
  description: string;
  category: string;
  date: string;
  recurring?: boolean;
}

interface Workout {
  id: string;
  type: string;
  duration: number;
  intensity: "low" | "moderate" | "high";
  notes?: string;
  date: string;
  createdAt: string;
}

interface WeightEntry {
  id: string;
  weight: number;
  unit: "lbs" | "kg";
  date: string;
  notes?: string;
  createdAt: string;
}

interface HealthData {
  steps: number;
  stepGoal: number;
  heartRate: number;
  lastUpdated: string;
}

type Screen =
  | "home"
  | "add-task"
  | "log-expense"
  | "log-workout"
  | "add-weight"
  | "task-detail"
  | "finance";

// Helper functions for localStorage (moved outside component to avoid JSX conflicts)
function loadFromStorage<T>(key: string, defaultValue: T): T {
  if (typeof window === "undefined") return defaultValue;
  try {
    const item = localStorage.getItem(key);
    return item ? JSON.parse(item) : defaultValue;
  } catch {
    return defaultValue;
  }
}

function saveToStorage<T>(key: string, value: T): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    console.error("Failed to save to localStorage:", error);
  }
}

// Get today's date in YYYY-MM-DD format
function getTodayDate(): string {
  return new Date().toISOString().split("T")[0];
}

// Get current time in HH:MM format
function getCurrentTime(): string {
  const now = new Date();
  return `${now.getHours().toString().padStart(2, "0")}:${now.getMinutes().toString().padStart(2, "0")}`;
}

export default function App() {
  const [isOnboarded, setIsOnboarded] = useState(() =>
    loadFromStorage("lifeOS_onboarded", false),
  );
  const [userPreferences, setUserPreferences] =
    useState<UserPreferences | null>(() =>
      loadFromStorage("lifeOS_preferences", null),
    );
  const [isDarkMode, setIsDarkMode] = useState(() =>
    loadFromStorage("lifeOS_darkMode", false),
  );
  const [currentScreen, setCurrentScreen] =
    useState<Screen>("home");
  const [isOnline, setIsOnline] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  // Initialize tasks - check if we have saved tasks, otherwise create sample tasks
  const [tasks, setTasks] = useState<Task[]>(() => {
    const today = getTodayDate();
    const savedTasks = loadFromStorage<Task[]>(
      "lifeOS_tasks",
      [],
    );

    // If no saved tasks, create sample tasks for today
    if (savedTasks.length === 0) {
      const sampleTasks = [
        {
          id: "1",
          title: "Face interview",
          description:
            "Prepare for the senior developer position interview",
          priority: "urgent" as const,
          dueDate: today,
          dueTime: "09:30",
          completed: false,
          createdAt: new Date().toISOString(),
        },
        {
          id: "2",
          title: "Client meeting",
          description:
            "Discuss project requirements with the new client",
          priority: "high" as const,
          dueDate: today,
          dueTime: "10:30",
          completed: false,
          createdAt: new Date().toISOString(),
        },
        {
          id: "3",
          title: "Learning design",
          description: "Complete the UX design course module 3",
          priority: "medium" as const,
          dueDate: today,
          dueTime: "11:00",
          completed: false,
          createdAt: new Date().toISOString(),
        },
      ];

      // Save sample tasks to localStorage
      saveToStorage("lifeOS_tasks", sampleTasks);
      return sampleTasks;
    }

    return savedTasks;
  });

  const [transactions, setTransactions] = useState<
    Transaction[]
  >(() =>
    loadFromStorage("lifeOS_transactions", [
      {
        id: "1",
        type: "income" as const,
        amount: 2500.0,
        description: "Freelance project payment",
        category: "💼 Work",
        date: new Date().toISOString(),
      },
      {
        id: "2",
        type: "expense" as const,
        amount: 45.5,
        description: "Grocery shopping",
        category: "🍽️ Food & Dining",
        date: new Date().toISOString(),
      },
    ]),
  );

  const [workouts, setWorkouts] = useState<Workout[]>(() =>
    loadFromStorage("lifeOS_workouts", [
      {
        id: "1",
        type: "🏃‍♂️ Running",
        duration: 30,
        intensity: "moderate" as const,
        notes: "Morning run in the park",
        date: new Date().toISOString(),
        createdAt: new Date().toISOString(),
      },
    ]),
  );

  const [weightEntries, setWeightEntries] = useState<
    WeightEntry[]
  >(() =>
    loadFromStorage("lifeOS_weights", [
      {
        id: "1",
        weight: 165,
        unit: "lbs" as const,
        date: getTodayDate(),
        notes: "Feeling good",
        createdAt: new Date().toISOString(),
      },
      {
        id: "2",
        weight: 163.5,
        unit: "lbs" as const,
        date: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
          .toISOString()
          .split("T")[0],
        notes: "Progress!",
        createdAt: new Date(
          Date.now() - 7 * 24 * 60 * 60 * 1000,
        ).toISOString(),
      },
      {
        id: "3",
        weight: 167,
        unit: "lbs" as const,
        date: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000)
          .toISOString()
          .split("T")[0],
        notes: "Starting point",
        createdAt: new Date(
          Date.now() - 14 * 24 * 60 * 60 * 1000,
        ).toISOString(),
      },
    ]),
  );

  const [healthData, setHealthData] = useState<HealthData>(() =>
    loadFromStorage("lifeOS_health", {
      steps: 7279,
      stepGoal: 10000,
      heartRate: 72,
      lastUpdated: new Date().toISOString(),
    }),
  );

  // Calculate schedule items from tasks
  const [scheduleItems, setScheduleItems] = useState<
    ScheduleItem[]
  >([]);

  // Calculate wallet balance from transactions
  const calculateWalletStats = () => {
    const income = transactions
      .filter((t) => t.type === "income")
      .reduce((sum, t) => sum + t.amount, 0);

    const expenses = transactions
      .filter((t) => t.type === "expense")
      .reduce((sum, t) => sum + t.amount, 0);

    const balance = income - expenses;

    // Calculate growth (simplified - comparing this month vs last month)
    const thisMonth = new Date().getMonth();
    const thisYear = new Date().getFullYear();

    const thisMonthTransactions = transactions.filter((t) => {
      const date = new Date(t.date);
      return (
        date.getMonth() === thisMonth &&
        date.getFullYear() === thisYear
      );
    });

    const thisMonthBalance = thisMonthTransactions.reduce(
      (sum, t) =>
        sum + (t.type === "income" ? t.amount : -t.amount),
      0,
    );

    // Mock growth calculation
    const growth = Math.max(
      -15,
      Math.min(
        15,
        (thisMonthBalance / Math.max(balance, 1000)) * 10,
      ),
    );

    return { balance: Math.max(0, balance), growth };
  };

  const { balance: walletBalance, growth: walletGrowth } =
    calculateWalletStats();

  // Update schedule items when tasks change
  useEffect(() => {
    const today = getTodayDate();

    // Show today's tasks - include tasks with today's date OR tasks without a date (treat as today)
    const todayTasks = tasks.filter((task) => {
      // If task has a due date, it must be today
      if (task.dueDate) {
        return task.dueDate === today;
      }
      // If no due date, include it (treat as today's task)
      return true;
    });

    const scheduleFromTasks = todayTasks.map((task) => ({
      id: task.id,
      time: task.dueTime
        ? formatTimeForSchedule(task.dueTime)
        : null,
      title: task.title,
      completed: task.completed,
    }));

    // Sort tasks with time first, then tasks without time
    scheduleFromTasks.sort((a, b) => {
      if (a.time && !b.time) return -1;
      if (!a.time && b.time) return 1;
      if (a.time && b.time) {
        // Sort by time
        return a.time.localeCompare(b.time);
      }
      return 0;
    });

    setScheduleItems(scheduleFromTasks);
  }, [tasks]);

  // Save to localStorage whenever state changes
  useEffect(() => {
    saveToStorage("lifeOS_tasks", tasks);
  }, [tasks]);

  useEffect(() => {
    saveToStorage("lifeOS_transactions", transactions);
  }, [transactions]);

  useEffect(() => {
    saveToStorage("lifeOS_workouts", workouts);
  }, [workouts]);

  useEffect(() => {
    saveToStorage("lifeOS_weights", weightEntries);
  }, [weightEntries]);

  useEffect(() => {
    saveToStorage("lifeOS_health", healthData);
  }, [healthData]);

  useEffect(() => {
    saveToStorage("lifeOS_darkMode", isDarkMode);
    if (isDarkMode) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, [isDarkMode]);

  useEffect(() => {
    if (userPreferences) {
      saveToStorage("lifeOS_preferences", userPreferences);
    }
  }, [userPreferences]);

  // Check authentication status on app load
  useEffect(() => {
    async function checkAuth() {
      try {
        const {
          data: { session },
        } = await authAPI.getCurrentSession();
        setIsAuthenticated(!!session);

        if (session) {
          // Load user data from cloud
          await loadCloudData();
        }
      } catch (error) {
        console.error("Auth check failed:", error);
        setIsOnline(false);
      } finally {
        setIsLoading(false);
      }
    }

    checkAuth();
  }, []);

  // Sync data to cloud when user is authenticated
  useEffect(() => {
    if (isAuthenticated && isOnline) {
      syncToCloud();
    }
  }, [
    tasks,
    transactions,
    workouts,
    weightEntries,
    healthData,
    userPreferences,
    isAuthenticated,
  ]);

  // Load data from cloud
  const loadCloudData = async () => {
    if (!isAuthenticated || !isOnline) return;

    try {
      const [
        prefsResponse,
        tasksResponse,
        transactionsResponse,
        workoutsResponse,
        weightResponse,
        healthResponse,
      ] = await Promise.all([
        preferencesAPI
          .get()
          .catch(() => ({ preferences: null })),
        tasksAPI.getAll().catch(() => ({ tasks: [] })),
        transactionsAPI
          .getAll()
          .catch(() => ({ transactions: [] })),
        workoutsAPI.getAll().catch(() => ({ workouts: [] })),
        weightAPI.getAll().catch(() => ({ weightEntries: [] })),
        healthAPI.get().catch(() => ({ healthData: null })),
      ]);

      if (prefsResponse.preferences) {
        setUserPreferences(prefsResponse.preferences);
        setIsOnboarded(
          prefsResponse.preferences.onboarded || false,
        );
      }

      if (tasksResponse.tasks?.length > 0) {
        setTasks(tasksResponse.tasks);
      }

      if (transactionsResponse.transactions?.length > 0) {
        setTransactions(transactionsResponse.transactions);
      }

      if (workoutsResponse.workouts?.length > 0) {
        setWorkouts(workoutsResponse.workouts);
      }

      if (weightResponse.weightEntries?.length > 0) {
        setWeightEntries(weightResponse.weightEntries);
      }

      if (healthResponse.healthData) {
        setHealthData(healthResponse.healthData);
      }
    } catch (error) {
      console.error("Failed to load cloud data:", error);
      setIsOnline(false);
    }
  };

  // Sync data to cloud (debounced)
  let syncTimeout: NodeJS.Timeout;
  const syncToCloud = async () => {
    if (!isAuthenticated || !isOnline) return;

    clearTimeout(syncTimeout);
    syncTimeout = setTimeout(async () => {
      try {
        // Only sync if we have meaningful data
        if (userPreferences) {
          await preferencesAPI.update(userPreferences);
        }

        // Sync other data types as needed
        // Note: Individual items are synced when created/updated
      } catch (error) {
        console.error("Failed to sync to cloud:", error);
        setIsOnline(false);
      }
    }, 1000);
  };

  const toggleTheme = () => {
    setIsDarkMode(!isDarkMode);

    // Haptic feedback
    if (
      typeof navigator !== "undefined" &&
      "vibrate" in navigator
    ) {
      navigator.vibrate(30);
    }
  };

  const navigateToScreen = (screen: Screen) => {
    if (
      typeof navigator !== "undefined" &&
      "vibrate" in navigator
    ) {
      navigator.vibrate(40);
    }
    setCurrentScreen(screen);
  };

  const formatTimeForSchedule = (time24: string) => {
    const [hours, minutes] = time24.split(":");
    const hour = parseInt(hours);
    const ampm = hour >= 12 ? "pm" : "am";
    const hour12 = hour % 12 || 12;
    return `${hour12}:${minutes} ${ampm}`;
  };

  // Task handlers
  const handleToggleScheduleComplete = async (id: string) => {
    const updatedTasks = tasks.map((task) =>
      task.id === id
        ? { ...task, completed: !task.completed }
        : task,
    );
    setTasks(updatedTasks);

    // Sync to cloud if authenticated
    if (isAuthenticated && isOnline) {
      try {
        const updatedTask = updatedTasks.find(
          (task) => task.id === id,
        );
        if (updatedTask) {
          await tasksAPI.update(id, updatedTask);
        }
      } catch (error) {
        console.error(
          "Failed to update task completion in cloud:",
          error,
        );
      }
    }
  };

  const handleToggleTaskComplete = async (id: string) => {
    const updatedTasks = tasks.map((task) =>
      task.id === id
        ? { ...task, completed: !task.completed }
        : task,
    );
    setTasks(updatedTasks);

    // Sync to cloud if authenticated
    if (isAuthenticated && isOnline) {
      try {
        const updatedTask = updatedTasks.find(
          (task) => task.id === id,
        );
        if (updatedTask) {
          await tasksAPI.update(id, updatedTask);
        }
      } catch (error) {
        console.error(
          "Failed to update task completion in cloud:",
          error,
        );
      }
    }
  };

  const handleUpdateTask = async (updatedTask: Task) => {
    setTasks((tasks) =>
      tasks.map((task) =>
        task.id === updatedTask.id ? updatedTask : task,
      ),
    );

    // Sync to cloud if authenticated
    if (isAuthenticated && isOnline) {
      try {
        await tasksAPI.update(updatedTask.id, updatedTask);
      } catch (error) {
        console.error("Failed to update task in cloud:", error);
      }
    }
  };

  const handleDeleteTask = async (id: string) => {
    setTasks((tasks) => tasks.filter((task) => task.id !== id));

    // Sync to cloud if authenticated
    if (isAuthenticated && isOnline) {
      try {
        await tasksAPI.delete(id);
      } catch (error) {
        console.error(
          "Failed to delete task from cloud:",
          error,
        );
      }
    }
  };

  const handleAddTask = async (
    newTask: Omit<Task, "id" | "createdAt">,
  ) => {
    const task: Task = {
      ...newTask,
      id: Date.now().toString(),
      createdAt: new Date().toISOString(),
    };

    setTasks((tasks) => [task, ...tasks]);

    // Sync to cloud if authenticated
    if (isAuthenticated && isOnline) {
      try {
        await tasksAPI.create(task);
      } catch (error) {
        console.error("Failed to sync task to cloud:", error);
      }
    }
  };

  // Transaction handlers
  const handleAddTransaction = async (
    newTransaction: Omit<Transaction, "id">,
  ) => {
    const transaction: Transaction = {
      ...newTransaction,
      id: Date.now().toString(),
    };

    setTransactions((transactions) => [
      transaction,
      ...transactions,
    ]);

    // Sync to cloud if authenticated
    if (isAuthenticated && isOnline) {
      try {
        await transactionsAPI.create(transaction);
      } catch (error) {
        console.error(
          "Failed to sync transaction to cloud:",
          error,
        );
      }
    }
  };

  const handleDeleteTransaction = async (id: string) => {
    setTransactions((transactions) =>
      transactions.filter((t) => t.id !== id),
    );

    // Sync to cloud if authenticated
    if (isAuthenticated && isOnline) {
      try {
        await transactionsAPI.delete(id);
      } catch (error) {
        console.error(
          "Failed to delete transaction from cloud:",
          error,
        );
      }
    }
  };

  // Workout handlers
  const handleAddWorkout = async (
    newWorkout: Omit<Workout, "id" | "createdAt">,
  ) => {
    const workout: Workout = {
      ...newWorkout,
      id: Date.now().toString(),
      createdAt: new Date().toISOString(),
    };

    setWorkouts((workouts) => [workout, ...workouts]);

    // Sync to cloud if authenticated
    if (isAuthenticated && isOnline) {
      try {
        await workoutsAPI.create(workout);
      } catch (error) {
        console.error(
          "Failed to sync workout to cloud:",
          error,
        );
      }
    }
  };

  const handleDeleteWorkout = (id: string) => {
    setWorkouts((workouts) =>
      workouts.filter((w) => w.id !== id),
    );
  };

  // Weight handlers
  const handleAddWeightEntry = async (
    newEntry: Omit<WeightEntry, "id" | "createdAt">,
  ) => {
    const entry: WeightEntry = {
      ...newEntry,
      id: Date.now().toString(),
      createdAt: new Date().toISOString(),
    };

    setWeightEntries((entries) => [entry, ...entries]);

    // Sync to cloud if authenticated
    if (isAuthenticated && isOnline) {
      try {
        await weightAPI.create(entry);
      } catch (error) {
        console.error(
          "Failed to sync weight entry to cloud:",
          error,
        );
      }
    }
  };

  const handleDeleteWeightEntry = async (id: string) => {
    setWeightEntries((entries) =>
      entries.filter((e) => e.id !== id),
    );

    // Sync to cloud if authenticated
    if (isAuthenticated && isOnline) {
      try {
        await weightAPI.delete(id);
      } catch (error) {
        console.error(
          "Failed to delete weight entry from cloud:",
          error,
        );
      }
    }
  };

  // Health data updater (could be connected to a fitness API)
  const updateHealthData = (updates: Partial<HealthData>) => {
    setHealthData((current) => ({
      ...current,
      ...updates,
      lastUpdated: new Date().toISOString(),
    }));
  };

  const completedTasks = tasks.filter(
    (task) => task.completed,
  ).length;
  const totalTasks = tasks.length;

  // Handle onboarding completion
  const handleOnboardingComplete = async (
    preferences: UserPreferences,
  ) => {
    const completePreferences = {
      ...preferences,
      onboarded: true,
    };

    setUserPreferences(completePreferences);
    setIsOnboarded(true);
    saveToStorage("lifeOS_preferences", completePreferences);
    saveToStorage("lifeOS_onboarded", true);

    // Save to cloud if authenticated
    if (isAuthenticated && isOnline) {
      try {
        await preferencesAPI.update(completePreferences);
      } catch (error) {
        console.error(
          "Failed to save preferences to cloud:",
          error,
        );
      }
    }
  };

  // Determine which cards to show based on user preferences
  const getSelectedCards = () => {
    if (!userPreferences) return ["wallet", "health"]; // default cards
    return userPreferences.selectedCards;
  };

  const selectedCards = getSelectedCards();
  const showWalletCard = selectedCards.includes("wallet");
  const showHealthCard = selectedCards.includes("health");
  const showMoodCard = selectedCards.includes("mood");
  const showWeightCard = selectedCards.includes("weight");

  const HomeScreen = () => (
    <motion.div
      key="home"
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 20 }}
      transition={{ duration: 0.4, ease: "easeOut" }}
    >
      {/* Greeting Header */}
      <GreetingHeader
        userName={userPreferences?.name || "Dev"}
      />

      {/* Task Progress Card */}
      <TaskProgressCard
        completed={completedTasks}
        total={totalTasks}
        className="mb-6"
        onClick={() => navigateToScreen("task-detail")}
      />

      {/* Main content grid */}
      <div className="grid grid-cols-2 gap-4 mb-8">
        {/* Today's Schedule */}
        <TodayScheduleCard
          scheduleItems={scheduleItems}
          onToggleComplete={handleToggleScheduleComplete}
          onClick={() => navigateToScreen("task-detail")}
          className="col-span-1"
        />

        {/* Right column - dynamically show selected cards */}
        <div className="col-span-1 space-y-4">
          {showWalletCard && (
            <WalletCard
              balance={walletBalance}
              growth={walletGrowth}
              onClick={() => navigateToScreen("finance")}
            />
          )}

          {showHealthCard && (
            <HealthCard
              steps={healthData.steps}
              stepGoal={healthData.stepGoal}
              heartRate={healthData.heartRate}
            />
          )}

          {showMoodCard && (
            <div className="p-6 bg-gradient-to-br from-yellow-100 to-orange-100 dark:from-yellow-900/20 dark:to-orange-900/20 rounded-xl border border-border/50 shadow-sm">
              <div className="text-center space-y-2">
                <div className="text-2xl">🌤️</div>
                <div className="text-sm text-muted-foreground">
                  Mood Today
                </div>
                <div className="text-lg font-medium text-foreground">
                  😊 Happy
                </div>
                <div className="text-xs text-muted-foreground">
                  3 day streak
                </div>
              </div>
            </div>
          )}

          {showWeightCard && (
            <div className="p-6 bg-gradient-to-br from-purple-100 to-pink-100 dark:from-purple-900/20 dark:to-pink-900/20 rounded-xl border border-border/50 shadow-sm">
              <div className="text-center space-y-2">
                <div className="text-2xl">⚖️</div>
                <div className="text-sm text-muted-foreground">
                  Current Weight
                </div>
                <div className="text-lg font-medium text-foreground">
                  {weightEntries.length > 0
                    ? `${weightEntries[0].weight} ${weightEntries[0].unit}`
                    : "165.0 lbs"}
                </div>
                <div className="text-xs text-muted-foreground">
                  {userPreferences?.weightGoal === "gaining"
                    ? "+"
                    : "-"}
                  2.5 lbs this month
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Power Tools */}
      <PowerToolsSection onNavigate={navigateToScreen} />
    </motion.div>
  );

  // Show onboarding if user hasn't completed it
  if (!isOnboarded) {
    return (
      <div className={`${isDarkMode ? "dark" : ""}`}>
        <OnboardingFlow onComplete={handleOnboardingComplete} />
      </div>
    );
  }

  return (
    <div
      className={`min-h-screen bg-background transition-all duration-500 ${isDarkMode ? "dark" : ""}`}
    >
      <div className="relative z-10 container mx-auto px-6 py-8 max-w-md">
        {/* Top controls */}
        <div className="fixed top-6 right-6 z-50 flex gap-2">
          {/* Cloud sync indicator */}
          <motion.div
            initial={{ opacity: 0, scale: 0 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.3 }}
            className="flex items-center"
          >
            <Button
              variant="ghost"
              size="sm"
              className="rounded-full w-10 h-10 p-0 bg-card hover:bg-accent transition-all duration-300"
              disabled
            >
              {isAuthenticated && isOnline ? (
                <Cloud className="w-4 h-4 text-green-500" />
              ) : (
                <CloudOff className="w-4 h-4 text-muted-foreground" />
              )}
            </Button>
          </motion.div>

          {/* Theme toggle */}
          <motion.div
            initial={{ opacity: 0, scale: 0 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.5 }}
          >
            <Button
              onClick={toggleTheme}
              variant="ghost"
              size="sm"
              className="rounded-full w-10 h-10 p-0 bg-card hover:bg-accent transition-all duration-300"
            >
              <motion.div
                animate={{ rotate: isDarkMode ? 180 : 0 }}
                transition={{ duration: 0.3 }}
              >
                {isDarkMode ? (
                  <Sun className="w-4 h-4" />
                ) : (
                  <Moon className="w-4 h-4" />
                )}
              </motion.div>
            </Button>
          </motion.div>
        </div>

        {/* Screen Content */}
        <AnimatePresence mode="wait">
          {currentScreen === "home" && <HomeScreen />}
          {currentScreen === "task-detail" && (
            <TaskDetailScreen
              key="task-detail"
              tasks={tasks}
              onBack={() => navigateToScreen("home")}
              onToggleComplete={handleToggleTaskComplete}
              onUpdateTask={handleUpdateTask}
              onDeleteTask={handleDeleteTask}
              onAddTask={() => navigateToScreen("add-task")}
            />
          )}
          {currentScreen === "finance" && (
            <FinanceScreen
              key="finance"
              balance={walletBalance}
              growth={walletGrowth}
              transactions={transactions}
              onBack={() => navigateToScreen("home")}
              onAddExpense={() =>
                navigateToScreen("log-expense")
              }
              onDeleteTransaction={handleDeleteTransaction}
            />
          )}
          {currentScreen === "add-task" && (
            <AddTaskScreen
              key="add-task"
              onBack={() => navigateToScreen("task-detail")}
              onAddTask={handleAddTask}
            />
          )}
          {currentScreen === "log-expense" && (
            <LogExpenseScreen
              key="log-expense"
              onBack={() => navigateToScreen("finance")}
              onAddExpense={handleAddTransaction}
            />
          )}
          {currentScreen === "log-workout" && (
            <LogWorkoutScreen
              key="log-workout"
              onBack={() => navigateToScreen("home")}
              onAddWorkout={handleAddWorkout}
              recentWorkouts={workouts.slice(0, 3)}
            />
          )}
          {currentScreen === "add-weight" && (
            <AddWeightScreen
              key="add-weight"
              onBack={() => navigateToScreen("home")}
              onAddWeight={handleAddWeightEntry}
              onDeleteWeight={handleDeleteWeightEntry}
              recentEntries={weightEntries.slice(0, 5)}
            />
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
import { createClient } from '@supabase/supabase-js';
import { projectId, publicAnonKey } from './info';

// Create Supabase client for frontend
export const supabase = createClient(
  `https://${projectId}.supabase.co`,
  publicAnonKey
);

// API base URL
const API_BASE = `https://${projectId}.supabase.co/functions/v1/make-server-9e15c736`;

// Helper function to make authenticated API calls
async function apiCall(endpoint: string, options: RequestInit = {}) {
  const { data: { session } } = await supabase.auth.getSession();
  const accessToken = session?.access_token;

  const headers = {
    'Content-Type': 'application/json',
    ...(accessToken && { 'Authorization': `Bearer ${accessToken}` }),
    ...options.headers,
  };

  const response = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    const error = await response.text();
    console.error(`API Error (${endpoint}):`, error);
    throw new Error(`API Error: ${error}`);
  }

  return response.json();
}

// Auth API
export const authAPI = {
  async signUp(email: string, password: string, name: string) {
    const response = await fetch(`${API_BASE}/auth/signup`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password, name }),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Signup failed');
    }

    return response.json();
  },

  async signIn(email: string, password: string) {
    const response = await fetch(`${API_BASE}/auth/signin`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Signin failed');
    }

    return response.json();
  },

  async signOut() {
    return await supabase.auth.signOut();
  },

  async getCurrentSession() {
    return await supabase.auth.getSession();
  }
};

// User Preferences API
export const preferencesAPI = {
  async get() {
    return await apiCall('/user/preferences');
  },

  async update(preferences: any) {
    return await apiCall('/user/preferences', {
      method: 'POST',
      body: JSON.stringify(preferences),
    });
  }
};

// Tasks API
export const tasksAPI = {
  async getAll() {
    return await apiCall('/tasks');
  },

  async create(task: any) {
    return await apiCall('/tasks', {
      method: 'POST',
      body: JSON.stringify(task),
    });
  },

  async update(id: string, updates: any) {
    return await apiCall(`/tasks/${id}`, {
      method: 'PUT',
      body: JSON.stringify(updates),
    });
  },

  async delete(id: string) {
    return await apiCall(`/tasks/${id}`, {
      method: 'DELETE',
    });
  }
};

// Transactions API
export const transactionsAPI = {
  async getAll() {
    return await apiCall('/transactions');
  },

  async create(transaction: any) {
    return await apiCall('/transactions', {
      method: 'POST',
      body: JSON.stringify(transaction),
    });
  },

  async delete(id: string) {
    return await apiCall(`/transactions/${id}`, {
      method: 'DELETE',
    });
  }
};

// Workouts API
export const workoutsAPI = {
  async getAll() {
    return await apiCall('/workouts');
  },

  async create(workout: any) {
    return await apiCall('/workouts', {
      method: 'POST',
      body: JSON.stringify(workout),
    });
  }
};

// Weight Entries API
export const weightAPI = {
  async getAll() {
    return await apiCall('/weight-entries');
  },

  async create(weightEntry: any) {
    return await apiCall('/weight-entries', {
      method: 'POST',
      body: JSON.stringify(weightEntry),
    });
  },

  async delete(id: string) {
    return await apiCall(`/weight-entries/${id}`, {
      method: 'DELETE',
    });
  }
};

// Health Data API
export const healthAPI = {
  async get() {
    return await apiCall('/health');
  },

  async update(healthData: any) {
    return await apiCall('/health', {
      method: 'POST',
      body: JSON.stringify(healthData),
    });
  }
};
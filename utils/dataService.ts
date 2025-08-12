import { createClient } from '@supabase/supabase-js'
import { projectId, publicAnonKey } from './supabase/info'

// Types
export interface UserData {
  preferences?: any
  tasks: any[]
  transactions: any[]
  workouts: any[]
  weightEntries: any[]
  healthData: any
}

export interface AuthUser {
  id: string
  email: string
  name: string
}

class DataService {
  private supabase
  private baseUrl: string
  private currentUser: AuthUser | null = null
  private accessToken: string | null = null

  constructor() {
    this.supabase = createClient(
      `https://${projectId}.supabase.co`,
      publicAnonKey
    )
    this.baseUrl = `https://${projectId}.supabase.co/functions/v1/make-server-9e15c736`
  }

  // Auth methods
  async signUp(email: string, password: string, name: string) {
    try {
      const response = await fetch(`${this.baseUrl}/auth/signup`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${publicAnonKey}`
        },
        body: JSON.stringify({ email, password, name })
      })

      const data = await response.json()
      
      if (!response.ok) {
        throw new Error(data.error || 'Signup failed')
      }

      // Now sign in the user
      const { data: authData, error: signInError } = await this.supabase.auth.signInWithPassword({
        email,
        password
      })

      if (signInError) {
        throw new Error(signInError.message)
      }

      this.accessToken = authData.session?.access_token || null
      this.currentUser = {
        id: authData.user!.id,
        email: authData.user!.email!,
        name: authData.user!.user_metadata?.name || name
      }

      return { user: this.currentUser, session: authData.session }
    } catch (error) {
      console.error('Signup error:', error)
      throw error
    }
  }

  async signIn(email: string, password: string) {
    try {
      const { data, error } = await this.supabase.auth.signInWithPassword({
        email,
        password
      })

      if (error) {
        throw new Error(error.message)
      }

      this.accessToken = data.session?.access_token || null
      this.currentUser = {
        id: data.user!.id,
        email: data.user!.email!,
        name: data.user!.user_metadata?.name || 'User'
      }

      return { user: this.currentUser, session: data.session }
    } catch (error) {
      console.error('Sign in error:', error)
      throw error
    }
  }

  async signOut() {
    try {
      const { error } = await this.supabase.auth.signOut()
      if (error) {
        console.error('Sign out error:', error)
      }
      
      this.accessToken = null
      this.currentUser = null
    } catch (error) {
      console.error('Sign out error:', error)
    }
  }

  async getSession() {
    try {
      const { data: { session }, error } = await this.supabase.auth.getSession()
      
      if (error) {
        console.error('Get session error:', error)
        return null
      }

      if (session?.user) {
        this.accessToken = session.access_token
        this.currentUser = {
          id: session.user.id,
          email: session.user.email!,
          name: session.user.user_metadata?.name || 'User'
        }
      }

      return session
    } catch (error) {
      console.error('Get session error:', error)
      return null
    }
  }

  // Data methods
  private async makeRequest(endpoint: string, method: 'GET' | 'POST' = 'GET', data?: any) {
    if (!this.accessToken) {
      throw new Error('Not authenticated')
    }

    try {
      const response = await fetch(`${this.baseUrl}${endpoint}`, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.accessToken}`
        },
        body: data ? JSON.stringify(data) : undefined
      })

      const responseData = await response.json()

      if (!response.ok) {
        throw new Error(responseData.error || 'Request failed')
      }

      return responseData
    } catch (error) {
      console.error(`API request error for ${endpoint}:`, error)
      throw error
    }
  }

  // User preferences
  async getUserPreferences() {
    const response = await this.makeRequest('/user/preferences')
    return response.preferences
  }

  async saveUserPreferences(preferences: any) {
    return await this.makeRequest('/user/preferences', 'POST', preferences)
  }

  // Tasks
  async getTasks() {
    const response = await this.makeRequest('/user/tasks')
    return response.tasks
  }

  async saveTasks(tasks: any[]) {
    return await this.makeRequest('/user/tasks', 'POST', tasks)
  }

  // Transactions
  async getTransactions() {
    const response = await this.makeRequest('/user/transactions')
    return response.transactions
  }

  async saveTransactions(transactions: any[]) {
    return await this.makeRequest('/user/transactions', 'POST', transactions)
  }

  // Workouts
  async getWorkouts() {
    const response = await this.makeRequest('/user/workouts')
    return response.workouts
  }

  async saveWorkouts(workouts: any[]) {
    return await this.makeRequest('/user/workouts', 'POST', workouts)
  }

  // Weight entries
  async getWeightEntries() {
    const response = await this.makeRequest('/user/weight')
    return response.weightEntries
  }

  async saveWeightEntries(weightEntries: any[]) {
    return await this.makeRequest('/user/weight', 'POST', weightEntries)
  }

  // Health data
  async getHealthData() {
    const response = await this.makeRequest('/user/health')
    return response.healthData
  }

  async saveHealthData(healthData: any) {
    return await this.makeRequest('/user/health', 'POST', healthData)
  }

  // Sync all data
  async syncAllData(userData: UserData) {
    return await this.makeRequest('/user/sync', 'POST', userData)
  }

  async getAllUserData(): Promise<UserData> {
    const response = await this.makeRequest('/user/sync')
    return response
  }

  // Getters
  getCurrentUser() {
    return this.currentUser
  }

  getAccessToken() {
    return this.accessToken
  }

  isAuthenticated() {
    return !!this.accessToken && !!this.currentUser
  }
}

export const dataService = new DataService()
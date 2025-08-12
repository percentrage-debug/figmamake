import { Hono } from 'npm:hono';
import { cors } from 'npm:hono/cors';
import { logger } from 'npm:hono/middleware';
import { createClient } from 'jsr:@supabase/supabase-js@2';
import * as kv from './kv_store.tsx';

const app = new Hono();

// Enable CORS and logging
app.use('*', cors({
  origin: '*',
  allowHeaders: ['*'],
  allowMethods: ['*'],
}));
app.use('*', logger(console.log));

// Create Supabase client
const supabase = createClient(
  Deno.env.get('SUPABASE_URL')!,
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
);

// Helper function to get user ID from auth token
async function getUserId(request: Request): Promise<string | null> {
  const accessToken = request.headers.get('Authorization')?.split(' ')[1];
  if (!accessToken) return null;
  
  const { data: { user }, error } = await supabase.auth.getUser(accessToken);
  if (error || !user) {
    console.log('Auth error:', error);
    return null;
  }
  
  return user.id;
}

// Helper function to create user-specific key
function userKey(userId: string, dataType: string, id?: string): string {
  return id ? `user:${userId}:${dataType}:${id}` : `user:${userId}:${dataType}`;
}

// Auth Routes
app.post('/make-server-9e15c736/auth/signup', async (c) => {
  try {
    const { email, password, name } = await c.req.json();
    
    const { data, error } = await supabase.auth.admin.createUser({
      email,
      password,
      user_metadata: { name },
      email_confirm: true // Auto-confirm since email server isn't configured
    });

    if (error) {
      console.log('Signup error:', error);
      return c.json({ error: error.message }, 400);
    }

    // Store user preferences
    await kv.set(userKey(data.user.id, 'preferences'), {
      name,
      email,
      selectedCards: ['wallet', 'health'],
      fitnessType: null,
      workoutSplit: null,
      workoutDays: [],
      weightGoal: null,
      targetWeight: null,
      weeklyGoal: null,
      focusAreas: [],
      onboarded: false
    });

    return c.json({ user: data.user });
  } catch (error) {
    console.log('Signup error:', error);
    return c.json({ error: 'Signup failed' }, 500);
  }
});

app.post('/make-server-9e15c736/auth/signin', async (c) => {
  try {
    const { email, password } = await c.req.json();
    
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password
    });

    if (error) {
      console.log('Signin error:', error);
      return c.json({ error: error.message }, 400);
    }

    return c.json({ session: data.session, user: data.user });
  } catch (error) {
    console.log('Signin error:', error);
    return c.json({ error: 'Signin failed' }, 500);
  }
});

// User Preferences Routes
app.get('/make-server-9e15c736/user/preferences', async (c) => {
  const userId = await getUserId(c.req);
  if (!userId) return c.json({ error: 'Unauthorized' }, 401);

  try {
    const preferences = await kv.get(userKey(userId, 'preferences'));
    return c.json({ preferences: preferences || null });
  } catch (error) {
    console.log('Get preferences error:', error);
    return c.json({ error: 'Failed to get preferences' }, 500);
  }
});

app.post('/make-server-9e15c736/user/preferences', async (c) => {
  const userId = await getUserId(c.req);
  if (!userId) return c.json({ error: 'Unauthorized' }, 401);

  try {
    const preferences = await c.req.json();
    await kv.set(userKey(userId, 'preferences'), preferences);
    return c.json({ success: true });
  } catch (error) {
    console.log('Update preferences error:', error);
    return c.json({ error: 'Failed to update preferences' }, 500);
  }
});

// Tasks Routes
app.get('/make-server-9e15c736/tasks', async (c) => {
  const userId = await getUserId(c.req);
  if (!userId) return c.json({ error: 'Unauthorized' }, 401);

  try {
    const tasks = await kv.getByPrefix(userKey(userId, 'task'));
    return c.json({ tasks: tasks || [] });
  } catch (error) {
    console.log('Get tasks error:', error);
    return c.json({ error: 'Failed to get tasks' }, 500);
  }
});

app.post('/make-server-9e15c736/tasks', async (c) => {
  const userId = await getUserId(c.req);
  if (!userId) return c.json({ error: 'Unauthorized' }, 401);

  try {
    const task = await c.req.json();
    const taskId = crypto.randomUUID();
    const taskWithId = { ...task, id: taskId };
    
    await kv.set(userKey(userId, 'task', taskId), taskWithId);
    return c.json({ task: taskWithId });
  } catch (error) {
    console.log('Create task error:', error);
    return c.json({ error: 'Failed to create task' }, 500);
  }
});

app.put('/make-server-9e15c736/tasks/:id', async (c) => {
  const userId = await getUserId(c.req);
  if (!userId) return c.json({ error: 'Unauthorized' }, 401);

  try {
    const taskId = c.req.param('id');
    const updates = await c.req.json();
    
    const existing = await kv.get(userKey(userId, 'task', taskId));
    if (!existing) return c.json({ error: 'Task not found' }, 404);
    
    const updatedTask = { ...existing, ...updates };
    await kv.set(userKey(userId, 'task', taskId), updatedTask);
    
    return c.json({ task: updatedTask });
  } catch (error) {
    console.log('Update task error:', error);
    return c.json({ error: 'Failed to update task' }, 500);
  }
});

app.delete('/make-server-9e15c736/tasks/:id', async (c) => {
  const userId = await getUserId(c.req);
  if (!userId) return c.json({ error: 'Unauthorized' }, 401);

  try {
    const taskId = c.req.param('id');
    await kv.del(userKey(userId, 'task', taskId));
    return c.json({ success: true });
  } catch (error) {
    console.log('Delete task error:', error);
    return c.json({ error: 'Failed to delete task' }, 500);
  }
});

// Transactions Routes
app.get('/make-server-9e15c736/transactions', async (c) => {
  const userId = await getUserId(c.req);
  if (!userId) return c.json({ error: 'Unauthorized' }, 401);

  try {
    const transactions = await kv.getByPrefix(userKey(userId, 'transaction'));
    return c.json({ transactions: transactions || [] });
  } catch (error) {
    console.log('Get transactions error:', error);
    return c.json({ error: 'Failed to get transactions' }, 500);
  }
});

app.post('/make-server-9e15c736/transactions', async (c) => {
  const userId = await getUserId(c.req);
  if (!userId) return c.json({ error: 'Unauthorized' }, 401);

  try {
    const transaction = await c.req.json();
    const transactionId = crypto.randomUUID();
    const transactionWithId = { ...transaction, id: transactionId };
    
    await kv.set(userKey(userId, 'transaction', transactionId), transactionWithId);
    return c.json({ transaction: transactionWithId });
  } catch (error) {
    console.log('Create transaction error:', error);
    return c.json({ error: 'Failed to create transaction' }, 500);
  }
});

app.delete('/make-server-9e15c736/transactions/:id', async (c) => {
  const userId = await getUserId(c.req);
  if (!userId) return c.json({ error: 'Unauthorized' }, 401);

  try {
    const transactionId = c.req.param('id');
    await kv.del(userKey(userId, 'transaction', transactionId));
    return c.json({ success: true });
  } catch (error) {
    console.log('Delete transaction error:', error);
    return c.json({ error: 'Failed to delete transaction' }, 500);
  }
});

// Workouts Routes
app.get('/make-server-9e15c736/workouts', async (c) => {
  const userId = await getUserId(c.req);
  if (!userId) return c.json({ error: 'Unauthorized' }, 401);

  try {
    const workouts = await kv.getByPrefix(userKey(userId, 'workout'));
    return c.json({ workouts: workouts || [] });
  } catch (error) {
    console.log('Get workouts error:', error);
    return c.json({ error: 'Failed to get workouts' }, 500);
  }
});

app.post('/make-server-9e15c736/workouts', async (c) => {
  const userId = await getUserId(c.req);
  if (!userId) return c.json({ error: 'Unauthorized' }, 401);

  try {
    const workout = await c.req.json();
    const workoutId = crypto.randomUUID();
    const workoutWithId = { ...workout, id: workoutId };
    
    await kv.set(userKey(userId, 'workout', workoutId), workoutWithId);
    return c.json({ workout: workoutWithId });
  } catch (error) {
    console.log('Create workout error:', error);
    return c.json({ error: 'Failed to create workout' }, 500);
  }
});

// Weight Entries Routes
app.get('/make-server-9e15c736/weight-entries', async (c) => {
  const userId = await getUserId(c.req);
  if (!userId) return c.json({ error: 'Unauthorized' }, 401);

  try {
    const weightEntries = await kv.getByPrefix(userKey(userId, 'weight'));
    return c.json({ weightEntries: weightEntries || [] });
  } catch (error) {
    console.log('Get weight entries error:', error);
    return c.json({ error: 'Failed to get weight entries' }, 500);
  }
});

app.post('/make-server-9e15c736/weight-entries', async (c) => {
  const userId = await getUserId(c.req);
  if (!userId) return c.json({ error: 'Unauthorized' }, 401);

  try {
    const weightEntry = await c.req.json();
    const entryId = crypto.randomUUID();
    const entryWithId = { ...weightEntry, id: entryId };
    
    await kv.set(userKey(userId, 'weight', entryId), entryWithId);
    return c.json({ weightEntry: entryWithId });
  } catch (error) {
    console.log('Create weight entry error:', error);
    return c.json({ error: 'Failed to create weight entry' }, 500);
  }
});

app.delete('/make-server-9e15c736/weight-entries/:id', async (c) => {
  const userId = await getUserId(c.req);
  if (!userId) return c.json({ error: 'Unauthorized' }, 401);

  try {
    const entryId = c.req.param('id');
    await kv.del(userKey(userId, 'weight', entryId));
    return c.json({ success: true });
  } catch (error) {
    console.log('Delete weight entry error:', error);
    return c.json({ error: 'Failed to delete weight entry' }, 500);
  }
});

// Health Data Routes
app.get('/make-server-9e15c736/health', async (c) => {
  const userId = await getUserId(c.req);
  if (!userId) return c.json({ error: 'Unauthorized' }, 401);

  try {
    const healthData = await kv.get(userKey(userId, 'health')) || {
      steps: 7234,
      stepGoal: 10000,
      heartRate: 72
    };
    return c.json({ healthData });
  } catch (error) {
    console.log('Get health data error:', error);
    return c.json({ error: 'Failed to get health data' }, 500);
  }
});

app.post('/make-server-9e15c736/health', async (c) => {
  const userId = await getUserId(c.req);
  if (!userId) return c.json({ error: 'Unauthorized' }, 401);

  try {
    const healthData = await c.req.json();
    await kv.set(userKey(userId, 'health'), healthData);
    return c.json({ success: true });
  } catch (error) {
    console.log('Update health data error:', error);
    return c.json({ error: 'Failed to update health data' }, 500);
  }
});

Deno.serve(app.fetch);
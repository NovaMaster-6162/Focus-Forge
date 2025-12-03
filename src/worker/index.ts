import { Hono } from "hono";
import {
  exchangeCodeForSessionToken,
  getOAuthRedirectUrl,
  authMiddleware,
  deleteSession,
  MOCHA_SESSION_TOKEN_COOKIE_NAME,
} from "@getmocha/users-service/backend";
import { getCookie, setCookie } from "hono/cookie";

const app = new Hono<{ Bindings: Env }>();

// Obtain redirect URL from the Mocha Users Service
app.get("/api/oauth/google/redirect_url", async (c) => {
  const redirectUrl = await getOAuthRedirectUrl("google", {
    apiUrl: c.env.MOCHA_USERS_SERVICE_API_URL,
    apiKey: c.env.MOCHA_USERS_SERVICE_API_KEY,
  });

  return c.json({ redirectUrl }, 200);
});

// Exchange the code for a session token
app.post("/api/sessions", async (c) => {
  const body = await c.req.json();

  if (!body.code) {
    return c.json({ error: "No authorization code provided" }, 400);
  }

  const sessionToken = await exchangeCodeForSessionToken(body.code, {
    apiUrl: c.env.MOCHA_USERS_SERVICE_API_URL,
    apiKey: c.env.MOCHA_USERS_SERVICE_API_KEY,
  });

  setCookie(c, MOCHA_SESSION_TOKEN_COOKIE_NAME, sessionToken, {
    httpOnly: true,
    path: "/",
    sameSite: "none",
    secure: true,
    maxAge: 60 * 24 * 60 * 60, // 60 days
  });

  return c.json({ success: true }, 200);
});

// Get the current user object for the frontend
app.get("/api/users/me", authMiddleware, async (c) => {
  return c.json(c.get("user"));
});

// Get user profile with display name
app.get("/api/users/profile", authMiddleware, async (c) => {
  const user = c.get("user");
  
  const profile = await c.env.DB.prepare(
    "SELECT * FROM user_profiles WHERE user_id = ?"
  )
    .bind(user.id)
    .first();

  return c.json(profile);
});

// Set or update user's display name
app.post("/api/users/profile", authMiddleware, async (c) => {
  const user = c.get("user");
  const body = await c.req.json();

  if (!body.display_name || typeof body.display_name !== 'string') {
    return c.json({ error: "Display name is required" }, 400);
  }

  const displayName = body.display_name.trim();
  
  if (displayName.length === 0 || displayName.length > 50) {
    return c.json({ error: "Display name must be between 1 and 50 characters" }, 400);
  }

  // Check if profile exists
  const existing = await c.env.DB.prepare(
    "SELECT id FROM user_profiles WHERE user_id = ?"
  )
    .bind(user.id)
    .first();

  if (existing) {
    // Update existing profile
    await c.env.DB.prepare(
      "UPDATE user_profiles SET display_name = ?, updated_at = CURRENT_TIMESTAMP WHERE user_id = ?"
    )
      .bind(displayName, user.id)
      .run();
  } else {
    // Create new profile
    await c.env.DB.prepare(
      "INSERT INTO user_profiles (user_id, display_name) VALUES (?, ?)"
    )
      .bind(user.id, displayName)
      .run();
  }

  const profile = await c.env.DB.prepare(
    "SELECT * FROM user_profiles WHERE user_id = ?"
  )
    .bind(user.id)
    .first();

  return c.json(profile);
});

// Get dashboard stats
app.get("/api/dashboard/stats", authMiddleware, async (c) => {
  const user = c.get("user");

  // Get user profile
  const profile = await c.env.DB.prepare(
    "SELECT display_name FROM user_profiles WHERE user_id = ?"
  )
    .bind(user.id)
    .first<{ display_name: string }>();

  // Get streak info
  let streak = await c.env.DB.prepare(
    "SELECT current_streak, longest_streak FROM user_streaks WHERE user_id = ?"
  )
    .bind(user.id)
    .first<{ current_streak: number; longest_streak: number }>();

  // Initialize streak if doesn't exist
  if (!streak) {
    await c.env.DB.prepare(
      "INSERT INTO user_streaks (user_id, current_streak, longest_streak) VALUES (?, 0, 0)"
    )
      .bind(user.id)
      .run();
    
    streak = { current_streak: 0, longest_streak: 0 };
  }

  // Get total tasks and focus minutes
  const totals = await c.env.DB.prepare(
    "SELECT COALESCE(SUM(tasks_completed), 0) as total_tasks, COALESCE(SUM(focus_minutes), 0) as total_minutes FROM user_activities WHERE user_id = ?"
  )
    .bind(user.id)
    .first<{ total_tasks: number; total_minutes: number }>();

  // Get activities for last 30 days
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
  const dateStr = thirtyDaysAgo.toISOString().split('T')[0];

  const { results: activities } = await c.env.DB.prepare(
    "SELECT * FROM user_activities WHERE user_id = ? AND activity_date >= ? ORDER BY activity_date ASC"
  )
    .bind(user.id, dateStr)
    .all();

  // Use display_name if set, otherwise fall back to Google account name
  const displayName = profile?.display_name || 
                      user.google_user_data?.name || 
                      user.google_user_data?.given_name || 
                      user.email.split('@')[0];

  return c.json({
    display_name: displayName,
    current_streak: streak.current_streak,
    longest_streak: streak.longest_streak,
    total_tasks_completed: totals?.total_tasks || 0,
    total_focus_minutes: totals?.total_minutes || 0,
    activities_last_30_days: activities || [],
  });
});

// Call this from the frontend to log out the user
app.get("/api/logout", async (c) => {
  const sessionToken = getCookie(c, MOCHA_SESSION_TOKEN_COOKIE_NAME);

  if (typeof sessionToken === "string") {
    await deleteSession(sessionToken, {
      apiUrl: c.env.MOCHA_USERS_SERVICE_API_URL,
      apiKey: c.env.MOCHA_USERS_SERVICE_API_KEY,
    });
  }

  setCookie(c, MOCHA_SESSION_TOKEN_COOKIE_NAME, "", {
    httpOnly: true,
    path: "/",
    sameSite: "none",
    secure: true,
    maxAge: 0,
  });

  return c.json({ success: true }, 200);
});

// Get all tasks for the current user
app.get("/api/tasks", authMiddleware, async (c) => {
  const user = c.get("user");

  const { results: tasks } = await c.env.DB.prepare(
    "SELECT * FROM tasks WHERE user_id = ? ORDER BY is_completed ASC, priority DESC, created_at DESC"
  )
    .bind(user.id)
    .all();

  return c.json(tasks || []);
});

// Create a new task
app.post("/api/tasks", authMiddleware, async (c) => {
  const user = c.get("user");
  const body = await c.req.json();

  if (!body.title || typeof body.title !== 'string') {
    return c.json({ error: "Title is required" }, 400);
  }

  const title = body.title.trim();
  if (title.length === 0 || title.length > 200) {
    return c.json({ error: "Title must be between 1 and 200 characters" }, 400);
  }

  const description = body.description?.trim() || null;
  const priority = typeof body.priority === 'number' ? body.priority : 0;
  const dueDate = body.due_date || null;

  const result = await c.env.DB.prepare(
    "INSERT INTO tasks (user_id, title, description, priority, due_date) VALUES (?, ?, ?, ?, ?)"
  )
    .bind(user.id, title, description, priority, dueDate)
    .run();

  const task = await c.env.DB.prepare(
    "SELECT * FROM tasks WHERE id = ?"
  )
    .bind(result.meta.last_row_id)
    .first();

  return c.json(task, 201);
});

// Helper function to update user activity when a task is completed
async function updateUserActivity(db: D1Database, userId: string) {
  const today = new Date().toISOString().split('T')[0];

  // Check if activity record exists for today
  const existingActivity = await db.prepare(
    "SELECT * FROM user_activities WHERE user_id = ? AND activity_date = ?"
  )
    .bind(userId, today)
    .first<{ id: number; tasks_completed: number }>();

  if (existingActivity) {
    // Increment tasks_completed for today
    await db.prepare(
      "UPDATE user_activities SET tasks_completed = tasks_completed + 1, updated_at = CURRENT_TIMESTAMP WHERE id = ?"
    )
      .bind(existingActivity.id)
      .run();
  } else {
    // Create new activity record for today
    await db.prepare(
      "INSERT INTO user_activities (user_id, activity_type, activity_date, tasks_completed) VALUES (?, 'task_completion', ?, 1)"
    )
      .bind(userId, today)
      .run();
  }

  // Update streak information
  const streak = await db.prepare(
    "SELECT * FROM user_streaks WHERE user_id = ?"
  )
    .bind(userId)
    .first<{ id: number; current_streak: number; longest_streak: number; last_activity_date: string | null }>();

  if (streak) {
    const lastActivityDate = streak.last_activity_date;
    let newCurrentStreak = streak.current_streak;

    if (lastActivityDate) {
      const lastDate = new Date(lastActivityDate);
      const todayDate = new Date(today);
      const diffTime = todayDate.getTime() - lastDate.getTime();
      const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

      if (diffDays === 0) {
        // Same day, no change to streak
      } else if (diffDays === 1) {
        // Consecutive day, increment streak
        newCurrentStreak = streak.current_streak + 1;
      } else {
        // Streak broken, reset to 1
        newCurrentStreak = 1;
      }
    } else {
      // First activity ever
      newCurrentStreak = 1;
    }

    const newLongestStreak = Math.max(newCurrentStreak, streak.longest_streak);

    await db.prepare(
      "UPDATE user_streaks SET current_streak = ?, longest_streak = ?, last_activity_date = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?"
    )
      .bind(newCurrentStreak, newLongestStreak, today, streak.id)
      .run();
  } else {
    // Create streak record if it doesn't exist
    await db.prepare(
      "INSERT INTO user_streaks (user_id, current_streak, longest_streak, last_activity_date) VALUES (?, 1, 1, ?)"
    )
      .bind(userId, today)
      .run();
  }
}

// Update a task
app.patch("/api/tasks/:id", authMiddleware, async (c) => {
  const user = c.get("user");
  const taskId = c.req.param("id");
  const body = await c.req.json();

  // Verify task belongs to user
  const task = await c.env.DB.prepare(
    "SELECT * FROM tasks WHERE id = ? AND user_id = ?"
  )
    .bind(taskId, user.id)
    .first<{ is_completed: number }>();

  if (!task) {
    return c.json({ error: "Task not found" }, 404);
  }

  const updates: string[] = [];
  const values: any[] = [];
  const wasCompleted = task.is_completed === 1;
  let isNowCompleted = wasCompleted;

  if (body.title !== undefined) {
    const title = body.title.trim();
    if (title.length === 0 || title.length > 200) {
      return c.json({ error: "Title must be between 1 and 200 characters" }, 400);
    }
    updates.push("title = ?");
    values.push(title);
  }

  if (body.description !== undefined) {
    updates.push("description = ?");
    values.push(body.description?.trim() || null);
  }

  if (body.is_completed !== undefined) {
    updates.push("is_completed = ?");
    const completedValue = body.is_completed ? 1 : 0;
    values.push(completedValue);
    isNowCompleted = completedValue === 1;
  }

  if (body.priority !== undefined) {
    updates.push("priority = ?");
    values.push(body.priority);
  }

  if (body.due_date !== undefined) {
    updates.push("due_date = ?");
    values.push(body.due_date || null);
  }

  if (updates.length === 0) {
    return c.json(task);
  }

  updates.push("updated_at = CURRENT_TIMESTAMP");
  values.push(taskId, user.id);

  await c.env.DB.prepare(
    `UPDATE tasks SET ${updates.join(", ")} WHERE id = ? AND user_id = ?`
  )
    .bind(...values)
    .run();

  // Update user activity if task was just completed
  if (!wasCompleted && isNowCompleted) {
    await updateUserActivity(c.env.DB, user.id);
  }

  const updatedTask = await c.env.DB.prepare(
    "SELECT * FROM tasks WHERE id = ?"
  )
    .bind(taskId)
    .first();

  return c.json(updatedTask);
});

// Delete a task
app.delete("/api/tasks/:id", authMiddleware, async (c) => {
  const user = c.get("user");
  const taskId = c.req.param("id");

  // Verify task belongs to user
  const task = await c.env.DB.prepare(
    "SELECT * FROM tasks WHERE id = ? AND user_id = ?"
  )
    .bind(taskId, user.id)
    .first();

  if (!task) {
    return c.json({ error: "Task not found" }, 404);
  }

  // Delete all subtasks first
  await c.env.DB.prepare(
    "DELETE FROM subtasks WHERE task_id = ?"
  )
    .bind(taskId)
    .run();

  // Delete the task
  await c.env.DB.prepare(
    "DELETE FROM tasks WHERE id = ?"
  )
    .bind(taskId)
    .run();

  return c.json({ success: true });
});

// Get subtasks for a task
app.get("/api/tasks/:taskId/subtasks", authMiddleware, async (c) => {
  const user = c.get("user");
  const taskId = c.req.param("taskId");

  // Verify task belongs to user
  const task = await c.env.DB.prepare(
    "SELECT * FROM tasks WHERE id = ? AND user_id = ?"
  )
    .bind(taskId, user.id)
    .first();

  if (!task) {
    return c.json({ error: "Task not found" }, 404);
  }

  const { results: subtasks } = await c.env.DB.prepare(
    "SELECT * FROM subtasks WHERE task_id = ? ORDER BY position ASC, created_at ASC"
  )
    .bind(taskId)
    .all();

  return c.json(subtasks || []);
});

// Create a subtask
app.post("/api/tasks/:taskId/subtasks", authMiddleware, async (c) => {
  const user = c.get("user");
  const taskId = c.req.param("taskId");
  const body = await c.req.json();

  // Verify task belongs to user
  const task = await c.env.DB.prepare(
    "SELECT * FROM tasks WHERE id = ? AND user_id = ?"
  )
    .bind(taskId, user.id)
    .first();

  if (!task) {
    return c.json({ error: "Task not found" }, 404);
  }

  if (!body.title || typeof body.title !== 'string') {
    return c.json({ error: "Title is required" }, 400);
  }

  const title = body.title.trim();
  if (title.length === 0 || title.length > 200) {
    return c.json({ error: "Title must be between 1 and 200 characters" }, 400);
  }

  // Get the next position
  const maxPosition = await c.env.DB.prepare(
    "SELECT COALESCE(MAX(position), -1) as max_pos FROM subtasks WHERE task_id = ?"
  )
    .bind(taskId)
    .first<{ max_pos: number }>();

  const position = (maxPosition?.max_pos || -1) + 1;

  const result = await c.env.DB.prepare(
    "INSERT INTO subtasks (task_id, user_id, title, position) VALUES (?, ?, ?, ?)"
  )
    .bind(taskId, user.id, title, position)
    .run();

  const subtask = await c.env.DB.prepare(
    "SELECT * FROM subtasks WHERE id = ?"
  )
    .bind(result.meta.last_row_id)
    .first();

  return c.json(subtask, 201);
});

// Update a subtask
app.patch("/api/subtasks/:id", authMiddleware, async (c) => {
  const user = c.get("user");
  const subtaskId = c.req.param("id");
  const body = await c.req.json();

  // Verify subtask belongs to user
  const subtask = await c.env.DB.prepare(
    "SELECT * FROM subtasks WHERE id = ? AND user_id = ?"
  )
    .bind(subtaskId, user.id)
    .first();

  if (!subtask) {
    return c.json({ error: "Subtask not found" }, 404);
  }

  const updates: string[] = [];
  const values: any[] = [];

  if (body.title !== undefined) {
    const title = body.title.trim();
    if (title.length === 0 || title.length > 200) {
      return c.json({ error: "Title must be between 1 and 200 characters" }, 400);
    }
    updates.push("title = ?");
    values.push(title);
  }

  if (body.is_completed !== undefined) {
    updates.push("is_completed = ?");
    values.push(body.is_completed ? 1 : 0);
  }

  if (body.position !== undefined) {
    updates.push("position = ?");
    values.push(body.position);
  }

  if (updates.length === 0) {
    return c.json(subtask);
  }

  updates.push("updated_at = CURRENT_TIMESTAMP");
  values.push(subtaskId, user.id);

  await c.env.DB.prepare(
    `UPDATE subtasks SET ${updates.join(", ")} WHERE id = ? AND user_id = ?`
  )
    .bind(...values)
    .run();

  const updatedSubtask = await c.env.DB.prepare(
    "SELECT * FROM subtasks WHERE id = ?"
  )
    .bind(subtaskId)
    .first();

  return c.json(updatedSubtask);
});

// Delete a subtask
app.delete("/api/subtasks/:id", authMiddleware, async (c) => {
  const user = c.get("user");
  const subtaskId = c.req.param("id");

  // Verify subtask belongs to user
  const subtask = await c.env.DB.prepare(
    "SELECT * FROM subtasks WHERE id = ? AND user_id = ?"
  )
    .bind(subtaskId, user.id)
    .first();

  if (!subtask) {
    return c.json({ error: "Subtask not found" }, 404);
  }

  await c.env.DB.prepare(
    "DELETE FROM subtasks WHERE id = ?"
  )
    .bind(subtaskId)
    .run();

  return c.json({ success: true });
});

// Get reminders for a task
app.get("/api/tasks/:taskId/reminders", authMiddleware, async (c) => {
  const user = c.get("user");
  const taskId = c.req.param("taskId");

  // Verify task belongs to user
  const task = await c.env.DB.prepare(
    "SELECT * FROM tasks WHERE id = ? AND user_id = ?"
  )
    .bind(taskId, user.id)
    .first();

  if (!task) {
    return c.json({ error: "Task not found" }, 404);
  }

  const { results: reminders } = await c.env.DB.prepare(
    "SELECT * FROM task_reminders WHERE task_id = ? AND user_id = ? ORDER BY reminder_time ASC"
  )
    .bind(taskId, user.id)
    .all();

  return c.json(reminders || []);
});

// Create a reminder for a task
app.post("/api/tasks/:taskId/reminders", authMiddleware, async (c) => {
  const user = c.get("user");
  const taskId = c.req.param("taskId");
  const body = await c.req.json();

  // Verify task belongs to user
  const task = await c.env.DB.prepare(
    "SELECT * FROM tasks WHERE id = ? AND user_id = ?"
  )
    .bind(taskId, user.id)
    .first();

  if (!task) {
    return c.json({ error: "Task not found" }, 404);
  }

  if (!body.reminder_time || typeof body.reminder_time !== 'string') {
    return c.json({ error: "Reminder time is required" }, 400);
  }

  const result = await c.env.DB.prepare(
    "INSERT INTO task_reminders (task_id, user_id, reminder_time) VALUES (?, ?, ?)"
  )
    .bind(taskId, user.id, body.reminder_time)
    .run();

  const reminder = await c.env.DB.prepare(
    "SELECT * FROM task_reminders WHERE id = ?"
  )
    .bind(result.meta.last_row_id)
    .first();

  return c.json(reminder, 201);
});

// Delete a reminder
app.delete("/api/reminders/:id", authMiddleware, async (c) => {
  const user = c.get("user");
  const reminderId = c.req.param("id");

  // Verify reminder belongs to user
  const reminder = await c.env.DB.prepare(
    "SELECT * FROM task_reminders WHERE id = ? AND user_id = ?"
  )
    .bind(reminderId, user.id)
    .first();

  if (!reminder) {
    return c.json({ error: "Reminder not found" }, 404);
  }

  await c.env.DB.prepare(
    "DELETE FROM task_reminders WHERE id = ?"
  )
    .bind(reminderId)
    .run();

  return c.json({ success: true });
});

// Get all accountability partners
app.get("/api/accountability-partners", authMiddleware, async (c) => {
  const user = c.get("user");

  const { results: partners } = await c.env.DB.prepare(
    "SELECT * FROM accountability_partners WHERE user_id = ? ORDER BY created_at DESC"
  )
    .bind(user.id)
    .all();

  return c.json(partners || []);
});

// Add an accountability partner
app.post("/api/accountability-partners", authMiddleware, async (c) => {
  const user = c.get("user");
  const body = await c.req.json();

  if (!body.partner_email || typeof body.partner_email !== 'string') {
    return c.json({ error: "Partner email is required" }, 400);
  }

  if (!body.partner_name || typeof body.partner_name !== 'string') {
    return c.json({ error: "Partner name is required" }, 400);
  }

  const result = await c.env.DB.prepare(
    "INSERT INTO accountability_partners (user_id, partner_email, partner_name, status) VALUES (?, ?, ?, 'active')"
  )
    .bind(user.id, body.partner_email.trim(), body.partner_name.trim())
    .run();

  const partner = await c.env.DB.prepare(
    "SELECT * FROM accountability_partners WHERE id = ?"
  )
    .bind(result.meta.last_row_id)
    .first();

  return c.json(partner, 201);
});

// Delete an accountability partner
app.delete("/api/accountability-partners/:id", authMiddleware, async (c) => {
  const user = c.get("user");
  const partnerId = c.req.param("id");

  // Verify partner belongs to user
  const partner = await c.env.DB.prepare(
    "SELECT * FROM accountability_partners WHERE id = ? AND user_id = ?"
  )
    .bind(partnerId, user.id)
    .first();

  if (!partner) {
    return c.json({ error: "Partner not found" }, 404);
  }

  await c.env.DB.prepare(
    "DELETE FROM accountability_partners WHERE id = ?"
  )
    .bind(partnerId)
    .run();

  return c.json({ success: true });
});

// Share progress with a partner
app.post("/api/share-progress", authMiddleware, async (c) => {
  const user = c.get("user");
  const body = await c.req.json();

  if (!body.partner_id || typeof body.partner_id !== 'number') {
    return c.json({ error: "Partner ID is required" }, 400);
  }

  // Verify partner belongs to user
  const partner = await c.env.DB.prepare(
    "SELECT * FROM accountability_partners WHERE id = ? AND user_id = ?"
  )
    .bind(body.partner_id, user.id)
    .first();

  if (!partner) {
    return c.json({ error: "Partner not found" }, 404);
  }

  const today = new Date().toISOString().split('T')[0];

  // Get today's stats
  const activity = await c.env.DB.prepare(
    "SELECT tasks_completed, focus_minutes FROM user_activities WHERE user_id = ? AND activity_date = ?"
  )
    .bind(user.id, today)
    .first<{ tasks_completed: number; focus_minutes: number }>();

  const tasksCompleted = activity?.tasks_completed || 0;
  const focusMinutes = activity?.focus_minutes || 0;
  const message = body.message || null;

  const result = await c.env.DB.prepare(
    "INSERT INTO shared_progress (user_id, partner_id, shared_date, tasks_completed, focus_minutes, message) VALUES (?, ?, ?, ?, ?, ?)"
  )
    .bind(user.id, body.partner_id, today, tasksCompleted, focusMinutes, message)
    .run();

  const shared = await c.env.DB.prepare(
    "SELECT * FROM shared_progress WHERE id = ?"
  )
    .bind(result.meta.last_row_id)
    .first();

  return c.json(shared, 201);
});

// Get shared progress history
app.get("/api/shared-progress", authMiddleware, async (c) => {
  const user = c.get("user");

  const { results: progress } = await c.env.DB.prepare(
    "SELECT sp.*, ap.partner_name, ap.partner_email FROM shared_progress sp JOIN accountability_partners ap ON sp.partner_id = ap.id WHERE sp.user_id = ? ORDER BY sp.shared_date DESC LIMIT 20"
  )
    .bind(user.id)
    .all();

  return c.json(progress || []);
});

// Save a focus session
app.post("/api/focus-sessions", authMiddleware, async (c) => {
  const user = c.get("user");
  const body = await c.req.json();

  if (!body.minutes || typeof body.minutes !== 'number') {
    return c.json({ error: "Minutes is required" }, 400);
  }

  const minutes = Math.max(1, Math.round(body.minutes));
  const today = new Date().toISOString().split('T')[0];

  // Check if activity record exists for today
  const existingActivity = await c.env.DB.prepare(
    "SELECT * FROM user_activities WHERE user_id = ? AND activity_date = ?"
  )
    .bind(user.id, today)
    .first<{ id: number; focus_minutes: number }>();

  if (existingActivity) {
    // Add focus minutes to today's activity
    await c.env.DB.prepare(
      "UPDATE user_activities SET focus_minutes = focus_minutes + ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?"
    )
      .bind(minutes, existingActivity.id)
      .run();
  } else {
    // Create new activity record for today with focus minutes
    await c.env.DB.prepare(
      "INSERT INTO user_activities (user_id, activity_type, activity_date, focus_minutes) VALUES (?, 'focus_session', ?, ?)"
    )
      .bind(user.id, today, minutes)
      .run();
  }

  // Update streak information (same logic as task completion)
  const streak = await c.env.DB.prepare(
    "SELECT * FROM user_streaks WHERE user_id = ?"
  )
    .bind(user.id)
    .first<{ id: number; current_streak: number; longest_streak: number; last_activity_date: string | null }>();

  if (streak) {
    const lastActivityDate = streak.last_activity_date;
    let newCurrentStreak = streak.current_streak;

    if (lastActivityDate) {
      const lastDate = new Date(lastActivityDate);
      const todayDate = new Date(today);
      const diffTime = todayDate.getTime() - lastDate.getTime();
      const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

      if (diffDays === 0) {
        // Same day, no change to streak
      } else if (diffDays === 1) {
        // Consecutive day, increment streak
        newCurrentStreak = streak.current_streak + 1;
      } else {
        // Streak broken, reset to 1
        newCurrentStreak = 1;
      }
    } else {
      // First activity ever
      newCurrentStreak = 1;
    }

    const newLongestStreak = Math.max(newCurrentStreak, streak.longest_streak);

    await c.env.DB.prepare(
      "UPDATE user_streaks SET current_streak = ?, longest_streak = ?, last_activity_date = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?"
    )
      .bind(newCurrentStreak, newLongestStreak, today, streak.id)
      .run();
  } else {
    // Create streak record if it doesn't exist
    await c.env.DB.prepare(
      "INSERT INTO user_streaks (user_id, current_streak, longest_streak, last_activity_date) VALUES (?, 1, 1, ?)"
    )
      .bind(user.id, today)
      .run();
  }

  return c.json({ success: true, minutes_added: minutes }, 201);
});

export default app;

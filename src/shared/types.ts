import z from "zod";

/**
 * Types shared between the client and server go here.
 *
 * For example, we can add zod schemas for API input validation, and derive types from them:
 *
 * export const TodoSchema = z.object({
 *   id: z.number(),
 *   name: z.string(),
 *   completed: z.number().int(), // 0 or 1
 * })
 *
 * export type TodoType = z.infer<typeof TodoSchema>;
 */

export const UserProfileSchema = z.object({
  id: z.number(),
  user_id: z.string(),
  display_name: z.string(),
  created_at: z.string(),
  updated_at: z.string(),
});

export type UserProfile = z.infer<typeof UserProfileSchema>;

export const SetDisplayNameSchema = z.object({
  display_name: z.string().min(1).max(50),
});

export type SetDisplayNameInput = z.infer<typeof SetDisplayNameSchema>;

export const UserActivitySchema = z.object({
  id: z.number(),
  user_id: z.string(),
  activity_type: z.string(),
  activity_date: z.string(),
  tasks_completed: z.number(),
  focus_minutes: z.number(),
  created_at: z.string(),
  updated_at: z.string(),
});

export type UserActivity = z.infer<typeof UserActivitySchema>;

export const UserStreakSchema = z.object({
  id: z.number(),
  user_id: z.string(),
  current_streak: z.number(),
  longest_streak: z.number(),
  last_activity_date: z.string().nullable(),
  created_at: z.string(),
  updated_at: z.string(),
});

export type UserStreak = z.infer<typeof UserStreakSchema>;

export const DashboardStatsSchema = z.object({
  display_name: z.string(),
  current_streak: z.number(),
  longest_streak: z.number(),
  total_tasks_completed: z.number(),
  total_focus_minutes: z.number(),
  activities_last_30_days: z.array(UserActivitySchema),
});

export type DashboardStats = z.infer<typeof DashboardStatsSchema>;

export const TaskSchema = z.object({
  id: z.number(),
  user_id: z.string(),
  title: z.string(),
  description: z.string().nullable(),
  is_completed: z.number().int(), // 0 or 1
  priority: z.number().int(),
  due_date: z.string().nullable(),
  created_at: z.string(),
  updated_at: z.string(),
});

export type Task = z.infer<typeof TaskSchema>;

export const SubtaskSchema = z.object({
  id: z.number(),
  task_id: z.number(),
  user_id: z.string(),
  title: z.string(),
  is_completed: z.number().int(), // 0 or 1
  position: z.number().int(),
  created_at: z.string(),
  updated_at: z.string(),
});

export type Subtask = z.infer<typeof SubtaskSchema>;

export const CreateTaskSchema = z.object({
  title: z.string().min(1).max(200),
  description: z.string().max(1000).optional(),
  priority: z.number().int().min(0).max(3).default(0),
  due_date: z.string().optional(),
});

export type CreateTaskInput = z.infer<typeof CreateTaskSchema>;

export const CreateSubtaskSchema = z.object({
  task_id: z.number(),
  title: z.string().min(1).max(200),
});

export type CreateSubtaskInput = z.infer<typeof CreateSubtaskSchema>;

export const UpdateTaskSchema = z.object({
  title: z.string().min(1).max(200).optional(),
  description: z.string().max(1000).optional(),
  is_completed: z.boolean().optional(),
  priority: z.number().int().min(0).max(3).optional(),
  due_date: z.string().optional(),
});

export type UpdateTaskInput = z.infer<typeof UpdateTaskSchema>;

export const UpdateSubtaskSchema = z.object({
  title: z.string().min(1).max(200).optional(),
  is_completed: z.boolean().optional(),
  position: z.number().int().optional(),
});

export type UpdateSubtaskInput = z.infer<typeof UpdateSubtaskSchema>;

export const TaskReminderSchema = z.object({
  id: z.number(),
  task_id: z.number(),
  user_id: z.string(),
  reminder_time: z.string(),
  is_sent: z.number().int(),
  created_at: z.string(),
  updated_at: z.string(),
});

export type TaskReminder = z.infer<typeof TaskReminderSchema>;

export const CreateReminderSchema = z.object({
  task_id: z.number(),
  reminder_time: z.string(),
});

export type CreateReminderInput = z.infer<typeof CreateReminderSchema>;

export const AccountabilityPartnerSchema = z.object({
  id: z.number(),
  user_id: z.string(),
  partner_email: z.string(),
  partner_name: z.string().nullable(),
  status: z.string(),
  created_at: z.string(),
  updated_at: z.string(),
});

export type AccountabilityPartner = z.infer<typeof AccountabilityPartnerSchema>;

export const CreatePartnerSchema = z.object({
  partner_email: z.string().email(),
  partner_name: z.string().min(1).max(100),
});

export type CreatePartnerInput = z.infer<typeof CreatePartnerSchema>;

export const SharedProgressSchema = z.object({
  id: z.number(),
  user_id: z.string(),
  partner_id: z.number(),
  shared_date: z.string(),
  tasks_completed: z.number(),
  focus_minutes: z.number(),
  message: z.string().nullable(),
  created_at: z.string(),
  updated_at: z.string(),
});

export type SharedProgress = z.infer<typeof SharedProgressSchema>;

import { useState, useEffect } from 'react';
import { useAuth } from '@getmocha/users-service/react';
import type { Task, Subtask } from '../../shared/types';

export function useTasks() {
  const { user } = useAuth();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchTasks = async () => {
    if (!user) return;

    try {
      const response = await fetch('/api/tasks');
      if (response.ok) {
        const data = await response.json();
        setTasks(data);
      }
    } catch (error) {
      console.error('Failed to fetch tasks:', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, [user]);

  const createTask = async (taskData: { title: string; description?: string; priority?: number }) => {
    try {
      const response = await fetch('/api/tasks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(taskData),
      });

      if (response.ok) {
        const newTask = await response.json();
        setTasks([newTask, ...tasks]);
        return newTask;
      }
    } catch (error) {
      console.error('Failed to create task:', error);
    }
  };

  const updateTask = async (taskId: number, updates: Partial<Task>) => {
    try {
      const response = await fetch(`/api/tasks/${taskId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates),
      });

      if (response.ok) {
        const updatedTask = await response.json();
        setTasks(tasks.map(t => t.id === taskId ? updatedTask : t));
        return updatedTask;
      }
    } catch (error) {
      console.error('Failed to update task:', error);
    }
  };

  const deleteTask = async (taskId: number) => {
    try {
      const response = await fetch(`/api/tasks/${taskId}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        setTasks(tasks.filter(t => t.id !== taskId));
      }
    } catch (error) {
      console.error('Failed to delete task:', error);
    }
  };

  const toggleTaskComplete = async (taskId: number) => {
    const task = tasks.find(t => t.id === taskId);
    if (task) {
      await updateTask(taskId, { is_completed: !task.is_completed });
    }
  };

  return {
    tasks,
    isLoading,
    createTask,
    updateTask,
    deleteTask,
    toggleTaskComplete,
    refreshTasks: fetchTasks,
  };
}

export function useSubtasks(taskId: number) {
  const { user } = useAuth();
  const [subtasks, setSubtasks] = useState<Subtask[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchSubtasks = async () => {
    if (!user || !taskId) return;

    try {
      const response = await fetch(`/api/tasks/${taskId}/subtasks`);
      if (response.ok) {
        const data = await response.json();
        setSubtasks(data);
      }
    } catch (error) {
      console.error('Failed to fetch subtasks:', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchSubtasks();
  }, [taskId, user]);

  const createSubtask = async (title: string) => {
    try {
      const response = await fetch(`/api/tasks/${taskId}/subtasks`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title }),
      });

      if (response.ok) {
        const newSubtask = await response.json();
        setSubtasks([...subtasks, newSubtask]);
        return newSubtask;
      }
    } catch (error) {
      console.error('Failed to create subtask:', error);
    }
  };

  const updateSubtask = async (subtaskId: number, updates: Partial<Subtask>) => {
    try {
      const response = await fetch(`/api/subtasks/${subtaskId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates),
      });

      if (response.ok) {
        const updatedSubtask = await response.json();
        setSubtasks(subtasks.map(st => st.id === subtaskId ? updatedSubtask : st));
        return updatedSubtask;
      }
    } catch (error) {
      console.error('Failed to update subtask:', error);
    }
  };

  const deleteSubtask = async (subtaskId: number) => {
    try {
      const response = await fetch(`/api/subtasks/${subtaskId}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        setSubtasks(subtasks.filter(st => st.id !== subtaskId));
      }
    } catch (error) {
      console.error('Failed to delete subtask:', error);
    }
  };

  const toggleSubtaskComplete = async (subtaskId: number) => {
    const subtask = subtasks.find(st => st.id === subtaskId);
    if (subtask) {
      await updateSubtask(subtaskId, { is_completed: !subtask.is_completed });
    }
  };

  return {
    subtasks,
    isLoading,
    createSubtask,
    updateSubtask,
    deleteSubtask,
    toggleSubtaskComplete,
    refreshSubtasks: fetchSubtasks,
  };
}

import { useState } from 'react';
import { CheckCircle, Circle, Trash2, ChevronDown, ChevronRight, Plus } from 'lucide-react';
import { useSubtasks } from '../hooks/useTasks';
import type { Task } from '../../shared/types';

interface TaskItemProps {
  task: Task;
  onToggleComplete: (taskId: number) => void;
  onDelete: (taskId: number) => void;
}

export default function TaskItem({ task, onToggleComplete, onDelete }: TaskItemProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [newSubtaskTitle, setNewSubtaskTitle] = useState('');
  const [isAddingSubtask, setIsAddingSubtask] = useState(false);
  
  const {
    subtasks,
    createSubtask,
    toggleSubtaskComplete,
    deleteSubtask,
  } = useSubtasks(task.id);

  const handleAddSubtask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSubtaskTitle.trim()) return;

    setIsAddingSubtask(true);
    try {
      await createSubtask(newSubtaskTitle.trim());
      setNewSubtaskTitle('');
    } finally {
      setIsAddingSubtask(false);
    }
  };

  const getPriorityColor = (priority: number) => {
    switch (priority) {
      case 3: return 'border-red-400 bg-red-50';
      case 2: return 'border-orange-400 bg-orange-50';
      case 1: return 'border-blue-400 bg-blue-50';
      default: return 'border-gray-200 bg-white';
    }
  };

  const getPriorityBadge = (priority: number) => {
    switch (priority) {
      case 3: return <span className="text-xs font-semibold px-2 py-1 bg-red-100 text-red-700 rounded">Urgent</span>;
      case 2: return <span className="text-xs font-semibold px-2 py-1 bg-orange-100 text-orange-700 rounded">High</span>;
      case 1: return <span className="text-xs font-semibold px-2 py-1 bg-blue-100 text-blue-700 rounded">Medium</span>;
      default: return null;
    }
  };

  const completedSubtasks = subtasks.filter(st => st.is_completed).length;
  const totalSubtasks = subtasks.length;

  return (
    <div className={`rounded-xl border-2 transition-all ${getPriorityColor(task.priority)} ${task.is_completed ? 'opacity-60' : ''}`}>
      <div className="p-4">
        <div className="flex items-start gap-3">
          <button
            onClick={() => onToggleComplete(task.id)}
            className="mt-0.5 flex-shrink-0 text-gray-400 hover:text-blue-600 transition-colors"
          >
            {task.is_completed ? (
              <CheckCircle className="w-6 h-6 text-green-600" />
            ) : (
              <Circle className="w-6 h-6" />
            )}
          </button>

          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-2 mb-1">
              <h3 className={`text-lg font-semibold text-gray-900 ${task.is_completed ? 'line-through' : ''}`}>
                {task.title}
              </h3>
              <div className="flex items-center gap-2">
                {getPriorityBadge(task.priority)}
                <button
                  onClick={() => onDelete(task.id)}
                  className="text-gray-400 hover:text-red-600 transition-colors"
                >
                  <Trash2 className="w-5 h-5" />
                </button>
              </div>
            </div>

            {task.description && (
              <p className="text-gray-600 text-sm mb-2">{task.description}</p>
            )}

            {totalSubtasks > 0 && (
              <div className="flex items-center gap-2 mb-2">
                <div className="h-2 flex-1 bg-gray-200 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-blue-600 transition-all duration-300"
                    style={{ width: `${(completedSubtasks / totalSubtasks) * 100}%` }}
                  />
                </div>
                <span className="text-sm text-gray-600 whitespace-nowrap">
                  {completedSubtasks}/{totalSubtasks}
                </span>
              </div>
            )}

            <button
              onClick={() => setIsExpanded(!isExpanded)}
              className="text-sm text-blue-600 hover:text-blue-700 font-semibold flex items-center gap-1"
            >
              {isExpanded ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
              {totalSubtasks === 0 ? 'Break into subtasks' : `${totalSubtasks} subtask${totalSubtasks !== 1 ? 's' : ''}`}
            </button>
          </div>
        </div>

        {isExpanded && (
          <div className="mt-4 ml-9 space-y-2">
            {subtasks.map((subtask) => (
              <div key={subtask.id} className="flex items-center gap-2 group">
                <button
                  onClick={() => toggleSubtaskComplete(subtask.id)}
                  className="flex-shrink-0 text-gray-400 hover:text-blue-600 transition-colors"
                >
                  {subtask.is_completed ? (
                    <CheckCircle className="w-5 h-5 text-green-600" />
                  ) : (
                    <Circle className="w-5 h-5" />
                  )}
                </button>
                <span className={`flex-1 text-sm ${subtask.is_completed ? 'line-through text-gray-500' : 'text-gray-700'}`}>
                  {subtask.title}
                </span>
                <button
                  onClick={() => deleteSubtask(subtask.id)}
                  className="opacity-0 group-hover:opacity-100 text-gray-400 hover:text-red-600 transition-all"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}

            <form onSubmit={handleAddSubtask} className="flex gap-2 mt-3">
              <input
                type="text"
                value={newSubtaskTitle}
                onChange={(e) => setNewSubtaskTitle(e.target.value)}
                placeholder="Add a subtask..."
                className="flex-1 px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                maxLength={200}
                disabled={isAddingSubtask}
              />
              <button
                type="submit"
                disabled={!newSubtaskTitle.trim() || isAddingSubtask}
                className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-all flex items-center gap-1 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Plus className="w-4 h-4" />
                <span className="text-sm font-semibold">Add</span>
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}

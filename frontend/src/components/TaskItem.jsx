import { useState } from "react";
import { formatDistanceToNow, format } from 'date-fns';

function TaskItem({ 
  task, 
  index, 
  isEditing, 
  onStartEdit, 
  onCancelEdit,
  onToggle, 
  onDelete, 
  onUpdate 
}) {
  const [editTitle, setEditTitle] = useState(task.title);
  const [editDescription, setEditDescription] = useState(task.description || '');

  const handleSave = () => {
    if (editTitle.trim() === '') return;
    onUpdate(task.id, {
      title: editTitle,
      description: editDescription || null,
      completed: task.completed
    });
    onCancelEdit();
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && e.ctrlKey) {
      handleSave();
    } else if (e.key === 'Escape') {
      onCancelEdit();
    }
  };

  // Parse the date correctly
  const getTimeAgo = (dateString) => {
    if (!dateString) return 'Unknown';
    try {
      const date = new Date(dateString);
      // Check if date is valid
      if (isNaN(date.getTime())) return 'Invalid date';
      return formatDistanceToNow(date, { addSuffix: true });
    } catch (error) {
      console.error('Date parsing error:', error);
      return 'Unknown';
    }
  };

  const getFormattedDate = (dateString) => {
    if (!dateString) return '';
    try {
      const date = new Date(dateString);
      if (isNaN(date.getTime())) return '';
      return format(date, 'PPpp'); // e.g., "Apr 29, 2023, 9:45:32 PM"
    } catch (error) {
      return '';
    }
  };

  const timeAgo = getTimeAgo(task.created_at);
  const exactTime = getFormattedDate(task.created_at);

  return (
    <div
      className="group bg-white border border-gray-200 rounded-lg hover:shadow-md transition-all duration-200 animate-slide-in"
      style={{ animationDelay: `${index * 50}ms` }}
    >
      {isEditing ? (
        <div className="p-4 space-y-3">
          <input
            type="text"
            value={editTitle}
            onChange={(e) => setEditTitle(e.target.value)}
            onKeyDown={handleKeyPress}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg 
                     focus:outline-none focus:ring-2 focus:ring-blue-500 
                     focus:border-transparent"
            placeholder="Task title"
            autoFocus
          />
          <textarea
            value={editDescription}
            onChange={(e) => setEditDescription(e.target.value)}
            onKeyDown={handleKeyPress}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg 
                     focus:outline-none focus:ring-2 focus:ring-blue-500 
                     focus:border-transparent"
            placeholder="Description (optional)"
            rows="2"
          />
          <div className="flex justify-end gap-2">
            <button
              onClick={onCancelEdit}
              className="px-3 py-1.5 text-sm text-gray-600 hover:text-gray-800 
                       bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleSave}
              className="px-3 py-1.5 text-sm text-white bg-blue-600 
                       rounded-lg hover:bg-blue-700 transition-colors"
            >
              Save (Ctrl+Enter)
            </button>
          </div>
        </div>
      ) : (
        <div className="p-4">
          <div className="flex items-start gap-3">
            <button
              onClick={() => onToggle(task)}
              className={`flex-shrink-0 w-6 h-6 mt-0.5 rounded-full border-2 
                       transition-all duration-200 ${
                task.completed
                  ? "bg-green-500 border-green-500 text-white hover:bg-green-600"
                  : "border-gray-300 hover:border-blue-500 hover:bg-blue-50"
              }`}
            >
              {task.completed && (
                <svg className="w-4 h-4 mx-auto" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                </svg>
              )}
            </button>
            
            <div className="flex-1 min-w-0">
              <h3 className={`text-base font-medium ${
                task.completed ? 'line-through text-gray-400' : 'text-gray-900'
              }`}>
                {task.title}
              </h3>
              
              {task.description && (
                <p className={`mt-1 text-sm ${
                  task.completed ? 'text-gray-400' : 'text-gray-600'
                }`}>
                  {task.description}
                </p>
              )}
              
              <div className="mt-2 flex flex-col gap-1 text-xs">
                <div className="flex items-center gap-2 text-gray-400">
                  <span title={exactTime}>Created {timeAgo}</span>
                </div>
                {task.completed && task.completed_at && (
                  <div className="flex items-center gap-2 text-gray-400">
                    <span>Completed {getTimeAgo(task.completed_at)}</span>
                  </div>
                )}
              </div>
            </div>

            <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
              <button
                onClick={onStartEdit}
                className="p-2 text-gray-400 hover:text-blue-600 
                         hover:bg-gray-100 rounded-lg transition-all"
                title="Edit task (E)"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} 
                        d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                </svg>
              </button>
              <button
                onClick={() => onDelete(task.id)}
                className="p-2 text-gray-400 hover:text-red-600 
                         hover:bg-gray-100 rounded-lg transition-all"
                title="Delete task (D)"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} 
                        d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default TaskItem;
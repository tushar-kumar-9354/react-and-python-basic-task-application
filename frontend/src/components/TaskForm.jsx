import { useState } from "react";

function TaskForm({ onSubmit }) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [isExpanded, setIsExpanded] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (title.trim() === '') return;

    try {
      await onSubmit({
        title: title.trim(),
        description: description.trim() || null,
        completed: false
      });
      
      setTitle('');
      setDescription('');
      setIsExpanded(false);
    } catch (error) {
      // Error handling is done in parent
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <div className="flex gap-2">
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          onFocus={() => setIsExpanded(true)}
          onKeyDown={handleKeyPress}
          className="flex-1 px-4 py-2 border border-gray-300 rounded-lg 
                   focus:outline-none focus:ring-2 focus:ring-primary-500 
                   focus:border-transparent transition-all duration-200"
          placeholder="What needs to be done?"
          autoComplete="off"
        />
        <button
          type="submit"
          disabled={!title.trim()}
          className="px-6 py-2 bg-primary-600 text-white font-medium 
                   rounded-lg hover:bg-primary-700 focus:outline-none 
                   focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 
                   disabled:opacity-50 disabled:cursor-not-allowed 
                   transition-all duration-200"
        >
          Add
        </button>
      </div>

      {isExpanded && (
        <div className="animate-slide-in">
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            onKeyDown={handleKeyPress}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg 
                     focus:outline-none focus:ring-2 focus:ring-primary-500 
                     focus:border-transparent transition-all duration-200"
            placeholder="Add a description (optional)"
            rows="2"
          />
          <p className="mt-1 text-xs text-gray-400">
            Press Enter to add, Shift+Enter for new line
          </p>
        </div>
      )}
    </form>
  );
}

export default TaskForm;
function TaskFilters({ filters, onFilterChange }) {
  const statusOptions = [
    { value: 'all', label: 'All Tasks' },
    { value: 'pending', label: 'Pending' },
    { value: 'completed', label: 'Completed' }
  ];

  return (
    <div className="flex flex-col sm:flex-row gap-3">
      <div className="flex-1">
        <input
          type="text"
          value={filters.search}
          onChange={(e) => onFilterChange({ ...filters, search: e.target.value })}
          placeholder="Search tasks..."
          className="w-full px-3 py-2 border border-gray-300 rounded-lg 
                   focus:outline-none focus:ring-2 focus:ring-primary-500 
                   focus:border-transparent"
        />
      </div>
      
      <div className="flex gap-2">
        {statusOptions.map(option => (
          <button
            key={option.value}
            onClick={() => onFilterChange({ ...filters, status: option.value })}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
              filters.status === option.value
                ? 'bg-primary-600 text-white shadow-md'
                : 'bg-white text-gray-600 hover:bg-gray-100 border border-gray-300'
            }`}
          >
            {option.label}
          </button>
        ))}
      </div>
    </div>
  );
}

export default TaskFilters;
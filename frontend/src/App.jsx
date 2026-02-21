import { useState, useEffect, useCallback } from "react";
import TaskList from "./components/TaskList";
import TaskForm from "./components/TaskForm";
import TaskFilters from "./components/TaskFilters";
import TaskStats from "./components/TaskStats";
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

const API_URL = "http://127.0.0.1:8000/tasks";

function App() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    status: 'all',
    search: ''
  });

  // Fetch tasks
  const fetchTasks = useCallback(async () => {
    try {
      setLoading(true);
      const response = await fetch(API_URL);
      if (!response.ok) throw new Error('Failed to fetch tasks');
      const data = await response.json();
      setTasks(data);
    } catch (error) {
      toast.error('Failed to load tasks');
      console.error('Fetch error:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  // Add task
  const addTask = async (taskData) => {
    try {
      const response = await fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(taskData),
      });
      
      if (!response.ok) throw new Error("Failed to create task");
      
      const newTask = await response.json();
      setTasks(prev => [newTask, ...prev]);
      toast.success('Task added successfully!');
      return newTask;
    } catch (error) {
      toast.error('Failed to add task');
      throw error;
    }
  };

  // Toggle task completion
  const toggleTask = async (task) => {
    try {
      const response = await fetch(`${API_URL}/${task.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: task.title,
          description: task.description,
          completed: !task.completed,
        }),
      });
      
      if (!response.ok) throw new Error("Failed to update task");
      
      const updatedTask = await response.json();
      setTasks(prev => prev.map(t => t.id === task.id ? updatedTask : t));
      toast.success(`Task marked as ${!task.completed ? 'completed' : 'pending'}`);
    } catch (error) {
      toast.error('Failed to update task');
    }
  };

  // Update task
  const updateTask = async (id, updates) => {
    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updates),
      });
      
      if (!response.ok) throw new Error("Failed to update task");
      
      const updatedTask = await response.json();
      setTasks(prev => prev.map(t => t.id === id ? updatedTask : t));
      toast.success('Task updated successfully!');
    } catch (error) {
      toast.error('Failed to update task');
    }
  };

  // Delete task
  const deleteTask = async (id) => {
    if (!window.confirm('Are you sure you want to delete this task?')) return;
    
    try {
      const response = await fetch(`${API_URL}/${id}`, { 
        method: "DELETE" 
      });
      
      if (!response.ok) throw new Error("Failed to delete task");
      
      setTasks(prev => prev.filter(t => t.id !== id));
      toast.success('Task deleted successfully!');
    } catch (error) {
      toast.error('Failed to delete task');
    }
  };

  // Filter tasks
  const filteredTasks = tasks.filter(task => {
    if (filters.status === 'completed') return task.completed;
    if (filters.status === 'pending') return !task.completed;
    return true;
  }).filter(task => {
    if (!filters.search) return true;
    return task.title.toLowerCase().includes(filters.search.toLowerCase()) ||
           (task.description?.toLowerCase() || '').includes(filters.search.toLowerCase());
  });

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      <ToastContainer 
        position="top-right"
        autoClose={3000}
        hideProgressBar={false}
        newestOnTop
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
        theme="light"
      />
      
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        <header className="mb-8 text-center animate-fade-in">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">
            Task Manager
          </h1>
          <p className="text-gray-600">
            Organize your tasks efficiently and stay productive
          </p>
        </header>

        <div className="space-y-6">
          {/* Stats Cards */}
          <TaskStats tasks={tasks} />

          {/* Main Card */}
          <div className="bg-white rounded-xl shadow-lg overflow-hidden">
            {/* Add Task Form */}
            <div className="p-6 border-b border-gray-200">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">
                Add New Task
              </h2>
              <TaskForm onSubmit={addTask} />
            </div>

            {/* Filters */}
            <div className="p-4 bg-gray-50 border-b border-gray-200">
              <TaskFilters filters={filters} onFilterChange={setFilters} />
            </div>

            {/* Task List */}
            <div className="p-6">
              {loading ? (
                <div className="flex justify-center items-center py-12">
                  <div className="animate-spin rounded-full h-12 w-12 border-4 border-primary-500 border-t-transparent"></div>
                </div>
              ) : filteredTasks.length === 0 ? (
                <div className="text-center py-12 animate-fade-in">
                  <svg
                    className="mx-auto h-12 w-12 text-gray-400 mb-4"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
                    />
                  </svg>
                  <h3 className="text-lg font-medium text-gray-900 mb-1">
                    No tasks found
                  </h3>
                  <p className="text-gray-500">
                    {filters.search || filters.status !== 'all' 
                      ? 'Try adjusting your filters' 
                      : 'Create your first task to get started'}
                  </p>
                </div>
              ) : (
                <TaskList
                  tasks={filteredTasks}
                  onToggle={toggleTask}
                  onDelete={deleteTask}
                  onUpdate={updateTask}
                />
              )}
            </div>

            {/* Footer */}
            <div className="px-6 py-3 bg-gray-50 border-t border-gray-200 text-sm text-gray-600">
              <div className="flex justify-between items-center">
                <span>Total: {tasks.length} tasks</span>
                <span>Showing: {filteredTasks.length} tasks</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;
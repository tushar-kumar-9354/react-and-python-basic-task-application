import { useState, useEffect, useCallback } from 'react';
import { taskApi } from '../api/tasks';


export const useTasks = (initialFilters = {}) => {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState(initialFilters);
  const [pagination, setPagination] = useState({
    page: 1,
    size: 10,
    total: 0,
    pages: 0,
  });

  const fetchTasks = useCallback(async () => {
    setLoading(true);
    try {
      const data = await taskApi.getTasks({
        page: pagination.page,
        size: pagination.size,
        ...filters,
      });
      setTasks(data.tasks);
      setPagination({
        page: data.page,
        size: data.size,
        total: data.total,
        pages: data.pages,
      });
    } catch (error) {
      console.error('Failed to fetch tasks:', error);
    } finally {
      setLoading(false);
    }
  }, [pagination.page, pagination.size, filters]);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  const addTask = async (taskData) => {
    try {
      const newTask = await taskApi.createTask(taskData);
      setTasks(prev => [newTask, ...prev]);
      return newTask;
    } catch (error) {
      throw error;
    }
  };

  const updateTask = async (id, taskData) => {
    try {
      const updatedTask = await taskApi.updateTask(id, taskData);
      setTasks(prev => prev.map(t => t.id === id ? updatedTask : t));
      return updatedTask;
    } catch (error) {
      throw error;
    }
  };

  const deleteTask = async (id, permanent = false) => {
    try {
      await taskApi.deleteTask(id, permanent);
      setTasks(prev => prev.filter(t => t.id !== id));
    } catch (error) {
      throw error;
    }
  };

  const restoreTask = async (id) => {
    try {
      const restoredTask = await taskApi.restoreTask(id);
      setTasks(prev => [restoredTask, ...prev]);
    } catch (error) {
      throw error;
    }
  };

  return {
    tasks,
    loading,
    filters,
    pagination,
    setFilters,
    setPagination,
    addTask,
    updateTask,
    deleteTask,
    restoreTask,
    refetch: fetchTasks,
  };
};
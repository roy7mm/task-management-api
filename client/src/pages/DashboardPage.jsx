import React, { useState, useEffect, useMemo, useCallback } from 'react';
import Navbar from '../components/Navbar';
import TaskCard from '../components/TaskCard';
import TaskModal from '../components/TaskModal';
import DeleteConfirmModal from '../components/DeleteConfirmModal';
import { useToast } from '../context/ToastContext';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import {
  Plus,
  Search,
  CheckCircle2,
  Clock,
  ListTodo,
  AlertCircle,
  RefreshCw,
  Sparkles
} from 'lucide-react';

export default function DashboardPage() {
  const { user } = useAuth();
  const { addToast } = useToast();

  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Search & Filter state
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all'); // 'all' | 'pending' | 'completed'

  // Modal states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [isSaving, setIsSaving] = useState(false);

  // Delete modal states
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [taskToDelete, setTaskToDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Fetch all tasks from backend
  const fetchTasks = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      const data = await api.getTasks();
      setTasks(data || []);
    } catch (err) {
      setError(err.message || 'Failed to fetch tasks from server.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  // Handle task status toggle (instant feedback)
  const handleToggleStatus = async (task) => {
    const newStatus = !task.completed;
    const previousTasks = [...tasks];

    // Optimistic UI update
    setTasks((prev) =>
      prev.map((t) => (t.id === task.id ? { ...t, completed: newStatus } : t))
    );

    try {
      const updated = await api.updateTask(task.id, {
        completed: newStatus
      });
      setTasks((prev) =>
        prev.map((t) => (t.id === task.id ? updated : t))
      );
      addToast(
        newStatus ? 'Task marked as completed!' : 'Task marked as pending.',
        'success'
      );
    } catch (err) {
      // Revert on failure
      setTasks(previousTasks);
      addToast(err.message || 'Failed to update task status.', 'error');
    }
  };

  // Open Create Modal
  const handleOpenCreateModal = () => {
    setEditingTask(null);
    setIsModalOpen(true);
  };

  // Open Edit Modal
  const handleOpenEditModal = (task) => {
    setEditingTask(task);
    setIsModalOpen(true);
  };

  // Save Task (Create or Update)
  const handleSaveTask = async (taskData) => {
    try {
      setIsSaving(true);
      if (editingTask) {
        // Update existing task
        const updated = await api.updateTask(editingTask.id, taskData);
        setTasks((prev) =>
          prev.map((t) => (t.id === editingTask.id ? updated : t))
        );
        addToast('Task updated successfully!', 'success');
      } else {
        // Create new task
        const created = await api.createTask(taskData);
        setTasks((prev) => [created, ...prev]);
        addToast('New task added successfully!', 'success');
      }
      setIsModalOpen(false);
      setEditingTask(null);
    } catch (err) {
      addToast(err.message || 'Failed to save task.', 'error');
    } finally {
      setIsSaving(false);
    }
  };

  // Open Delete Modal
  const handleOpenDeleteModal = (task) => {
    setTaskToDelete(task);
    setIsDeleteModalOpen(true);
  };

  // Confirm Delete
  const handleConfirmDelete = async () => {
    if (!taskToDelete) return;
    try {
      setIsDeleting(true);
      await api.deleteTask(taskToDelete.id);
      setTasks((prev) => prev.filter((t) => t.id !== taskToDelete.id));
      addToast('Task deleted successfully.', 'info');
      setIsDeleteModalOpen(false);
      setTaskToDelete(null);
    } catch (err) {
      addToast(err.message || 'Failed to delete task.', 'error');
    } finally {
      setIsDeleting(false);
    }
  };

  // Metrics calculation
  const metrics = useMemo(() => {
    const total = tasks.length;
    const completed = tasks.filter((t) => Boolean(t.completed)).length;
    const pending = total - completed;
    const progress = total > 0 ? Math.round((completed / total) * 100) : 0;
    return { total, completed, pending, progress };
  }, [tasks]);

  // Filtered & searched tasks
  const filteredTasks = useMemo(() => {
    return tasks.filter((task) => {
      // Status filter
      if (statusFilter === 'completed' && !task.completed) return false;
      if (statusFilter === 'pending' && task.completed) return false;

      // Search query
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase();
        const titleMatch = (task.title || '').toLowerCase().includes(query);
        const descMatch = (task.description || '').toLowerCase().includes(query);
        if (!titleMatch && !descMatch) return false;
      }

      return true;
    });
  }, [tasks, statusFilter, searchQuery]);

  return (
    <div className="dashboard-container">
      <Navbar />

      <main className="dashboard-main">
        {/* Welcome Banner */}
        <section className="welcome-banner">
          <div>
            <h1 className="welcome-heading">
              Welcome back, <span className="welcome-name">{user?.name || 'Explorer'}</span>! 👋
            </h1>
            <p className="welcome-subtext">
              Here's what is on your agenda today. Stay productive and track your goals.
            </p>
          </div>
          <button
            onClick={handleOpenCreateModal}
            className="btn-primary btn-add-task-top"
          >
            <Plus size={18} />
            <span>Create Task</span>
          </button>
        </section>

        {/* Metrics Row */}
        <section className="metrics-grid">
          <div className="metric-card">
            <div className="metric-icon-box icon-total">
              <ListTodo size={22} />
            </div>
            <div>
              <span className="metric-label">Total Tasks</span>
              <span className="metric-value">{metrics.total}</span>
            </div>
          </div>

          <div className="metric-card">
            <div className="metric-icon-box icon-pending">
              <Clock size={22} />
            </div>
            <div>
              <span className="metric-label">Pending</span>
              <span className="metric-value">{metrics.pending}</span>
            </div>
          </div>

          <div className="metric-card">
            <div className="metric-icon-box icon-completed">
              <CheckCircle2 size={22} />
            </div>
            <div>
              <span className="metric-label">Completed</span>
              <span className="metric-value">{metrics.completed}</span>
            </div>
          </div>

          <div className="metric-card metric-card-progress">
            <div className="metric-progress-header">
              <span className="metric-label">Completion Rate</span>
              <span className="metric-progress-percent">{metrics.progress}%</span>
            </div>
            <div className="progress-track">
              <div
                className="progress-bar-fill"
                style={{ width: `${metrics.progress}%` }}
              />
            </div>
          </div>
        </section>

        {/* Controls Toolbar: Search & Filter Tabs */}
        <section className="toolbar-section">
          <div className="search-box">
            <Search size={18} className="search-icon" />
            <input
              type="text"
              className="search-input"
              placeholder="Search tasks by title or details..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            {searchQuery && (
              <button
                className="search-clear-btn"
                onClick={() => setSearchQuery('')}
                title="Clear search"
              >
                ✕
              </button>
            )}
          </div>

          <div className="filter-tabs">
            <button
              className={`filter-tab ${statusFilter === 'all' ? 'filter-active' : ''}`}
              onClick={() => setStatusFilter('all')}
            >
              All ({metrics.total})
            </button>
            <button
              className={`filter-tab ${statusFilter === 'pending' ? 'filter-active' : ''}`}
              onClick={() => setStatusFilter('pending')}
            >
              Pending ({metrics.pending})
            </button>
            <button
              className={`filter-tab ${statusFilter === 'completed' ? 'filter-active' : ''}`}
              onClick={() => setStatusFilter('completed')}
            >
              Completed ({metrics.completed})
            </button>
          </div>
        </section>

        {/* Main Content Area */}
        {loading ? (
          <div className="state-center-box">
            <div className="loading-spinner" />
            <p className="loading-text">Loading your tasks...</p>
          </div>
        ) : error ? (
          <div className="error-card-full">
            <AlertCircle size={36} className="error-card-icon" />
            <h3 className="error-card-title">Failed to load tasks</h3>
            <p className="error-card-message">{error}</p>
            <button onClick={fetchTasks} className="btn-secondary btn-retry">
              <RefreshCw size={16} />
              <span>Retry Connection</span>
            </button>
          </div>
        ) : filteredTasks.length === 0 ? (
          <div className="empty-state-box">
            <div className="empty-state-icon-box">
              <Sparkles size={36} />
            </div>
            <h3 className="empty-state-title">
              {searchQuery || statusFilter !== 'all'
                ? 'No matching tasks found'
                : 'No tasks yet!'}
            </h3>
            <p className="empty-state-subtitle">
              {searchQuery || statusFilter !== 'all'
                ? 'Try adjusting your search keywords or filter tab.'
                : 'Start organizing your day by creating your first task.'}
            </p>
            {searchQuery || statusFilter !== 'all' ? (
              <button
                className="btn-secondary"
                onClick={() => {
                  setSearchQuery('');
                  setStatusFilter('all');
                }}
              >
                Reset Filters
              </button>
            ) : (
              <button
                className="btn-primary"
                onClick={handleOpenCreateModal}
              >
                <Plus size={18} />
                <span>Create Your First Task</span>
              </button>
            )}
          </div>
        ) : (
          <div className="tasks-grid">
            {filteredTasks.map((task) => (
              <TaskCard
                key={task.id}
                task={task}
                onToggleStatus={handleToggleStatus}
                onEdit={handleOpenEditModal}
                onDelete={handleOpenDeleteModal}
              />
            ))}
          </div>
        )}
      </main>

      {/* Task Create / Edit Modal */}
      <TaskModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={handleSaveTask}
        task={editingTask}
        isSaving={isSaving}
      />

      {/* Delete Confirmation Modal */}
      <DeleteConfirmModal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        onConfirm={handleConfirmDelete}
        taskTitle={taskToDelete?.title || ''}
        isDeleting={isDeleting}
      />
    </div>
  );
}

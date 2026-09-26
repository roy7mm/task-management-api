const TaskModel = require('../models/taskModel');

/**
 * Get all tasks for the authenticated user.
 * GET /api/tasks
 */
const getAllTasks = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const tasks = await TaskModel.findAllByUserId(userId);

    return res.status(200).json({
      success: true,
      message: 'Tasks retrieved successfully',
      data: {
        count: tasks.length,
        tasks
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get a single task by ID for the authenticated user.
 * GET /api/tasks/:id
 */
const getTaskById = async (req, res, next) => {
  try {
    const taskId = parseInt(req.params.id, 10);
    const userId = req.user.id;

    const task = await TaskModel.findByIdAndUserId(taskId, userId);

    if (!task) {
      return res.status(404).json({
        success: false,
        message: 'Task not found',
        errors: [`Task with ID ${taskId} not found or you do not have permission to view it`]
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Task retrieved successfully',
      data: {
        task
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Create a new task for the authenticated user.
 * POST /api/tasks
 */
const createTask = async (req, res, next) => {
  try {
    const { title, description, completed } = req.body;
    const userId = req.user.id;

    const newTask = await TaskModel.create({
      title,
      description: description !== undefined ? description : null,
      completed: completed === true || completed === 'true',
      userId
    });

    return res.status(201).json({
      success: true,
      message: 'Task created successfully',
      data: {
        task: newTask
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Update an existing task belonging to the authenticated user.
 * PUT /api/tasks/:id
 */
const updateTask = async (req, res, next) => {
  try {
    const taskId = parseInt(req.params.id, 10);
    const userId = req.user.id;
    const { title, description, completed } = req.body;

    // Check if task exists and belongs to user
    const existingTask = await TaskModel.findByIdAndUserId(taskId, userId);
    if (!existingTask) {
      return res.status(404).json({
        success: false,
        message: 'Task not found',
        errors: [`Task with ID ${taskId} not found or you do not have permission to update it`]
      });
    }

    const updatedTask = await TaskModel.update(taskId, userId, {
      title,
      description,
      completed: completed !== undefined ? Boolean(completed) : undefined
    });

    return res.status(200).json({
      success: true,
      message: 'Task updated successfully',
      data: {
        task: updatedTask
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Delete a task belonging to the authenticated user.
 * DELETE /api/tasks/:id
 */
const deleteTask = async (req, res, next) => {
  try {
    const taskId = parseInt(req.params.id, 10);
    const userId = req.user.id;

    // Check if task exists and belongs to user
    const existingTask = await TaskModel.findByIdAndUserId(taskId, userId);
    if (!existingTask) {
      return res.status(404).json({
        success: false,
        message: 'Task not found',
        errors: [`Task with ID ${taskId} not found or you do not have permission to delete it`]
      });
    }

    await TaskModel.delete(taskId, userId);

    return res.status(200).json({
      success: true,
      message: 'Task deleted successfully',
      data: {
        id: taskId
      }
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAllTasks,
  getTaskById,
  createTask,
  updateTask,
  deleteTask
};

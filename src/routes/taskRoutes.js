const express = require('express');
const router = express.Router();
const taskController = require('../controllers/taskController');
const authenticate = require('../middleware/authMiddleware');
const validate = require('../middleware/validateMiddleware');
const {
  taskIdValidator,
  createTaskValidator,
  updateTaskValidator
} = require('../validators/taskValidator');

// Protect all task routes with JWT authentication middleware
router.use(authenticate);

// GET /api/tasks - Retrieve all tasks for the authenticated user
router.get('/', taskController.getAllTasks);

// GET /api/tasks/:id - Retrieve a specific task by ID
router.get('/:id', taskIdValidator, validate, taskController.getTaskById);

// POST /api/tasks - Create a new task
router.post('/', createTaskValidator, validate, taskController.createTask);

// PUT /api/tasks/:id - Update an existing task
router.put('/:id', updateTaskValidator, validate, taskController.updateTask);

// DELETE /api/tasks/:id - Delete a task
router.delete('/:id', taskIdValidator, validate, taskController.deleteTask);

module.exports = router;

const { body, param } = require('express-validator');

const taskIdValidator = [
  param('id')
    .isInt({ min: 1 })
    .withMessage('Task ID must be a positive integer')
    .toInt()
];

const createTaskValidator = [
  body('title')
    .trim()
    .notEmpty()
    .withMessage('Title is required')
    .isLength({ max: 255 })
    .withMessage('Title cannot exceed 255 characters'),

  body('description')
    .optional({ nullable: true })
    .isString()
    .withMessage('Description must be a string')
    .trim(),

  body('completed')
    .optional()
    .isBoolean()
    .withMessage('Completed must be a boolean (true or false)')
    .toBoolean()
];

const updateTaskValidator = [
  param('id')
    .isInt({ min: 1 })
    .withMessage('Task ID must be a positive integer')
    .toInt(),

  body('title')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Title cannot be empty')
    .isLength({ max: 255 })
    .withMessage('Title cannot exceed 255 characters'),

  body('description')
    .optional({ nullable: true })
    .isString()
    .withMessage('Description must be a string')
    .trim(),

  body('completed')
    .optional()
    .isBoolean()
    .withMessage('Completed must be a boolean (true or false)')
    .toBoolean(),

  body().custom((value, { req }) => {
    const { title, description, completed } = req.body;
    if (title === undefined && description === undefined && completed === undefined) {
      throw new Error('At least one field (title, description, or completed) must be provided for update');
    }
    return true;
  })
];

module.exports = {
  taskIdValidator,
  createTaskValidator,
  updateTaskValidator
};

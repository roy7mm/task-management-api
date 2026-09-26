const http = require('http');
const fs = require('fs');
const path = require('path');
const jwt = require('jsonwebtoken');

// Configure test environment before loading app
process.env.NODE_ENV = 'test';
process.env.PORT = '5001';
process.env.JWT_SECRET = 'test_jwt_secret_key_1234567890';
process.env.DB_PATH = path.resolve(__dirname, '../data/test_tasks.db');

const app = require('../src/app');
const initDb = require('../src/database/initDb');
const db = require('../src/database/connection');

const BASE_URL = 'http://localhost:5001/api';

// Helper to make HTTP requests
async function request(endpoint, { method = 'GET', headers = {}, body = null, rawBody = null } = {}) {
  const url = `${BASE_URL}${endpoint}`;
  const options = {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...headers
    }
  };

  if (rawBody !== null) {
    options.body = rawBody;
  } else if (body !== null) {
    options.body = JSON.stringify(body);
  }

  const res = await fetch(url, options);
  let data;
  try {
    data = await res.json();
  } catch (err) {
    data = await res.text();
  }

  return {
    status: res.status,
    headers: res.headers,
    body: data
  };
}

let passedTests = 0;
let failedTests = 0;

function assert(condition, message) {
  if (condition) {
    console.log(`  ✓ ${message}`);
    passedTests++;
  } else {
    console.error(`  ✗ FAIL: ${message}`);
    failedTests++;
  }
}

async function runTests() {
  console.log('--- Starting API Integration & Security Tests ---\n');

  // Clean test DB if exists
  if (fs.existsSync(process.env.DB_PATH)) {
    try {
      fs.unlinkSync(process.env.DB_PATH);
    } catch (e) {}
  }

  await initDb();

  const server = app.listen(5001);

  try {
    // -------------------------------------------------------------
    // Test Group 1: Health Check
    // -------------------------------------------------------------
    console.log('[1] Health & Welcome Endpoints');
    const rootRes = await fetch('http://localhost:5001/');
    const rootJson = await rootRes.json();
    assert(rootRes.status === 200, 'Root endpoint / returns 200');
    assert(rootJson.success === true, 'Root response has success: true');

    const healthRes = await request('/health');
    assert(healthRes.status === 200, 'Health endpoint /api/health returns 200');
    assert(healthRes.body.success === true, 'Health response has success: true');

    // -------------------------------------------------------------
    // Test Group 2: Authentication - Registration
    // -------------------------------------------------------------
    console.log('\n[2] Authentication - Registration');
    
    // Register User 1
    const regUser1 = await request('/auth/register', {
      method: 'POST',
      body: {
        name: 'Alice Smith',
        email: 'alice@example.com',
        password: 'Password123!'
      }
    });
    assert(regUser1.status === 201, 'User 1 registered successfully (201)');
    assert(regUser1.body.success === true, 'Response contains success: true');
    assert(regUser1.body.data.user.email === 'alice@example.com', 'User email matches');
    assert(regUser1.body.data.user.password === undefined, 'Password is NEVER returned in response');

    // Reject duplicate email
    const regDuplicate = await request('/auth/register', {
      method: 'POST',
      body: {
        name: 'Alice Duplicate',
        email: 'alice@example.com',
        password: 'Password123!'
      }
    });
    assert(regDuplicate.status === 400, 'Duplicate email registration rejected (400)');
    assert(regDuplicate.body.success === false, 'Duplicate response success is false');
    assert(regDuplicate.body.errors.length > 0, 'Duplicate response includes error message');

    // Reject malformed / empty input
    const regInvalid = await request('/auth/register', {
      method: 'POST',
      body: {
        name: '',
        email: 'invalid-email',
        password: '123'
      }
    });
    assert(regInvalid.status === 400, 'Invalid registration input rejected (400)');
    assert(regInvalid.body.errors.length >= 3, 'Validation errors returned for name, email, password');

    // Register User 2 for isolation testing
    const regUser2 = await request('/auth/register', {
      method: 'POST',
      body: {
        name: 'Bob Jones',
        email: 'bob@example.com',
        password: 'Password456!'
      }
    });
    assert(regUser2.status === 201, 'User 2 registered successfully (201)');

    // -------------------------------------------------------------
    // Test Group 3: Authentication - Login
    // -------------------------------------------------------------
    console.log('\n[3] Authentication - Login');

    // Wrong password
    const loginWrongPass = await request('/auth/login', {
      method: 'POST',
      body: {
        email: 'alice@example.com',
        password: 'WrongPassword'
      }
    });
    assert(loginWrongPass.status === 401, 'Login with wrong password rejected (401)');
    assert(loginWrongPass.body.success === false, 'Login failure response success is false');

    // Non-existent email
    const loginNonExistent = await request('/auth/login', {
      method: 'POST',
      body: {
        email: 'nobody@example.com',
        password: 'SomePassword'
      }
    });
    assert(loginNonExistent.status === 401, 'Login with unknown email rejected (401)');

    // Valid login User 1
    const loginUser1 = await request('/auth/login', {
      method: 'POST',
      body: {
        email: 'alice@example.com',
        password: 'Password123!'
      }
    });
    assert(loginUser1.status === 200, 'User 1 login successful (200)');
    assert(typeof loginUser1.body.data.token === 'string', 'JWT token is returned');
    assert(loginUser1.body.data.user.email === 'alice@example.com', 'User details returned without password');

    const tokenUser1 = loginUser1.body.data.token;

    // Valid login User 2
    const loginUser2 = await request('/auth/login', {
      method: 'POST',
      body: {
        email: 'bob@example.com',
        password: 'Password456!'
      }
    });
    assert(loginUser2.status === 200, 'User 2 login successful (200)');
    const tokenUser2 = loginUser2.body.data.token;

    // -------------------------------------------------------------
    // Test Group 4: JWT Security & Middleware
    // -------------------------------------------------------------
    console.log('\n[4] JWT Security & Middleware');

    // Missing JWT
    const noTokenRes = await request('/tasks');
    assert(noTokenRes.status === 401, 'Accessing protected route without JWT returns 401');

    // Invalid JWT
    const invalidTokenRes = await request('/tasks', {
      headers: { Authorization: 'Bearer invalid.token.value' }
    });
    assert(invalidTokenRes.status === 401, 'Accessing protected route with invalid JWT returns 401');

    // Malformed Header
    const malformedHeaderRes = await request('/tasks', {
      headers: { Authorization: 'Basic dXNlcjpwYXNz' }
    });
    assert(malformedHeaderRes.status === 401, 'Non-Bearer auth header returns 401');

    // Expired JWT simulation
    const expiredToken = jwt.sign(
      { id: 1, email: 'alice@example.com' },
      process.env.JWT_SECRET,
      { expiresIn: '-1s' }
    );
    const expiredTokenRes = await request('/tasks', {
      headers: { Authorization: `Bearer ${expiredToken}` }
    });
    assert(expiredTokenRes.status === 401, 'Expired JWT token returns 401');

    // -------------------------------------------------------------
    // Test Group 5: Task CRUD Operations (User 1)
    // -------------------------------------------------------------
    console.log('\n[5] Task CRUD Operations (User 1)');

    // List empty tasks
    const listEmptyRes = await request('/tasks', {
      headers: { Authorization: `Bearer ${tokenUser1}` }
    });
    assert(listEmptyRes.status === 200, 'Get tasks returns 200 for user with no tasks');
    assert(Array.isArray(listEmptyRes.body.data.tasks), 'Returns tasks array');
    assert(listEmptyRes.body.data.tasks.length === 0, 'Initial tasks array is empty');

    // Create Task 1 (invalid input - missing title)
    const createTaskInvalid = await request('/tasks', {
      method: 'POST',
      headers: { Authorization: `Bearer ${tokenUser1}` },
      body: { description: 'No title given' }
    });
    assert(createTaskInvalid.status === 400, 'Create task without title returns 400');

    // Create Task (invalid completed boolean value)
    const createTaskInvalidCompleted = await request('/tasks', {
      method: 'POST',
      headers: { Authorization: `Bearer ${tokenUser1}` },
      body: { title: 'Invalid completed', completed: 'not_a_bool' }
    });
    assert(createTaskInvalidCompleted.status === 400, 'Create task with non-boolean completed returns 400');

    // Create Task 1 (valid)
    const createTask1 = await request('/tasks', {
      method: 'POST',
      headers: { Authorization: `Bearer ${tokenUser1}` },
      body: {
        title: 'Task 1 for Alice',
        description: 'First test task description',
        completed: false
      }
    });
    assert(createTask1.status === 201, 'Create task returns 201');
    assert(createTask1.body.data.task.title === 'Task 1 for Alice', 'Created task title matches');
    assert(createTask1.body.data.task.completed === false, 'Created task completed is false');
    assert(typeof createTask1.body.data.task.id === 'number', 'Created task has numeric ID');
    assert(createTask1.body.data.task.created_at !== undefined, 'Created task has created_at timestamp');

    const task1Id = createTask1.body.data.task.id;

    // Create Task 2 for Alice
    const createTask2 = await request('/tasks', {
      method: 'POST',
      headers: { Authorization: `Bearer ${tokenUser1}` },
      body: {
        title: 'Task 2 for Alice',
        completed: true
      }
    });
    assert(createTask2.status === 201, 'Create second task returns 201');
    assert(createTask2.body.data.task.completed === true, 'Second task completed is true');

    // Get All Tasks for Alice
    const listTasksAlice = await request('/tasks', {
      headers: { Authorization: `Bearer ${tokenUser1}` }
    });
    assert(listTasksAlice.status === 200, 'List tasks returns 200');
    assert(listTasksAlice.body.data.tasks.length === 2, 'Alice has exactly 2 tasks');

    // Get Task 1 by ID
    const getTask1 = await request(`/tasks/${task1Id}`, {
      headers: { Authorization: `Bearer ${tokenUser1}` }
    });
    assert(getTask1.status === 200, 'Get task by ID returns 200');
    assert(getTask1.body.data.task.id === task1Id, 'Retrieved task ID matches');

    // Get Task with invalid ID format (non-integer)
    const getInvalidIdFormat = await request('/tasks/abc', {
      headers: { Authorization: `Bearer ${tokenUser1}` }
    });
    assert(getInvalidIdFormat.status === 400, 'Get task with non-integer ID returns 400');

    // Update Task 1
    const updateTask1 = await request(`/tasks/${task1Id}`, {
      method: 'PUT',
      headers: { Authorization: `Bearer ${tokenUser1}` },
      body: {
        title: 'Updated Task 1 for Alice',
        completed: true
      }
    });
    assert(updateTask1.status === 200, 'Update task returns 200');
    assert(updateTask1.body.data.task.title === 'Updated Task 1 for Alice', 'Updated title matches');
    assert(updateTask1.body.data.task.completed === true, 'Updated completed status matches');

    // Update with empty title (invalid)
    const updateInvalid = await request(`/tasks/${task1Id}`, {
      method: 'PUT',
      headers: { Authorization: `Bearer ${tokenUser1}` },
      body: { title: '' }
    });
    assert(updateInvalid.status === 400, 'Update with empty title returns 400');

    // Update with empty body (invalid - no fields provided)
    const updateEmptyBody = await request(`/tasks/${task1Id}`, {
      method: 'PUT',
      headers: { Authorization: `Bearer ${tokenUser1}` },
      body: {}
    });
    assert(updateEmptyBody.status === 400, 'Update with empty body returns 400');

    // -------------------------------------------------------------
    // Test Group 6: User Isolation & Security
    // -------------------------------------------------------------
    console.log('\n[6] User Isolation & Security');

    // Bob lists tasks (should be empty)
    const listBob = await request('/tasks', {
      headers: { Authorization: `Bearer ${tokenUser2}` }
    });
    assert(listBob.status === 200, 'Bob can list his tasks');
    assert(listBob.body.data.tasks.length === 0, 'Bob cannot see Alice\'s tasks (isolation verified)');

    // Bob attempts to get Alice's task
    const bobGetAliceTask = await request(`/tasks/${task1Id}`, {
      headers: { Authorization: `Bearer ${tokenUser2}` }
    });
    assert(bobGetAliceTask.status === 404, 'Bob getting Alice\'s task returns 404');

    // Bob attempts to update Alice's task
    const bobUpdateAliceTask = await request(`/tasks/${task1Id}`, {
      method: 'PUT',
      headers: { Authorization: `Bearer ${tokenUser2}` },
      body: { title: 'Hacked title' }
    });
    assert(bobUpdateAliceTask.status === 404, 'Bob updating Alice\'s task returns 404');

    // Bob attempts to delete Alice's task
    const bobDeleteAliceTask = await request(`/tasks/${task1Id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${tokenUser2}` }
    });
    assert(bobDeleteAliceTask.status === 404, 'Bob deleting Alice\'s task returns 404');

    // -------------------------------------------------------------
    // Test Group 7: Task Deletion, Bad JSON & Not Found Handlers
    // -------------------------------------------------------------
    console.log('\n[7] Task Deletion, Malformed JSON & 404 Handlers');

    // Alice deletes Task 1
    const deleteAliceTask = await request(`/tasks/${task1Id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${tokenUser1}` }
    });
    assert(deleteAliceTask.status === 200, 'Alice deletes task returns 200');

    // Alice gets deleted task
    const getDeletedTask = await request(`/tasks/${task1Id}`, {
      headers: { Authorization: `Bearer ${tokenUser1}` }
    });
    assert(getDeletedTask.status === 404, 'Getting deleted task returns 404');

    // Alice deletes non-existent task
    const deleteNonExistent = await request('/tasks/99999', {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${tokenUser1}` }
    });
    assert(deleteNonExistent.status === 404, 'Deleting non-existent task returns 404');

    // Malformed JSON payload test
    const malformedJsonRes = await request('/auth/login', {
      method: 'POST',
      rawBody: '{ "email": "alice@example.com", broken json }'
    });
    assert(malformedJsonRes.status === 400, 'Malformed JSON returns 400 Bad Request');
    assert(malformedJsonRes.body.success === false, 'Malformed JSON returns success: false');

    // Unknown route
    const unknownRoute = await request('/unknown-endpoint');
    assert(unknownRoute.status === 404, 'Unknown API route returns 404');
    assert(unknownRoute.body.success === false, 'Unknown route returns consistent error JSON');

  } finally {
    server.close();
    await db.close();
    // Clean up test db file
    try {
      if (fs.existsSync(process.env.DB_PATH)) {
        fs.unlinkSync(process.env.DB_PATH);
      }
    } catch (e) {}
  }

  console.log(`\n--- Test Summary: ${passedTests} passed, ${failedTests} failed ---`);
  if (failedTests > 0) {
    process.exit(1);
  }
}

runTests().catch((err) => {
  console.error('Fatal test error:', err);
  process.exit(1);
});

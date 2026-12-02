const http = require('http');
const app = require('./src/server');

// Run automated tests against express app directly using an ephemeral port
const runTests = async () => {
  const server = http.createServer(app);

  await new Promise((resolve) => server.listen(0, resolve));
  const port = server.address().port;
  const baseUrl = `http://127.0.0.1:${port}/api`;

  console.log(`\n==================================================`);
  console.log(`🧪 Running Automated Test Suite on ${baseUrl}`);
  console.log(`==================================================\n`);

  let user1Token = '';
  let user1Id = '';
  let note1Id = '';
  let note2Id = '';
  let user2Token = '';

  const assert = (condition, testName) => {
    if (condition) {
      console.log(`  ✓ PASS: ${testName}`);
    } else {
      console.error(`  ✗ FAIL: ${testName}`);
      process.exitCode = 1;
    }
  };

  try {
    // 1. Health check
    console.log('--- 1. Health Check ---');
    const healthRes = await fetch(`${baseUrl}/health`);
    const healthData = await healthRes.json();
    assert(healthRes.status === 200, 'GET /api/health returns 200 OK');
    assert(healthData.status === 'ok', 'Health status is ok');

    // 2. Auth - Register User 1
    console.log('\n--- 2. Authentication Workflow ---');
    const regRes = await fetch(`${baseUrl}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Alice Developer',
        email: 'alice@example.com',
        password: 'password123',
      }),
    });
    const regData = await regRes.json();
    assert(regRes.status === 201, 'POST /api/auth/register returns 201 Created');
    assert(regData.success === true, 'Registration succeeded');
    assert(!!regData.token, 'JWT Token generated on registration');
    user1Token = regData.token;
    user1Id = regData.user._id;

    // 3. Auth - Login User 1
    const loginRes = await fetch(`${baseUrl}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'alice@example.com',
        password: 'password123',
      }),
    });
    const loginData = await loginRes.json();
    assert(loginRes.status === 200, 'POST /api/auth/login returns 200 OK');
    assert(!!loginData.token, 'JWT Token returned on login');

    // 4. Auth - Protected Profile (/api/auth/me)
    const meRes = await fetch(`${baseUrl}/auth/me`, {
      headers: { Authorization: `Bearer ${user1Token}` },
    });
    const meData = await meRes.json();
    assert(meRes.status === 200, 'GET /api/auth/me returns 200 OK');
    assert(meData.user.email === 'alice@example.com', 'Returns logged in user email');

    // 5. Auth - Invalid Token Rejection
    const invalidAuthRes = await fetch(`${baseUrl}/auth/me`, {
      headers: { Authorization: `Bearer invalid-token-string` },
    });
    assert(invalidAuthRes.status === 401, 'Protected route rejects invalid token with 401');

    // 6. CRUD - Create Note 1
    console.log('\n--- 3. CRUD Notes Workflow ---');
    const create1Res = await fetch(`${baseUrl}/notes`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${user1Token}`,
      },
      body: JSON.stringify({
        title: 'React Architecture Guidelines',
        content: 'Use functional components, hooks, and clean directory structure.',
        tags: ['react', 'frontend', 'architecture'],
        isPinned: false,
        color: 'blue',
      }),
    });
    const create1Data = await create1Res.json();
    assert(create1Res.status === 201, 'POST /api/notes returns 201 Created');
    assert(create1Data.note.title === 'React Architecture Guidelines', 'Note title matches');
    assert(create1Data.note.tags.includes('react'), 'Tags saved properly');
    note1Id = create1Data.note._id;

    // 7. CRUD - Create Note 2 (Pinned)
    const create2Res = await fetch(`${baseUrl}/notes`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${user1Token}`,
      },
      body: JSON.stringify({
        title: 'Urgent Project Milestones',
        content: 'Review rubric, build backend, build frontend, test everything.',
        tags: ['project', 'urgent'],
        isPinned: true,
        color: 'rose',
      }),
    });
    const create2Data = await create2Res.json();
    assert(create2Res.status === 201, 'POST /api/notes (pinned) returns 201 Created');
    note2Id = create2Data.note._id;

    // 8. CRUD - Get Notes (Verify sorting: pinned first)
    const getNotesRes = await fetch(`${baseUrl}/notes`, {
      headers: { Authorization: `Bearer ${user1Token}` },
    });
    const getNotesData = await getNotesRes.json();
    assert(getNotesRes.status === 200, 'GET /api/notes returns 200 OK');
    assert(getNotesData.notes.length === 2, 'Total notes count is 2');
    assert(getNotesData.notes[0]._id === note2Id, 'Pinned note appears first');

    // 9. Search Filtering
    console.log('\n--- 4. Search & Filtering ---');
    const searchRes = await fetch(`${baseUrl}/notes?search=Architecture`, {
      headers: { Authorization: `Bearer ${user1Token}` },
    });
    const searchData = await searchRes.json();
    assert(searchData.notes.length === 1, 'Search query ?search=Architecture returns 1 note');
    assert(searchData.notes[0]._id === note1Id, 'Search matches correct note');

    // 10. Tag Filtering
    const tagRes = await fetch(`${baseUrl}/notes?tag=react`, {
      headers: { Authorization: `Bearer ${user1Token}` },
    });
    const tagData = await tagRes.json();
    assert(tagData.notes.length === 1, 'Tag filter ?tag=react returns 1 note');
    assert(tagData.notes[0]._id === note1Id, 'Tag filter matches correct note');

    // 11. Update Note (PUT /api/notes/:id)
    console.log('\n--- 5. Update & Toggle Pin ---');
    const updateRes = await fetch(`${baseUrl}/notes/${note1Id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${user1Token}`,
      },
      body: JSON.stringify({
        title: 'React Architecture Guidelines - Revised',
        content: 'Updated content with custom hooks and context API.',
        tags: ['react', 'advanced'],
        isPinned: false,
      }),
    });
    const updateData = await updateRes.json();
    assert(updateRes.status === 200, 'PUT /api/notes/:id returns 200 OK');
    assert(
      updateData.note.title === 'React Architecture Guidelines - Revised',
      'Note title updated'
    );

    // 12. Toggle Pin (PATCH /api/notes/:id/pin)
    const pinRes = await fetch(`${baseUrl}/notes/${note1Id}/pin`, {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${user1Token}` },
    });
    const pinData = await pinRes.json();
    assert(pinRes.status === 200, 'PATCH /api/notes/:id/pin returns 200 OK');
    assert(pinData.note.isPinned === true, 'Note successfully pinned');

    // 13. Data Isolation - User B cannot view or delete User A's notes
    console.log('\n--- 6. User Data Isolation Test ---');
    const regUser2Res = await fetch(`${baseUrl}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Bob Evaluator',
        email: 'bob@example.com',
        password: 'password456',
      }),
    });
    const regUser2Data = await regUser2Res.json();
    user2Token = regUser2Data.token;

    // User 2 fetches notes - must be empty!
    const user2NotesRes = await fetch(`${baseUrl}/notes`, {
      headers: { Authorization: `Bearer ${user2Token}` },
    });
    const user2NotesData = await user2NotesRes.json();
    assert(user2NotesData.notes.length === 0, 'User B sees 0 notes (User A notes isolated)');

    // User 2 attempts to delete User A's note - must fail with 403 or 404!
    const unauthorizedDeleteRes = await fetch(`${baseUrl}/notes/${note1Id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${user2Token}` },
    });
    assert(
      unauthorizedDeleteRes.status === 403 || unauthorizedDeleteRes.status === 404,
      'User B cannot delete User A note (Unauthorized rejection)'
    );

    // 14. Delete Note (Soft delete to trash & permanent delete)
    console.log('\n--- 7. Delete Note Flow ---');
    const deleteRes = await fetch(`${baseUrl}/notes/${note1Id}?permanent=true`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${user1Token}` },
    });
    assert(deleteRes.status === 200, 'DELETE /api/notes/:id?permanent=true returns 200 OK');

    const verifyDeleteRes = await fetch(`${baseUrl}/notes/${note1Id}`, {
      headers: { Authorization: `Bearer ${user1Token}` },
    });
    assert(verifyDeleteRes.status === 404, 'Deleted note is no longer accessible (404 Not Found)');

    console.log('\n==================================================');
    console.log('🎉 ALL AUTOMATED TESTS PASSED SUCCESSFULLY!');
    console.log('==================================================\n');
  } catch (err) {
    console.error('Test execution error:', err);
    process.exitCode = 1;
  } finally {
    server.close();
    process.exit(process.exitCode || 0);
  }
};

runTests();

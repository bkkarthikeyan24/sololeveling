# Comprehensive Testing Checklist

Use this checklist to verify each layer of the application is working correctly.

---

## 🗄️ DATABASE LAYER TESTS

### Connection & Access
- [ ] MySQL container is running: `docker ps` shows `solo-leveling-mysql`
- [ ] Can connect to MySQL:
  ```bash
  docker exec -it solo-leveling-mysql mysql -u root -ppassword -e "SELECT 1;"
  ```
  Expected output: `1`
- [ ] Can connect to database:
  ```bash
  docker exec -it solo-leveling-mysql mysql -u root -ppassword solo_leveling -e "SELECT 1;"
  ```

### Schema Verification
- [ ] All tables exist:
  ```bash
  docker exec -it solo-leveling-mysql mysql -u root -ppassword solo_leveling -e "SHOW TABLES;"
  ```
  Expected tables (11):
  - [ ] achievement
  - [ ] challenge
  - [ ] notification
  - [ ] quest
  - [ ] quest_completion
  - [ ] rank
  - [ ] role
  - [ ] skill
  - [ ] skill_category
  - [ ] user
  - [ ] user_achievement
  - [ ] user_challenge
  - [ ] user_skill

- [ ] User table has correct structure:
  ```bash
  docker exec -it solo-leveling-mysql mysql -u root -ppassword solo_leveling -e "DESCRIBE user;"
  ```
  Check for columns: id, username, email, password, rank_id, created_at, updated_at

### Data Operations
- [ ] Can insert data:
  ```sql
  INSERT INTO user (username, email, password, rank_id, created_at, updated_at)
  VALUES ('testdb', 'testdb@test.com', 'hashed', 1, NOW(), NOW());
  ```
  Expected: Query OK, 1 row affected

- [ ] Can read data:
  ```sql
  SELECT * FROM user WHERE username = 'testdb';
  ```
  Expected: 1 row returned

- [ ] Can update data:
  ```sql
  UPDATE user SET email = 'newemail@test.com' WHERE username = 'testdb';
  ```
  Expected: Query OK, 1 row affected

- [ ] Can delete data:
  ```sql
  DELETE FROM user WHERE username = 'testdb';
  ```
  Expected: Query OK, 1 row affected

- [ ] Data relationships work (foreign keys):
  ```sql
  SELECT u.id, u.username, q.id, q.title 
  FROM user u 
  LEFT JOIN quest q ON u.id = q.user_id 
  LIMIT 1;
  ```

### Data Persistence
- [ ] Insert data while services running
- [ ] Stop docker-compose: `docker-compose down` (DON'T use -v)
- [ ] Start again: `docker-compose up`
- [ ] Verify data still exists: `SELECT * FROM user;`
- [ ] Result: ✓ Data persists across restarts

---

## 🔌 BACKEND API TESTS

### Application Startup
- [ ] Backend container is running: `docker ps` shows `solo-leveling-api`
- [ ] No startup errors in logs: `docker logs solo-leveling-api | grep -i error`
- [ ] Expected: No ERROR level logs (WARNINGs about native access are OK)

### Swagger UI Access
- [ ] Swagger UI loads: http://localhost:8080/swagger-ui.html
- [ ] Can see list of endpoints
- [ ] Can expand endpoints to see details

### Health Endpoint
- [ ] Backend responds to health check:
  ```bash
  curl http://localhost:8080/swagger-ui.html
  ```
  Expected: HTTP 200

### Authentication Flow Tests

#### Registration
- [ ] Can register new user:
  ```bash
  curl -X POST http://localhost:8080/api/auth/register \
    -H "Content-Type: application/json" \
    -d '{
      "username": "apitest1",
      "email": "apitest1@test.com",
      "password": "testpass123"
    }'
  ```
  Expected: Status 200/201 with user object

- [ ] User created in database:
  ```sql
  SELECT * FROM user WHERE username = 'apitest1';
  ```
  Expected: 1 row with username

- [ ] Cannot register duplicate username:
  ```bash
  curl -X POST http://localhost:8080/api/auth/register \
    -H "Content-Type: application/json" \
    -d '{
      "username": "apitest1",
      "email": "different@test.com",
      "password": "testpass123"
    }'
  ```
  Expected: Status 400/409 error

#### Login
- [ ] Can login with correct credentials:
  ```bash
  curl -X POST http://localhost:8080/api/auth/login \
    -H "Content-Type: application/json" \
    -d '{
      "username": "apitest1",
      "password": "testpass123"
    }'
  ```
  Expected: Status 200 with token in response

- [ ] Login returns valid JWT token (format: xxx.yyy.zzz)

- [ ] Cannot login with wrong password:
  ```bash
  curl -X POST http://localhost:8080/api/auth/login \
    -H "Content-Type: application/json" \
    -d '{
      "username": "apitest1",
      "password": "wrongpass"
    }'
  ```
  Expected: Status 401

### Authorization Tests

#### Protected Endpoints with Token
- [ ] Can access `/api/users` with token:
  ```bash
  TOKEN="<paste_your_token_here>"
  curl -X GET http://localhost:8080/api/users \
    -H "Authorization: Bearer $TOKEN"
  ```
  Expected: Status 200 with user profile

- [ ] Cannot access without token:
  ```bash
  curl -X GET http://localhost:8080/api/users
  ```
  Expected: Status 401/403

#### Public Endpoints (No Token)
- [ ] Can access `/api/quests`:
  ```bash
  curl -X GET http://localhost:8080/api/quests
  ```
  Expected: Status 200 with quest list

- [ ] Can access `/api/skills`:
  ```bash
  curl -X GET http://localhost:8080/api/skills
  ```
  Expected: Status 200 with skills list

### CRUD Operations Tests

#### Create (POST)
- [ ] Can create quest:
  ```bash
  TOKEN="<your_token>"
  curl -X POST http://localhost:8080/api/quests \
    -H "Authorization: Bearer $TOKEN" \
    -H "Content-Type: application/json" \
    -d '{
      "title": "Test Quest",
      "description": "A test quest",
      "difficulty": 1,
      "reward": 100
    }'
  ```
  Expected: Status 200/201 with quest object

- [ ] Data saved in database:
  ```sql
  SELECT * FROM quest WHERE title = 'Test Quest';
  ```

#### Read (GET)
- [ ] Can read all quests:
  ```bash
  curl -X GET http://localhost:8080/api/quests
  ```
  Expected: Status 200 with array of quests

- [ ] Can read single quest:
  ```bash
  curl -X GET http://localhost:8080/api/quests/1
  ```
  Expected: Status 200 with quest details

#### Update (PUT/PATCH)
- [ ] Can update user profile:
  ```bash
  TOKEN="<your_token>"
  curl -X PUT http://localhost:8080/api/users \
    -H "Authorization: Bearer $TOKEN" \
    -H "Content-Type: application/json" \
    -d '{
      "username": "updatedname"
    }'
  ```
  Expected: Status 200 with updated user

- [ ] Changes reflected in database

#### Delete (DELETE)
- [ ] Can delete quest:
  ```bash
  TOKEN="<your_token>"
  curl -X DELETE http://localhost:8080/api/quests/1 \
    -H "Authorization: Bearer $TOKEN"
  ```
  Expected: Status 200

- [ ] Data removed from database

### Response Format Tests
- [ ] All responses are valid JSON
- [ ] Error responses have proper format:
  ```json
  {
    "timestamp": "2026-06-16T...",
    "status": 400,
    "error": "Bad Request",
    "message": "..."
  }
  ```

### Performance Tests
- [ ] API responds within 2 seconds
- [ ] Can handle multiple concurrent requests
- [ ] No connection timeouts

---

## 🖥️ FRONTEND TESTS

### Page Loading
- [ ] Application loads: http://localhost:8088
- [ ] No JavaScript errors in console (F12 → Console)
- [ ] Page renders without layout issues

### Navigation
- [ ] Navigation menu visible
- [ ] Can navigate to:
  - [ ] Dashboard
  - [ ] Quests
  - [ ] Skills
  - [ ] Challenges
  - [ ] Achievements
  - [ ] Profile

### Authentication UI
- [ ] Login page displays correctly
- [ ] Registration form displays
- [ ] Form validation works (try empty fields)
- [ ] Password field is masked

### Authentication Flow
- [ ] Can register new account:
  1. Enter username: `frontendtest`
  2. Enter email: `frontendtest@test.com`
  3. Enter password: `testpass123`
  4. Submit registration
  5. Expected: Success message and redirect to login

- [ ] Can login with credentials:
  1. Enter username: `frontendtest`
  2. Enter password: `testpass123`
  3. Click Login
  4. Expected: Redirected to Dashboard, username shown in navbar

- [ ] Logout works:
  1. Click user menu/logout
  2. Expected: Redirected to login page

### Dashboard Page
- [ ] Page loads without errors
- [ ] Displays user statistics:
  - [ ] Current rank
  - [ ] Experience points
  - [ ] Level
- [ ] Shows user name
- [ ] Recent achievements section visible
- [ ] Available quests section visible

### Quests Page
- [ ] Quest list displays
- [ ] Can see quest details:
  - [ ] Title
  - [ ] Description
  - [ ] Difficulty
  - [ ] Rewards
- [ ] Can accept quest
- [ ] Can mark quest as complete
- [ ] Completed quests show in "Completed" section
- [ ] Experience updated after completion

### Skills Page
- [ ] Skills list displays
- [ ] Can view skill details
- [ ] Can unlock new skills
- [ ] Skill points update after unlocking
- [ ] Locked skills show unlock requirements

### Challenges Page
- [ ] Challenges list displays
- [ ] Can view active challenges
- [ ] Can view completed challenges
- [ ] Progress bars show completion percentage

### Achievements Page
- [ ] Achievements display
- [ ] Locked achievements show lock icon
- [ ] Unlocked achievements show badge
- [ ] Achievement descriptions visible

### Profile Page
- [ ] Shows user information:
  - [ ] Username
  - [ ] Email
  - [ ] Account creation date
  - [ ] Current rank
  - [ ] Statistics
- [ ] Can edit profile
- [ ] Changes save correctly

### Network Requests (Browser DevTools - F12 → Network)
- [ ] Login request to `/api/auth/login`:
  - [ ] Status: 200
  - [ ] Response includes token
- [ ] User profile request to `/api/users`:
  - [ ] Status: 200
  - [ ] Response includes user data
- [ ] Quests request to `/api/quests`:
  - [ ] Status: 200
  - [ ] Response is array of quests
- [ ] All API requests have Authorization header with Bearer token
- [ ] No failed requests (status 4xx or 5xx)

### Error Handling
- [ ] Try invalid login credentials:
  - [ ] Username: `testuser`
  - [ ] Password: `wrongpass`
  - [ ] Expected: Error message displayed
- [ ] Try registering with existing username:
  - [ ] Expected: Error message
- [ ] Network error handling works (if you stop backend and try action)

### UI/UX Tests
- [ ] Page responsive at different screen sizes (test with F12 device toolbar)
- [ ] Buttons clickable and provide feedback
- [ ] Forms have proper labels
- [ ] Loading indicators appear during API calls
- [ ] No layout shifts or jumps

### Persistence
- [ ] Refresh page (F5):
  - [ ] Should remain logged in
  - [ ] Token stored in local/session storage
  - [ ] User data persists
- [ ] Close tab and reopen:
  - [ ] May need to login again (depending on session timeout)

---

## 🔗 INTEGRATION TESTS

### End-to-End User Journey
1. **Setup:**
   - [ ] All services running
   - [ ] Fresh database (can use `docker-compose down -v` if needed)

2. **User Registration:**
   - [ ] Register via frontend at http://localhost:8088
   - [ ] Enter: username `e2euser`, email `e2e@test.com`, password `testpass`
   - [ ] Expected: Registration successful

3. **Verify in Database:**
   - [ ] Connect to MySQL
   - [ ] Run: `SELECT * FROM user WHERE username = 'e2euser';`
   - [ ] Expected: User row exists

4. **Login via Frontend:**
   - [ ] Login with e2euser/testpass
   - [ ] Expected: Redirected to dashboard

5. **Accept Quest:**
   - [ ] Go to Quests page
   - [ ] Click "Accept Quest"
   - [ ] Expected: Quest appears in accepted list

6. **Verify in API:**
   - [ ] Via Swagger or curl, call `/api/quests`
   - [ ] Expected: Your accepted quest visible

7. **Verify in Database:**
   - [ ] Check MySQL quest_completion table
   - [ ] Expected: Quest completion record exists

8. **Complete Quest:**
   - [ ] In frontend, click "Complete Quest"
   - [ ] Expected: Status changes to completed, XP updated

9. **Verify Changes:**
   - [ ] Database shows quest_completion with completed status
   - [ ] User XP increased in database
   - [ ] Frontend shows updated XP

### Data Flow Verification

#### Flow: Frontend → Backend → Database
```
Frontend: Create Quest
  ↓
Backend API: POST /api/quests
  ↓
Database: INSERT into quest table
  ↓
Verify: SELECT * FROM quest WHERE title = 'New Quest';
```

#### Flow: Database → Backend → Frontend
```
Database: SELECT * FROM quests
  ↓
Backend API: GET /api/quests
  ↓
Frontend: Display list
  ↓
Browser DevTools: Check Network tab for API response
```

### Multi-User Testing
- [ ] Register user 1: `user1:pass1`
- [ ] Register user 2: `user2:pass2`
- [ ] Login as user1, create quest
- [ ] Login as user2
- [ ] Expected: Can't see user1's quest (if quest is user-specific)
- [ ] Create own quest
- [ ] Verify separate data isolation

---

## 🧪 ADVANCED TESTS

### Load Testing (Optional)
- [ ] Can handle 10 simultaneous API calls:
  ```bash
  for i in {1..10}; do
    curl http://localhost:8080/api/quests &
  done
  ```

### Security Tests
- [ ] JWT token invalid if modified manually (try changing one character)
- [ ] Cannot access admin endpoints as regular user
- [ ] Cannot access other user's data
- [ ] Passwords not stored in plain text (check database)
- [ ] Sensitive data not logged

---

## 📊 Final Verification

### All Layers Working Together
```
✓ Database stores data
✓ Backend API retrieves/modifies data
✓ Frontend displays data from backend
✓ Frontend changes reflected in backend
✓ Backend changes reflected in database
```

### Success Criteria
- [ ] All database tests pass
- [ ] All backend tests pass
- [ ] All frontend tests pass
- [ ] All integration tests pass
- [ ] No errors in any logs
- [ ] Performance acceptable (< 2 second response times)

### Sign-Off
- [ ] Date tested: ___________
- [ ] Tested by: ___________
- [ ] Environment: Docker Compose on Windows
- [ ] Result: ✓ **ALL TESTS PASSED** - Application is ready for use

---

## 📝 Notes & Observations

Use this section to record any issues found during testing:

```
Issue 1: ___________________________________________
Status: [ ] Fixed [ ] Documented [ ] Deferred
Date: ___________

Issue 2: ___________________________________________
Status: [ ] Fixed [ ] Documented [ ] Deferred
Date: ___________
```


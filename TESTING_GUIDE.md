# Testing Guide: Frontend, Backend & Database

Complete guide to test all layers of the Solo Leveling application.

---

## 🎯 Testing Overview

The application has 3 layers to test:
1. **Database Layer** - MySQL data persistence
2. **Backend Layer** - REST API with business logic
3. **Frontend Layer** - React UI and user interactions

```
┌─────────────┐
│  Frontend   │ (React @ localhost:8088)
└──────┬──────┘
       │ HTTP Calls
┌──────▼──────┐
│  Backend    │ (Spring Boot @ localhost:8080)
└──────┬──────┘
       │ JDBC/JPA
┌──────▼──────┐
│  Database   │ (MySQL @ localhost:3306)
└─────────────┘
```

---

## 📋 Prerequisite: Start All Services

```bash
# From project root
docker-compose up --build

# Or double-click RUN_BACKEND.bat (Windows)
```

Wait for all services to be healthy (should take ~30-45 seconds).

---

## 🗄️ LAYER 1: Database Testing

### 1.1 Direct Database Connection

**Connect to MySQL directly:**

```bash
# Using Docker MySQL client
docker exec -it solo-leveling-mysql mysql -u root -ppassword solo_leveling

# Or using local MySQL client (if installed)
mysql -h localhost -u root -ppassword solo_leveling
```

**View all tables:**
```sql
SHOW TABLES;
```

**Expected tables:**
- `achievement`
- `challenge`
- `notification`
- `quest`
- `quest_completion`
- `rank`
- `role`
- `skill`
- `skill_category`
- `user`
- `user_achievement`
- `user_challenge`
- `user_skill`

### 1.2 Test Database Schema

**Check users table structure:**
```sql
DESCRIBE user;
```

**View sample data:**
```sql
SELECT * FROM user LIMIT 5;
SELECT * FROM quest LIMIT 5;
SELECT * FROM skill LIMIT 5;
```

**Test Insert Operation:**
```sql
-- Insert a test user (if auto-seeded data doesn't exist)
INSERT INTO user (username, email, password, rank_id, created_at, updated_at)
VALUES ('testuser', 'test@example.com', 'hashed_password', 1, NOW(), NOW());

-- Verify insert
SELECT * FROM user WHERE username = 'testuser';
```

**Test Data Relationships:**
```sql
-- Check user with all related data
SELECT u.username, u.email, u.rank_id, COUNT(uc.id) as quest_count
FROM user u
LEFT JOIN quest_completion uc ON u.id = uc.user_id
GROUP BY u.id, u.username, u.email, u.rank_id;
```

### 1.3 Database Health Check

**Verify database is responding:**
```bash
# From any terminal with MySQL client
mysql -h localhost -u root -ppassword -e "SELECT 1;"

# Or via Docker
docker exec solo-leveling-mysql mysqladmin -u root -ppassword ping
```

**Expected output:** `mysqld is alive` or `1`

---

## 🔌 LAYER 2: Backend API Testing

### 2.1 Interactive Testing with Swagger UI (Easiest)

**Open in browser:**
```
http://localhost:8080/swagger-ui.html
```

**What you'll see:**
- All available endpoints
- Request/response schemas
- "Try it out" button to test directly

### 2.2 Step-by-Step API Testing (Swagger)

#### Step 1: Register a User
1. Open Swagger UI
2. Expand `POST /api/auth/register`
3. Click "Try it out"
4. Enter request body:
```json
{
  "username": "hero001",
  "email": "hero001@solo.com",
  "password": "password123"
}
```
5. Click "Execute"
6. **Expected:** Status 200/201 with user data

#### Step 2: Login
1. Expand `POST /api/auth/login`
2. Click "Try it out"
3. Enter:
```json
{
  "username": "hero001",
  "password": "password123"
}
```
4. Click "Execute"
5. **Expected:** Status 200 with JWT token
6. **Copy the token** (you'll need it for next tests)

#### Step 3: Authorize for Protected Endpoints
1. Scroll to top of Swagger UI
2. Click the green "Authorize" button
3. Paste your JWT token in the field: `Bearer <token_here>`
4. Click "Authorize"

#### Step 4: Get User Profile
1. Expand `GET /api/users`
2. Click "Try it out"
3. Click "Execute"
4. **Expected:** Status 200 with your user profile

#### Step 5: Get All Quests
1. Expand `GET /api/quests`
2. Click "Execute"
3. **Expected:** Status 200 with list of quests

### 2.3 Command-Line Testing (cURL)

**Option A: Without Authentication**

```bash
# Get all quests
curl -X GET http://localhost:8080/api/quests \
  -H "Content-Type: application/json"

# Get all skills
curl -X GET http://localhost:8080/api/skills \
  -H "Content-Type: application/json"
```

**Option B: With Authentication (Full Workflow)**

```bash
# 1. Register
curl -X POST http://localhost:8080/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "username": "testuser123",
    "email": "test@example.com",
    "password": "password123"
  }'

# 2. Login and capture token
TOKEN=$(curl -X POST http://localhost:8080/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "username": "testuser123",
    "password": "password123"
  }' | grep -o '"token":"[^"]*' | cut -d'"' -f4)

echo "Token: $TOKEN"

# 3. Use token for protected endpoints
curl -X GET http://localhost:8080/api/users \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json"

# 4. Get user profile
curl -X GET http://localhost:8080/api/users \
  -H "Authorization: Bearer $TOKEN"

# 5. Complete a quest
curl -X POST http://localhost:8080/api/quests/1/complete \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json"
```

### 2.4 Testing with Postman

**Setup:**
1. Download Postman: https://www.postman.com/downloads/
2. Create a new collection called "Solo Leveling"

**Create Requests:**

**Request 1: Register**
- Method: `POST`
- URL: `http://localhost:8080/api/auth/register`
- Body (JSON):
  ```json
  {
    "username": "postman_user",
    "email": "postman@test.com",
    "password": "password123"
  }
  ```

**Request 2: Login**
- Method: `POST`
- URL: `http://localhost:8080/api/auth/login`
- Body (JSON):
  ```json
  {
    "username": "postman_user",
    "password": "password123"
  }
  ```
- **After receiving response:** Copy the `token` value
- In Postman top-right, click "Environments" (or ⚙️)
- Create new environment: `Solo Leveling Dev`
- Add variable: `token` = `<paste_token_here>`

**Request 3: Get User Profile** (with token)
- Method: `GET`
- URL: `http://localhost:8080/api/users`
- Headers: Add `Authorization: Bearer {{token}}`
- Click Send

**Request 4: Get Quests**
- Method: `GET`
- URL: `http://localhost:8080/api/quests`
- Headers: Add `Authorization: Bearer {{token}}`

### 2.5 Endpoint Reference

#### Public Endpoints (No Auth Required)
```
POST   /api/auth/register      - Register new user
POST   /api/auth/login         - Login & get JWT token
GET    /api/quests             - List all quests
GET    /api/skills             - List all skills
GET    /api/challenges         - List all challenges
GET    /api/achievements       - List all achievements
```

#### Protected Endpoints (Require JWT Token)
```
GET    /api/users              - Get current user profile
PUT    /api/users              - Update user profile
POST   /api/users/stats/spend  - Update user stats

GET    /api/quests             - Get quests for current user
POST   /api/quests             - Create new quest
POST   /api/quests/{id}/complete - Mark quest as completed
DELETE /api/quests/{id}        - Delete quest

GET    /api/dashboard/analytics       - User analytics
GET    /api/dashboard/achievements    - User achievements
GET    /api/dashboard/skills         - User skills
GET    /api/dashboard/challenges     - User challenges
POST   /api/dashboard/skills/unlock  - Unlock new skill

GET    /api/admin/users       - List all users (ADMIN only)
GET    /api/admin/analytics   - System analytics (ADMIN only)
POST   /api/admin/achievements - Create achievement (ADMIN only)
POST   /api/admin/challenges   - Create challenge (ADMIN only)
```

### 2.6 Backend Test Checklist

- [ ] Backend starts without database connection errors
- [ ] Swagger UI loads at http://localhost:8080/swagger-ui.html
- [ ] Can register a new user
- [ ] Can login and receive JWT token
- [ ] Can access protected endpoints with valid token
- [ ] Cannot access protected endpoints without token (401 error)
- [ ] Can create quests
- [ ] Can complete quests
- [ ] Can view user profile
- [ ] Can update user profile
- [ ] Database entries are created when adding quests

---

## 🖥️ LAYER 3: Frontend Testing

### 3.1 Browser Testing (Manual)

**Open in browser:**
```
http://localhost:8088
```

### 3.2 Step-by-Step Frontend Testing

#### Test 1: Homepage & Navigation
- [ ] Page loads without errors
- [ ] Navigation menu is visible
- [ ] Can navigate to different pages (Dashboard, Quests, Skills, Challenges, Achievements)

#### Test 2: Authentication Flow
1. Click "Login" in navbar
2. Register new user with:
   - Username: `frontend_test`
   - Email: `frontend@test.com`
   - Password: `password123`
3. **Expected:** Successfully registered
4. Click "Login"
5. Enter credentials
6. **Expected:** Redirected to Dashboard
7. User name appears in navbar

#### Test 3: Dashboard Page
- [ ] Page loads
- [ ] Shows user statistics
- [ ] Displays current rank
- [ ] Shows recent achievements
- [ ] Shows available skills
- [ ] Shows active challenges

#### Test 4: Quests Page
- [ ] View all available quests
- [ ] Click "Accept Quest" - quest appears in accepted list
- [ ] Click "Complete Quest" - quest marked as complete
- [ ] Marks quest as completed
- [ ] Experience/rewards updated

#### Test 5: Skills Page
- [ ] View available skills
- [ ] Click to unlock new skills
- [ ] Page shows current skill level
- [ ] Can spend stat points on skills

#### Test 6: Challenges Page
- [ ] View active challenges
- [ ] View completed challenges
- [ ] See challenge progress

#### Test 7: Achievements Page
- [ ] View unlocked achievements
- [ ] View locked achievements
- [ ] Achievement descriptions display

#### Test 8: Profile Management
- [ ] Click user profile icon/menu
- [ ] View profile details
- [ ] Can edit profile information
- [ ] Changes save correctly

### 3.3 Browser Developer Tools

**Open Browser DevTools:**
- Press `F12` or `Ctrl+Shift+I`

**Check Console (Console Tab):**
- Look for any red errors
- Check network requests are successful (green status codes)

**Check Network Tab:**
1. Open Network tab
2. Reload page
3. Look for API calls to `localhost:8080`
4. Click on API calls to see:
   - Request method (GET, POST, etc.)
   - Response status (200 = success)
   - Response data
5. **Expected:** All API calls return status 2xx

**Monitor Performance:**
- Open Lighthouse tab
- Click "Generate report"
- Check Performance, Accessibility, Best Practices scores

### 3.4 Frontend Test Checklist

- [ ] App loads without crashes
- [ ] Can register and login
- [ ] Dashboard displays user data
- [ ] Can navigate all pages
- [ ] API calls show in Network tab with 200+ status
- [ ] No red errors in Console
- [ ] UI is responsive (test at different screen sizes)
- [ ] Forms validate input
- [ ] Error messages display on failures
- [ ] Can logout and re-login

---

## 🔗 INTEGRATION TESTING

### 3.1 Full User Flow Test

**Complete workflow:**

1. **Start fresh:**
   ```bash
   docker-compose down -v
   docker-compose up --build
   ```

2. **Open frontend:** http://localhost:8088

3. **Test Flow:**
   - Register new account
   - Login with credentials
   - Navigate to Quests
   - Accept a quest
   - Complete the quest
   - Check dashboard to verify XP/rewards
   - View achievements
   - Check profile

4. **Verify data in database:**
   ```bash
   docker exec -it solo-leveling-mysql mysql -u root -ppassword solo_leveling -e "
   SELECT u.username, u.email, COUNT(qc.id) as completed_quests 
   FROM user u 
   LEFT JOIN quest_completion qc ON u.id = qc.user_id 
   GROUP BY u.id;
   "
   ```

### 3.2 API-to-Database Verification

**Complete a workflow via API and verify in database:**

```bash
# 1. Get token (using your stored token or get new one)
curl -X POST http://localhost:8080/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username": "testuser", "password": "password123"}' \
  -s | grep -o '"token":"[^"]*' | cut -d'"' -f4

# 2. Complete quest via API
curl -X POST http://localhost:8080/api/quests/1/complete \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json"

# 3. Check database directly
docker exec -it solo-leveling-mysql mysql -u root -ppassword solo_leveling -e \
  "SELECT * FROM quest_completion WHERE user_id = 1;"
```

**Expected:** Quest completion record appears in database

---

## 🧪 Automated Testing

### 4.1 Run Backend Unit Tests

```bash
cd backend
mvn clean test
```

### 4.2 Run Backend Tests with Coverage

```bash
cd backend
mvn clean test jacoco:report
# Open: target/site/jacoco/index.html
```

### 4.3 Build and Test All

```bash
cd backend
mvn clean verify
```

---

## 🚨 Error Troubleshooting

### Backend Returns 401 Unauthorized

**Problem:** API endpoints return 401 even with token

**Check:**
```bash
# Verify token format in headers
# Should be: Authorization: Bearer <token>
# NOT: Authorization: <token>

# Or test with Swagger UI (it handles token automatically)
```

### Database Connection Failed

**Problem:** Backend can't connect to MySQL

**Check:**
```bash
# Verify MySQL container is running
docker ps

# If not running, start it
docker-compose up mysql

# Check logs
docker logs solo-leveling-mysql
```

### Frontend Can't Connect to Backend

**Problem:** Frontend shows network errors, can't login

**Check:**
```bash
# Verify backend is running
curl http://localhost:8080/swagger-ui.html

# Check browser console (F12) for CORS errors
# Verify CORS configuration in application.yml
```

### Port Already in Use

**Problem:** Docker can't start because port 8080 is in use

**Solution:**
```bash
# Find process using port
netstat -ano | findstr :8080

# Kill process
taskkill /PID <PID> /F

# Or change port in docker-compose.yml or application.yml
```

---

## 📊 Test Scenarios

### Scenario 1: User Registration & Login
1. Register with new username
2. Verify user created in database
3. Login with credentials
4. Verify JWT token received
5. Access protected endpoint with token

### Scenario 2: Quest Management
1. Login as user
2. Get list of available quests
3. Accept a quest
4. Verify quest appears in user's quest list
5. Complete the quest
6. Verify quest marked as completed
7. Check database for quest_completion record

### Scenario 3: Skill Progression
1. Login as user
2. View available skills
3. Unlock a new skill
4. Verify skill appears in user skills
5. Spend points on skill
6. Check updated stats in database

### Scenario 4: Admin Functions
1. Register/login as admin user
2. Access admin endpoints
3. Create new achievement
4. Verify achievement in database
5. Check non-admin users can't access admin endpoints

---

## ✅ Testing Checklist

### Database Layer
- [ ] MySQL is running and accessible
- [ ] All tables created correctly
- [ ] Can perform CRUD operations
- [ ] Relationships/foreign keys work
- [ ] Data persists after restart

### Backend Layer  
- [ ] Starts without errors
- [ ] Swagger UI loads
- [ ] Can register user
- [ ] Can login and get token
- [ ] Protected endpoints work with token
- [ ] Protected endpoints reject without token
- [ ] All CRUD operations work
- [ ] Error handling returns proper status codes

### Frontend Layer
- [ ] Loads without crashes
- [ ] Can register/login
- [ ] All pages accessible
- [ ] API calls successful (Network tab)
- [ ] No console errors
- [ ] User data displays correctly
- [ ] Forms work properly
- [ ] Logout works

### Integration
- [ ] Full user flow works end-to-end
- [ ] Data flows correctly: Frontend → Backend → Database
- [ ] Changes in database visible in frontend
- [ ] API results match database state

---

## 🎓 Quick Command Reference

```bash
# Start everything
docker-compose up --build

# Stop everything
docker-compose down

# Restart cleanly (remove data)
docker-compose down -v
docker-compose up --build

# View logs
docker-compose logs -f

# Connect to MySQL
docker exec -it solo-leveling-mysql mysql -u root -ppassword solo_leveling

# Run backend tests
cd backend && mvn clean test

# Backend Swagger UI
http://localhost:8080/swagger-ui.html

# Frontend App
http://localhost:8088
```

---

## 📞 Need Help?

Check the backend logs:
```bash
docker-compose logs api
```

Check MySQL logs:
```bash
docker-compose logs mysql
```

Check browser console (F12 → Console tab) for frontend errors.


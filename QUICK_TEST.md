# Quick Testing Guide (1-Page Reference)

## 🚀 Setup (Do This First)

```bash
# Navigate to project root
cd c:\Users\ELCOT\Documents\SoloLeveling

# Start all services (MySQL + Backend + Frontend)
docker-compose up --build

# Wait ~30 seconds until all services are healthy
```

---

## ✅ Quick Test (5 Minutes)

### 1. Test Backend API (Swagger UI)
- Open: http://localhost:8080/swagger-ui.html
- Should see list of all endpoints ✓

### 2. Register User (via Swagger)
1. Find `POST /api/auth/register`
2. Click "Try it out"
3. Enter:
   ```json
   {
     "username": "testuser",
     "email": "test@test.com",
     "password": "pass123"
   }
   ```
4. Click "Execute"
5. Should see Status 200-201 ✓

### 3. Login (via Swagger)
1. Find `POST /api/auth/login`
2. Click "Try it out"
3. Enter same username/password
4. Click "Execute"
5. Copy the `token` from response ✓

### 4. Authorize Swagger
1. Click green "Authorize" button at top
2. Paste: `Bearer <your_token>`
3. Click "Authorize" ✓

### 5. Test Protected Endpoint
1. Find `GET /api/users`
2. Click "Try it out"
3. Click "Execute"
4. Should see your user profile ✓

### 6. Test Frontend
- Open: http://localhost:8088
- Should see login page ✓
- Login with username/password from step 2
- Should see dashboard ✓

### 7. Test Database
```bash
# Open new terminal
docker exec -it solo-leveling-mysql mysql -u root -ppassword solo_leveling

# In MySQL prompt:
SELECT * FROM user LIMIT 5;

# Should see your test user ✓
```

---

## 📋 Testing Checklist

**Backend:**
- [ ] Swagger UI loads
- [ ] Can register user
- [ ] Can login & get token
- [ ] Can call protected endpoints with token
- [ ] Returns 401 without token

**Frontend:**
- [ ] Login page appears
- [ ] Can register
- [ ] Can login
- [ ] Dashboard loads
- [ ] Can navigate pages
- [ ] No errors in browser console (F12)

**Database:**
- [ ] Can connect to MySQL
- [ ] User data exists
- [ ] Data persists after actions

---

## 🔗 Key URLs

| Service | URL |
|---------|-----|
| Backend API | http://localhost:8080 |
| API Docs (Swagger) | http://localhost:8080/swagger-ui.html |
| Frontend | http://localhost:8088 |
| MySQL | localhost:3306 |

---

## 🐛 Credentials

- **Database:** root:password
- **Database Name:** solo_leveling
- **Test User:** testuser:pass123 (after registration)

---

## 🛠️ Common Commands

```bash
# View running containers
docker ps

# View logs (replace 'api' with 'mysql' or 'web' for others)
docker logs -f solo-leveling-api

# Stop all
docker-compose down

# Restart (keeps data)
docker-compose restart

# Full restart (removes all data)
docker-compose down -v && docker-compose up --build

# Connect to MySQL
docker exec -it solo-leveling-mysql mysql -u root -ppassword solo_leveling
```

---

## ❌ Quick Troubleshooting

| Issue | Solution |
|-------|----------|
| "Cannot connect" | Run `docker-compose up` first |
| "Port in use" | `netstat -ano \| findstr :8080` then kill process |
| "401 Unauthorized" | Make sure token is: `Bearer <token>` |
| "No connection to MySQL" | Check `docker ps` - should see mysql container running |
| "Frontend can't reach API" | Check browser console (F12) for CORS errors |

---

## 📚 Detailed Guides

- **TESTING_GUIDE.md** - Full testing documentation with all scenarios
- **QUICK_REFERENCE.md** - Backend quick reference
- **HOW_TO_RUN_BACKEND.md** - Complete setup guide


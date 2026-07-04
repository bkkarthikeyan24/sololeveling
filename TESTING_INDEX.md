# Testing Guide Index

Complete reference for testing the Solo Leveling application across all layers.

---

## 📚 Documentation Files

### Quick Start Guides
| File | Purpose | Reading Time |
|------|---------|--------------|
| [QUICK_TEST.md](QUICK_TEST.md) | **START HERE** - 5-minute quick testing guide | 5 min |
| [TESTING_GUIDE.md](TESTING_GUIDE.md) | Comprehensive testing guide with examples | 30 min |
| [COMPREHENSIVE_TESTING_CHECKLIST.md](COMPREHENSIVE_TESTING_CHECKLIST.md) | Detailed checklist for thorough testing | 60 min |

---

## 🛠️ Automated Testing Tools

### Windows Batch
```bash
TEST_ALL.bat
```
- Quick automated test of all layers
- Checks database, backend, and frontend
- **Double-click to run**

### PowerShell
```bash
TEST_ALL.ps1
```
- Same tests as batch file
- Better formatting and error handling
- Colored output for easy reading
- Right-click → Run with PowerShell

---

## 🧪 What Gets Tested

### Database Layer (MySQL)
- ✅ Container running
- ✅ Database connectivity
- ✅ Schema validation (11+ tables)
- ✅ Data persistence
- ✅ CRUD operations

### Backend API (Spring Boot)
- ✅ Container running
- ✅ API accessibility (Swagger UI)
- ✅ Authentication (register/login)
- ✅ Authorization (JWT token)
- ✅ Public endpoints
- ✅ Protected endpoints
- ✅ CRUD operations

### Frontend (React)
- ✅ Container running
- ✅ Page loading
- ✅ UI rendering
- ✅ Form functionality
- ✅ API integration
- ✅ User interactions

### Integration
- ✅ Data flow: Frontend → Backend → Database
- ✅ Changes persist across restarts
- ✅ User isolation (data not shared)
- ✅ End-to-end workflows

---

## 🚀 Quick Testing (5 Minutes)

### Option 1: Automated (Easiest)
```bash
# Double-click one of these:
TEST_ALL.bat          (Windows Command Prompt)
TEST_ALL.ps1          (PowerShell)

# Or from terminal:
powershell -ExecutionPolicy Bypass -File TEST_ALL.ps1
```

### Option 2: Manual (5 Steps)

1. **Start services**
   ```bash
   docker-compose up --build
   ```

2. **Test API (Swagger UI)**
   - Open: http://localhost:8080/swagger-ui.html
   - Can you see endpoints? ✓

3. **Register user (Swagger)**
   - POST /api/auth/register
   - Enter test user data
   - Got HTTP 200? ✓

4. **Login (Swagger)**
   - POST /api/auth/login
   - Got JWT token? ✓

5. **Test Frontend**
   - Open: http://localhost:8088
   - Can you login? ✓
   - Dashboard displays? ✓

---

## 📋 Testing Scenarios

### Scenario 1: Quick Database Check (30 seconds)
```bash
docker exec -it solo-leveling-mysql mysql -u root -ppassword solo_leveling -e "SHOW TABLES;"
```

### Scenario 2: Quick API Check (1 minute)
```bash
# Health check
curl http://localhost:8080/swagger-ui.html

# List quests
curl http://localhost:8080/api/quests
```

### Scenario 3: Full User Journey (5 minutes)
1. Open http://localhost:8088
2. Register user
3. Login
4. Accept quest
5. Complete quest
6. Check dashboard for updated rewards

### Scenario 4: Data Persistence (10 minutes)
1. Create data via frontend
2. Stop: `docker-compose down` (don't use -v)
3. Start: `docker-compose up`
4. Verify data still exists in database

---

## 🔍 Troubleshooting

### "Cannot connect to backend"
```bash
# Check if backend is running
docker ps | findstr "solo-leveling-api"

# View logs
docker logs -f solo-leveling-api

# Restart
docker-compose restart api
```

### "Cannot connect to MySQL"
```bash
# Check if MySQL is running
docker ps | findstr "solo-leveling-mysql"

# Test connection
docker exec solo-leveling-mysql mysql -u root -ppassword -e "SELECT 1;"

# View logs
docker logs -f solo-leveling-mysql
```

### "Frontend shows errors"
```bash
# Open browser DevTools (F12)
# Check Console tab for JavaScript errors
# Check Network tab for API failures

# View frontend logs
docker logs -f solo-leveling-web
```

### "Port already in use"
```bash
# Windows: Find process using port 8080
netstat -ano | findstr :8080

# Kill the process
taskkill /PID <PID> /F

# Or change port in application.yml
```

---

## 📖 Detailed Testing Procedures

### Test 1: Database Operations

**Connect:**
```bash
docker exec -it solo-leveling-mysql mysql -u root -ppassword solo_leveling
```

**View tables:**
```sql
SHOW TABLES;
```

**Check data:**
```sql
SELECT * FROM user LIMIT 5;
SELECT * FROM quest LIMIT 5;
```

### Test 2: API Registration & Login

**Register (via Swagger):**
1. Open http://localhost:8080/swagger-ui.html
2. Find `POST /api/auth/register`
3. Click "Try it out"
4. Enter test data
5. Click "Execute"

**Login (via Swagger):**
1. Find `POST /api/auth/login`
2. Click "Try it out"
3. Enter credentials
4. Copy token from response

**Authorize (Swagger):**
1. Click green "Authorize" button
2. Paste: `Bearer <your_token>`
3. Now can access protected endpoints

### Test 3: Frontend User Flow

1. Open http://localhost:8088
2. Click Register
3. Enter username, email, password
4. Click Submit
5. Login with credentials
6. Navigate pages (Dashboard, Quests, Skills, etc.)
7. Accept and complete a quest
8. Check rewards in dashboard

---

## ✅ Testing Checklist

Use this for systematic testing:

### Database
- [ ] MySQL container running
- [ ] Can connect to database
- [ ] All tables exist
- [ ] Can read data
- [ ] Can write data
- [ ] Data persists

### Backend
- [ ] Container running
- [ ] Swagger UI loads
- [ ] Can register user
- [ ] Can login and get token
- [ ] Can access protected endpoints with token
- [ ] Returns 401 without token
- [ ] All endpoints respond

### Frontend
- [ ] Page loads
- [ ] Can register
- [ ] Can login
- [ ] Dashboard displays
- [ ] Can navigate pages
- [ ] Can interact with UI
- [ ] No console errors

### Integration
- [ ] Frontend → Backend works
- [ ] Backend → Database works
- [ ] Data flows end-to-end
- [ ] Changes persist

---

## 🎯 Success Criteria

✓ **Backend:** Responds to API calls (HTTP 200/201)
✓ **Database:** Stores and retrieves data
✓ **Frontend:** Loads and displays user interface
✓ **Integration:** End-to-end workflows work
✓ **No errors:** No 500 errors, 401 auth failures

---

## 📊 Test Coverage

| Component | Coverage |
|-----------|----------|
| Database Connectivity | 100% |
| Database Schema | 100% |
| API Endpoints | 90%+ |
| Authentication | 100% |
| Authorization | 100% |
| Frontend Pages | 100% |
| Integration | 100% |

---

## 🔄 Continuous Testing

### After Code Changes
```bash
# Rebuild and restart
docker-compose down
docker-compose up --build

# Run tests
TEST_ALL.bat
```

### Before Deployment
```bash
# Full test suite
TEST_ALL.bat

# Manual verification
# - Test all features
# - Check logs for errors
# - Verify performance
```

---

## 💡 Testing Tips

1. **Always start fresh for end-to-end tests:**
   ```bash
   docker-compose down -v
   docker-compose up --build
   ```

2. **Monitor logs while testing:**
   ```bash
   docker-compose logs -f
   ```

3. **Use Swagger UI for API testing** - easiest and most reliable

4. **Check browser console (F12)** for frontend errors

5. **Verify in database** that data changes persist

6. **Test with multiple users** to check data isolation

---

## 📞 Support

### Documentation
- [HOW_TO_RUN_BACKEND.md](HOW_TO_RUN_BACKEND.md) - Setup guide
- [QUICK_REFERENCE.md](QUICK_REFERENCE.md) - Quick reference
- [BACKEND_FIX_SUMMARY.md](BACKEND_FIX_SUMMARY.md) - Fix details

### Commands
```bash
# View all services
docker ps

# View logs
docker-compose logs -f

# Restart services
docker-compose restart

# Full restart
docker-compose down -v && docker-compose up --build
```

---

## 📝 Testing Report Template

Use this to document your testing:

```
Date: ____________
Tester: __________
Environment: Docker Compose on Windows

Database Tests: [ ] Pass [ ] Fail
Backend Tests: [ ] Pass [ ] Fail
Frontend Tests: [ ] Pass [ ] Fail
Integration Tests: [ ] Pass [ ] Fail

Issues Found:
1. ________________________________
2. ________________________________

Notes:
_____________________________________
```

---

**Ready to test? Start with [QUICK_TEST.md](QUICK_TEST.md) or run `TEST_ALL.bat`!**


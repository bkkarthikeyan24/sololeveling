# How to Run the Solo Leveling Backend

## Overview
The Solo Leveling API is a Spring Boot 3.3.5 application that runs on **Java 21+** and requires a MySQL 8.4 database.

---

## ⚡ Quick Start (Recommended: Docker Compose)

The easiest way to run the entire stack (MySQL + Backend + Frontend) is using Docker Compose.

### Prerequisites
- Docker Desktop installed and running
- Docker Compose (usually included with Docker Desktop)

### Steps

1. **Navigate to the project root:**
   ```bash
   cd c:\Users\ELCOT\Documents\SoloLeveling
   ```

2. **Start all services:**
   ```bash
   docker-compose up --build
   ```

3. **Access the services:**
   - Backend API: http://localhost:8080
   - Swagger UI (API Docs): http://localhost:8080/swagger-ui.html
   - Frontend: http://localhost:8088

4. **Stop all services:**
   ```bash
   docker-compose down
   ```

   To also remove the database volume:
   ```bash
   docker-compose down -v
   ```

---

## 🏃 Local Development Setup (Without Docker)

If you prefer to run the backend locally, you need to set up MySQL separately.

### Prerequisites
- Java 21+ installed (currently set to Java 25 LTS)
- Maven 3.9+ installed
- MySQL 8.4+ running locally

### Steps

1. **Start MySQL Database Locally**

   **Option A: Using Docker (MySQL only)**
   ```bash
   docker run -d --name solo-leveling-mysql \
     -e MYSQL_DATABASE=solo_leveling \
     -e MYSQL_ROOT_PASSWORD=password \
     -p 3306:3306 \
     mysql:8.4
   ```

   **Option B: Using existing MySQL installation**
   - Ensure MySQL is running
   - Create database:
     ```sql
     CREATE DATABASE IF NOT EXISTS solo_leveling;
     ```
   - Default credentials: `root:password` (configure in `application.yml` if different)

2. **Navigate to backend directory:**
   ```bash
   cd backend
   ```

3. **Build the project:**
   ```bash
   mvn clean package -DskipTests
   ```

4. **Run the application:**
   ```bash
   mvn spring-boot:run
   ```

   **Alternative: Run the JAR directly**
   ```bash
   java -jar target/solo-leveling-api-1.0.0.jar
   ```

5. **Verify it's running:**
   - API should be accessible at http://localhost:8080
   - Swagger UI at http://localhost:8080/swagger-ui.html

---

## 🔧 Environment Configuration

### Default Configuration
The backend uses default values from `application.yml`:
- **Database URL:** `jdbc:mysql://localhost:3306/solo_leveling`
- **DB Username:** `root`
- **DB Password:** `password`
- **JWT Secret:** `change-this-development-secret-change-this-development-secret`
- **CORS Origins:** `http://localhost:5173` (frontend dev server)

### Custom Environment Variables
You can override defaults by setting environment variables:

```bash
# Windows CMD
set DB_URL=jdbc:mysql://yourhost:3306/yourdb
set DB_USERNAME=yourusername
set DB_PASSWORD=yourpassword
set JWT_SECRET=your-long-secret-key
set CORS_ALLOWED_ORIGINS=http://yourfrontend:port
mvn spring-boot:run
```

```bash
# PowerShell
$env:DB_URL="jdbc:mysql://yourhost:3306/yourdb"
$env:DB_USERNAME="yourusername"
$env:DB_PASSWORD="yourpassword"
$env:JWT_SECRET="your-long-secret-key"
$env:CORS_ALLOWED_ORIGINS="http://yourfrontend:port"
mvn spring-boot:run
```

```bash
# Linux/macOS
export DB_URL=jdbc:mysql://yourhost:3306/yourdb
export DB_USERNAME=yourusername
export DB_PASSWORD=yourpassword
export JWT_SECRET=your-long-secret-key
export CORS_ALLOWED_ORIGINS=http://yourfrontend:port
mvn spring-boot:run
```

---

## 📊 API Documentation

Once the backend is running, visit the **Swagger UI** for interactive API documentation:
```
http://localhost:8080/swagger-ui.html
```

### Key Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/auth/register` | POST | User registration |
| `/api/auth/login` | POST | User login (returns JWT token) |
| `/api/users` | GET | Get current user profile |
| `/api/quests` | GET | List all quests |
| `/api/skills` | GET | List all skills |
| `/api/challenges` | GET | List all challenges |
| `/api/achievements` | GET | List all achievements |

---

## 🛠️ Troubleshooting

### Problem: "Communications link failure"
**Cause:** MySQL is not running

**Solution:**
- Ensure MySQL is running (via Docker or local installation)
- Check MySQL is accessible at `localhost:3306`
- Verify credentials in `application.yml` are correct

### Problem: "Port 8080 already in use"
**Cause:** Another application is using port 8080

**Solution:**
```bash
# Windows: Find process using port 8080
netstat -ano | findstr :8080

# Change the port in application.yml
server:
  port: 8081
```

### Problem: "Java version not compatible"
**Current Java Version:** 25 LTS
**Minimum Required:** Java 21 LTS

**Solution:**
- Verify Java version: `java -version`
- Update `<java.version>` in `pom.xml` if needed
- Install Java 21 or later: https://www.oracle.com/java/technologies/downloads/

### Problem: Maven compilation errors
**Solution:**
```bash
# Clean and rebuild
mvn clean compile
mvn clean test-compile  # Verify both main and test code

# If issues persist, update Maven
mvn -version  # Should be 3.9.0 or later
```

---

## 📦 Building for Production

### Create a production JAR
```bash
cd backend
mvn clean package -DskipTests
```

### Create Docker image manually
```bash
cd backend
docker build -t solo-leveling-api:latest .
```

### Run with production environment variables
```bash
docker run -d \
  -e DB_URL=jdbc:mysql://your-production-db:3306/solo_leveling \
  -e DB_USERNAME=produser \
  -e DB_PASSWORD=prodpassword \
  -e JWT_SECRET=your-very-long-production-secret \
  -e CORS_ALLOWED_ORIGINS=https://yourfrontend.com \
  -p 8080:8080 \
  solo-leveling-api:latest
```

---

## 📝 Development Tips

### Enable Debug Logging
Add to `application.yml`:
```yaml
logging:
  level:
    com.sololeveling: DEBUG
    org.springframework.security: DEBUG
```

### Clear database and restart
```bash
docker-compose down -v
docker-compose up --build
```

### Run tests
```bash
cd backend
mvn clean test
```

### Access H2 in-memory database console (if enabled)
Would be available at `http://localhost:8080/h2-console` (not enabled by default)

---

## 🔐 Security Notes

⚠️ **Development Only:** The default credentials and JWT secret are for development only.

**For Production:**
- Change JWT secret to a long, random string
- Use a strong database password
- Use HTTPS/TLS for all communications
- Run behind a reverse proxy (nginx/Apache)
- Implement rate limiting
- Use environment-specific properties

---

## 📚 Additional Resources

- **Spring Boot Docs:** https://spring.io/projects/spring-boot
- **Spring Data JPA:** https://spring.io/projects/spring-data-jpa
- **Spring Security:** https://spring.io/projects/spring-security
- **OpenAPI/Swagger:** https://springdoc.org/

---

## ✅ Verification Checklist

- [ ] Java 21+ installed
- [ ] MySQL 8.4+ accessible
- [ ] Backend compiles: `mvn clean compile`
- [ ] Backend tests pass: `mvn clean test`
- [ ] Backend starts: `mvn spring-boot:run`
- [ ] Swagger UI accessible: http://localhost:8080/swagger-ui.html
- [ ] Can make test API call: `curl http://localhost:8080/swagger-ui.html`


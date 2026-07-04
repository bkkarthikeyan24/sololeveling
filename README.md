# Solo Leveling

A full-stack real-life RPG progression platform for personal growth. Users complete daily quests, earn XP, level up, build stats, unlock skill nodes, maintain streaks, clear boss challenges, and track analytics.

This project is original and uses only the progression concept. It does not include copyrighted characters, storylines, or images.

## Stack

- Frontend: React, TypeScript, Vite, Tailwind CSS, React Router, Context API, Recharts
- Backend: Java Spring Boot, Spring Security, Spring Data JPA, JWT, Swagger
- Database: MySQL
- Architecture: REST API with entity, repository, service, controller, DTO, validation, and global exception handling layers

## Project Structure

```text
backend/
  src/main/java/com/sololeveling/
    config/
    domain/
    repository/
    security/
    service/
    web/
frontend/
  src/
    components/
    context/
    pages/
    services/
    types/
docs/
  api.md
  sample-data.sql
  schema.sql
```

## Run Locally

1. Create a MySQL database:

```sql
CREATE DATABASE solo_leveling;
```

2. Start the backend:

```bash
cd backend
mvn spring-boot:run
```

Environment variables:

```bash
DB_URL=jdbc:mysql://localhost:3306/solo_leveling?createDatabaseIfNotExist=true&useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=UTC
DB_USERNAME=root
DB_PASSWORD=password
JWT_SECRET=replace-with-a-long-production-secret
CORS_ALLOWED_ORIGINS=http://localhost:5173
```

3. Start the frontend:

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173`.

## Deployment

- Build backend with `mvn clean package` and deploy the generated jar.
- Build frontend with `npm run build` and serve `frontend/dist` through Nginx, a CDN, or a static host.
- Use a managed MySQL database.
- Set a strong `JWT_SECRET`.
- Set `spring.jpa.hibernate.ddl-auto=validate` in production after migrations are introduced.
- Restrict `CORS_ALLOWED_ORIGINS` to the production frontend domain.
- Put the API behind HTTPS.

Docker Compose is included for an end-to-end containerized run:

```bash
docker compose up --build
```

Frontend: `http://localhost:8088`

API: `http://localhost:8080`

## Swagger

After the backend starts, API docs are available at:

`http://localhost:8080/swagger-ui.html`

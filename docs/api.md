# REST API Endpoints

Base URL: `http://localhost:8080`

Public:
- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /swagger-ui.html`

Authenticated:
- `GET /api/profile`
- `PUT /api/profile`
- `POST /api/profile/stats/spend`
- `GET /api/quests`
- `POST /api/quests`
- `POST /api/quests/{id}/complete`
- `DELETE /api/quests/{id}`
- `GET /api/analytics`
- `GET /api/achievements`
- `GET /api/skills`
- `POST /api/skills/unlock`
- `GET /api/challenges`
- `GET /api/notifications`

Admin:
- `GET /api/admin/users`
- `GET /api/admin/analytics`
- `POST /api/admin/achievements`
- `POST /api/admin/challenges`

Authentication uses `Authorization: Bearer <jwt>`.

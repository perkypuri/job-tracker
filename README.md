# Job Application Tracker

A full-stack MERN application for tracking job applications: the company, role, status, date applied and notes for each one, with live counts showing where every application stands.

## Problem

During placement season it is easy to lose track of where you have applied, which applications moved to interviews, and which ones are still waiting. A spreadsheet works, but it is clumsy to filter and update. This app gives one place to log applications, change their status in a click, and see the overall picture at a glance.

## Features

- Add, edit and delete job applications
- Change an application's status directly from the list (Applied → Interview → Offer / Rejected)
- Filter applications by status
- Live stats bar: total count and count per status
- Validation on both the client and the server, with clear error messages
- Clear error states: a load error with a Retry button when the server is unreachable, and a banner when an action fails
- One-command setup with Docker Compose

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React, Vite 5, plain CSS |
| Backend | Node.js 20, Express 5 |
| Database | MongoDB, Mongoose 8 |
| Tooling | Docker, Docker Compose, Nginx, Postman, Git |
| AI tool | Code0 (CodeZero) VS Code extension, with GitHub Copilot as the AI provider |

## Architecture

```mermaid
flowchart LR
    UI["React frontend (Vite)"] -->|"fetch / JSON"| API["Express API"]
    API --> Routes --> Controllers --> Model["Mongoose model"] --> DB[("MongoDB")]
    Controllers -->|"errors via next(err)"| EH["Error handler middleware"]
```

The backend follows a layered structure, where each layer has one job:

- **`server.js`** loads environment variables, connects to MongoDB, and starts the server only after the connection succeeds.
- **`src/app.js`** builds the Express app: CORS, JSON parsing, routes, and the error handlers. It is kept separate from `server.js` so the app can be tested without starting a real server.
- **`routes/`** maps URLs and HTTP methods to controller functions.
- **`controllers/`** holds the request logic: checks the body, keeps only allowed fields, calls the model, and sends the response.
- **`models/`** defines the data shape and validation rules with a Mongoose schema.
- **`middleware/errorHandler.js`** turns every error into a consistent JSON response with the right status code.

On the frontend, `src/api/applications.js` holds every backend call in one place, so the components never use `fetch` directly. `App.jsx` holds the state and passes data and handlers down to the components.

Dependency graph of the backend, generated with Code0's Graph view:

![Backend module graph](docs/screenshots/code0-task3-graph.png)

## Project Structure

```
job-tracker/
├── client/                      # React frontend
│   ├── src/
│   │   ├── api/applications.js  # all API calls
│   │   ├── components/          # ApplicationForm, ApplicationList, FilterBar, StatsBar
│   │   ├── constants.js         # status list
│   │   ├── App.jsx              # state and layout
│   │   └── App.css
│   ├── Dockerfile               # builds the app, serves it with Nginx
│   └── .env.example
├── server/                      # Express backend
│   ├── src/
│   │   ├── config/db.js         # MongoDB connection
│   │   ├── models/Application.js
│   │   ├── controllers/applicationController.js
│   │   ├── routes/applicationRoutes.js
│   │   ├── middleware/errorHandler.js
│   │   └── app.js               # Express app setup
│   ├── server.js                # entry point
│   ├── Dockerfile
│   └── .env.example
├── docs/
│   ├── code0-log.md             # detailed Code0 usage log
│   ├── job-tracker.postman_collection.json
│   └── screenshots/
└── docker-compose.yml
```

## API Endpoints

Base URL: `http://localhost:5000/api/applications`

| Method | Endpoint | Description |
|---|---|---|
| GET | `/` | List all applications, newest first. Optional `?status=Interview` filter |
| GET | `/stats` | Total count and count per status |
| GET | `/:id` | Get one application |
| POST | `/` | Create an application |
| PUT | `/:id` | Update an application |
| DELETE | `/:id` | Delete an application |
| GET | `/api/health` | Health check |

Example request body:

```json
{
  "company": "Frigga Cloud Labs",
  "role": "Full Stack Developer",
  "status": "Applied",
  "appliedDate": "2026-12-10",
  "notes": "MERN take-home task"
}
```

Only `company` and `role` are required. `status` defaults to `Applied` and `appliedDate` defaults to today.

### Validation and Error Handling

| Case | Response |
|---|---|
| Missing or empty `company` / `role` (including whitespace only) | 400 with the validation messages |
| `status` not one of Applied, Interview, Offer, Rejected | 400 |
| `appliedDate` in the future | 400 |
| Body missing, not JSON, or an array | 400 `Request body must be a JSON object` |
| Update with no valid fields | 400 `No valid fields to update` |
| Malformed ID (e.g. `/abc`) | 400 `Invalid _id` |
| Valid ID that doesn't exist | 404 `Application not found` |
| Unknown route | 404 `Route not found` |
| Unexpected error | 500 with a generic message (details are logged on the server only) |

Unknown fields such as `_id` or `createdAt` are stripped before saving, and update requests run the same schema validation as create requests (`runValidators: true`).

## Setup and Installation

### Prerequisites

- Node.js 20 or later
- MongoDB running locally on port 27017 (not needed for the Docker option)
- Git
- Docker Desktop (only for the Docker option)

### Option A: Run locally

1. Clone the repository:
   ```bash
   git clone https://github.com/perkypuri/job-tracker.git
   cd job-tracker
   ```

2. Start the backend:
   ```bash
   cd server
   npm install
   copy .env.example .env     # on macOS/Linux: cp .env.example .env
   npm run dev
   ```
   The API runs at `http://localhost:5000`.

3. Start the frontend (in a second terminal):
   ```bash
   cd client
   npm install
   copy .env.example .env     # on macOS/Linux: cp .env.example .env
   npm run dev
   ```

4. Open `http://localhost:5173`.

### Option B: Run with Docker

From the project root:

```bash
docker compose up --build
```

This starts three containers: MongoDB, the backend API, and the frontend served by Nginx.

- App: `http://localhost:3000`
- API: `http://localhost:5000/api`

To stop: `docker compose down` (add `-v` to also delete the database volume).

Docker setup details:

- MongoDB has a healthcheck, and the API only starts once the database is ready.
- Ports are bound to `127.0.0.1`, so the app is reachable only from your own machine.
- The backend container runs as the non-root `node` user.
- MongoDB is not exposed to the host, and its data is kept in a named volume.
- To point the frontend at a different API URL, set `VITE_API_URL` before building.

### Environment Variables

| File | Variable | Default |
|---|---|---|
| `server/.env` | `PORT` | `5000` |
| `server/.env` | `MONGO_URI` | `mongodb://127.0.0.1:27017/jobtracker` |
| `client/.env` | `VITE_API_URL` | `http://localhost:5000/api` |

## Testing

### API tests (Postman)

The Postman collection at `docs/job-tracker.postman_collection.json` contains the main API requests. Import it into Postman and send the requests with the backend running. Requests that use an `:id` need an `_id` from a create response pasted into the URL.

Cases covered include creating applications, validation errors, filtering, and invalid or non-existent IDs. During development I also tested future dates, invalid statuses on update, stats, unknown routes, and deleting an already-deleted application.

### Manual UI testing

- Add, edit (and cancel editing), and delete applications
- Change status from the list and check that the stats update
- Filter by each status
- Submit the form with empty required fields and with an empty date
- Stop the backend and refresh: the load error and Retry button appear
- Run the full workflow again in the Docker setup

## Screenshots

| | |
|---|---|
| Main view | ![Main view](docs/screenshots/ui-main.png) |
| Form validation | ![Validation](docs/screenshots/ui-validation.png) |
| Editing an application | ![Edit](docs/screenshots/ui-edit.png) |
| Filtering by status | ![Filter](docs/screenshots/ui-filter.png) |
| Server unreachable | ![Load error](docs/screenshots/ui-load-error.png) |
| Running in Docker | ![Docker](docs/screenshots/docker-running.png) |

## AI Development Experience (Code0)

I used the Code0 (CodeZero) VS Code extension throughout development, with GitHub Copilot as its AI provider. I mainly used it as a reviewer and debugging partner rather than a code generator: after writing each part, I asked Code0 to review it, and I always asked it to list its findings without applying changes. I then checked each suggestion against the code, tested it in Postman, the browser or Docker, and decided what to keep.

I accepted most suggestions but not all of them. I rejected some because they were redundant (for example, `minlength` on a field that `trim` + `required` already protects), out of scope (adding a user reference when the app has no login), or because they would cause a different problem (switching the date check to local time on the client only would cause false "future date" errors). I also tested Code0's suggestions instead of trusting them: its MongoDB healthcheck failed on the first Docker run, and I had to fix the timeout.

Code0's Graph view was also useful for checking that the backend layers depend on each other in the intended direction.

### Specific tasks where I used Code0

| # | Task | What Code0 did | What I verified and decided |
|---|---|---|---|
| 1 | Data model review | Suggested a future-date check, making `status` required, an index, and `runValidators` on updates | Kept 4 suggestions. Rejected `minlength` as redundant, since `trim` + `required` already rejects a whitespace-only company with a 400. Skipped the user reference since there is no auth |
| 2 | Debugging a 500 error | Traced the crash to `Object.entries(undefined)` (Express 5 leaves `req.body` undefined without a JSON body) and spotted the same gap in PUT | Chose its body-shape check over a simpler fallback (`body || {}`) because it gives a clearer error and also fixes the silent empty update. Tested both cases in Postman |
| 3 | Understanding the request flow | Explained the path from `server.js` to MongoDB and showed the module graph | Followed each step through my own files and confirmed the status codes in Postman |
| 4 | Frontend review | Found 4 issues: empty date, stale filter responses, misleading empty state on load failure, and UTC date handling | Fixed 3. Kept the UTC date on purpose and documented it as a limitation |
| 5 | Docker review | Flagged open ports, `.env` files entering images, a hardcoded API URL, and missing DB readiness | Applied all 4 (auth listed as a limitation). Fixed the healthcheck timeout after it failed on the first run, and also added a non-root user |

Full details, including screenshots of each interaction, are in [docs/code0-log.md](docs/code0-log.md).

## Bugs Found and Fixed

1. **500 error on POST without a JSON body.** Express 5 leaves `req.body` undefined, which crashed the field filter. Fixed by checking the body shape and returning 400.
2. **Empty updates silently succeeded.** A PUT with `{}` or only unknown fields returned 200 without changing anything. It now returns 400.
3. **Empty date could be submitted.** Clearing the date sent an empty value instead of using the default. The date is now required in the form.
4. **Stale filter results.** Clicking filters quickly could let an older response overwrite a newer one. A request counter now ignores outdated responses.
5. **Load failure looked like an empty account.** A failed load showed "No applications yet". It now shows a separate error with a Retry button.
6. **MongoDB marked unhealthy in Docker.** The healthcheck timed out before `mongosh` could start. Fixed with a longer timeout and a start period.

## Known Limitations

- **No authentication.** The app is single-user and meant for local use, which is why the Docker ports are bound to `127.0.0.1`. Exposing it publicly would need authentication and HTTPS first.
- **Dates are compared in UTC.** Between 00:00 and 05:30 IST, the current local date counts as a future date, so that day can't be selected until 05:30.
- **No automated tests yet.** The API is tested with the Postman collection and the UI is tested manually. The app is already split into `app.js` and `server.js` so Jest + Supertest tests can be added easily.
- **No pagination.** All applications load at once, which is fine at personal scale.
- **The API URL is fixed at build time.** Vite embeds `VITE_API_URL` into the frontend, so changing it requires a rebuild.

## Author

**Ramisetti Purna Chandrika**
GitHub: [perkypuri](https://github.com/perkypuri)

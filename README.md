# JobTrack

JobTrack is a MERN job-application tracker. Its React dashboard lets you create, view, search, filter, edit, and delete job applications. The Express API persists applications in MongoDB through Mongoose.

## Features

- Create, edit, and delete job applications.
- View application totals and counts by status.
- Search by company name and filter by application status.
- Track company, role, location, job type, experience, salary, applied date, status, job link, and notes.

## Stack

- **Frontend:** React 19, Vite 8, Axios
- **Backend:** Node.js, Express 5, Mongoose 9, dotenv
- **Database:** MongoDB (a MongoDB Atlas cluster can be used)

## Project structure

```text
backend/
  src/
    config/db.js
    controllers/jobController.js
    models/Job.js
    routes/jobRoutes.js
    server.js
  .env.example
  package.json
  package-lock.json
frontend/
  src/
    services/api.js
    App.jsx
    App.css
    index.css
    main.jsx
    assets/
  public/
  index.html
  vite.config.js
  package.json
  package-lock.json
```

## Prerequisites

- Node.js and npm, using a Node.js release supported by Vite 8.
- A MongoDB database. For Atlas, create a cluster and database user, allow your development machine in the network access list, and copy the cluster connection string.

## Setup and run

The frontend and backend are installed and run separately. Open two terminals from the project root.

### Backend

```powershell
cd backend
npm ci
Copy-Item .env.example .env
```

Edit `backend/.env` and replace the placeholders in `MONGODB_URI` with your MongoDB connection string. URL-encode any special characters in the database username or password. `PORT` is optional; when blank or unset, the server listens on port `5000`.

Start the API:

```powershell
npm run dev
```

The production start script is `npm start`.

### Frontend

In the second terminal:

```powershell
cd frontend
npm ci
npm run dev
```

Open the local URL printed by Vite. The frontend currently sends API requests to `http://localhost:5000/api`; if you change the backend port, update the API base URL in `frontend/src/services/api.js` as well.

## API

The API is mounted at `/api/jobs`. Requests and responses use JSON.

| Method | Path | Behavior |
| --- | --- | --- |
| `GET` | `/api/jobs` | List applications, newest first. Returns `success`, `count`, and `data`. |
| `POST` | `/api/jobs` | Create an application. Returns `201` with `success`, `message`, and `data`. |
| `GET` | `/api/jobs/:id` | Get one application. Returns `success` and `data`, or `404` if it does not exist. |
| `PUT` | `/api/jobs/:id` | Update an application and run schema validation. Returns `success`, `message`, and `data`, or `404` if it does not exist. |
| `DELETE` | `/api/jobs/:id` | Delete an application. Returns a success message, or `404` if it does not exist. |

`GET /` returns a plain-text backend welcome message.

### Validation and errors

`companyName` and `jobRole` are required and trimmed; whitespace-only values are rejected. `jobType` accepts `Full-time`, `Part-time`, `Internship`, or `Contract` and defaults to `Full-time`. `status` accepts `Applied`, `Interview`, `Selected`, or `Rejected` and defaults to `Applied`. `experience` defaults to `Fresher`, and `appliedDate` defaults to the current date. An optional `jobLink` must be a valid HTTP or HTTPS URL. Updates run the Mongoose schema validators.

Validation errors return HTTP `400` with `success: false`, a general `message`, and an `errors` array containing each invalid field and its message. Invalid MongoDB IDs return HTTP `400`. Requests for IDs that do not exist return HTTP `404`. Other job API errors return HTTP `500` with a generic message; unexpected server-side job API errors are logged without returning internal details. If `MONGODB_URI` is missing or the database connection fails, server startup fails.

## Checks

Run these from `frontend/`:

```bash
npm run lint
npm run build
```

The frontend also provides `npm run preview` to serve a production build locally. There is no automated test script defined in either package.

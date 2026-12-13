# JobTrack frontend

The JobTrack frontend is a React dashboard for adding, viewing, editing, and deleting job applications. It displays application totals, supports searching by company and filtering by status, and communicates with the backend API.

## Technologies

- React
- Vite
- JavaScript
- Axios
- CSS

## Folder structure

```text
frontend/
  index.html
  package.json
  vite.config.js
  public/
    favicon.svg
    icons.svg
  src/
    App.jsx
    App.css
    index.css
    main.jsx
    services/
      api.js
    assets/
      hero.png
      react.svg
      vite.svg
```

## Prerequisites

- Node.js and npm, with a Node.js version supported by Vite 8.
- The JobTrack backend running locally and configured to connect to MongoDB.

## Install and run locally

From the `frontend/` directory:

```bash
npm ci
npm run dev
```

Open the local address printed by Vite. The frontend calls the API at `http://localhost:5000/api`, as configured in `src/services/api.js`. Start and configure the backend before using application data.

## Build and lint

From the `frontend/` directory:

```bash
npm run build
npm run lint
```

For complete project setup, including backend and MongoDB configuration, see the project-root [`README.md`](../README.md).

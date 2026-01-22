# Mini E-commerce (React + Flask + MongoDB)

This workspace contains a minimal scaffold for an e-commerce site using a Flask backend and a React frontend.

## Backend (Flask)

Path: backend/

- `app.py` - Flask app using JSON-file storage with simple API endpoints (`/api/products`, `/api/auth/*`).
- `requirements.txt` - Python packages.
- `.env.example` - environment variables example (copy to `.env`).

Run backend (use virtualenv):

```bash
python -m venv venv
venv\Scripts\activate      # Windows
pip install -r backend/requirements.txt
set DATA_DIR=backend/data
set SECRET_KEY="your_secret"
python backend/app.py
```

## Frontend (React)

Path: frontend/

A minimal React scaffold is provided.

Install and run frontend:

```bash
cd frontend
npm install
npm start
```

The frontend expects API requests to `/api/*` proxied to the backend (if running backend on same host, configure proxy in `package.json` or set `REACT_APP_API_BASE`).

## Next steps
- Implement cart, orders, admin UI, JWT handling in frontend.
- Add Dockerfiles and deployment configuration.

## Docker (optional)

You can run both services via Docker Compose:

```bash
docker compose up --build
```

Frontend will be exposed on `:3000` and backend on `:5000`.
- Harden auth, validation and error handling.

If you want, I can now:
- Implement cart/checkout and connect JWT auth on the frontend
- Add admin product management pages
- Add Dockerfiles for both services

Tell me which to do next and I will continue.
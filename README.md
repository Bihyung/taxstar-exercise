# Tax Star Full Stack Take-Home Task

## Project Structure
```
.
├── backend/
│   ├── app/
│   │   ├── __init__.py
│   │   ├── main.py
│   │   ├── auth/
│   │   │   ├── __init__.py
│   │   │   ├── routes.py
│   │   │   └── auth_utils.py
│   │   ├── entities/
│   │   │   ├── __init__.py
│   │   │   ├── routes.py
│   │   │   └── models.py
│   │   ├── invoices/
│   │   │   ├── __init__.py
│   │   │   ├── routes.py
│   │   │   └── models.py
│   │   └── database/
│   │       ├── __init__.py
│   │       └── db.py
│   ├── tests/
│   │   ├── __init__.py
│   │   ├── test_auth.py
│   │   ├── test_entities.py
│   │   └── test_invoices.py
│   ├── requirements.txt
│   └── run.py
├── frontend/
│   ├── app/
│   │   ├── layout.tsx
│   │   ├── page.tsx
│   │   ├── login/
│   │   │   └── page.tsx
│   │   ├── entities/
│   │   │   └── page.tsx
│   │   └── entities/
│   │       └── [id]/
│   │           └── invoices/
│   │               └── page.tsx
│   ├── components/
│   │   ├── entity-form.tsx
│   │   ├── invoice-form.tsx
│   │   └── invoice-list.tsx
│   ├── lib/
│   │   ├── api-client.ts
│   │   └── utils.ts
│   ├── public/
│   └── package.json
└── README.md
```

## Features Implemented

### Backend (Flask + MongoDB)
- User authentication with JWT
- Entity management (create, list)
- Invoice management (create, list, update status)
- Pydantic validation for all request bodies
- TRN encryption using Fernet
- Tests with pytest and mongomock

### Frontend (Next.js + React)
- Login page
- Entities list page
- Entity invoices page with filtering
- Form validation with Zod and React Hook Form
- Data fetching with TanStack Query
- Toast notifications for user feedback
- TailwindCSS styling

## Setup Instructions

### Backend
1. Navigate to the backend directory: `cd backend`
2. Install dependencies: `pip install -r requirements.txt`
3. Create a `.env` file based on the provided `.env.example`:
   ```bash
   cp .env.example .env
   ```
4. Edit the `.env` file to set your own values for secrets and configuration
5. Run the application: `python run.py`

### Frontend
1. Navigate to the frontend directory: `cd frontend`
2. Install dependencies: `npm install`
3. Run the development server: `npm run dev`

## Decisions Made

- Used Pydantic for request validation in backend
- Implemented Fernet encryption for TRN fields as required
- Organized Flask app with blueprints by domain (auth, entities, invoices)
- Used TanStack Query for data fetching and caching in frontend
- Implemented Zod schemas for form validation
- Used TailwindCSS for styling with a responsive design


## What I'd Do Differently With More Time

- Add more comprehensive tests for edge cases
- Implement rate limiting for API endpoints
- Add pagination for large invoice lists
- Include more detailed logging
- Implement a proper admin dashboard
- Add email notifications for status changes
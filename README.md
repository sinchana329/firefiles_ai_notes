# Fireflies.ai Clone

A production-quality Fireflies.ai clone built as an SDE Full Stack Assignment. This is a full-stack meeting intelligence platform that replicates the core post-meeting workflows of Fireflies.ai, including interactive transcripts, AI-generated summaries, action items tracking, and advanced search capabilities.

## Project Structure

```
firefiles-clone/
├── frontend/              # Next.js + React + TypeScript + Tailwind + shadcn/ui
│   ├── app/              # Next.js App Router pages
│   ├── components/       # Reusable UI components
│   ├── hooks/            # Custom React hooks
│   ├── lib/              # Utility functions
│   ├── services/         # API client
│   └── types/            # TypeScript type definitions
├── backend/              # FastAPI + SQLAlchemy + Alembic + SQLite
│   ├── app/
│   │   ├── core/         # Configuration, exceptions, logging
│   │   ├── database/     # Database session and base
│   │   ├── models/       # SQLAlchemy ORM models
│   │   ├── routers/      # API route handlers
│   │   ├── schemas/      # Pydantic schemas
│   │   └── services/     # Business logic
│   ├── alembic/          # Database migrations
│   └── scripts/          # Utility scripts (seed, db_stats)
└── README.md
```

## Prerequisites

- Node.js 18+
- Python 3.11+
- npm

## Backend Setup

```bash
cd backend
python -m venv venv

# Windows
venv\Scripts\activate

# macOS/Linux
source venv/bin/activate

pip install -r requirements.txt
cp .env.example .env
alembic upgrade head
python -m scripts.seed
uvicorn app.main:app --reload --port 8001
```

Backend runs at: http://localhost:8001  
API docs: http://localhost:8001/docs

## Frontend Setup

```bash
cd frontend
npm install
cp .env.example .env.local
npm run dev
```

Frontend runs at: http://localhost:3000

## Environment Variables

### Backend (`backend/.env`)

```
DATABASE_URL=sqlite:///./fireflies.db
CORS_ORIGINS=http://localhost:3000
LOG_LEVEL=INFO
```

### Frontend (`frontend/.env.local`)

```
NEXT_PUBLIC_API_URL=http://localhost:8001
```

## Health Check

- `GET http://localhost:8001/` → `{ "message": "Fireflies Backend Running" }`
- `GET http://localhost:8001/health` → `{ "status": "ok" }`

## API Documentation

### Meetings

- `GET /meetings` - List all meetings with optional filters (search, participant, date_from, date_to, tag_id)
- `GET /meetings/{id}` - Get meeting details including chapters, action items, and summary
- `POST /meetings` - Create a new meeting
- `PUT /meetings/{id}` - Update meeting details
- `DELETE /meetings/{id}` - Delete a meeting
- `GET /meetings/{id}/transcript` - Get meeting transcript segments
- `GET /meetings/{id}/summary` - Get AI-generated summary
- `POST /meetings/{id}/upload-transcript` - Upload transcript file (.txt, .json, .vtt)
- `GET /meetings/{id}/export/txt` - Export transcript as plain text
- `GET /meetings/{id}/export/markdown` - Export transcript as Markdown
- `GET /meetings/{id}/tags` - Get all tags for a meeting
- `POST /meetings/{id}/tags/{tag_id}` - Add a tag to a meeting
- `DELETE /meetings/{id}/tags/{tag_id}` - Remove a tag from a meeting

### Action Items

- `POST /meetings/{meeting_id}/action-items` - Create action item for a meeting
- `PUT /action-items/{id}` - Update action item
- `DELETE /action-items/{id}` - Delete action item

### Tags

- `GET /tags` - List all tags
- `POST /tags` - Create a new tag
- `GET /tags/{id}` - Get a specific tag
- `PUT /tags/{id}` - Update a tag
- `DELETE /tags/{id}` - Delete a tag

### Search

- `POST /search/global` - Search across all meetings (titles, transcripts, summaries, action items)

### Health

- `GET /health` - Health check endpoint
- `GET /` - Root endpoint with status message

## Database Schema

### Tables

- **meetings** - Meeting records with title, description, timestamps, status
- **participants** - Participant information (name, email)
- **meeting_participants** - Many-to-many relationship between meetings and participants
- **transcript_segments** - Transcript segments with speaker, content, timestamps
- **chapters** - Meeting chapters with titles, summaries, timestamps
- **summaries** - AI-generated summaries with overview and key points
- **action_items** - Action items with description, assignee, due date, completion status
- **tags** - Tag definitions with name and color
- **meeting_tags** - Many-to-many relationship between meetings and tags

### Relationships

- Meeting → Participants (many-to-many via meeting_participants)
- Meeting → Transcript Segments (one-to-many)
- Meeting → Chapters (one-to-many)
- Meeting → Summary (one-to-one)
- Meeting → Action Items (one-to-many)
- Meeting → Tags (many-to-many via meeting_tags)

### Indexes

- `ix_meetings_title` - Meeting title search
- `ix_meetings_start_time` - Meeting date filtering
- `ix_meetings_status` - Meeting status filtering
- `ix_tags_name` - Tag name uniqueness
- `ix_meeting_tags_meeting_id` - Meeting tag lookup
- `ix_meeting_tags_tag_id` - Tag meeting lookup
- `ix_meeting_tags_unique` - Unique meeting-tag combination

## Features Implemented

### Dashboard
- ✓ Meetings list with search, filter, and sort
- ✓ Filter by participant name/email
- ✓ Filter by date range
- ✓ Filter by tags
- ✓ Sort by newest first

### Meeting Workspace
- ✓ Transcript view with speaker identification
- ✓ AI Summary with overview and key points
- ✓ Chapters with timestamp navigation
- ✓ Keywords extraction
- ✓ Action Items with CRUD operations
- ✓ Media Player with playback controls
- ✓ Timestamp synchronization between player and transcript
- ✓ Tag management for meetings

### CRUD Operations
- ✓ Create Meeting with participants
- ✓ Edit Meeting details
- ✓ Delete Meeting
- ✓ Action Item CRUD (Create, Read, Update, Delete)
- ✓ Tag CRUD (Create, Read, Update, Delete)

### Advanced Features
- ✓ Global Search across all meetings (titles, transcripts, summaries, action items)
- ✓ Transcript Upload (.txt, .json, .vtt formats)
- ✓ Export Transcript (TXT, Markdown formats)
- ✓ Tag-based filtering and organization

### Persistence
- ✓ SQLite database stores all changes
- ✓ Alembic migrations for database versioning
- ✓ Cascade deletes for related records

### UI/UX
- ✓ Loading skeletons for async operations
- ✓ Empty states for no data scenarios
- ✓ Error states with retry functionality
- ✓ Toast notifications for user feedback
- ✓ Form validation
- ✓ Dark mode support
- ✓ Responsive design (mobile, tablet, desktop)

## Tech Stack

### Backend
- FastAPI - Modern Python web framework
- SQLAlchemy - ORM for database operations
- Alembic - Database migration tool
- SQLite - Embedded database
- Pydantic - Data validation
- Uvicorn - ASGI server

### Frontend
- Next.js 16 - React framework with App Router
- React 19 - UI library
- TypeScript - Type safety
- Tailwind CSS 4 - Utility-first CSS
- shadcn/ui - Reusable UI components
- Axios - HTTP client
- Sonner - Toast notifications
- Lucide React - Icon library

## Architecture

### Backend Architecture

The backend follows a layered architecture:

1. **Routers Layer** (`app/routers/`) - HTTP endpoint handlers
2. **Services Layer** (`app/services/`) - Business logic and data manipulation
3. **Models Layer** (`app/models/`) - SQLAlchemy ORM models
4. **Schemas Layer** (`app/schemas/`) - Pydantic validation schemas
5. **Database Layer** (`app/database/`) - Session management and base classes

### Frontend Architecture

The frontend follows a component-based architecture:

1. **Pages** (`app/`) - Next.js App Router pages
2. **Components** (`components/`) - Reusable UI components
3. **Hooks** (`hooks/`) - Custom React hooks for data fetching and state management
4. **Services** (`services/`) - API client and HTTP requests
5. **Types** (`types/`) - TypeScript type definitions

## Deployment

### Frontend Deployment (Vercel)

1. Push code to GitHub
2. Import project in Vercel
3. Set environment variable: `NEXT_PUBLIC_API_URL` (your backend URL)
4. Deploy

### Backend Deployment (Render)

1. Push code to GitHub
2. Import project in Render
3. Set environment variables:
   - `DATABASE_URL` (PostgreSQL URL for production)
   - `CORS_ORIGINS` (your frontend URL)
   - `LOG_LEVEL=INFO`
4. Deploy
5. Run migrations: `alembic upgrade head`
6. Seed database: `python -m scripts.seed`

## Future Improvements

- Real-time transcription integration
- AI-powered chat for meeting queries
- Comments and highlights on transcript segments
- PDF export functionality
- Multi-user collaboration
- Calendar integration
- CRM integration
- Advanced analytics dashboard
- Voice recording functionality

## License

This project is built as an assignment for educational purposes.

# FinalPrep — AI Exam Studio

Full-stack exam prep app. Upload past quizzes, assignments, and course notes. AI generates a personalized Quizlet-style practice session for your final.

## Stack

| Layer | Tech |
|-------|------|
| Frontend | React 18 + TypeScript + Vite |
| Styling | Tailwind CSS + Framer Motion |
| Backend | Node.js + Express |
| Database | MongoDB + Mongoose |
| AI | Anthropic Claude (claude-sonnet-4) |
| File parsing | pdf-parse + multer |

## Prerequisites

- Node.js 18+
- MongoDB running locally (or a MongoDB Atlas URI)
- Anthropic API key — get one at https://console.anthropic.com

---

## Setup

### 1. Clone and install

```bash
git clone <your-repo>
cd finalprep
npm install          # root (installs concurrently)
cd server && npm install
cd ../client && npm install
cd ..
```

### 2. Configure the server environment

```bash
cp server/.env.example server/.env
```

Edit `server/.env`:

```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/finalprep
ANTHROPIC_API_KEY=sk-ant-your-key-here
UPLOAD_DIR=./uploads
CLIENT_URL=http://localhost:5173
```

### 3. Run in development

```bash
npm run dev
```

This starts both the Express server (port 5000) and the Vite dev server (port 5173) concurrently.

Open http://localhost:5173

---

## Usage

1. **Create a course** — click "New Course" in the sidebar
2. **Upload materials** — go to the course and click "Add Materials"
   - Upload PDFs, DOCX, TXT, or paste text directly
   - Label them: Past Questions / Course Material / Notes
3. **Generate a quiz** — click "Generate Quiz"
   - Pick question count (3–30), difficulty, and question type
   - Select which materials to use as source
4. **Take the quiz** — answers are hidden until you submit
   - MCQ: click an option
   - Short Answer: type and submit — Claude grades your response
5. **Review results** — see your score, correct answers, and AI explanations
6. **Session History** — all sessions saved, resume in-progress or review completed ones

---

## Project Structure

```
finalprep/
├── server/
│   ├── src/
│   │   ├── index.js              # Express entry point
│   │   ├── models/
│   │   │   ├── Course.js
│   │   │   ├── Material.js
│   │   │   └── Session.js        # Embeds Question subdocuments
│   │   ├── routes/
│   │   │   ├── courses.js        # CRUD courses
│   │   │   ├── materials.js      # Upload/paste/delete materials
│   │   │   ├── quiz.js           # AI question generation
│   │   │   ├── sessions.js       # Answer submission + completion
│   │   │   └── stats.js          # Dashboard stats
│   │   ├── lib/
│   │   │   ├── ai.js             # Anthropic: generateQuestions + gradeShortAnswer
│   │   │   └── parseFile.js      # PDF/DOCX/TXT text extraction
│   │   └── middleware/
│   │       └── upload.js         # Multer config
│   └── .env.example
│
├── client/
│   ├── src/
│   │   ├── App.tsx               # React Router routes
│   │   ├── main.tsx
│   │   ├── pages/
│   │   │   ├── Dashboard.tsx     # Course grid + stats
│   │   │   ├── CoursePage.tsx    # Materials + sessions per course
│   │   │   ├── QuizPage.tsx      # Full-screen quiz experience
│   │   │   ├── ResultsPage.tsx   # Score ring + question review
│   │   │   └── HistoryPage.tsx   # All sessions across courses
│   │   ├── components/
│   │   │   ├── layout/Layout.tsx
│   │   │   ├── dashboard/CreateCourseModal.tsx
│   │   │   ├── upload/UploadMaterialsModal.tsx
│   │   │   └── quiz/GenerateQuizModal.tsx
│   │   ├── lib/
│   │   │   ├── api.ts            # Axios wrapper for all endpoints
│   │   │   └── utils.ts
│   │   └── types/index.ts
│   └── vite.config.ts
│
└── package.json                  # Root workspace + concurrently
```

---

## API Reference

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/courses | List all courses |
| POST | /api/courses | Create course |
| GET | /api/courses/:id | Course + materials + sessions |
| PATCH | /api/courses/:id | Update course |
| DELETE | /api/courses/:id | Delete course + cascade |
| GET | /api/materials?courseId= | List materials |
| POST | /api/materials/upload | Upload files (multipart) |
| POST | /api/materials/paste | Save pasted text |
| DELETE | /api/materials/:id | Delete material |
| POST | /api/quiz/generate | Generate quiz session via AI |
| GET | /api/sessions | List sessions (filter by courseId) |
| GET | /api/sessions/:id | Full session with questions |
| POST | /api/sessions/:id/answer | Submit + grade an answer |
| POST | /api/sessions/:id/complete | Mark session complete |
| DELETE | /api/sessions/:id | Delete session |
| GET | /api/stats | Global dashboard stats |

---

## Production Build

```bash
npm run build        # builds client to client/dist
```

Then serve `client/dist` as static files from Express by adding to `server/src/index.js`:

```js
const path = require("path");
app.use(express.static(path.join(__dirname, "../../client/dist")));
app.get("*", (_, res) => res.sendFile(path.join(__dirname, "../../client/dist/index.html")));
```

---

## Notes

- Short answers are graded by Claude in real time — each submission makes one AI call
- Quiz generation makes one AI call per session
- Uploaded files are parsed server-side and stored as text in MongoDB (files are not persisted on disk)
- For large courses, consider MongoDB Atlas for a hosted database

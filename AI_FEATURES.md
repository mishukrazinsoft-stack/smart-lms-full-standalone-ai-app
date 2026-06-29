# Smart LMS AI Assistant Features

This update adds a local AI assistant layer to the Smart LMS.

It uses:

- Ollama for local free AI generation
- Admin-controlled AI feature access
- Role-based access for Student and Instructor
- Usage limits
- AI chat history
- Course summary
- Ask anything relevant to the learning topic
- Exam question generation
- Lesson explanation
- Study plan generation
- Student note creation and AI note summary

## Docker setup

Run:

```bash
docker compose up --build
```

Default local model:

```text
llama3.2:1b
```

To change model:

```bash
OLLAMA_MODEL=qwen2.5:1.5b docker compose up --build
```

Or edit `.env`:

```env
OLLAMA_MODEL=llama3.2:1b
```

## Admin setup form URL

After login as admin and copying your token, open:

```text
http://localhost:5000/admin-ai-setup.html
```

Only Admin can update settings.

## Admin AI settings

Only Admin can access these endpoints.

### Get settings

```bash
curl http://localhost:5000/api/admin/ai/settings \
  -H "Authorization: Bearer ADMIN_TOKEN"
```

### Update settings

```bash
curl -X PUT http://localhost:5000/api/admin/ai/settings \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer ADMIN_TOKEN" \
  -d '{
    "settings": [
      {
        "featureKey": "SMART_CHAT",
        "role": "STUDENT",
        "isEnabled": true,
        "dailyLimit": 20,
        "monthlyLimit": 300,
        "maxPromptChars": 4000
      },
      {
        "featureKey": "EXAM_QUESTION_GENERATOR",
        "role": "INSTRUCTOR",
        "isEnabled": true,
        "dailyLimit": 50,
        "monthlyLimit": 1000,
        "maxPromptChars": 8000
      }
    ]
  }'
```

### Usage summary

```bash
curl http://localhost:5000/api/admin/ai/usage \
  -H "Authorization: Bearer ADMIN_TOKEN"
```

## AI endpoints

### Smart chat

```bash
curl -X POST http://localhost:5000/api/ai/chat \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer TOKEN" \
  -d '{
    "courseId": "COURSE_ID",
    "message": "Explain API authentication in simple words"
  }'
```

### Continue same chat

Use the previous response `sessionId`.

```bash
curl -X POST http://localhost:5000/api/ai/chat \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer TOKEN" \
  -d '{
    "sessionId": "SESSION_ID",
    "courseId": "COURSE_ID",
    "message": "Give me one real project example"
  }'
```

### Course summary

```bash
curl -X POST http://localhost:5000/api/ai/course-summary \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer TOKEN" \
  -d '{
    "courseId": "COURSE_ID",
    "style": "bullet"
  }'
```

### Ask learning topic

```bash
curl -X POST http://localhost:5000/api/ai/ask-topic \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer TOKEN" \
  -d '{
    "courseId": "COURSE_ID",
    "question": "What is middleware and why do we use it?"
  }'
```

### Generate exam questions

```bash
curl -X POST http://localhost:5000/api/ai/generate-exam-questions \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer TOKEN" \
  -d '{
    "courseId": "COURSE_ID",
    "questionType": "multiple_choice",
    "totalQuestions": 10,
    "difficulty": "medium"
  }'
```

### Lesson explainer

```bash
curl -X POST http://localhost:5000/api/ai/lesson-explainer \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer TOKEN" \
  -d '{
    "lessonId": "LESSON_ID",
    "style": "simple"
  }'
```

### Study plan

```bash
curl -X POST http://localhost:5000/api/ai/study-plan \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer TOKEN" \
  -d '{
    "courseId": "COURSE_ID",
    "availableDays": 14,
    "dailyMinutes": 45
  }'
```

### Create note

```bash
curl -X POST http://localhost:5000/api/ai/notes \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer TOKEN" \
  -d '{
    "courseId": "COURSE_ID",
    "title": "Middleware Note",
    "content": "Middleware checks request before controller runs..."
  }'
```

### List notes

```bash
curl http://localhost:5000/api/ai/notes \
  -H "Authorization: Bearer TOKEN"
```

### Summarize note

```bash
curl -X POST http://localhost:5000/api/ai/notes/summary \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer TOKEN" \
  -d '{
    "noteId": "NOTE_ID"
  }'
```

Or summarize raw content:

```bash
curl -X POST http://localhost:5000/api/ai/notes/summary \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer TOKEN" \
  -d '{
    "content": "Paste long note here..."
  }'
```

## Frontend admin setup form idea

Fields:

```text
Feature Name
Role: Student / Instructor
Enable / Disable
Daily Limit
Monthly Limit
Max Prompt Characters
Save Button
```

Features:

```text
SMART_CHAT
COURSE_SUMMARY
ASK_LEARNING_TOPIC
EXAM_QUESTION_GENERATOR
NOTE_SUMMARY
LESSON_EXPLAINER
STUDY_PLAN
```

## Important

This starter uses local AI through Ollama, so no paid API key is required.

For better answer quality, use a stronger model if your machine has enough RAM.

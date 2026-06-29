const { z } = require("zod");
const prisma = require("../../config/prisma");
const ApiError = require("../../utils/apiError");
const { generateAiText } = require("../../services/aiProviderService");
const { assertAiAccess, logAiUsage } = require("../../services/aiAccessService");
const { getCourseContext, getLessonContext } = require("../../services/learningContextService");

const chatSchema = z.object({
  message: z.string().min(2),
  courseId: z.string().uuid().optional(),
  sessionId: z.string().uuid().optional()
});

const courseSummarySchema = z.object({
  courseId: z.string().uuid(),
  style: z.enum(["short", "detailed", "bullet"]).default("bullet")
});

const askTopicSchema = z.object({
  question: z.string().min(2),
  courseId: z.string().uuid().optional(),
  lessonId: z.string().uuid().optional()
});

const examQuestionSchema = z.object({
  courseId: z.string().uuid().optional(),
  lessonId: z.string().uuid().optional(),
  topic: z.string().optional(),
  questionType: z.enum(["true_false", "multiple_choice", "short_answer"]).default("multiple_choice"),
  totalQuestions: z.number().int().min(1).max(30).default(10),
  difficulty: z.enum(["easy", "medium", "hard"]).default("medium")
});

const noteSchema = z.object({
  title: z.string().min(2).default("Study Note"),
  content: z.string().min(3),
  courseId: z.string().uuid().optional(),
  lessonId: z.string().uuid().optional()
});

const noteSummarySchema = z.object({
  noteId: z.string().uuid().optional(),
  content: z.string().min(3).optional()
}).refine((data) => data.noteId || data.content, {
  message: "Either noteId or content is required."
});

const studyPlanSchema = z.object({
  courseId: z.string().uuid(),
  availableDays: z.number().int().min(1).max(120).default(14),
  dailyMinutes: z.number().int().min(10).max(480).default(45)
});

function systemPrompt() {
  return `
You are a helpful LMS AI learning assistant.
Rules:
- Answer only about learning, course content, study planning, quizzes, notes, and academic help.
- Keep answers practical, clear, and beginner-friendly.
- If the question is outside the course context, say that it is outside the available learning context.
- Do not invent course facts that are not present in the provided context.
`.trim();
}

async function generateWithAccess(user, featureKey, prompt, options = {}) {
  await assertAiAccess(user, featureKey, prompt);
  const result = await generateAiText(prompt, options);
  await logAiUsage(user.id, featureKey, prompt, result.text);
  return result;
}

async function smartChat(user, payload) {
  const data = chatSchema.parse(payload);
  const courseContext = data.courseId ? await getCourseContext(data.courseId) : "";

  let session = null;

  if (data.sessionId) {
    session = await prisma.aiChatSession.findFirst({
      where: {
        id: data.sessionId,
        userId: user.id
      },
      include: {
        messages: {
          orderBy: { createdAt: "asc" },
          take: 8
        }
      }
    });

    if (!session) {
      throw new ApiError(404, "AI chat session not found.");
    }
  } else {
    session = await prisma.aiChatSession.create({
      data: {
        userId: user.id,
        courseId: data.courseId,
        title: data.message.slice(0, 80)
      },
      include: { messages: true }
    });
  }

  const history = session.messages
    .map((msg) => `${msg.role.toUpperCase()}: ${msg.content}`)
    .join("\n");

  const prompt = `
${systemPrompt()}

Course Context:
${courseContext || "No course context was provided."}

Recent Conversation:
${history || "No previous conversation."}

Student/Instructor Question:
${data.message}

Give a helpful answer.
`.trim();

  await prisma.aiChatMessage.create({
    data: {
      sessionId: session.id,
      role: "user",
      content: data.message
    }
  });

  const ai = await generateWithAccess(user, "SMART_CHAT", prompt, {
    temperature: 0.4,
    maxTokens: 900
  });

  await prisma.aiChatMessage.create({
    data: {
      sessionId: session.id,
      role: "assistant",
      content: ai.text
    }
  });

  return {
    sessionId: session.id,
    answer: ai.text,
    provider: ai.provider,
    model: ai.model
  };
}

async function summarizeCourse(user, payload) {
  const data = courseSummarySchema.parse(payload);
  const context = await getCourseContext(data.courseId);

  const prompt = `
${systemPrompt()}

Create a ${data.style} course summary from this LMS course context.

Course Context:
${context}

Output format:
- Course overview
- What students will learn
- Key lessons/modules
- Recommended next steps
`.trim();

  const ai = await generateWithAccess(user, "COURSE_SUMMARY", prompt, {
    temperature: 0.2,
    maxTokens: 900
  });

  return {
    courseId: data.courseId,
    summary: ai.text,
    provider: ai.provider,
    model: ai.model
  };
}

async function askLearningTopic(user, payload) {
  const data = askTopicSchema.parse(payload);
  const courseContext = data.courseId ? await getCourseContext(data.courseId) : "";
  const lessonContext = data.lessonId ? await getLessonContext(data.lessonId) : "";

  const prompt = `
${systemPrompt()}

Available Learning Context:
${courseContext}

${lessonContext}

Question:
${data.question}

Answer with examples and keep it relevant to the learning topic.
`.trim();

  const ai = await generateWithAccess(user, "ASK_LEARNING_TOPIC", prompt, {
    temperature: 0.35,
    maxTokens: 900
  });

  return {
    answer: ai.text,
    provider: ai.provider,
    model: ai.model
  };
}

async function generateExamQuestions(user, payload) {
  const data = examQuestionSchema.parse(payload);

  const courseContext = data.courseId ? await getCourseContext(data.courseId) : "";
  const lessonContext = data.lessonId ? await getLessonContext(data.lessonId) : "";

  if (!courseContext && !lessonContext && !data.topic) {
    throw new ApiError(400, "courseId, lessonId, or topic is required.");
  }

  const prompt = `
${systemPrompt()}

Generate exam questions.

Difficulty: ${data.difficulty}
Question type: ${data.questionType}
Total questions: ${data.totalQuestions}
Topic: ${data.topic || "Use the provided course/lesson context"}

Course Context:
${courseContext}

Lesson Context:
${lessonContext}

Return valid JSON only in this shape:
{
  "questions": [
    {
      "question": "Question text",
      "options": ["A", "B", "C", "D"],
      "answer": "Correct answer",
      "explanation": "Short explanation",
      "mark": 1
    }
  ]
}

For true_false, options must be ["True", "False"].
For short_answer, options must be [].
`.trim();

  const ai = await generateWithAccess(user, "EXAM_QUESTION_GENERATOR", prompt, {
    temperature: 0.25,
    maxTokens: 1500
  });

  return {
    raw: ai.text,
    provider: ai.provider,
    model: ai.model
  };
}

async function createNote(user, payload) {
  const data = noteSchema.parse(payload);

  if (data.lessonId) {
    const lesson = await prisma.lesson.findUnique({ where: { id: data.lessonId } });
    if (!lesson) throw new ApiError(404, "Lesson not found.");
  }

  if (data.courseId) {
    const course = await prisma.course.findUnique({ where: { id: data.courseId } });
    if (!course) throw new ApiError(404, "Course not found.");
  }

  return prisma.studyNote.create({
    data: {
      userId: user.id,
      title: data.title,
      content: data.content,
      courseId: data.courseId,
      lessonId: data.lessonId
    }
  });
}

async function listNotes(user, query) {
  return prisma.studyNote.findMany({
    where: {
      userId: user.id,
      ...(query.courseId ? { courseId: query.courseId } : {}),
      ...(query.lessonId ? { lessonId: query.lessonId } : {})
    },
    orderBy: { updatedAt: "desc" }
  });
}

async function summarizeNote(user, payload) {
  const data = noteSummarySchema.parse(payload);

  let content = data.content;
  let note = null;

  if (data.noteId) {
    note = await prisma.studyNote.findFirst({
      where: {
        id: data.noteId,
        userId: user.id
      }
    });

    if (!note) {
      throw new ApiError(404, "Note not found.");
    }

    content = note.content;
  }

  const prompt = `
${systemPrompt()}

Summarize this study note.

Note:
${content}

Output:
- Short summary
- Key points
- Important terms
- 3 revision questions
`.trim();

  const ai = await generateWithAccess(user, "NOTE_SUMMARY", prompt, {
    temperature: 0.2,
    maxTokens: 800
  });

  if (note) {
    await prisma.studyNote.update({
      where: { id: note.id },
      data: { aiSummary: ai.text }
    });
  }

  return {
    noteId: note?.id || null,
    summary: ai.text,
    provider: ai.provider,
    model: ai.model
  };
}

async function explainLesson(user, payload) {
  const schema = z.object({
    lessonId: z.string().uuid(),
    style: z.enum(["simple", "detailed", "example_based"]).default("simple")
  });

  const data = schema.parse(payload);
  const context = await getLessonContext(data.lessonId);

  const prompt = `
${systemPrompt()}

Explain this lesson in a ${data.style} way.

Lesson Context:
${context}

Include:
- Simple explanation
- Real example
- Common mistake
- Quick revision task
`.trim();

  const ai = await generateWithAccess(user, "LESSON_EXPLAINER", prompt, {
    temperature: 0.35,
    maxTokens: 900
  });

  return {
    lessonId: data.lessonId,
    explanation: ai.text,
    provider: ai.provider,
    model: ai.model
  };
}

async function createStudyPlan(user, payload) {
  const data = studyPlanSchema.parse(payload);
  const context = await getCourseContext(data.courseId);

  const prompt = `
${systemPrompt()}

Create a study plan.

Available days: ${data.availableDays}
Daily study time: ${data.dailyMinutes} minutes

Course Context:
${context}

Output:
- Daily plan
- What to study
- Practice task
- Revision checkpoint
`.trim();

  const ai = await generateWithAccess(user, "STUDY_PLAN", prompt, {
    temperature: 0.3,
    maxTokens: 1200
  });

  return {
    courseId: data.courseId,
    studyPlan: ai.text,
    provider: ai.provider,
    model: ai.model
  };
}

module.exports = {
  smartChat,
  summarizeCourse,
  askLearningTopic,
  generateExamQuestions,
  createNote,
  listNotes,
  summarizeNote,
  explainLesson,
  createStudyPlan
};

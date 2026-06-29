const prisma = require("../config/prisma");
const ApiError = require("../utils/apiError");

async function getCourseContext(courseId) {
  if (!courseId) return "";

  const course = await prisma.course.findUnique({
    where: { id: courseId },
    include: {
      modules: {
        orderBy: { order: "asc" },
        include: {
          lessons: {
            orderBy: { order: "asc" },
            select: {
              id: true,
              title: true,
              content: true,
              durationMinutes: true,
              type: true
            }
          }
        }
      },
      lessons: {
        orderBy: { order: "asc" },
        select: {
          id: true,
          title: true,
          content: true,
          durationMinutes: true,
          type: true
        }
      },
      quizzes: {
        include: {
          questions: true
        }
      }
    }
  });

  if (!course) {
    throw new ApiError(404, "Course not found.");
  }

  const moduleText = course.modules.map((module) => {
    const lessons = module.lessons
      .map((lesson) => `- Lesson: ${lesson.title}. Content: ${lesson.content}`)
      .join("\n");

    return `Module: ${module.title}\n${lessons}`;
  }).join("\n\n");

  const standaloneLessons = course.lessons
    .filter((lesson) => !lesson.moduleId)
    .map((lesson) => `- Lesson: ${lesson.title}. Content: ${lesson.content}`)
    .join("\n");

  const quizText = course.quizzes
    .map((quiz) => {
      const questions = quiz.questions.map((q) => `- ${q.text}`).join("\n");
      return `Quiz: ${quiz.title}\n${questions}`;
    })
    .join("\n\n");

  return [
    `Course: ${course.title}`,
    `Category: ${course.category}`,
    `Level: ${course.level}`,
    `Description: ${course.description}`,
    moduleText,
    standaloneLessons ? `Standalone lessons:\n${standaloneLessons}` : "",
    quizText ? `Existing quizzes:\n${quizText}` : ""
  ].filter(Boolean).join("\n\n");
}

async function getLessonContext(lessonId) {
  if (!lessonId) return "";

  const lesson = await prisma.lesson.findUnique({
    where: { id: lessonId },
    include: {
      course: true
    }
  });

  if (!lesson) {
    throw new ApiError(404, "Lesson not found.");
  }

  return [
    `Course: ${lesson.course.title}`,
    `Lesson: ${lesson.title}`,
    `Type: ${lesson.type}`,
    `Duration: ${lesson.durationMinutes} minutes`,
    `Content: ${lesson.content}`
  ].join("\n");
}

module.exports = {
  getCourseContext,
  getLessonContext
};

const router = require("express").Router();
const controller = require("./ai.controller");
const { auth } = require("../../middlewares/auth");

router.post("/chat", auth, controller.smartChat);
router.post("/course-summary", auth, controller.summarizeCourse);
router.post("/ask-topic", auth, controller.askLearningTopic);
router.post("/generate-exam-questions", auth, controller.generateExamQuestions);
router.post("/lesson-explainer", auth, controller.explainLesson);
router.post("/study-plan", auth, controller.createStudyPlan);

router.post("/notes", auth, controller.createNote);
router.get("/notes", auth, controller.listNotes);
router.post("/notes/summary", auth, controller.summarizeNote);

module.exports = router;

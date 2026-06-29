const asyncHandler = require("../../utils/asyncHandler");
const service = require("./ai.service");

const smartChat = asyncHandler(async (req, res) => {
  const result = await service.smartChat(req.user, req.body);
  res.json({ success: true, data: result });
});

const summarizeCourse = asyncHandler(async (req, res) => {
  const result = await service.summarizeCourse(req.user, req.body);
  res.json({ success: true, data: result });
});

const askLearningTopic = asyncHandler(async (req, res) => {
  const result = await service.askLearningTopic(req.user, req.body);
  res.json({ success: true, data: result });
});

const generateExamQuestions = asyncHandler(async (req, res) => {
  const result = await service.generateExamQuestions(req.user, req.body);
  res.json({ success: true, data: result });
});

const createNote = asyncHandler(async (req, res) => {
  const result = await service.createNote(req.user, req.body);
  res.status(201).json({ success: true, data: result });
});

const listNotes = asyncHandler(async (req, res) => {
  const result = await service.listNotes(req.user, req.query);
  res.json({ success: true, data: result });
});

const summarizeNote = asyncHandler(async (req, res) => {
  const result = await service.summarizeNote(req.user, req.body);
  res.json({ success: true, data: result });
});

const explainLesson = asyncHandler(async (req, res) => {
  const result = await service.explainLesson(req.user, req.body);
  res.json({ success: true, data: result });
});

const createStudyPlan = asyncHandler(async (req, res) => {
  const result = await service.createStudyPlan(req.user, req.body);
  res.json({ success: true, data: result });
});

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

const asyncHandler = require("../../utils/asyncHandler");
const service = require("./instructor.service");

module.exports = {
  dashboard: asyncHandler(async (req, res) => res.json({ success: true, data: await service.dashboard(req.user) })),
  getProfile: asyncHandler(async (req, res) => res.json({ success: true, data: await service.getProfile(req.user) })),
  updateProfile: asyncHandler(async (req, res) => res.json({ success: true, data: await service.updateProfile(req.user, req.body) })),
  myCourses: asyncHandler(async (req, res) => res.json({ success: true, data: await service.myCourses(req.user) })),
  myEarnings: asyncHandler(async (req, res) => res.json({ success: true, data: await service.myEarnings(req.user) })),
  requestWithdraw: asyncHandler(async (req, res) => res.status(201).json({ success: true, data: await service.requestWithdraw(req.user, req.body) })),
  myWithdraws: asyncHandler(async (req, res) => res.json({ success: true, data: await service.myWithdraws(req.user) }))
};

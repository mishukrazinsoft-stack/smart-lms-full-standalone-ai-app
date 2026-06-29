const asyncHandler = require("../../utils/asyncHandler");
const service = require("./student.service");

module.exports = {
  dashboard: asyncHandler(async (req, res) => res.json({ success: true, data: await service.dashboard(req.user) })),
  myCertificates: asyncHandler(async (req, res) => res.json({ success: true, data: await service.myCertificates(req.user) })),
  myNotifications: asyncHandler(async (req, res) => res.json({ success: true, data: await service.myNotifications(req.user) })),
  markNotificationRead: asyncHandler(async (req, res) => res.json({ success: true, data: await service.markNotificationRead(req.user, req.params.id) }))
};

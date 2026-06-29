const asyncHandler = require("../../utils/asyncHandler");
const service = require("./adminAi.service");

const listSettings = asyncHandler(async (req, res) => {
  const result = await service.listSettings();
  res.json({ success: true, data: result });
});

const updateSettings = asyncHandler(async (req, res) => {
  const result = await service.updateSettings(req.body);
  res.json({ success: true, data: result });
});

const usageSummary = asyncHandler(async (req, res) => {
  const result = await service.usageSummary(req.query);
  res.json({ success: true, data: result });
});

module.exports = {
  listSettings,
  updateSettings,
  usageSummary
};

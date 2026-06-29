const asyncHandler = require("../../utils/asyncHandler");
const service = require("./media.service");

module.exports = {
  createMedia: asyncHandler(async (req, res) => {
    res.status(201).json({ success: true, data: await service.createMedia(req.user, req.body) });
  }),
  listMedia: asyncHandler(async (req, res) => {
    res.json({ success: true, data: await service.listMedia(req.user, req.query) });
  })
};

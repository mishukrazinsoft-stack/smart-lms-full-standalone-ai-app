const asyncHandler = require("../../utils/asyncHandler");
const service = require("./public.service");

module.exports = {
  homepage: asyncHandler(async (req, res) => res.json({ success: true, data: await service.homepage() })),
  pages: asyncHandler(async (req, res) => res.json({ success: true, data: await service.pages() })),
  pageBySlug: asyncHandler(async (req, res) => res.json({ success: true, data: await service.pageBySlug(req.params.slug) })),
  settings: asyncHandler(async (req, res) => res.json({ success: true, data: await service.settings() })),
  categories: asyncHandler(async (req, res) => res.json({ success: true, data: await service.categories() })),
  localization: asyncHandler(async (req, res) => res.json({ success: true, data: await service.localization() }))
};

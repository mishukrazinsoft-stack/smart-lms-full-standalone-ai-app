const asyncHandler = require("../../utils/asyncHandler");
const service = require("./adminFull.service");

module.exports = {
  dashboard: asyncHandler(async (req, res) => res.json({ success: true, data: await service.dashboard() })),

  listSettings: asyncHandler(async (req, res) => res.json({ success: true, data: await service.listSettings() })),
  upsertSetting: asyncHandler(async (req, res) => res.json({ success: true, data: await service.upsertSetting(req.body, req.user) })),

  listCategories: asyncHandler(async (req, res) => res.json({ success: true, data: await service.listCategories() })),
  createCategory: asyncHandler(async (req, res) => res.status(201).json({ success: true, data: await service.createCategory(req.body, req.user) })),
  updateCategory: asyncHandler(async (req, res) => res.json({ success: true, data: await service.updateCategory(req.params.id, req.body, req.user) })),
  deleteCategory: asyncHandler(async (req, res) => res.json({ success: true, data: await service.deleteCategory(req.params.id, req.user) })),

  listCoupons: asyncHandler(async (req, res) => res.json({ success: true, data: await service.listCoupons() })),
  createCoupon: asyncHandler(async (req, res) => res.status(201).json({ success: true, data: await service.createCoupon(req.body, req.user) })),
  updateCoupon: asyncHandler(async (req, res) => res.json({ success: true, data: await service.updateCoupon(req.params.id, req.body, req.user) })),

  listOrders: asyncHandler(async (req, res) => res.json({ success: true, data: await service.listOrders(req.query) })),
  updateOrderStatus: asyncHandler(async (req, res) => res.json({ success: true, data: await service.updateOrderStatus(req.params.id, req.body, req.user) })),

  listRefunds: asyncHandler(async (req, res) => res.json({ success: true, data: await service.listRefunds() })),
  updateRefund: asyncHandler(async (req, res) => res.json({ success: true, data: await service.updateRefund(req.params.id, req.body, req.user) })),

  listInstructors: asyncHandler(async (req, res) => res.json({ success: true, data: await service.listInstructors() })),
  updateInstructorStatus: asyncHandler(async (req, res) => res.json({ success: true, data: await service.updateInstructorStatus(req.params.userId, req.body, req.user) })),

  listWithdraws: asyncHandler(async (req, res) => res.json({ success: true, data: await service.listWithdraws() })),
  updateWithdraw: asyncHandler(async (req, res) => res.json({ success: true, data: await service.updateWithdraw(req.params.id, req.body, req.user) })),

  listPages: asyncHandler(async (req, res) => res.json({ success: true, data: await service.listPages() })),
  createPage: asyncHandler(async (req, res) => res.status(201).json({ success: true, data: await service.createPage(req.body, req.user) })),
  updatePage: asyncHandler(async (req, res) => res.json({ success: true, data: await service.updatePage(req.params.id, req.body, req.user) })),

  listFaqs: asyncHandler(async (req, res) => res.json({ success: true, data: await service.listFaqs() })),
  createFaq: asyncHandler(async (req, res) => res.status(201).json({ success: true, data: await service.createFaq(req.body, req.user) })),

  listHeroSections: asyncHandler(async (req, res) => res.json({ success: true, data: await service.listHeroSections() })),
  createHero: asyncHandler(async (req, res) => res.status(201).json({ success: true, data: await service.createHero(req.body, req.user) })),

  listLanguages: asyncHandler(async (req, res) => res.json({ success: true, data: await service.listLanguages() })),
  upsertLanguage: asyncHandler(async (req, res) => res.json({ success: true, data: await service.upsertLanguage(req.body, req.user) })),

  listCurrencies: asyncHandler(async (req, res) => res.json({ success: true, data: await service.listCurrencies() })),
  upsertCurrency: asyncHandler(async (req, res) => res.json({ success: true, data: await service.upsertCurrency(req.body, req.user) })),

  sendNotification: asyncHandler(async (req, res) => res.status(201).json({ success: true, data: await service.sendNotification(req.body, req.user) })),
  listAuditLogs: asyncHandler(async (req, res) => res.json({ success: true, data: await service.listAuditLogs() })),

  listTickets: asyncHandler(async (req, res) => res.json({ success: true, data: await service.listTickets() })),
  updateTicket: asyncHandler(async (req, res) => res.json({ success: true, data: await service.updateTicket(req.params.id, req.body, req.user) }))
};

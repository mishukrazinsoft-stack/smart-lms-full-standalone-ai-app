const router = require("express").Router();
const controller = require("./adminFull.controller");
const { auth, requireRoles } = require("../../middlewares/auth");

router.use(auth, requireRoles("ADMIN"));

router.get("/dashboard", controller.dashboard);

router.get("/settings", controller.listSettings);
router.put("/settings", controller.upsertSetting);

router.get("/categories", controller.listCategories);
router.post("/categories", controller.createCategory);
router.put("/categories/:id", controller.updateCategory);
router.delete("/categories/:id", controller.deleteCategory);

router.get("/coupons", controller.listCoupons);
router.post("/coupons", controller.createCoupon);
router.put("/coupons/:id", controller.updateCoupon);

router.get("/orders", controller.listOrders);
router.patch("/orders/:id/status", controller.updateOrderStatus);

router.get("/refunds", controller.listRefunds);
router.patch("/refunds/:id", controller.updateRefund);

router.get("/instructors", controller.listInstructors);
router.patch("/instructors/:userId/status", controller.updateInstructorStatus);

router.get("/withdraws", controller.listWithdraws);
router.patch("/withdraws/:id", controller.updateWithdraw);

router.get("/cms/pages", controller.listPages);
router.post("/cms/pages", controller.createPage);
router.put("/cms/pages/:id", controller.updatePage);

router.get("/cms/faqs", controller.listFaqs);
router.post("/cms/faqs", controller.createFaq);

router.get("/cms/heroes", controller.listHeroSections);
router.post("/cms/heroes", controller.createHero);

router.get("/languages", controller.listLanguages);
router.put("/languages", controller.upsertLanguage);

router.get("/currencies", controller.listCurrencies);
router.put("/currencies", controller.upsertCurrency);

router.post("/notifications", controller.sendNotification);
router.get("/audit-logs", controller.listAuditLogs);

router.get("/support/tickets", controller.listTickets);
router.patch("/support/tickets/:id", controller.updateTicket);

module.exports = router;

const router = require("express").Router();
const controller = require("./public.controller");

router.get("/homepage", controller.homepage);
router.get("/pages", controller.pages);
router.get("/pages/:slug", controller.pageBySlug);
router.get("/settings", controller.settings);
router.get("/categories", controller.categories);
router.get("/localization", controller.localization);

module.exports = router;

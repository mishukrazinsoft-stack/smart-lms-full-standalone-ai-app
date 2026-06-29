const router = require("express").Router();
const controller = require("./adminAi.controller");
const { auth, requireRoles } = require("../../middlewares/auth");

router.get("/settings", auth, requireRoles("ADMIN"), controller.listSettings);
router.put("/settings", auth, requireRoles("ADMIN"), controller.updateSettings);
router.get("/usage", auth, requireRoles("ADMIN"), controller.usageSummary);

module.exports = router;

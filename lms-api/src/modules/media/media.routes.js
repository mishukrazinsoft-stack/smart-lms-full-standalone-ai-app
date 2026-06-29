const router = require("express").Router();
const controller = require("./media.controller");
const { auth, requireRoles } = require("../../middlewares/auth");

router.use(auth);
router.post("/", requireRoles("ADMIN", "INSTRUCTOR"), controller.createMedia);
router.get("/", requireRoles("ADMIN", "INSTRUCTOR"), controller.listMedia);

module.exports = router;

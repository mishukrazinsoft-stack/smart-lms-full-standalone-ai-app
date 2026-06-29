const router = require("express").Router();
const controller = require("./student.controller");
const { auth } = require("../../middlewares/auth");

router.use(auth);

router.get("/dashboard", controller.dashboard);
router.get("/certificates", controller.myCertificates);
router.get("/notifications", controller.myNotifications);
router.patch("/notifications/:id/read", controller.markNotificationRead);

module.exports = router;

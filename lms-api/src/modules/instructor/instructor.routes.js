const router = require("express").Router();
const controller = require("./instructor.controller");
const { auth, requireRoles } = require("../../middlewares/auth");

router.use(auth, requireRoles("INSTRUCTOR", "ADMIN"));

router.get("/dashboard", controller.dashboard);
router.get("/profile", controller.getProfile);
router.put("/profile", controller.updateProfile);
router.get("/courses", controller.myCourses);
router.get("/earnings", controller.myEarnings);
router.post("/withdraws", controller.requestWithdraw);
router.get("/withdraws", controller.myWithdraws);

module.exports = router;

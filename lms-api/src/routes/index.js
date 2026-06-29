const router = require("express").Router();

router.use("/auth", require("../modules/auth/auth.routes"));
router.use("/courses", require("../modules/courses/course.routes"));
router.use("/enrollments", require("../modules/enrollments/enrollment.routes"));
router.use("/progress", require("../modules/progress/progress.routes"));
router.use("/quizzes", require("../modules/quizzes/quiz.routes"));
router.use("/smart", require("../modules/smart/smart.routes"));
router.use("/ai", require("../modules/ai/ai.routes"));
router.use("/admin/ai", require("../modules/adminAi/adminAi.routes"));

router.use("/admin/full", require("../modules/adminFull/adminFull.routes"));
router.use("/ecommerce", require("../modules/ecommerce/ecommerce.routes"));
router.use("/instructor", require("../modules/instructor/instructor.routes"));
router.use("/student", require("../modules/student/student.routes"));
router.use("/support", require("../modules/support/support.routes"));
router.use("/public", require("../modules/public/public.routes"));
router.use("/media", require("../modules/media/media.routes"));

module.exports = router;

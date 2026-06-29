const router = require("express").Router();
const controller = require("./ecommerce.controller");
const { auth } = require("../../middlewares/auth");

router.post("/cart/:courseId", auth, controller.addToCart);
router.get("/cart", auth, controller.listCart);
router.delete("/cart/:id", auth, controller.removeCartItem);

router.post("/checkout", auth, controller.checkout);
router.get("/orders/me", auth, controller.myOrders);
router.post("/refunds", auth, controller.requestRefund);

router.post("/wishlist/:courseId", auth, controller.toggleWishlist);
router.get("/wishlist", auth, controller.myWishlist);

router.post("/reviews", auth, controller.createReview);
router.get("/courses/:courseId/reviews", controller.courseReviews);

module.exports = router;

const asyncHandler = require("../../utils/asyncHandler");
const service = require("./ecommerce.service");

module.exports = {
  addToCart: asyncHandler(async (req, res) => {
    res.status(201).json({ success: true, data: await service.addToCart(req.user, req.params.courseId) });
  }),
  listCart: asyncHandler(async (req, res) => {
    res.json({ success: true, data: await service.listCart(req.user) });
  }),
  removeCartItem: asyncHandler(async (req, res) => {
    res.json({ success: true, data: await service.removeCartItem(req.user, req.params.id) });
  }),
  checkout: asyncHandler(async (req, res) => {
    res.status(201).json({ success: true, data: await service.checkout(req.user, req.body) });
  }),
  myOrders: asyncHandler(async (req, res) => {
    res.json({ success: true, data: await service.myOrders(req.user) });
  }),
  requestRefund: asyncHandler(async (req, res) => {
    res.status(201).json({ success: true, data: await service.requestRefund(req.user, req.body) });
  }),
  toggleWishlist: asyncHandler(async (req, res) => {
    res.json({ success: true, data: await service.toggleWishlist(req.user, req.params.courseId) });
  }),
  myWishlist: asyncHandler(async (req, res) => {
    res.json({ success: true, data: await service.myWishlist(req.user) });
  }),
  createReview: asyncHandler(async (req, res) => {
    res.status(201).json({ success: true, data: await service.createReview(req.user, req.body) });
  }),
  courseReviews: asyncHandler(async (req, res) => {
    res.json({ success: true, data: await service.courseReviews(req.params.courseId) });
  })
};

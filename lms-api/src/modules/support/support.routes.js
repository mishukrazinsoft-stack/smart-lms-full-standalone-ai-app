const router = require("express").Router();
const controller = require("./support.controller");
const { auth } = require("../../middlewares/auth");

router.use(auth);

router.post("/tickets", controller.createTicket);
router.get("/tickets/me", controller.myTickets);
router.post("/tickets/:ticketId/messages", controller.addMessage);

module.exports = router;

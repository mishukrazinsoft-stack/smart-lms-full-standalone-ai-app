const asyncHandler = require("../../utils/asyncHandler");
const service = require("./support.service");

module.exports = {
  createTicket: asyncHandler(async (req, res) => {
    res.status(201).json({ success: true, data: await service.createTicket(req.user, req.body) });
  }),
  myTickets: asyncHandler(async (req, res) => {
    res.json({ success: true, data: await service.myTickets(req.user) });
  }),
  addMessage: asyncHandler(async (req, res) => {
    res.status(201).json({ success: true, data: await service.addMessage(req.user, req.params.ticketId, req.body) });
  })
};

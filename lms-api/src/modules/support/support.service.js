const { z } = require("zod");
const prisma = require("../../config/prisma");
const ApiError = require("../../utils/apiError");
const { audit } = require("../../services/auditService");

const ticketSchema = z.object({
  subject: z.string().min(3),
  message: z.string().min(3),
  priority: z.enum(["low", "normal", "high", "urgent"]).default("normal")
});

async function createTicket(user, payload) {
  const data = ticketSchema.parse(payload);

  const ticket = await prisma.supportTicket.create({
    data: {
      userId: user.id,
      subject: data.subject,
      priority: data.priority
    }
  });

  await prisma.supportMessage.create({
    data: {
      ticketId: ticket.id,
      senderId: user.id,
      message: data.message
    }
  });

  await audit({ actorId: user.id, action: "CREATE_TICKET", module: "support", details: { ticketId: ticket.id } });
  return ticket;
}

async function myTickets(user) {
  const tickets = await prisma.supportTicket.findMany({
    where: { userId: user.id },
    orderBy: { updatedAt: "desc" }
  });

  const messages = await prisma.supportMessage.findMany({
    where: {
      ticketId: { in: tickets.map((ticket) => ticket.id) }
    },
    orderBy: { createdAt: "asc" }
  });

  return tickets.map((ticket) => ({
    ...ticket,
    messages: messages.filter((message) => message.ticketId === ticket.id)
  }));
}

async function addMessage(user, ticketId, payload) {
  const schema = z.object({
    message: z.string().min(2)
  });
  const data = schema.parse(payload);

  const ticket = await prisma.supportTicket.findFirst({
    where: user.role === "ADMIN"
      ? { id: ticketId }
      : { id: ticketId, userId: user.id }
  });

  if (!ticket) throw new ApiError(404, "Ticket not found.");

  const message = await prisma.supportMessage.create({
    data: {
      ticketId,
      senderId: user.id,
      message: data.message
    }
  });

  await prisma.supportTicket.update({
    where: { id: ticketId },
    data: {
      status: user.role === "ADMIN" ? "IN_PROGRESS" : ticket.status
    }
  });

  return message;
}

module.exports = {
  createTicket,
  myTickets,
  addMessage
};

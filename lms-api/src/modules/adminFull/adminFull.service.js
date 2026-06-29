const { z } = require("zod");
const slugify = require("slugify");
const prisma = require("../../config/prisma");
const ApiError = require("../../utils/apiError");
const { audit } = require("../../services/auditService");

const settingSchema = z.object({
  group: z.string().default("general"),
  key: z.string().min(2),
  value: z.any(),
  isPublic: z.boolean().default(false)
});

const categorySchema = z.object({
  name: z.string().min(2),
  slug: z.string().optional(),
  parentId: z.string().optional().nullable(),
  icon: z.string().optional().nullable(),
  image: z.string().optional().nullable(),
  order: z.number().int().default(1),
  isActive: z.boolean().default(true)
});

const couponSchema = z.object({
  code: z.string().min(2),
  title: z.string().min(2),
  type: z.enum(["FIXED", "PERCENTAGE"]).default("FIXED"),
  value: z.number().nonnegative(),
  maxDiscount: z.number().nonnegative().optional().nullable(),
  usageLimit: z.number().int().positive().optional().nullable(),
  startsAt: z.string().datetime().optional().nullable(),
  endsAt: z.string().datetime().optional().nullable(),
  isActive: z.boolean().default(true)
});

const cmsPageSchema = z.object({
  title: z.string().min(2),
  slug: z.string().optional(),
  content: z.string().min(2),
  metaTitle: z.string().optional().nullable(),
  metaDescription: z.string().optional().nullable(),
  status: z.enum(["DRAFT", "PUBLISHED"]).default("DRAFT")
});

const faqSchema = z.object({
  question: z.string().min(2),
  answer: z.string().min(2),
  order: z.number().int().default(1),
  isActive: z.boolean().default(true)
});

const heroSchema = z.object({
  title: z.string().min(2),
  subtitle: z.string().optional().nullable(),
  imageUrl: z.string().optional().nullable(),
  buttonText: z.string().optional().nullable(),
  buttonUrl: z.string().optional().nullable(),
  isActive: z.boolean().default(true)
});

const languageSchema = z.object({
  code: z.string().min(2),
  name: z.string().min(2),
  direction: z.enum(["ltr", "rtl"]).default("ltr"),
  isDefault: z.boolean().default(false),
  isActive: z.boolean().default(true)
});

const currencySchema = z.object({
  code: z.string().min(3),
  name: z.string().min(2),
  symbol: z.string().min(1),
  exchangeRate: z.number().positive().default(1),
  isDefault: z.boolean().default(false),
  isActive: z.boolean().default(true)
});

async function dashboard() {
  const [
    users,
    students,
    instructors,
    courses,
    publishedCourses,
    orders,
    paidOrders,
    tickets,
    withdraws,
    revenue
  ] = await Promise.all([
    prisma.user.count(),
    prisma.user.count({ where: { role: "STUDENT" } }),
    prisma.user.count({ where: { role: "INSTRUCTOR" } }),
    prisma.course.count(),
    prisma.course.count({ where: { status: "PUBLISHED" } }),
    prisma.order.count(),
    prisma.order.count({ where: { paymentStatus: "PAID" } }),
    prisma.supportTicket.count({ where: { status: { in: ["OPEN", "IN_PROGRESS"] } } }),
    prisma.withdrawRequest.count({ where: { status: "PENDING" } }),
    prisma.order.aggregate({
      where: { paymentStatus: "PAID" },
      _sum: { totalAmount: true }
    })
  ]);

  return {
    users,
    students,
    instructors,
    courses,
    publishedCourses,
    orders,
    paidOrders,
    openTickets: tickets,
    pendingWithdraws: withdraws,
    revenue: Number(revenue._sum.totalAmount || 0)
  };
}

async function listSettings() {
  return prisma.systemSetting.findMany({ orderBy: [{ group: "asc" }, { key: "asc" }] });
}

async function upsertSetting(payload, actor) {
  const data = settingSchema.parse(payload);
  const result = await prisma.systemSetting.upsert({
    where: { key: data.key },
    update: {
      group: data.group,
      value: data.value,
      isPublic: data.isPublic
    },
    create: data
  });
  await audit({ actorId: actor.id, action: "UPSERT_SETTING", module: "settings", details: { key: data.key } });
  return result;
}

async function listCategories() {
  return prisma.category.findMany({ orderBy: [{ order: "asc" }, { name: "asc" }] });
}

async function createCategory(payload, actor) {
  const data = categorySchema.parse(payload);
  const category = await prisma.category.create({
    data: {
      ...data,
      slug: data.slug || slugify(data.name, { lower: true, strict: true })
    }
  });
  await audit({ actorId: actor.id, action: "CREATE_CATEGORY", module: "categories", details: { id: category.id } });
  return category;
}

async function updateCategory(id, payload, actor) {
  const data = categorySchema.partial().parse(payload);
  const category = await prisma.category.update({
    where: { id },
    data: {
      ...data,
      ...(data.name && !data.slug ? { slug: slugify(data.name, { lower: true, strict: true }) } : {})
    }
  });
  await audit({ actorId: actor.id, action: "UPDATE_CATEGORY", module: "categories", details: { id } });
  return category;
}

async function deleteCategory(id, actor) {
  await prisma.category.delete({ where: { id } });
  await audit({ actorId: actor.id, action: "DELETE_CATEGORY", module: "categories", details: { id } });
  return { deleted: true };
}

async function listCoupons() {
  return prisma.coupon.findMany({ orderBy: { createdAt: "desc" } });
}

async function createCoupon(payload, actor) {
  const data = couponSchema.parse(payload);
  const coupon = await prisma.coupon.create({
    data: {
      ...data,
      code: data.code.toUpperCase(),
      startsAt: data.startsAt ? new Date(data.startsAt) : null,
      endsAt: data.endsAt ? new Date(data.endsAt) : null
    }
  });
  await audit({ actorId: actor.id, action: "CREATE_COUPON", module: "coupons", details: { id: coupon.id } });
  return coupon;
}

async function updateCoupon(id, payload, actor) {
  const data = couponSchema.partial().parse(payload);
  const coupon = await prisma.coupon.update({
    where: { id },
    data: {
      ...data,
      ...(data.code ? { code: data.code.toUpperCase() } : {}),
      ...(data.startsAt !== undefined ? { startsAt: data.startsAt ? new Date(data.startsAt) : null } : {}),
      ...(data.endsAt !== undefined ? { endsAt: data.endsAt ? new Date(data.endsAt) : null } : {})
    }
  });
  await audit({ actorId: actor.id, action: "UPDATE_COUPON", module: "coupons", details: { id } });
  return coupon;
}

async function listOrders(query) {
  return prisma.order.findMany({
    where: {
      ...(query.status ? { status: query.status } : {}),
      ...(query.paymentStatus ? { paymentStatus: query.paymentStatus } : {})
    },
    orderBy: { createdAt: "desc" }
  });
}

async function updateOrderStatus(id, payload, actor) {
  const schema = z.object({
    status: z.enum(["PENDING", "CONFIRMED", "CANCELLED", "REFUNDED"]).optional(),
    paymentStatus: z.enum(["UNPAID", "PAID", "FAILED", "REFUNDED"]).optional()
  });
  const data = schema.parse(payload);
  const order = await prisma.order.update({ where: { id }, data });
  await audit({ actorId: actor.id, action: "UPDATE_ORDER_STATUS", module: "orders", details: { id, data } });
  return order;
}

async function listRefunds() {
  return prisma.refundRequest.findMany({ orderBy: { createdAt: "desc" } });
}

async function updateRefund(id, payload, actor) {
  const schema = z.object({
    status: z.enum(["PENDING", "APPROVED", "REJECTED", "COMPLETED"]),
    adminNote: z.string().optional().nullable()
  });
  const data = schema.parse(payload);
  const refund = await prisma.refundRequest.update({ where: { id }, data });
  if (data.status === "COMPLETED") {
    await prisma.order.update({
      where: { id: refund.orderId },
      data: { status: "REFUNDED", paymentStatus: "REFUNDED" }
    });
  }
  await audit({ actorId: actor.id, action: "UPDATE_REFUND", module: "refunds", details: { id, data } });
  return refund;
}

async function listInstructors() {
  return prisma.instructorProfile.findMany({ orderBy: { createdAt: "desc" } });
}

async function updateInstructorStatus(userId, payload, actor) {
  const schema = z.object({
    status: z.enum(["PENDING", "APPROVED", "REJECTED", "SUSPENDED"]),
    commissionRate: z.number().min(0).max(100).optional()
  });
  const data = schema.parse(payload);
  const profile = await prisma.instructorProfile.upsert({
    where: { userId },
    update: data,
    create: {
      userId,
      status: data.status,
      commissionRate: data.commissionRate ?? 70
    }
  });
  await audit({ actorId: actor.id, action: "UPDATE_INSTRUCTOR_STATUS", module: "instructors", details: { userId, data } });
  return profile;
}

async function listWithdraws() {
  return prisma.withdrawRequest.findMany({ orderBy: { createdAt: "desc" } });
}

async function updateWithdraw(id, payload, actor) {
  const schema = z.object({
    status: z.enum(["PENDING", "APPROVED", "REJECTED", "PAID"]),
    adminNote: z.string().optional().nullable()
  });
  const data = schema.parse(payload);
  const withdraw = await prisma.withdrawRequest.update({ where: { id }, data });
  await audit({ actorId: actor.id, action: "UPDATE_WITHDRAW", module: "withdraws", details: { id, data } });
  return withdraw;
}

async function listPages() {
  return prisma.cmsPage.findMany({ orderBy: { updatedAt: "desc" } });
}

async function createPage(payload, actor) {
  const data = cmsPageSchema.parse(payload);
  const page = await prisma.cmsPage.create({
    data: {
      ...data,
      slug: data.slug || slugify(data.title, { lower: true, strict: true })
    }
  });
  await audit({ actorId: actor.id, action: "CREATE_CMS_PAGE", module: "cms", details: { id: page.id } });
  return page;
}

async function updatePage(id, payload, actor) {
  const data = cmsPageSchema.partial().parse(payload);
  const page = await prisma.cmsPage.update({ where: { id }, data });
  await audit({ actorId: actor.id, action: "UPDATE_CMS_PAGE", module: "cms", details: { id } });
  return page;
}

async function listFaqs() {
  return prisma.faq.findMany({ orderBy: [{ order: "asc" }, { createdAt: "desc" }] });
}

async function createFaq(payload, actor) {
  const data = faqSchema.parse(payload);
  const faq = await prisma.faq.create({ data });
  await audit({ actorId: actor.id, action: "CREATE_FAQ", module: "cms", details: { id: faq.id } });
  return faq;
}

async function listHeroSections() {
  return prisma.heroSection.findMany({ orderBy: { createdAt: "desc" } });
}

async function createHero(payload, actor) {
  const data = heroSchema.parse(payload);
  const hero = await prisma.heroSection.create({ data });
  await audit({ actorId: actor.id, action: "CREATE_HERO", module: "cms", details: { id: hero.id } });
  return hero;
}

async function listLanguages() {
  return prisma.language.findMany({ orderBy: { name: "asc" } });
}

async function upsertLanguage(payload, actor) {
  const data = languageSchema.parse(payload);
  const lang = await prisma.language.upsert({
    where: { code: data.code },
    update: data,
    create: data
  });
  await audit({ actorId: actor.id, action: "UPSERT_LANGUAGE", module: "localization", details: { code: data.code } });
  return lang;
}

async function listCurrencies() {
  return prisma.currency.findMany({ orderBy: { code: "asc" } });
}

async function upsertCurrency(payload, actor) {
  const data = currencySchema.parse(payload);
  const currency = await prisma.currency.upsert({
    where: { code: data.code },
    update: data,
    create: data
  });
  await audit({ actorId: actor.id, action: "UPSERT_CURRENCY", module: "localization", details: { code: data.code } });
  return currency;
}

async function sendNotification(payload, actor) {
  const schema = z.object({
    userId: z.string().optional().nullable(),
    title: z.string().min(2),
    message: z.string().min(2),
    channel: z.enum(["IN_APP", "EMAIL", "SMS", "PUSH"]).default("IN_APP"),
    data: z.any().optional().nullable()
  });
  const data = schema.parse(payload);
  const notification = await prisma.notification.create({ data });
  await audit({ actorId: actor.id, action: "SEND_NOTIFICATION", module: "notifications", details: { id: notification.id } });
  return notification;
}

async function listAuditLogs() {
  return prisma.auditLog.findMany({ orderBy: { createdAt: "desc" }, take: 100 });
}

async function listTickets() {
  return prisma.supportTicket.findMany({ orderBy: { updatedAt: "desc" } });
}

async function updateTicket(id, payload, actor) {
  const schema = z.object({
    status: z.enum(["OPEN", "IN_PROGRESS", "RESOLVED", "CLOSED"]),
  });
  const data = schema.parse(payload);
  const ticket = await prisma.supportTicket.update({ where: { id }, data });
  await audit({ actorId: actor.id, action: "UPDATE_TICKET", module: "support", details: { id, data } });
  return ticket;
}

module.exports = {
  dashboard,
  listSettings,
  upsertSetting,
  listCategories,
  createCategory,
  updateCategory,
  deleteCategory,
  listCoupons,
  createCoupon,
  updateCoupon,
  listOrders,
  updateOrderStatus,
  listRefunds,
  updateRefund,
  listInstructors,
  updateInstructorStatus,
  listWithdraws,
  updateWithdraw,
  listPages,
  createPage,
  updatePage,
  listFaqs,
  createFaq,
  listHeroSections,
  createHero,
  listLanguages,
  upsertLanguage,
  listCurrencies,
  upsertCurrency,
  sendNotification,
  listAuditLogs,
  listTickets,
  updateTicket
};

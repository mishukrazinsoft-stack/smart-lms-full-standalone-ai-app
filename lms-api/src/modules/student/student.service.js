const prisma = require("../../config/prisma");

async function dashboard(user) {
  const [enrollments, completedLessons, certificates, orders, wishlist, notifications] = await Promise.all([
    prisma.enrollment.count({ where: { userId: user.id } }),
    prisma.lessonProgress.count({ where: { userId: user.id, status: "COMPLETED" } }),
    prisma.certificate.count({ where: { userId: user.id } }),
    prisma.order.count({ where: { userId: user.id } }),
    prisma.wishlist.count({ where: { userId: user.id } }),
    prisma.notification.findMany({
      where: {
        OR: [{ userId: user.id }, { userId: null }],
        isRead: false
      },
      take: 10,
      orderBy: { createdAt: "desc" }
    })
  ]);

  return {
    enrollments,
    completedLessons,
    certificates,
    orders,
    wishlist,
    unreadNotifications: notifications.length,
    notifications
  };
}

async function myCertificates(user) {
  return prisma.certificate.findMany({
    where: { userId: user.id },
    orderBy: { issuedAt: "desc" }
  });
}

async function myNotifications(user) {
  return prisma.notification.findMany({
    where: {
      OR: [{ userId: user.id }, { userId: null }]
    },
    orderBy: { createdAt: "desc" },
    take: 50
  });
}

async function markNotificationRead(user, id) {
  const notification = await prisma.notification.findFirst({
    where: {
      id,
      OR: [{ userId: user.id }, { userId: null }]
    }
  });

  if (!notification) return { updated: false };

  await prisma.notification.update({
    where: { id },
    data: { isRead: true }
  });

  return { updated: true };
}

module.exports = {
  dashboard,
  myCertificates,
  myNotifications,
  markNotificationRead
};

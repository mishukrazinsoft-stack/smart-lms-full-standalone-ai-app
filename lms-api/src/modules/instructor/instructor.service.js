const { z } = require("zod");
const prisma = require("../../config/prisma");
const ApiError = require("../../utils/apiError");
const { audit } = require("../../services/auditService");

const profileSchema = z.object({
  title: z.string().optional().nullable(),
  bio: z.string().optional().nullable(),
  expertise: z.string().optional().nullable()
});

async function dashboard(user) {
  const [profile, courses, earnings, withdraws, enrollments] = await Promise.all([
    prisma.instructorProfile.findUnique({ where: { userId: user.id } }),
    prisma.course.count({ where: { createdById: user.id } }),
    prisma.instructorEarning.aggregate({
      where: { instructorId: user.id },
      _sum: { netAmount: true, grossAmount: true }
    }),
    prisma.withdrawRequest.count({ where: { instructorId: user.id, status: "PENDING" } }),
    prisma.enrollment.count({
      where: {
        course: {
          createdById: user.id
        }
      }
    }).catch(() => 0)
  ]);

  return {
    profile,
    totalCourses: courses,
    totalStudents: enrollments,
    grossEarnings: Number(earnings._sum.grossAmount || 0),
    netEarnings: Number(earnings._sum.netAmount || 0),
    pendingWithdraws: withdraws
  };
}

async function getProfile(user) {
  return prisma.instructorProfile.upsert({
    where: { userId: user.id },
    update: {},
    create: {
      userId: user.id,
      status: user.role === "INSTRUCTOR" ? "APPROVED" : "PENDING"
    }
  });
}

async function updateProfile(user, payload) {
  const data = profileSchema.parse(payload);
  const profile = await prisma.instructorProfile.upsert({
    where: { userId: user.id },
    update: data,
    create: {
      userId: user.id,
      ...data,
      status: user.role === "INSTRUCTOR" ? "APPROVED" : "PENDING"
    }
  });
  await audit({ actorId: user.id, action: "UPDATE_INSTRUCTOR_PROFILE", module: "instructor", details: { profileId: profile.id } });
  return profile;
}

async function myCourses(user) {
  return prisma.course.findMany({
    where: { createdById: user.id },
    orderBy: { createdAt: "desc" },
    include: {
      _count: {
        select: { lessons: true, enrollments: true }
      }
    }
  });
}

async function myEarnings(user) {
  return prisma.instructorEarning.findMany({
    where: { instructorId: user.id },
    orderBy: { createdAt: "desc" }
  });
}

async function requestWithdraw(user, payload) {
  const schema = z.object({
    amount: z.number().positive(),
    method: z.string().default("bank"),
    accountDetails: z.any().optional()
  });
  const data = schema.parse(payload);

  const profile = await prisma.instructorProfile.findUnique({
    where: { userId: user.id }
  });

  if (!profile) {
    throw new ApiError(400, "Instructor profile not found.");
  }

  if (Number(profile.availableBalance) < data.amount) {
    throw new ApiError(400, "Insufficient available balance.");
  }

  const withdraw = await prisma.withdrawRequest.create({
    data: {
      instructorId: user.id,
      amount: data.amount,
      method: data.method,
      accountDetails: data.accountDetails || null
    }
  });

  await prisma.instructorProfile.update({
    where: { userId: user.id },
    data: {
      availableBalance: { decrement: data.amount }
    }
  });

  await audit({ actorId: user.id, action: "REQUEST_WITHDRAW", module: "withdraws", details: { withdrawId: withdraw.id } });
  return withdraw;
}

async function myWithdraws(user) {
  return prisma.withdrawRequest.findMany({
    where: { instructorId: user.id },
    orderBy: { createdAt: "desc" }
  });
}

module.exports = {
  dashboard,
  getProfile,
  updateProfile,
  myCourses,
  myEarnings,
  requestWithdraw,
  myWithdraws
};

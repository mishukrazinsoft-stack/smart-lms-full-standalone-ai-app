const { z } = require("zod");
const prisma = require("../../config/prisma");

const featureKeys = [
  "SMART_CHAT",
  "COURSE_SUMMARY",
  "ASK_LEARNING_TOPIC",
  "EXAM_QUESTION_GENERATOR",
  "NOTE_SUMMARY",
  "LESSON_EXPLAINER",
  "STUDY_PLAN"
];

const roles = ["STUDENT", "INSTRUCTOR"];

const updateSettingsSchema = z.object({
  settings: z.array(
    z.object({
      featureKey: z.enum(featureKeys),
      role: z.enum(roles),
      isEnabled: z.boolean(),
      dailyLimit: z.number().int().min(0).max(10000).default(20),
      monthlyLimit: z.number().int().min(0).max(300000).default(300),
      maxPromptChars: z.number().int().min(100).max(50000).default(4000)
    })
  )
});

async function ensureDefaults() {
  const operations = [];

  for (const featureKey of featureKeys) {
    for (const role of roles) {
      operations.push(
        prisma.aiFeatureSetting.upsert({
          where: {
            featureKey_role: {
              featureKey,
              role
            }
          },
          update: {},
          create: {
            featureKey,
            role,
            isEnabled: false,
            dailyLimit: role === "INSTRUCTOR" ? 50 : 20,
            monthlyLimit: role === "INSTRUCTOR" ? 1000 : 300,
            maxPromptChars: role === "INSTRUCTOR" ? 8000 : 4000
          }
        })
      );
    }
  }

  await Promise.all(operations);
}

async function listSettings() {
  await ensureDefaults();

  return prisma.aiFeatureSetting.findMany({
    orderBy: [
      { featureKey: "asc" },
      { role: "asc" }
    ]
  });
}

async function updateSettings(payload) {
  const data = updateSettingsSchema.parse(payload);

  const updates = data.settings.map((setting) =>
    prisma.aiFeatureSetting.upsert({
      where: {
        featureKey_role: {
          featureKey: setting.featureKey,
          role: setting.role
        }
      },
      update: {
        isEnabled: setting.isEnabled,
        dailyLimit: setting.dailyLimit,
        monthlyLimit: setting.monthlyLimit,
        maxPromptChars: setting.maxPromptChars
      },
      create: setting
    })
  );

  await Promise.all(updates);
  return listSettings();
}

async function usageSummary(query) {
  const where = {
    ...(query.userId ? { userId: query.userId } : {}),
    ...(query.featureKey ? { featureKey: query.featureKey } : {})
  };

  const logs = await prisma.aiUsageLog.groupBy({
    by: ["featureKey"],
    where,
    _count: { id: true },
    _sum: {
      promptChars: true,
      outputChars: true
    }
  });

  return logs.map((item) => ({
    featureKey: item.featureKey,
    totalRequests: item._count.id,
    promptChars: item._sum.promptChars || 0,
    outputChars: item._sum.outputChars || 0
  }));
}

module.exports = {
  listSettings,
  updateSettings,
  usageSummary,
  featureKeys,
  roles
};

const prisma = require("../config/prisma");
const ApiError = require("../utils/apiError");

const roleMap = {
  STUDENT: "STUDENT",
  INSTRUCTOR: "INSTRUCTOR"
};

function getAiRole(userRole) {
  return roleMap[userRole] || null;
}

async function getFeatureSetting(featureKey, userRole) {
  const aiRole = getAiRole(userRole);

  if (!aiRole) {
    return {
      isEnabled: true,
      dailyLimit: 9999,
      monthlyLimit: 99999,
      maxPromptChars: 12000
    };
  }

  let setting = await prisma.aiFeatureSetting.findUnique({
    where: {
      featureKey_role: {
        featureKey,
        role: aiRole
      }
    }
  });

  if (!setting) {
    setting = await prisma.aiFeatureSetting.create({
      data: {
        featureKey,
        role: aiRole,
        isEnabled: false
      }
    });
  }

  return setting;
}

async function assertAiAccess(user, featureKey, promptText = "") {
  const setting = await getFeatureSetting(featureKey, user.role);

  if (!setting.isEnabled) {
    throw new ApiError(403, `AI feature '${featureKey}' is disabled for ${user.role}.`);
  }

  if (promptText.length > setting.maxPromptChars) {
    throw new ApiError(400, `Prompt is too long. Max allowed characters: ${setting.maxPromptChars}.`);
  }

  const now = new Date();
  const dayStart = new Date(now);
  dayStart.setHours(0, 0, 0, 0);

  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);

  const [dailyCount, monthlyCount] = await Promise.all([
    prisma.aiUsageLog.count({
      where: {
        userId: user.id,
        featureKey,
        createdAt: { gte: dayStart }
      }
    }),
    prisma.aiUsageLog.count({
      where: {
        userId: user.id,
        featureKey,
        createdAt: { gte: monthStart }
      }
    })
  ]);

  if (dailyCount >= setting.dailyLimit) {
    throw new ApiError(429, `Daily AI limit reached for '${featureKey}'.`);
  }

  if (monthlyCount >= setting.monthlyLimit) {
    throw new ApiError(429, `Monthly AI limit reached for '${featureKey}'.`);
  }

  return setting;
}

async function logAiUsage(userId, featureKey, promptText, outputText) {
  return prisma.aiUsageLog.create({
    data: {
      userId,
      featureKey,
      promptChars: promptText.length,
      outputChars: outputText.length
    }
  });
}

module.exports = {
  assertAiAccess,
  logAiUsage,
  getFeatureSetting
};

const prisma = require("../config/prisma");

async function audit({ actorId = null, action, module, details = null, ipAddress = null }) {
  try {
    await prisma.auditLog.create({
      data: {
        actorId,
        action,
        module,
        details,
        ipAddress
      }
    });
  } catch (error) {
    console.error("Audit log failed:", error.message);
  }
}

module.exports = { audit };

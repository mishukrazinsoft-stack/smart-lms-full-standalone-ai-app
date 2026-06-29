const { z } = require("zod");
const prisma = require("../../config/prisma");

const mediaSchema = z.object({
  fileName: z.string().min(1),
  originalName: z.string().optional(),
  mimeType: z.string().min(1),
  sizeBytes: z.number().int().nonnegative().default(0),
  path: z.string().min(1),
  disk: z.string().default("local"),
  folder: z.string().default("uploads")
});

async function createMedia(user, payload) {
  const data = mediaSchema.parse(payload);
  return prisma.mediaFile.create({
    data: {
      ...data,
      ownerId: user.id
    }
  });
}

async function listMedia(user, query) {
  return prisma.mediaFile.findMany({
    where: {
      ...(query.mine === "true" ? { ownerId: user.id } : {}),
      ...(query.folder ? { folder: query.folder } : {})
    },
    orderBy: { createdAt: "desc" },
    take: 100
  });
}

module.exports = {
  createMedia,
  listMedia
};

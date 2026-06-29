const prisma = require("../../config/prisma");

async function homepage() {
  const [heroes, categories, featuredCourses, faqs, settings] = await Promise.all([
    prisma.heroSection.findMany({ where: { isActive: true }, orderBy: { createdAt: "desc" }, take: 5 }),
    prisma.category.findMany({ where: { isActive: true }, orderBy: [{ order: "asc" }, { name: "asc" }] }),
    prisma.course.findMany({
      where: { status: "PUBLISHED", approvalStatus: "APPROVED", isFeatured: true },
      orderBy: { createdAt: "desc" },
      take: 8,
      select: {
        id: true,
        title: true,
        slug: true,
        description: true,
        category: true,
        level: true,
        price: true,
        salePrice: true,
        currencyCode: true,
        isFree: true,
        thumbnail: true,
        previewVideoUrl: true
      }
    }),
    prisma.faq.findMany({ where: { isActive: true }, orderBy: [{ order: "asc" }, { createdAt: "desc" }], take: 10 }),
    prisma.systemSetting.findMany({ where: { isPublic: true } })
  ]);

  return { heroes, categories, featuredCourses, faqs, settings };
}

async function pages() {
  return prisma.cmsPage.findMany({
    where: { status: "PUBLISHED" },
    orderBy: { updatedAt: "desc" },
    select: {
      id: true,
      title: true,
      slug: true,
      metaTitle: true,
      metaDescription: true,
      updatedAt: true
    }
  });
}

async function pageBySlug(slug) {
  return prisma.cmsPage.findUnique({
    where: { slug }
  });
}

async function settings() {
  return prisma.systemSetting.findMany({
    where: { isPublic: true },
    orderBy: [{ group: "asc" }, { key: "asc" }]
  });
}

async function categories() {
  return prisma.category.findMany({
    where: { isActive: true },
    orderBy: [{ order: "asc" }, { name: "asc" }]
  });
}

async function localization() {
  const [languages, currencies] = await Promise.all([
    prisma.language.findMany({ where: { isActive: true }, orderBy: { name: "asc" } }),
    prisma.currency.findMany({ where: { isActive: true }, orderBy: { code: "asc" } })
  ]);

  return { languages, currencies };
}

module.exports = {
  homepage,
  pages,
  pageBySlug,
  settings,
  categories,
  localization
};

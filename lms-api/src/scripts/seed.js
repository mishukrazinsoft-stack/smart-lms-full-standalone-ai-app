const prisma = require("../config/prisma");
const { hashPassword } = require("../utils/password");

async function main() {
  const admin = await prisma.user.upsert({
    where: { email: "admin@smartlms.local" },
    update: {},
    create: {
      name: "Admin User",
      email: "admin@smartlms.local",
      role: "ADMIN",
      passwordHash: await hashPassword("Admin@123")
    }
  });

  const instructor = await prisma.user.upsert({
    where: { email: "instructor@smartlms.local" },
    update: {},
    create: {
      name: "Instructor User",
      email: "instructor@smartlms.local",
      role: "INSTRUCTOR",
      passwordHash: await hashPassword("Instructor@123")
    }
  });

  const student = await prisma.user.upsert({
    where: { email: "student@smartlms.local" },
    update: {},
    create: {
      name: "Student User",
      email: "student@smartlms.local",
      role: "STUDENT",
      passwordHash: await hashPassword("Student@123")
    }
  });

  const courseOne = await prisma.course.upsert({
    where: { slug: "laravel-rest-api-mastery" },
    update: {},
    create: {
      title: "Laravel REST API Mastery",
      slug: "laravel-rest-api-mastery",
      description: "Learn how to build secure REST APIs with Laravel authentication, validation, resources, and deployment.",
      level: "Intermediate",
      category: "Backend Development",
      status: "PUBLISHED",
      publishedAt: new Date(),
      createdById: instructor.id
    }
  });

  const courseTwo = await prisma.course.upsert({
    where: { slug: "vue-dashboard-design" },
    update: {},
    create: {
      title: "Vue Dashboard Design",
      slug: "vue-dashboard-design",
      description: "Design responsive LMS and ERP dashboards using Vue components, API loading states, charts, and error handling.",
      level: "Beginner",
      category: "Frontend Development",
      status: "PUBLISHED",
      publishedAt: new Date(),
      createdById: instructor.id
    }
  });

  const courseThree = await prisma.course.upsert({
    where: { slug: "node-express-api-architecture" },
    update: {},
    create: {
      title: "Node Express API Architecture",
      slug: "node-express-api-architecture",
      description: "Build maintainable Node.js REST APIs with Express MVC, Prisma, authentication, services, and clean controllers.",
      level: "Intermediate",
      category: "Backend Development",
      status: "PUBLISHED",
      publishedAt: new Date(),
      createdById: instructor.id
    }
  });

  const moduleOne = await prisma.module.upsert({
    where: { id: "11111111-1111-1111-1111-111111111111" },
    update: {},
    create: {
      id: "11111111-1111-1111-1111-111111111111",
      title: "API Foundations",
      order: 1,
      courseId: courseOne.id
    }
  });

  await prisma.lesson.upsert({
    where: { id: "22222222-2222-2222-2222-222222222221" },
    update: {},
    create: {
      id: "22222222-2222-2222-2222-222222222221",
      title: "Laravel API Routing",
      content: "Create API routes, controllers, and resource responses.",
      type: "TEXT",
      durationMinutes: 15,
      order: 1,
      courseId: courseOne.id,
      moduleId: moduleOne.id
    }
  });

  await prisma.lesson.upsert({
    where: { id: "22222222-2222-2222-2222-222222222222" },
    update: {},
    create: {
      id: "22222222-2222-2222-2222-222222222222",
      title: "Laravel Sanctum Authentication",
      content: "Protect APIs using token authentication and middleware.",
      type: "TEXT",
      durationMinutes: 25,
      order: 2,
      courseId: courseOne.id,
      moduleId: moduleOne.id
    }
  });

  await prisma.lesson.upsert({
    where: { id: "33333333-3333-3333-3333-333333333331" },
    update: {},
    create: {
      id: "33333333-3333-3333-3333-333333333331",
      title: "Express MVC Folder Structure",
      content: "Organize routes, controllers, services, middlewares, and configs.",
      type: "TEXT",
      durationMinutes: 20,
      order: 1,
      courseId: courseThree.id
    }
  });

  await prisma.enrollment.upsert({
    where: {
      userId_courseId: {
        userId: student.id,
        courseId: courseOne.id
      }
    },
    update: {},
    create: {
      userId: student.id,
      courseId: courseOne.id,
      status: "ACTIVE"
    }
  });

  const quiz = await prisma.quiz.upsert({
    where: { id: "44444444-4444-4444-4444-444444444444" },
    update: {},
    create: {
      id: "44444444-4444-4444-4444-444444444444",
      title: "Laravel API Basics Exam",
      passMark: 2,
      courseId: courseOne.id
    }
  });

  await prisma.question.upsert({
    where: { id: "55555555-5555-5555-5555-555555555551" },
    update: {},
    create: {
      id: "55555555-5555-5555-5555-555555555551",
      quizId: quiz.id,
      text: "Laravel API routes are usually placed in routes/api.php.",
      correctBoolean: true,
      mark: 1
    }
  });

  await prisma.question.upsert({
    where: { id: "55555555-5555-5555-5555-555555555552" },
    update: {},
    create: {
      id: "55555555-5555-5555-5555-555555555552",
      quizId: quiz.id,
      text: "Sanctum cannot be used for API token authentication.",
      correctBoolean: false,
      mark: 1
    }
  });

  const aiDefaults = [
    "SMART_CHAT",
    "COURSE_SUMMARY",
    "ASK_LEARNING_TOPIC",
    "EXAM_QUESTION_GENERATOR",
    "NOTE_SUMMARY",
    "LESSON_EXPLAINER",
    "STUDY_PLAN"
  ];

  for (const featureKey of aiDefaults) {
    await prisma.aiFeatureSetting.upsert({
      where: {
        featureKey_role: {
          featureKey,
          role: "STUDENT"
        }
      },
      update: {},
      create: {
        featureKey,
        role: "STUDENT",
        isEnabled: true,
        dailyLimit: 20,
        monthlyLimit: 300,
        maxPromptChars: 4000
      }
    });

    await prisma.aiFeatureSetting.upsert({
      where: {
        featureKey_role: {
          featureKey,
          role: "INSTRUCTOR"
        }
      },
      update: {},
      create: {
        featureKey,
        role: "INSTRUCTOR",
        isEnabled: true,
        dailyLimit: 50,
        monthlyLimit: 1000,
        maxPromptChars: 8000
      }
    });
  }


  await prisma.currency.upsert({
    where: { code: "USD" },
    update: {},
    create: {
      code: "USD",
      name: "US Dollar",
      symbol: "$",
      exchangeRate: 1,
      isDefault: true,
      isActive: true
    }
  });

  await prisma.language.upsert({
    where: { code: "en" },
    update: {},
    create: {
      code: "en",
      name: "English",
      direction: "ltr",
      isDefault: true,
      isActive: true
    }
  });

  const categories = [
    { name: "Backend Development", slug: "backend-development", icon: "server" },
    { name: "Frontend Development", slug: "frontend-development", icon: "layout" },
    { name: "Data & AI", slug: "data-ai", icon: "brain" },
    { name: "Business", slug: "business", icon: "briefcase" }
  ];

  for (const category of categories) {
    await prisma.category.upsert({
      where: { slug: category.slug },
      update: {},
      create: category
    });
  }

  await prisma.instructorProfile.upsert({
    where: { userId: instructor.id },
    update: {
      status: "APPROVED",
      title: "Senior LMS Instructor",
      expertise: "Backend Development, API Architecture",
      commissionRate: 70
    },
    create: {
      userId: instructor.id,
      status: "APPROVED",
      title: "Senior LMS Instructor",
      bio: "Teaches practical software development and API architecture.",
      expertise: "Backend Development, API Architecture",
      commissionRate: 70
    }
  });

  await prisma.coupon.upsert({
    where: { code: "WELCOME20" },
    update: {},
    create: {
      code: "WELCOME20",
      title: "Welcome 20% Discount",
      type: "PERCENTAGE",
      value: 20,
      maxDiscount: 50,
      usageLimit: 100,
      isActive: true
    }
  });

  await prisma.systemSetting.upsert({
    where: { key: "site_info" },
    update: {},
    create: {
      group: "general",
      key: "site_info",
      value: {
        name: "Smart LMS",
        email: "support@smartlms.local",
        phone: "+8800000000000",
        currency: "USD"
      },
      isPublic: true
    }
  });

  await prisma.systemSetting.upsert({
    where: { key: "payment_gateways" },
    update: {},
    create: {
      group: "payment",
      key: "payment_gateways",
      value: {
        manual: true,
        stripe: false,
        paypal: false,
        razorpay: false,
        paystack: false,
        aamarpay: false
      },
      isPublic: false
    }
  });

  if ((await prisma.heroSection.count()) === 0) {
    await prisma.heroSection.create({
      data: {
        title: "Learn smarter with AI powered courses",
        subtitle: "A complete LMS with course marketplace, instructor tools, smart chat, OKM graph intelligence, and local AI.",
        buttonText: "Explore Courses",
        buttonUrl: "/courses",
        isActive: true
      }
    });
  }

  await prisma.cmsPage.upsert({
    where: { slug: "terms-and-conditions" },
    update: {},
    create: {
      title: "Terms and Conditions",
      slug: "terms-and-conditions",
      content: "Add your LMS terms and conditions from the admin CMS.",
      status: "PUBLISHED"
    }
  });

  await prisma.cmsPage.upsert({
    where: { slug: "privacy-policy" },
    update: {},
    create: {
      title: "Privacy Policy",
      slug: "privacy-policy",
      content: "Add your LMS privacy policy from the admin CMS.",
      status: "PUBLISHED"
    }
  });

  if ((await prisma.faq.count()) === 0) {
    await prisma.faq.create({
      data: {
        question: "Can students use AI assistance?",
        answer: "Yes. Admin can enable or disable AI features for students and instructors.",
        order: 1,
        isActive: true
      }
    });
  }

  if ((await prisma.notification.count()) === 0) {
    await prisma.notification.create({
      data: {
        title: "Welcome to Smart LMS",
        message: "Your full LMS system is ready with AI and OKM intelligence.",
        channel: "IN_APP",
        data: { type: "welcome" }
      }
    });
  }

  await prisma.course.update({
    where: { id: courseOne.id },
    data: { price: 49, salePrice: 29, currencyCode: "USD", isFeatured: true, thumbnail: "/placeholder-course.png" }
  });

  await prisma.course.update({
    where: { id: courseTwo.id },
    data: { price: 39, salePrice: 19, currencyCode: "USD", isFeatured: true, thumbnail: "/placeholder-course.png" }
  });

  await prisma.course.update({
    where: { id: courseThree.id },
    data: { price: 59, salePrice: 39, currencyCode: "USD", isFeatured: true, thumbnail: "/placeholder-course.png" }
  });

  console.log("Full LMS seed data completed.");

  console.log("Seed completed.");
  console.log("Admin:", admin.email, "Password: Admin@123");
  console.log("Instructor:", instructor.email, "Password: Instructor@123");
  console.log("Student:", student.email, "Password: Student@123");
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

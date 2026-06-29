const { z } = require("zod");
const prisma = require("../../config/prisma");
const ApiError = require("../../utils/apiError");
const { emitStudentEnrolled } = require("../../services/eventService");
const { audit } = require("../../services/auditService");

function money(value) {
  return Number(value || 0);
}

function courseSellPrice(course) {
  if (course.isFree) return 0;
  return money(course.salePrice ?? course.price);
}

async function addToCart(user, courseId) {
  const course = await prisma.course.findUnique({ where: { id: courseId } });
  if (!course || course.status !== "PUBLISHED") {
    throw new ApiError(404, "Published course not found.");
  }

  const item = await prisma.cartItem.upsert({
    where: {
      userId_courseId: {
        userId: user.id,
        courseId
      }
    },
    update: {
      price: courseSellPrice(course),
      currencyCode: course.currencyCode
    },
    create: {
      userId: user.id,
      courseId,
      price: courseSellPrice(course),
      currencyCode: course.currencyCode
    }
  });

  return item;
}

async function listCart(user) {
  const items = await prisma.cartItem.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" }
  });

  const courseIds = items.map((item) => item.courseId);
  const courses = await prisma.course.findMany({
    where: { id: { in: courseIds } },
    select: {
      id: true,
      title: true,
      slug: true,
      price: true,
      salePrice: true,
      currencyCode: true,
      thumbnail: true,
      createdById: true
    }
  });

  const courseMap = new Map(courses.map((course) => [course.id, course]));

  return items.map((item) => ({
    ...item,
    course: courseMap.get(item.courseId)
  }));
}

async function removeCartItem(user, id) {
  const item = await prisma.cartItem.findFirst({
    where: { id, userId: user.id }
  });

  if (!item) throw new ApiError(404, "Cart item not found.");

  await prisma.cartItem.delete({ where: { id } });
  return { deleted: true };
}

async function calculateDiscount(userId, couponCode, subtotal) {
  if (!couponCode) return { discountAmount: 0, coupon: null };

  const coupon = await prisma.coupon.findUnique({
    where: { code: couponCode.toUpperCase() }
  });

  if (!coupon || !coupon.isActive) {
    throw new ApiError(400, "Invalid coupon.");
  }

  const now = new Date();
  if (coupon.startsAt && coupon.startsAt > now) throw new ApiError(400, "Coupon is not active yet.");
  if (coupon.endsAt && coupon.endsAt < now) throw new ApiError(400, "Coupon has expired.");
  if (coupon.usageLimit && coupon.usedCount >= coupon.usageLimit) throw new ApiError(400, "Coupon usage limit reached.");

  let discount = 0;

  if (coupon.type === "PERCENTAGE") {
    discount = subtotal * (Number(coupon.value) / 100);
    if (coupon.maxDiscount) {
      discount = Math.min(discount, Number(coupon.maxDiscount));
    }
  } else {
    discount = Number(coupon.value);
  }

  discount = Math.min(discount, subtotal);

  return {
    discountAmount: Number(discount.toFixed(2)),
    coupon
  };
}

async function checkout(user, payload) {
  const schema = z.object({
    couponCode: z.string().optional(),
    paymentMethod: z.enum(["manual", "free", "stripe", "paypal", "razorpay", "paystack", "aamarpay"]).default("manual")
  });
  const data = schema.parse(payload || {});

  const cartItems = await listCart(user);
  if (!cartItems.length) {
    throw new ApiError(400, "Cart is empty.");
  }

  const courseIds = cartItems.map((item) => item.courseId);
  const existingEnrollments = await prisma.enrollment.findMany({
    where: {
      userId: user.id,
      courseId: { in: courseIds }
    }
  });
  const existingSet = new Set(existingEnrollments.map((enrollment) => enrollment.courseId));

  const payableItems = cartItems.filter((item) => !existingSet.has(item.courseId));
  if (!payableItems.length) {
    throw new ApiError(400, "You are already enrolled in all cart courses.");
  }

  const subtotal = payableItems.reduce((sum, item) => sum + money(item.price), 0);
  const { discountAmount, coupon } = await calculateDiscount(user.id, data.couponCode, subtotal);
  const totalAmount = Math.max(subtotal - discountAmount, 0);
  const isPaid = totalAmount === 0 || data.paymentMethod === "manual";

  const order = await prisma.order.create({
    data: {
      userId: user.id,
      orderNumber: `ORD-${Date.now()}`,
      subtotal,
      discountAmount,
      totalAmount,
      currencyCode: payableItems[0]?.currencyCode || "USD",
      couponCode: coupon?.code || null,
      status: isPaid ? "CONFIRMED" : "PENDING",
      paymentStatus: isPaid ? "PAID" : "UNPAID",
      paymentMethod: data.paymentMethod
    }
  });

  for (const item of payableItems) {
    const course = item.course;
    const orderItem = await prisma.orderItem.create({
      data: {
        orderId: order.id,
        courseId: item.courseId,
        instructorId: course?.createdById || null,
        title: course?.title || "Course",
        price: item.price,
        currencyCode: item.currencyCode
      }
    });

    if (isPaid) {
      const enrollment = await prisma.enrollment.upsert({
        where: {
          userId_courseId: {
            userId: user.id,
            courseId: item.courseId
          }
        },
        update: {
          status: "ACTIVE"
        },
        create: {
          userId: user.id,
          courseId: item.courseId,
          status: "ACTIVE"
        }
      });

      if (course) {
        await emitStudentEnrolled(user, course);
      }

      if (course?.createdById) {
        const profile = await prisma.instructorProfile.findUnique({
          where: { userId: course.createdById }
        });

        const commissionRate = profile ? Number(profile.commissionRate) : 70;
        const netAmount = Number(item.price) * (commissionRate / 100);

        await prisma.instructorEarning.create({
          data: {
            instructorId: course.createdById,
            courseId: item.courseId,
            orderId: order.id,
            orderItemId: orderItem.id,
            grossAmount: item.price,
            commissionRate,
            netAmount
          }
        });

        await prisma.instructorProfile.upsert({
          where: { userId: course.createdById },
          update: {
            totalEarnings: { increment: netAmount },
            availableBalance: { increment: netAmount }
          },
          create: {
            userId: course.createdById,
            status: "APPROVED",
            commissionRate,
            totalEarnings: netAmount,
            availableBalance: netAmount
          }
        });
      }
    }
  }

  await prisma.paymentTransaction.create({
    data: {
      orderId: order.id,
      userId: user.id,
      gateway: data.paymentMethod,
      transactionId: `TXN-${Date.now()}`,
      amount: totalAmount,
      currencyCode: order.currencyCode,
      status: isPaid ? "PAID" : "UNPAID",
      rawResponse: {
        mode: "local-simulated",
        note: "Replace with real payment gateway callback in production."
      }
    }
  });

  if (coupon) {
    await prisma.coupon.update({
      where: { id: coupon.id },
      data: { usedCount: { increment: 1 } }
    });
    await prisma.couponRedemption.create({
      data: {
        couponId: coupon.id,
        userId: user.id,
        orderId: order.id,
        amount: discountAmount
      }
    });
  }

  await prisma.cartItem.deleteMany({ where: { userId: user.id } });
  await audit({ actorId: user.id, action: "CHECKOUT", module: "orders", details: { orderId: order.id } });

  return prisma.order.findUnique({ where: { id: order.id } });
}

async function myOrders(user) {
  const orders = await prisma.order.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" }
  });

  const orderIds = orders.map((order) => order.id);
  const items = await prisma.orderItem.findMany({
    where: { orderId: { in: orderIds } }
  });

  return orders.map((order) => ({
    ...order,
    items: items.filter((item) => item.orderId === order.id)
  }));
}

async function requestRefund(user, payload) {
  const schema = z.object({
    orderId: z.string().uuid(),
    reason: z.string().min(5)
  });
  const data = schema.parse(payload);

  const order = await prisma.order.findFirst({
    where: {
      id: data.orderId,
      userId: user.id,
      paymentStatus: "PAID"
    }
  });

  if (!order) {
    throw new ApiError(404, "Paid order not found.");
  }

  return prisma.refundRequest.create({
    data: {
      orderId: order.id,
      userId: user.id,
      reason: data.reason,
      amount: order.totalAmount
    }
  });
}

async function toggleWishlist(user, courseId) {
  const exists = await prisma.wishlist.findUnique({
    where: {
      userId_courseId: {
        userId: user.id,
        courseId
      }
    }
  });

  if (exists) {
    await prisma.wishlist.delete({ where: { id: exists.id } });
    return { wished: false };
  }

  await prisma.wishlist.create({
    data: {
      userId: user.id,
      courseId
    }
  });

  return { wished: true };
}

async function myWishlist(user) {
  const wishlist = await prisma.wishlist.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" }
  });

  const courses = await prisma.course.findMany({
    where: { id: { in: wishlist.map((item) => item.courseId) } }
  });

  return wishlist.map((item) => ({
    ...item,
    course: courses.find((course) => course.id === item.courseId)
  }));
}

async function createReview(user, payload) {
  const schema = z.object({
    courseId: z.string().uuid(),
    rating: z.number().int().min(1).max(5),
    comment: z.string().optional()
  });
  const data = schema.parse(payload);

  const enrollment = await prisma.enrollment.findUnique({
    where: {
      userId_courseId: {
        userId: user.id,
        courseId: data.courseId
      }
    }
  });

  if (!enrollment) {
    throw new ApiError(400, "Only enrolled students can review this course.");
  }

  return prisma.courseReview.upsert({
    where: {
      userId_courseId: {
        userId: user.id,
        courseId: data.courseId
      }
    },
    update: {
      rating: data.rating,
      comment: data.comment
    },
    create: {
      userId: user.id,
      courseId: data.courseId,
      rating: data.rating,
      comment: data.comment
    }
  });
}

async function courseReviews(courseId) {
  return prisma.courseReview.findMany({
    where: {
      courseId,
      isApproved: true
    },
    orderBy: { createdAt: "desc" }
  });
}

module.exports = {
  addToCart,
  listCart,
  removeCartItem,
  checkout,
  myOrders,
  requestRefund,
  toggleWishlist,
  myWishlist,
  createReview,
  courseReviews
};

# Full Smart LMS API Examples

## Login

```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@smartlms.local","password":"Admin@123"}'
```

## Public Homepage

```bash
curl http://localhost:5000/api/public/homepage
```

## Admin Dashboard

```bash
curl http://localhost:5000/api/admin/full/dashboard \
  -H "Authorization: Bearer ADMIN_TOKEN"
```

## Create Category

```bash
curl -X POST http://localhost:5000/api/admin/full/categories \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer ADMIN_TOKEN" \
  -d '{"name":"Mobile Development","icon":"phone","order":5,"isActive":true}'
```

## Create Coupon

```bash
curl -X POST http://localhost:5000/api/admin/full/coupons \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer ADMIN_TOKEN" \
  -d '{"code":"SAVE10","title":"Save 10 Percent","type":"PERCENTAGE","value":10,"isActive":true}'
```

## Add Course to Cart

```bash
curl -X POST http://localhost:5000/api/ecommerce/cart/COURSE_ID \
  -H "Authorization: Bearer STUDENT_TOKEN"
```

## Checkout

```bash
curl -X POST http://localhost:5000/api/ecommerce/checkout \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer STUDENT_TOKEN" \
  -d '{"couponCode":"WELCOME20","paymentMethod":"manual"}'
```

## Request Refund

```bash
curl -X POST http://localhost:5000/api/ecommerce/refunds \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer STUDENT_TOKEN" \
  -d '{"orderId":"ORDER_ID","reason":"I purchased the wrong course"}'
```

## Instructor Dashboard

```bash
curl http://localhost:5000/api/instructor/dashboard \
  -H "Authorization: Bearer INSTRUCTOR_TOKEN"
```

## Instructor Withdraw Request

```bash
curl -X POST http://localhost:5000/api/instructor/withdraws \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer INSTRUCTOR_TOKEN" \
  -d '{"amount":10,"method":"bank","accountDetails":{"bank":"Demo Bank","account":"123456"}}'
```

## Student Dashboard

```bash
curl http://localhost:5000/api/student/dashboard \
  -H "Authorization: Bearer STUDENT_TOKEN"
```

## Support Ticket

```bash
curl -X POST http://localhost:5000/api/support/tickets \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer STUDENT_TOKEN" \
  -d '{"subject":"Course video issue","message":"The video is not loading","priority":"normal"}'
```

## AI Chat

```bash
curl -X POST http://localhost:5000/api/ai/chat \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer STUDENT_TOKEN" \
  -d '{"courseId":"COURSE_ID","message":"Explain middleware simply"}'
```

## Generate Exam Questions

```bash
curl -X POST http://localhost:5000/api/ai/generate-exam-questions \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer INSTRUCTOR_TOKEN" \
  -d '{"courseId":"COURSE_ID","questionType":"multiple_choice","totalQuestions":10,"difficulty":"medium"}'
```

## Admin AI Settings

```bash
curl http://localhost:5000/api/admin/ai/settings \
  -H "Authorization: Bearer ADMIN_TOKEN"
```

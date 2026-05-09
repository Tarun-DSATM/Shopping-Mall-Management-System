# Quick Start - Razorpay Payment Integration

## ⚡ 5-Minute Setup

### Step 1: Get Razorpay Credentials
1. Go to https://razorpay.com
2. Sign up and login
3. Dashboard → Settings → API Keys
4. Copy **Key ID** and **Key Secret** (test keys)

### Step 2: Configure Frontend
Create `frontend/.env`:
```env
VITE_API_BASE_URL=http://localhost:8081/api
VITE_RAZORPAY_KEY_ID=rzp_test_YOUR_KEY_HERE
```

### Step 3: Configure Backend
Create `backend/.env` (or set system environment variables):
```
RAZORPAY_KEY_ID=rzp_test_YOUR_KEY_HERE
RAZORPAY_KEY_SECRET=YOUR_SECRET_HERE
```

### Step 4: Build & Run

**Terminal 1 - Backend:**
```bash
cd backend
./mvnw clean install
./mvnw spring-boot:run
```

**Terminal 2 - Frontend:**
```bash
cd frontend
npm run dev
```

### Step 5: Test Payment

1. Open http://localhost:5173
2. Login with test account
3. Add products to cart
4. Click "Proceed to Checkout"
5. Fill customer details
6. Click "Proceed to Payment"
7. Use test card: **4111 1111 1111 1111**
8. Verify payment success

---

## 📁 Files Created

### Frontend
```
frontend/
├── src/pages/
│   ├── Checkout.tsx (NEW)
│   ├── OrderSuccess.tsx (NEW)
│   └── Cart.tsx (UPDATED)
├── src/App.tsx (UPDATED)
└── .env.example (NEW)
```

### Backend  
```
backend/src/main/java/com/mall/backend/
├── entity/
│   └── Payment.java (NEW)
├── dto/
│   ├── PaymentOrderRequest.java (NEW)
│   ├── PaymentOrderResponse.java (NEW)
│   ├── PaymentVerificationRequest.java (NEW)
│   └── PaymentVerificationResponse.java (NEW)
├── repository/
│   └── PaymentRepository.java (NEW)
├── service/
│   └── PaymentService.java (NEW)
├── controller/
│   └── PaymentController.java (NEW)
└── application.properties (UPDATED)
```

---

## 🔗 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/payment/create-order` | Create Razorpay order |
| POST | `/api/payment/verify-payment` | Verify & save payment |
| GET | `/api/payment/order/{orderId}` | Get payment details |
| GET | `/api/payment/user/{userId}` | Get user payments |

---

## 🧪 Test Cards

| Card Number | Type | Status |
|-------------|------|--------|
| 4111 1111 1111 1111 | Visa | Success |
| 5555 5555 5555 4444 | Mastercard | Success |
| 3782 822463 10005 | Amex | Success |

Any future expiry date, any 3-digit CVV

---

## ✅ Checklist

- [ ] Get Razorpay credentials
- [ ] Configure `.env` files
- [ ] Backend dependencies installed (`mvn clean install`)
- [ ] Backend running on port 8081
- [ ] Frontend running on port 5173
- [ ] Test payment with test card
- [ ] Verify payment saved in database
- [ ] Check order success page displays correctly

---

## 🐛 Common Issues

### "Cannot find module 'razorpay'"
```bash
cd frontend
npm install
```

### "Connection refused to localhost:8081"
- Ensure backend is running: `./mvnw spring-boot:run`
- Check port in `application.properties`

### "Invalid API key"
- Verify Razorpay credentials in environment variables
- Use TEST keys, not live keys

---

## 📞 Need Help?

Check files:
- `CHECKOUT_SETUP_GUIDE.md` - Detailed guide
- `NODEJS_BACKEND_ALTERNATIVE.js` - Node.js backend reference
- Browser DevTools Console - Frontend errors
- Backend logs - Server errors

---

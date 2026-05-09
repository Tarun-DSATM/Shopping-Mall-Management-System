# Shopping Mall - Checkout & Payment Integration Guide

## 🎯 Overview
This guide explains how to set up and configure the complete checkout and payment system using Razorpay payment gateway.

---

## 📋 Frontend Components Created

### 1. **Checkout.tsx**
- Customer details form with validation
- Order summary display
- Payment processing with loading state
- Error handling

### 2. **OrderSuccess.tsx**
- Success message display
- Order details confirmation
- Payment information display

### 3. **Updated Cart.tsx**
- Added "Proceed to Checkout" button
- Navigates to checkout page

---

## 🔧 Setup Instructions

### Frontend Setup

#### 1. Create `.env` file in `frontend/` directory:
```env
VITE_API_BASE_URL=http://localhost:8081/api
VITE_RAZORPAY_KEY_ID=rzp_test_XXXXXXXXXXXX
```

Replace `rzp_test_XXXXXXXXXXXX` with your actual Razorpay test key ID from:
- Go to [Razorpay Dashboard](https://dashboard.razorpay.com)
- Settings → API Keys
- Copy your Test Key ID

#### 2. Update `frontend/src/services/api.ts`:
The API file is already configured to use the backend base URL.

#### 3. Install Razorpay Script
The script is automatically loaded in `App.tsx` via:
```html
<script src="https://checkout.razorpay.com/v1/checkout.js"></script>
```

---

## 🔐 Backend Setup (Spring Boot)

### 1. Update `pom.xml`
Already updated with Razorpay dependency:
```xml
<dependency>
    <groupId>com.razorpay</groupId>
    <artifactId>razorpay-java</artifactId>
    <version>1.4.5</version>
</dependency>
```

### 2. Configure `application.properties`
Update in `backend/src/main/resources/application.properties`:
```properties
# Razorpay Configuration
razorpay.key.id=${RAZORPAY_KEY_ID:rzp_test_XXXXXXXXXXXX}
razorpay.key.secret=${RAZORPAY_KEY_SECRET:xxxxxxxxxxxxxxxxxxxx}
```

### 3. Get Razorpay Credentials
1. Create/Login to [Razorpay Account](https://razorpay.com)
2. Dashboard → Settings → API Keys
3. Copy:
   - **Key ID** (Public Key)
   - **Key Secret** (Secret Key)

### 4. Set Environment Variables

#### Windows (Command Prompt):
```cmd
setx RAZORPAY_KEY_ID "rzp_test_XXXXXXXXXXXX"
setx RAZORPAY_KEY_SECRET "xxxxxxxxxxxxxxxx"
```

#### Windows (PowerShell):
```powershell
$env:RAZORPAY_KEY_ID="rzp_test_XXXXXXXXXXXX"
$env:RAZORPAY_KEY_SECRET="xxxxxxxxxxxxxxxx"
```

#### Linux/Mac:
```bash
export RAZORPAY_KEY_ID="rzp_test_XXXXXXXXXXXX"
export RAZORPAY_KEY_SECRET="xxxxxxxxxxxxxxxx"
```

### 5. Build Backend
```bash
cd backend
./mvnw clean install
./mvnw spring-boot:run
```

---

## 🚀 Running the Application

### Terminal 1: Start Backend
```bash
cd backend
./mvnw spring-boot:run
# Backend runs on http://localhost:8081
```

### Terminal 2: Start Frontend
```bash
cd frontend
npm run dev
# Frontend runs on http://localhost:5173 or 5174
```

---

## 📡 API Endpoints

### 1. Create Payment Order
**POST** `/api/payment/create-order`

Request:
```json
{
  "amount": 1000.00,
  "currency": "INR",
  "receipt": "receipt_123456",
  "customerEmail": "user@example.com",
  "customerPhone": "9876543210"
}
```

Response:
```json
{
  "orderId": "order_XXXXXXXXXXXXX",
  "keyId": "rzp_test_XXXXXXXXXXXX",
  "message": "Order created successfully"
}
```

### 2. Verify Payment
**POST** `/api/payment/verify-payment`

Request:
```json
{
  "razorpay_order_id": "order_XXXXXXXXXXXXX",
  "razorpay_payment_id": "pay_XXXXXXXXXXXXX",
  "razorpay_signature": "signature_hex_string",
  "orderDetails": {
    "items": [...],
    "customer": {...},
    "totalAmount": 1050.00,
    "userId": 1
  }
}
```

Response:
```json
{
  "success": true,
  "message": "Payment verified successfully",
  "orderId": 1,
  "paymentId": "pay_XXXXXXXXXXXXX",
  "status": "SUCCESS"
}
```

### 3. Get Payment by Order ID
**GET** `/api/payment/order/{orderId}`

### 4. Get User Payments
**GET** `/api/payment/user/{userId}`

---

## 🧪 Testing Checkout Flow

### Test with Razorpay Test Credentials

1. **Add Product to Cart**
   - Browse products on `/customer`
   - Click + button to add items
   - Click "Cart" button

2. **Proceed to Checkout**
   - Click "Proceed to Checkout"
   - Fill in customer details
   - Click "Proceed to Payment"

3. **Test Payment (Using Razorpay Test Mode)**
   - Use test card: **4111 1111 1111 1111**
   - Any future expiry date
   - Any 3-digit CVV
   - Any name

4. **Verify Success**
   - You should see "Payment Successful" page
   - Order details will be displayed
   - Cart will be automatically cleared
   - Payment record saved in database

---

## 🗄️ Database Schema

### Payment Table
```
CREATE TABLE payments (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    order_id VARCHAR(255) NOT NULL UNIQUE,
    payment_id VARCHAR(255) NOT NULL UNIQUE,
    signature VARCHAR(255) NOT NULL,
    user_id BIGINT NOT NULL,
    amount DECIMAL(10, 2) NOT NULL,
    currency VARCHAR(10) NOT NULL,
    status VARCHAR(50) NOT NULL,
    customer_name VARCHAR(255),
    customer_email VARCHAR(255),
    customer_phone VARCHAR(20),
    customer_address VARCHAR(500),
    customer_city VARCHAR(100),
    customer_state VARCHAR(100),
    customer_postal_code VARCHAR(20),
    order_items TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
```

---

## 🔒 Security Best Practices

1. **Never expose secret keys in frontend**
   - Keys are kept only in backend
   - Environment variables used for secrets

2. **Verify Signature on Backend**
   - All payments verified using HMAC-SHA256
   - Prevents payment tampering

3. **Use HTTPS in Production**
   - Razorpay requires HTTPS for live mode
   - Update API endpoint in production

4. **Validate Customer Data**
   - All form fields validated on frontend
   - Backend validation also recommended

---

## 📦 Node.js/Express Alternative (Optional)

If you prefer Node.js backend instead of Spring Boot:

### 1. Install Dependencies
```bash
npm install express razorpay axios body-parser cors
```

### 2. Create `backend-node/payment.js`

See the Node.js example section below.

---

## ⚠️ Troubleshooting

### 1. "Razorpay is not defined"
- Ensure Razorpay script is loaded
- Check browser console for script loading errors
- Clear browser cache and reload

### 2. "Invalid API key"
- Verify Razorpay credentials in environment variables
- Check key ID and secret are correct
- Test with Razorpay dashboard test keys

### 3. "Payment verification failed"
- Ensure backend and frontend are on same network
- Check CORS configuration
- Verify signature calculation is correct

### 4. "Order not found"
- Ensure backend is running
- Check API endpoint is correct
- Verify order ID format

---

## 📞 Support

- **Razorpay Docs**: https://razorpay.com/docs/
- **Frontend Issues**: Check browser DevTools console
- **Backend Issues**: Check backend logs

---

## 🎉 Next Steps

1. ✅ Test payment in test mode
2. ✅ Verify orders are saved in database
3. ✅ Implement order history page
4. ✅ Setup admin dashboard for payments
5. ✅ Switch to live keys when ready
6. ✅ Setup email notifications

---

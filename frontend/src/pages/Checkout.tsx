import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCartStore } from '../hooks/useCartStore';
import { useAuthStore } from '../hooks/useAuthStore';
import api from '../services/api';

declare global {
  interface Window {
    Razorpay: any;
  }
}

interface FormData {
  fullName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  postalCode: string;
}

interface FormErrors {
  [key: string]: string;
}

export default function Checkout() {
  const navigate = useNavigate();
  const { items, getTotalPrice, clearCart } = useCartStore();
  const { user } = useAuthStore();
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState<FormErrors>({});
  const [paymentError, setPaymentError] = useState('');

  const totalPrice = getTotalPrice();
  const shipping = 50;
  const tax = totalPrice * 0.05;
  const finalTotal = totalPrice + shipping + tax;

  const [formData, setFormData] = useState<FormData>({
    fullName: user?.username || '',
    email: user?.email || '',
    phone: '',
    address: '',
    city: '',
    state: '',
    postalCode: '',
  });

  const validateForm = (): boolean => {
    const newErrors: FormErrors = {};

    if (!formData.fullName.trim()) newErrors.fullName = 'Full name is required';
    if (!formData.email.trim()) newErrors.email = 'Email is required';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) newErrors.email = 'Invalid email address';
    if (!formData.phone.trim()) newErrors.phone = 'Phone number is required';
    if (!/^\d{10}$/.test(formData.phone.replace(/\D/g, ''))) newErrors.phone = 'Phone must be 10 digits';
    if (!formData.address.trim()) newErrors.address = 'Address is required';
    if (!formData.city.trim()) newErrors.city = 'City is required';
    if (!formData.state.trim()) newErrors.state = 'State is required';
    if (!formData.postalCode.trim()) newErrors.postalCode = 'Postal code is required';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value,
    }));
    // Clear error for this field when user starts typing
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: '',
      }));
    }
  };

  const handleCheckout = async () => {
    if (!validateForm()) {
      console.log('Form validation failed');
      return;
    }

    setIsLoading(true);
    setPaymentError('');

    try {
      // Step 1: Create order on backend
      const orderResponse = await api.post('/api/payment/create-order', {
        amount: Math.round(finalTotal * 100), // Razorpay expects amount in paise
        currency: 'INR',
        receipt: `receipt_${Date.now()}`,
        customerEmail: formData.email,
        customerPhone: formData.phone,
      });

      const { orderId, keyId } = orderResponse.data;

      // Step 2: Initialize Razorpay
      const options = {
        key: keyId, // Razorpay Key ID
        amount: Math.round(finalTotal * 100),
        currency: 'INR',
        name: 'Shopping Mall',
        description: `Order for ${formData.fullName}`,
        order_id: orderId,
        prefill: {
          name: formData.fullName,
          email: formData.email,
          contact: formData.phone,
        },
        handler: async (response: any) => {
          try {
            // Step 3: Verify payment on backend
            const verifyResponse = await api.post('/api/payment/verify-payment', {
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
              orderDetails: {
                items: items,
                customer: formData,
                totalAmount: finalTotal,
                userId: user?.id,
              },
            });

            if (verifyResponse.data.success) {
              console.log('Payment successful:', verifyResponse.data);
              // Clear cart and navigate to success page
              clearCart();
              navigate('/order-success', {
                state: {
                  orderId: verifyResponse.data.orderId,
                  paymentId: response.razorpay_payment_id,
                  amount: finalTotal,
                  customerName: formData.fullName,
                },
              });
            }
          } catch (error: any) {
            console.error('Payment verification failed:', error);
            setPaymentError(
              error.response?.data?.message || 'Payment verification failed. Please try again.'
            );
          } finally {
            setIsLoading(false);
          }
        },
        modal: {
          ondismiss: () => {
            setIsLoading(false);
            setPaymentError('Payment cancelled. Please try again.');
          },
        },
      };

      const razorpay = new window.Razorpay(options);
      razorpay.open();
    } catch (error: any) {
      console.error('Checkout error:', error);
      setPaymentError(
        error.response?.data?.message || 'Failed to create order. Please try again.'
      );
      setIsLoading(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-lg text-muted-foreground mb-4">Your cart is empty</p>
        <button 
          onClick={() => navigate('/customer')}
          className="px-6 py-2 bg-primary text-primary-foreground rounded-md shadow hover:bg-primary/90 transition-colors"
        >
          Back to Shopping
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center gap-4">
        <button 
          onClick={() => navigate('/cart')}
          className="px-4 py-2 bg-secondary text-secondary-foreground rounded-md shadow hover:bg-secondary/80 transition-colors"
        >
          ← Back
        </button>
        <h1 className="text-3xl font-bold text-foreground">Checkout</h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left: Customer Details Form */}
        <div className="lg:col-span-2 space-y-6">
          {/* Order Summary */}
          <div className="bg-card border border-border rounded-lg p-6">
            <h2 className="text-lg font-semibold text-foreground mb-4">Order Summary</h2>
            <div className="space-y-3">
              {items.map((item) => (
                <div key={item.id} className="flex justify-between items-center">
                  <span className="text-foreground">
                    {item.name} x {item.quantity}
                  </span>
                  <span className="font-semibold text-foreground">
                    ₹{(item.price * item.quantity).toFixed(2)}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Customer Details Form */}
          <div className="bg-card border border-border rounded-lg p-6 space-y-4">
            <h2 className="text-lg font-semibold text-foreground">Delivery Information</h2>

            {/* Full Name */}
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">
                Full Name *
              </label>
              <input
                type="text"
                name="fullName"
                value={formData.fullName}
                onChange={handleInputChange}
                className={`w-full px-4 py-2 rounded-lg border ${
                  errors.fullName ? 'border-red-500' : 'border-border'
                } bg-background text-foreground focus:outline-none focus:border-primary`}
                placeholder="Enter your full name"
              />
              {errors.fullName && <p className="text-red-500 text-xs mt-1">{errors.fullName}</p>}
            </div>

            {/* Email */}
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">
                Email *
              </label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleInputChange}
                className={`w-full px-4 py-2 rounded-lg border ${
                  errors.email ? 'border-red-500' : 'border-border'
                } bg-background text-foreground focus:outline-none focus:border-primary`}
                placeholder="Enter your email"
              />
              {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email}</p>}
            </div>

            {/* Phone */}
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">
                Phone Number *
              </label>
              <input
                type="tel"
                name="phone"
                value={formData.phone}
                onChange={handleInputChange}
                className={`w-full px-4 py-2 rounded-lg border ${
                  errors.phone ? 'border-red-500' : 'border-border'
                } bg-background text-foreground focus:outline-none focus:border-primary`}
                placeholder="Enter 10-digit phone number"
              />
              {errors.phone && <p className="text-red-500 text-xs mt-1">{errors.phone}</p>}
            </div>

            {/* Address */}
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">
                Address *
              </label>
              <textarea
                name="address"
                value={formData.address}
                onChange={handleInputChange}
                rows={3}
                className={`w-full px-4 py-2 rounded-lg border ${
                  errors.address ? 'border-red-500' : 'border-border'
                } bg-background text-foreground focus:outline-none focus:border-primary`}
                placeholder="Enter delivery address"
              />
              {errors.address && <p className="text-red-500 text-xs mt-1">{errors.address}</p>}
            </div>

            {/* City */}
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">
                City *
              </label>
              <input
                type="text"
                name="city"
                value={formData.city}
                onChange={handleInputChange}
                className={`w-full px-4 py-2 rounded-lg border ${
                  errors.city ? 'border-red-500' : 'border-border'
                } bg-background text-foreground focus:outline-none focus:border-primary`}
                placeholder="Enter city"
              />
              {errors.city && <p className="text-red-500 text-xs mt-1">{errors.city}</p>}
            </div>

            {/* State and Postal Code */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">
                  State *
                </label>
                <input
                  type="text"
                  name="state"
                  value={formData.state}
                  onChange={handleInputChange}
                  className={`w-full px-4 py-2 rounded-lg border ${
                    errors.state ? 'border-red-500' : 'border-border'
                  } bg-background text-foreground focus:outline-none focus:border-primary`}
                  placeholder="Enter state"
                />
                {errors.state && <p className="text-red-500 text-xs mt-1">{errors.state}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-foreground mb-2">
                  Postal Code *
                </label>
                <input
                  type="text"
                  name="postalCode"
                  value={formData.postalCode}
                  onChange={handleInputChange}
                  className={`w-full px-4 py-2 rounded-lg border ${
                    errors.postalCode ? 'border-red-500' : 'border-border'
                  } bg-background text-foreground focus:outline-none focus:border-primary`}
                  placeholder="Enter postal code"
                />
                {errors.postalCode && <p className="text-red-500 text-xs mt-1">{errors.postalCode}</p>}
              </div>
            </div>
          </div>
        </div>

        {/* Right: Payment Summary */}
        <div className="bg-card border border-border rounded-lg p-6 h-fit sticky top-6 space-y-4">
          <h2 className="text-lg font-semibold text-foreground">Payment Summary</h2>

          <div className="space-y-2 border-t border-border pt-4">
            <div className="flex justify-between text-foreground">
              <span>Subtotal</span>
              <span>₹{totalPrice.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-muted-foreground text-sm">
              <span>Shipping</span>
              <span>₹{shipping.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-muted-foreground text-sm">
              <span>Tax (5%)</span>
              <span>₹{tax.toFixed(2)}</span>
            </div>
          </div>

          <div className="border-t border-border pt-4">
            <div className="flex justify-between text-lg font-bold text-foreground">
              <span>Total</span>
              <span>₹{finalTotal.toFixed(2)}</span>
            </div>
          </div>

          {paymentError && (
            <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg text-sm">
              {paymentError}
            </div>
          )}

          <button
            onClick={handleCheckout}
            disabled={isLoading}
            className={`w-full py-3 rounded-lg font-semibold text-white transition-colors ${
              isLoading
                ? 'bg-gray-400 cursor-not-allowed'
                : 'bg-primary hover:bg-primary/90'
            }`}
          >
            {isLoading ? (
              <div className="flex items-center justify-center gap-2">
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                Processing...
              </div>
            ) : (
              'Proceed to Payment'
            )}
          </button>

          <p className="text-xs text-muted-foreground text-center mt-4">
            Your payment is secure and processed by Razorpay
          </p>
        </div>
      </div>
    </div>
  );
}

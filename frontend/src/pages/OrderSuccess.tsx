import { useNavigate, useLocation } from 'react-router-dom';
import { useEffect, useState } from 'react';

export default function OrderSuccess() {
  const navigate = useNavigate();
  const location = useLocation();
  const [orderData, setOrderData] = useState<any>(null);

  useEffect(() => {
    if (location.state) {
      setOrderData(location.state);
    } else {
      // Redirect to customer page if accessed directly
      navigate('/customer');
    }
  }, [location, navigate]);

  if (!orderData) {
    return null;
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="bg-card border border-border rounded-lg p-8 max-w-md w-full text-center space-y-6">
        {/* Success Icon */}
        <div className="flex justify-center">
          <div className="w-16 h-16 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center">
            <svg
              className="w-8 h-8 text-green-600 dark:text-green-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M5 13l4 4L19 7"
              />
            </svg>
          </div>
        </div>

        {/* Success Message */}
        <div>
          <h1 className="text-2xl font-bold text-foreground mb-2">Payment Successful!</h1>
          <p className="text-muted-foreground">
            Thank you for your purchase. Your order has been confirmed.
          </p>
        </div>

        {/* Order Details */}
        <div className="bg-muted/50 rounded-lg p-4 space-y-3 text-left">
          <div className="flex justify-between">
            <span className="text-muted-foreground">Order ID:</span>
            <span className="font-semibold text-foreground">{orderData.orderId}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Payment ID:</span>
            <span className="font-semibold text-foreground">{orderData.paymentId}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Customer Name:</span>
            <span className="font-semibold text-foreground">{orderData.customerName}</span>
          </div>
          <div className="flex justify-between border-t border-border pt-3">
            <span className="text-muted-foreground">Total Amount:</span>
            <span className="text-lg font-bold text-primary">₹{orderData.amount.toFixed(2)}</span>
          </div>
        </div>

        {/* Message */}
        <p className="text-sm text-muted-foreground">
          A confirmation email has been sent to your registered email address. Your order will be delivered within 3-5 business days.
        </p>

        {/* Buttons */}
        <div className="space-y-2">
          <button
            onClick={() => navigate('/customer')}
            className="w-full px-6 py-3 bg-primary text-primary-foreground rounded-lg font-semibold hover:bg-primary/90 transition-colors"
          >
            Continue Shopping
          </button>
          <button
            onClick={() => navigate('/cart')}
            className="w-full px-6 py-3 bg-secondary text-secondary-foreground rounded-lg font-semibold hover:bg-secondary/80 transition-colors"
          >
            View Cart
          </button>
        </div>

        {/* Support */}
        <p className="text-xs text-muted-foreground">
          Need help? <a href="#" className="text-primary hover:underline">Contact Support</a>
        </p>
      </div>
    </div>
  );
}

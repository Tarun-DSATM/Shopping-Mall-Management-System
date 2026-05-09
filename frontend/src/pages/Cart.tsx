import { useNavigate } from 'react-router-dom';
import { useCartStore } from '../hooks/useCartStore';

export default function Cart() {
  const navigate = useNavigate();
  const { items, removeItem, updateQuantity, clearCart, getTotalPrice } = useCartStore();
  const totalPrice = getTotalPrice();

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-foreground">Shopping Cart</h1>
        <button 
          onClick={() => navigate('/customer')}
          className="px-4 py-2 bg-secondary text-secondary-foreground rounded-md shadow hover:bg-secondary/80 transition-colors"
        >
          Continue Shopping
        </button>
      </div>

      {items.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-lg text-muted-foreground mb-4">Your cart is empty</p>
          <button 
            onClick={() => navigate('/customer')}
            className="px-6 py-2 bg-primary text-primary-foreground rounded-md shadow hover:bg-primary/90 transition-colors"
          >
            Start Shopping
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Cart Items */}
          <div className="lg:col-span-2 space-y-4">
            {items.map((item) => (
              <div 
                key={item.id} 
                className="bg-card border border-border rounded-lg p-4 flex gap-4 hover:shadow-md transition-shadow"
              >
                {/* Product Image */}
                <div className="w-24 h-24 flex-shrink-0 overflow-hidden rounded-lg bg-muted">
                  <img 
                    src={item.image} 
                    alt={item.name}
                    className="w-full h-full object-cover"
                  />
                </div>

                {/* Product Details */}
                <div className="flex-1 space-y-2">
                  <div>
                    <h3 className="font-semibold text-foreground">{item.name}</h3>
                    <p className="text-sm text-muted-foreground">{item.shopName}</p>
                  </div>
                  <p className="text-lg font-bold text-foreground">₹{item.price.toFixed(2)}</p>
                </div>

                {/* Quantity Controls */}
                <div className="flex flex-col items-center justify-between">
                  <div className="flex items-center border border-border rounded-lg overflow-hidden bg-muted/50">
                    <button
                      onClick={() => updateQuantity(item.id, item.quantity - 1)}
                      className="px-3 py-1 text-sm font-semibold hover:bg-muted transition-colors"
                    >
                      −
                    </button>
                    <span className="px-3 py-1 text-sm font-semibold min-w-[40px] text-center">
                      {item.quantity}
                    </span>
                    <button
                      onClick={() => updateQuantity(item.id, item.quantity + 1)}
                      className="px-3 py-1 text-sm font-semibold hover:bg-muted transition-colors"
                    >
                      +
                    </button>
                  </div>
                  <button
                    onClick={() => removeItem(item.id)}
                    className="text-xs text-red-500 hover:text-red-700 font-semibold mt-2"
                  >
                    Remove
                  </button>
                </div>

                {/* Subtotal */}
                <div className="flex flex-col items-end justify-center">
                  <p className="text-sm text-muted-foreground">Subtotal</p>
                  <p className="text-lg font-bold text-foreground">₹{(item.price * item.quantity).toFixed(2)}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Cart Summary */}
          <div className="bg-card border border-border rounded-lg p-6 h-fit sticky top-6 space-y-4">
            <h2 className="text-xl font-semibold text-foreground">Order Summary</h2>
            
            <div className="space-y-2 border-t border-border pt-4">
              <div className="flex justify-between text-foreground">
                <span>Subtotal</span>
                <span>₹{totalPrice.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-muted-foreground text-sm">
                <span>Shipping</span>
                <span>₹50.00</span>
              </div>
              <div className="flex justify-between text-muted-foreground text-sm">
                <span>Tax (5%)</span>
                <span>₹{(totalPrice * 0.05).toFixed(2)}</span>
              </div>
            </div>

            <div className="border-t border-border pt-4">
              <div className="flex justify-between text-lg font-bold text-foreground">
                <span>Total</span>
                <span>₹{(totalPrice + 50 + totalPrice * 0.05).toFixed(2)}</span>
              </div>
            </div>

            <button 
              onClick={() => navigate('/checkout')}
              className="w-full bg-primary text-primary-foreground py-3 rounded-lg font-semibold hover:bg-primary/90 transition-colors"
            >
              Proceed to Checkout
            </button>

            <button 
              onClick={clearCart}
              className="w-full bg-muted text-muted-foreground py-2 rounded-lg font-semibold hover:bg-muted/80 transition-colors"
            >
              Clear Cart
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

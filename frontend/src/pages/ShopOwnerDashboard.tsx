import { useState, useEffect } from 'react';

interface Product {
  id: number;
  name: string;
  price: number;
  stockQuantity: number;
}

interface Order {
  id: number;
  customerName: string;
  totalAmount: number;
  status: string;
}

export default function ShopOwnerDashboard() {
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);

  useEffect(() => {
    // Mock Data
    setProducts([
      { id: 1, name: "Wireless Headphones", price: 99.99, stockQuantity: 50 },
      { id: 2, name: "Mechanical Keyboard", price: 129.99, stockQuantity: 30 },
      { id: 3, name: "Gaming Mouse", price: 49.99, stockQuantity: 100 },
    ]);
    
    setOrders([
      { id: 101, customerName: "Alice Smith", totalAmount: 149.98, status: "PENDING" },
      { id: 102, customerName: "Bob Johnson", totalAmount: 129.99, status: "SHIPPED" },
    ]);
  }, []);

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-foreground">Shop Dashboard</h1>
        <div className="space-x-4">
          <button className="px-4 py-2 bg-secondary text-secondary-foreground rounded-md shadow hover:bg-secondary/80 transition-colors">
            Manage Orders
          </button>
          <button className="px-4 py-2 bg-primary text-primary-foreground rounded-md shadow hover:bg-primary/90 transition-colors">
            Add Product
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Products Section */}
        <div className="bg-card rounded-xl border border-border overflow-hidden">
          <div className="px-6 py-4 border-b border-border bg-muted/30">
            <h2 className="text-xl font-semibold text-foreground">Inventory</h2>
          </div>
          <table className="w-full text-left">
            <thead className="bg-muted text-muted-foreground text-xs uppercase tracking-wider">
              <tr>
                <th className="px-6 py-3 font-medium">Product Name</th>
                <th className="px-6 py-3 font-medium">Price</th>
                <th className="px-6 py-3 font-medium">Stock</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {products.map((product) => (
                <tr key={product.id} className="hover:bg-muted/50 transition-colors">
                  <td className="px-6 py-4 font-medium text-foreground">{product.name}</td>
                  <td className="px-6 py-4 text-muted-foreground">₹{product.price.toFixed(2)}</td>
                  <td className="px-6 py-4">
                    <span className={`px-2 py-1 text-xs font-semibold rounded-full ${
                      product.stockQuantity > 20 ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400' : 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400'
                    }`}>
                      {product.stockQuantity} in stock
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Orders Section */}
        <div className="bg-card rounded-xl border border-border overflow-hidden">
          <div className="px-6 py-4 border-b border-border bg-muted/30">
            <h2 className="text-xl font-semibold text-foreground">Recent Orders</h2>
          </div>
          <table className="w-full text-left">
            <thead className="bg-muted text-muted-foreground text-xs uppercase tracking-wider">
              <tr>
                <th className="px-6 py-3 font-medium">Order ID</th>
                <th className="px-6 py-3 font-medium">Customer</th>
                <th className="px-6 py-3 font-medium">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {orders.map((order) => (
                <tr key={order.id} className="hover:bg-muted/50 transition-colors">
                  <td className="px-6 py-4 font-medium text-foreground">#{order.id}</td>
                  <td className="px-6 py-4 text-muted-foreground">{order.customerName}</td>
                  <td className="px-6 py-4">
                    <span className={`px-2 py-1 text-xs font-semibold rounded-full ${
                      order.status === 'SHIPPED' ? 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400' : 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-400'
                    }`}>
                      {order.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

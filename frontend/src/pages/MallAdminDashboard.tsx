import { useState, useEffect } from 'react';

interface Shop {
  id: number;
  name: string;
  category: string;
  status: string;
}

export default function MallAdminDashboard() {
  const [shops, setShops] = useState<Shop[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // In a real app, you'd fetch shops specific to the admin's mall
    // api.get('/malls/my-mall/shops').then(...)
    // For now, mock data or fetch all:
    const fetchShops = async () => {
      try {
        // Just mocking the response for UI demonstration
        setShops([
          { id: 1, name: "Tech Haven", category: "Electronics", status: "OPEN" },
          { id: 2, name: "Fashion Nova", category: "Clothing", status: "OPEN" },
          { id: 3, name: "Gourmet Bites", category: "Food", status: "CLOSED" }
        ]);
        setLoading(false);
      } catch (error) {
        console.error("Failed to fetch shops", error);
        setLoading(false);
      }
    };
    fetchShops();
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-foreground">Mall Dashboard</h1>
        <button className="px-4 py-2 bg-primary text-primary-foreground rounded-md shadow hover:bg-primary/90 transition-colors">
          Add New Shop
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-card p-6 rounded-xl border border-border shadow-sm">
          <h3 className="text-lg font-medium text-muted-foreground">Total Shops</h3>
          <p className="text-3xl font-bold text-foreground mt-2">{shops.length}</p>
        </div>
        <div className="bg-card p-6 rounded-xl border border-border shadow-sm">
          <h3 className="text-lg font-medium text-muted-foreground">Active Shops</h3>
          <p className="text-3xl font-bold text-foreground mt-2">
            {shops.filter(s => s.status === 'OPEN').length}
          </p>
        </div>
        <div className="bg-card p-6 rounded-xl border border-border shadow-sm">
          <h3 className="text-lg font-medium text-muted-foreground">Total Revenue</h3>
          <p className="text-3xl font-bold text-foreground mt-2">₹45,231</p>
        </div>
      </div>

      <div className="bg-card rounded-xl border border-border overflow-hidden">
        <div className="px-6 py-4 border-b border-border">
          <h2 className="text-xl font-semibold text-foreground">Managed Shops</h2>
        </div>
        {loading ? (
          <div className="p-6 text-center text-muted-foreground">Loading shops...</div>
        ) : (
          <table className="w-full text-left">
            <thead className="bg-muted text-muted-foreground text-sm uppercase">
              <tr>
                <th className="px-6 py-3 font-medium">Shop Name</th>
                <th className="px-6 py-3 font-medium">Category</th>
                <th className="px-6 py-3 font-medium">Status</th>
                <th className="px-6 py-3 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {shops.map((shop) => (
                <tr key={shop.id} className="hover:bg-muted/50 transition-colors">
                  <td className="px-6 py-4 font-medium text-foreground">{shop.name}</td>
                  <td className="px-6 py-4 text-muted-foreground">{shop.category}</td>
                  <td className="px-6 py-4">
                    <span className={`px-2 py-1 text-xs font-semibold rounded-full ${
                      shop.status === 'OPEN' ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400' : 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400'
                    }`}>
                      {shop.status}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <button className="text-primary hover:underline text-sm">Edit</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

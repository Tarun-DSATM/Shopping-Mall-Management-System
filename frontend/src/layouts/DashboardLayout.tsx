import { Outlet, Link } from 'react-router-dom';
import { useAuthStore } from '../hooks/useAuthStore';

export default function DashboardLayout() {
  const { user, logout } = useAuthStore();

  return (
    <div className="min-h-screen bg-background flex">
      {/* Sidebar */}
      <aside className="w-64 bg-card border-r border-border hidden md:flex flex-col">
        <div className="h-16 flex items-center px-6 border-b border-border">
          <span className="text-xl font-bold text-primary">MallManager</span>
        </div>
        <nav className="flex-1 px-4 py-4 space-y-2">
          {user?.role === 'SUPER_ADMIN' && (
            <Link to="/admin/malls" className="block px-4 py-2 rounded-md hover:bg-muted text-foreground">
              Manage Malls
            </Link>
          )}
          {user?.role === 'MALL_ADMIN' && (
            <Link to="/mall-admin" className="block px-4 py-2 rounded-md hover:bg-muted text-foreground">
              Mall Dashboard
            </Link>
          )}
          {user?.role === 'SHOP_OWNER' && (
            <Link to="/shop-owner" className="block px-4 py-2 rounded-md hover:bg-muted text-foreground">
              Shop Dashboard
            </Link>
          )}
          {user?.role === 'CUSTOMER' && (
            <Link to="/customer" className="block px-4 py-2 rounded-md hover:bg-muted text-foreground">
              Browse Shops
            </Link>
          )}
        </nav>
        <div className="p-4 border-t border-border">
          <div className="flex items-center space-x-3 mb-4">
            <div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center text-primary-foreground font-bold">
              {user?.username.charAt(0).toUpperCase()}
            </div>
            <div>
              <p className="text-sm font-medium text-foreground">{user?.username}</p>
              <p className="text-xs text-muted-foreground">{user?.role}</p>
            </div>
          </div>
          <button 
            onClick={logout}
            className="w-full px-4 py-2 bg-destructive/10 text-destructive rounded-md hover:bg-destructive hover:text-destructive-foreground transition-colors"
          >
            Logout
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col">
        <header className="h-16 bg-card border-b border-border flex items-center px-6 md:hidden">
          <span className="text-xl font-bold text-primary flex-1">MallManager</span>
          <button onClick={logout} className="text-sm font-medium text-destructive">Logout</button>
        </header>
        <div className="p-8 flex-1 overflow-auto">
          <Outlet />
        </div>
      </main>
    </div>
  );
}

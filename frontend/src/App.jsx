import { Link, NavLink, Route, Routes } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import { useCart } from './context/CartContext';
import Home from './pages/Home';
import Categories from './pages/Categories';
import Products from './pages/Products';
import Login from './pages/Login';
import Register from './pages/Register';
import Cart from './pages/Cart';
import ProductDetail from './pages/ProductDetail';
import Profile from './pages/Profile';
import Checkout from './pages/Checkout';
import Orders from './pages/Orders';
import OrderDetail from './pages/OrderDetail';

const links = [
  { to: '/', label: 'Accueil' },
  { to: '/categories', label: 'Catégories' },
  { to: '/products', label: 'Produits' },
];

function App() {
  const { user, logout } = useAuth();
  const { count } = useCart();

  return (
    <div className="app-shell">
      <header className="topbar">
        <div>
          <h1>AfricaMarket</h1>
          <p>Frontend React connecté au backend</p>
        </div>
        <nav className="main-nav">
          <div className="nav-links">
            {links.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
              >
                {link.label}
              </NavLink>
            ))}
          </div>
          <div className="nav-actions">
            <Link to="/cart" className="nav-link">
              Panier{count > 0 ? ` (${count})` : ''}
            </Link>
            {user ? (
              <>
                <NavLink to="/orders" className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}>
                  Commandes
                </NavLink>
                <NavLink to="/profile" className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}>
                  Mon compte
                </NavLink>
                <span className="nav-user">Bonjour, {user.name || user.email}</span>
                <button type="button" className="text-button nav-logout" onClick={logout}>
                  Déconnexion
                </button>
              </>
            ) : (
              <Link to="/login" className="nav-link">
                Connexion
              </Link>
            )}
          </div>
        </nav>
      </header>
      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/categories" element={<Categories />} />
          <Route path="/products" element={<Products />} />
          <Route path="/products/:id" element={<ProductDetail />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="/checkout" element={<Checkout />} />
          <Route path="/orders" element={<Orders />} />
          <Route path="/orders/:id" element={<OrderDetail />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
        </Routes>
      </main>
    </div>
  );
}

export default App;

import { useMemo } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';

function Cart() {
  const { items, total, updateQuantity, removeFromCart, clearCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  const canCheckout = items.length > 0 && user;
  const formattedTotal = useMemo(
    () => total.toLocaleString('fr-FR', { style: 'currency', currency: 'XOF' }),
    [total]
  );

  return (
    <section className="page-content cart-page">
      <h2>Mon panier</h2>
      {items.length === 0 ? (
        <div className="empty-state">
          Votre panier est vide.
          <button onClick={() => navigate('/')}>Retour à l'accueil</button>
        </div>
      ) : (
        <>
          <div className="cart-items">
            {items.map((item) => (
              <div key={item.id} className="cart-item">
                <div>
                  <strong>{item.name}</strong>
                  <p>{item.description}</p>
                </div>
                <div className="cart-item-actions">
                  <input
                    type="number"
                    min="1"
                    value={item.quantity}
                    onChange={(e) => updateQuantity(item.id, Number(e.target.value))}
                  />
                  <span>{(item.price * item.quantity).toLocaleString('fr-FR', { style: 'currency', currency: 'XOF' })}</span>
                  <button className="text-button" onClick={() => removeFromCart(item.id)}>
                    Supprimer
                  </button>
                </div>
              </div>
            ))}
          </div>
          <div className="cart-summary">
            <div>
              Total: <strong>{formattedTotal}</strong>
            </div>
            <div className="cart-actions">
              <button className="secondary-button" onClick={clearCart}>Vider le panier</button>
              {user ? (
                <Link to="/checkout" className="primary-button">
                  Passer à la caisse
                </Link>
              ) : (
                <button onClick={() => navigate('/login')} className="primary-button">
                  Se connecter pour passer commande
                </button>
              )}
            </div>
          </div>
        </>
      )}
    </section>
  );
}

export default Cart;

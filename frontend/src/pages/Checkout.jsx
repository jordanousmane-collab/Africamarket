import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { createOrder } from '../api';

function Checkout() {
  const navigate = useNavigate();
  const { items, total, clearCart } = useCart();
  const { user, accessToken } = useAuth();
  const [delivery_address, setDeliveryAddress] = useState('');
  const [delivery_city, setDeliveryCity] = useState('');
  const [delivery_phone, setDeliveryPhone] = useState(user?.phone || '');
  const [payment_method, setPaymentMethod] = useState('carte_bancaire');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (items.length === 0) {
    return (
      <section className="page-content">
        <h2>Checkout</h2>
        <div className="empty-state">
          Votre panier est vide.
          <button onClick={() => navigate('/products')}>Voir les produits</button>
        </div>
      </section>
    );
  }

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setLoading(true);

    try {
      const orderItems = items.map((item) => ({
        product_id: item.id,
        quantity: item.quantity,
      }));

      const response = await createOrder(
        accessToken,
        orderItems,
        delivery_address,
        delivery_city,
        delivery_phone,
        payment_method,
        notes
      );

      clearCart();
      navigate(`/orders/${response.data.id}`, { state: { message: 'Commande créée avec succès !' } });
    } catch (err) {
      setError(err.message || 'Erreur lors de la création de la commande');
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="page-content checkout-page">
      <h2>Passer la commande</h2>

      <div className="checkout-container">
        <div className="checkout-items">
          <h3>Résumé de votre commande</h3>
          {items.map((item) => (
            <div key={item.id} className="checkout-item">
              <div>
                <strong>{item.name}</strong>
                <p>{item.quantity} x {item.price.toLocaleString('fr-FR')} FCFA</p>
              </div>
              <span>{(item.price * item.quantity).toLocaleString('fr-FR')} FCFA</span>
            </div>
          ))}
          <div className="checkout-summary">
            <p><strong>Sous-total:</strong> {total.toLocaleString('fr-FR')} FCFA</p>
            <p><strong>Frais de livraison:</strong> 2 500 FCFA</p>
            <p className="total"><strong>Total:</strong> {(total + 2500).toLocaleString('fr-FR')} FCFA</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="checkout-form">
          <h3>Informations de livraison</h3>
          <label>
            Adresse de livraison
            <input
              type="text"
              name="delivery_address"
              value={delivery_address}
              onChange={(e) => setDeliveryAddress(e.target.value)}
              required
            />
          </label>
          <label>
            Ville
            <input
              type="text"
              name="delivery_city"
              value={delivery_city}
              onChange={(e) => setDeliveryCity(e.target.value)}
              required
            />
          </label>
          <label>
            Téléphone de livraison
            <input
              type="tel"
              name="delivery_phone"
              value={delivery_phone}
              onChange={(e) => setDeliveryPhone(e.target.value)}
              required
            />
          </label>

          <h3>Méthode de paiement</h3>
          <label>
            <input
              type="radio"
              name="payment_method"
              value="carte_bancaire"
              checked={payment_method === 'carte_bancaire'}
              onChange={(e) => setPaymentMethod(e.target.value)}
            />
            Carte bancaire
          </label>
          <label>
            <input
              type="radio"
              name="payment_method"
              value="orange_money"
              checked={payment_method === 'orange_money'}
              onChange={(e) => setPaymentMethod(e.target.value)}
            />
            Orange Money
          </label>
          <label>
            <input
              type="radio"
              name="payment_method"
              value="wave"
              checked={payment_method === 'wave'}
              onChange={(e) => setPaymentMethod(e.target.value)}
            />
            Wave
          </label>
          <label>
            <input
              type="radio"
              name="payment_method"
              value="cash"
              checked={payment_method === 'cash'}
              onChange={(e) => setPaymentMethod(e.target.value)}
            />
            Paiement à la livraison
          </label>

          <label>
            Notes (optionnel)
            <textarea
              name="notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows="3"
            />
          </label>

          {error && <div className="error-box">{error}</div>}
          <button type="submit" disabled={loading}>
            {loading ? 'Création de la commande...' : `Confirmer la commande (${(total + 2500).toLocaleString('fr-FR')} FCFA)`}
          </button>
        </form>
      </div>
    </section>
  );
}

export default Checkout;

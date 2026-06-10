import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { fetchMyOrders } from '../api';
import { useAuth } from '../context/AuthContext';

function Orders() {
  const { accessToken } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setLoading(true);
    fetchMyOrders(accessToken)
      .then((data) => setOrders(data.data || []))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [accessToken]);

  const statusLabel = (status) => {
    const labels = {
      en_attente: 'En attente',
      confirme: 'Confirmée',
      en_preparation: 'En préparation',
      en_transit: 'En transit',
      livre: 'Livrée',
      annule: 'Annulée',
    };
    return labels[status] || status;
  };

  if (loading) {
    return <section className="page-content">Chargement des commandes...</section>;
  }

  if (error) {
    return <section className="page-content error-box">Erreur : {error}</section>;
  }

  return (
    <section className="page-content orders-page">
      <h2>Mes commandes</h2>
      {orders.length === 0 ? (
        <div className="empty-state">
          Vous n'avez pas encore de commandes.
          <Link to="/products" className="primary-button">Commencer à acheter</Link>
        </div>
      ) : (
        <div className="orders-list">
          {orders.map((order) => (
            <div key={order.id} className="order-card">
              <div className="order-header">
                <div>
                  <h3>Commande #{order.order_number}</h3>
                  <p className="order-date">
                    {new Date(order.created_at).toLocaleDateString('fr-FR')}
                  </p>
                </div>
                <div className="order-status">
                  <span className={`status-badge status-${order.status}`}>
                    {statusLabel(order.status)}
                  </span>
                </div>
              </div>

              <div className="order-details">
                <p>
                  <strong>Total:</strong> {order.total.toLocaleString('fr-FR')} FCFA
                </p>
                <p>
                  <strong>Livraison:</strong> {order.delivery_address}, {order.delivery_city}
                </p>
                <p>
                  <strong>Téléphone:</strong> {order.delivery_phone}
                </p>
                {order.items && order.items.length > 0 && (
                  <div className="order-items">
                    <strong>Articles ({order.items.length}):</strong>
                    <ul>
                      {order.items.map((item, idx) => (
                        <li key={idx}>
                          {item.name} x {item.quantity} = {item.total?.toLocaleString('fr-FR')} FCFA
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              <div className="order-actions">
                <Link to={`/orders/${order.id}`} className="secondary-button">
                  Voir les détails
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

export default Orders;

import { useEffect, useState } from 'react';
import { useParams, Link, useLocation } from 'react-router-dom';
import { getOrder } from '../api';
import { useAuth } from '../context/AuthContext';

function OrderDetail() {
  const { id } = useParams();
  const { accessToken } = useAuth();
  const location = useLocation();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState(location.state?.message || '');

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    getOrder(accessToken, id)
      .then((data) => setOrder(data.data))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [id, accessToken]);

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
    return <section className="page-content">Chargement de la commande...</section>;
  }

  if (error) {
    return <section className="page-content error-box">Erreur : {error}</section>;
  }

  if (!order) {
    return <section className="page-content">Commande introuvable.</section>;
  }

  return (
    <section className="page-content order-detail-page">
      {message && <div className="success-box">{message}</div>}

      <h2>Commande #{order.order_number}</h2>

      <div className="order-detail-grid">
        <div className="order-main">
          <div className="card">
            <h3>Statut</h3>
            <span className={`status-badge status-${order.status}`}>
              {statusLabel(order.status)}
            </span>
          </div>

          <div className="card">
            <h3>Articles</h3>
            {order.items && order.items.length > 0 ? (
              <div className="items-list">
                {order.items.map((item, idx) => (
                  <div key={idx} className="item-row">
                    <div>
                      <p><strong>{item.name}</strong></p>
                      <p>{item.unit || 'pièce'}</p>
                    </div>
                    <div>
                      <p>Qty: {item.quantity}</p>
                      <p>{item.unit_price?.toLocaleString('fr-FR') || '—'} FCFA</p>
                    </div>
                    <div>
                      <p className="item-total">
                        {item.total?.toLocaleString('fr-FR') || '—'} FCFA
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p>Aucun article</p>
            )}
          </div>

          <div className="card">
            <h3>Récapitulatif</h3>
            <p>Sous-total: <strong>{order.subtotal?.toLocaleString('fr-FR')} FCFA</strong></p>
            <p>Frais de livraison: <strong>{order.delivery_fee?.toLocaleString('fr-FR')} FCFA</strong></p>
            <p className="total">
              Total: <strong>{order.total?.toLocaleString('fr-FR')} FCFA</strong>
            </p>
          </div>
        </div>

        <div className="order-side">
          <div className="card">
            <h3>Livraison</h3>
            <p><strong>Adresse:</strong> {order.delivery_address}</p>
            <p><strong>Ville:</strong> {order.delivery_city}</p>
            <p><strong>Téléphone:</strong> {order.delivery_phone}</p>
          </div>

          <div className="card">
            <h3>Paiement</h3>
            <p><strong>Méthode:</strong> {order.payment_method || '—'}</p>
            <p><strong>Statut:</strong> {order.payment_status || 'En attente'}</p>
          </div>

          <div className="card">
            <h3>Dates</h3>
            <p><strong>Créée:</strong> {new Date(order.created_at).toLocaleDateString('fr-FR')}</p>
            {order.delivered_at && (
              <p><strong>Livrée:</strong> {new Date(order.delivered_at).toLocaleDateString('fr-FR')}</p>
            )}
          </div>

          {order.notes && (
            <div className="card">
              <h3>Notes</h3>
              <p>{order.notes}</p>
            </div>
          )}

          <Link to="/orders" className="secondary-button">
            Retour à mes commandes
          </Link>
        </div>
      </div>
    </section>
  );
}

export default OrderDetail;

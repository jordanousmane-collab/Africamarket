import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getProductById, fetchProductReviews, submitReview } from '../api';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';

function ProductDetail() {
  const { id } = useParams();
  const { user, accessToken } = useAuth();
  const [product, setProduct] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [reviewStats, setReviewStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [reviewError, setReviewError] = useState('');
  const [reviewLoading, setReviewLoading] = useState(false);
  const { addToCart } = useCart();

  const loadProduct = async () => {
    setLoading(true);
    try {
      const data = await getProductById(id);
      setProduct(data.data);
    } catch {
      setError('Impossible de charger le produit.');
    } finally {
      setLoading(false);
    }
  };

  const loadReviews = async () => {
    try {
      const data = await fetchProductReviews(id);
      setReviews(data.data);
      setReviewStats(data.stats);
    } catch {
      // ignore review load error
    }
  };

  useEffect(() => {
    loadProduct();
    loadReviews();
  }, [id]);

  const handleReviewSubmit = async (event) => {
    event.preventDefault();
    if (!user) {
      setReviewError('Vous devez être connecté pour laisser un avis.');
      return;
    }
    setReviewError('');
    setReviewLoading(true);
    try {
      await submitReview(accessToken, product.id, null, rating, comment);
      setComment('');
      await loadReviews();
    } catch (err) {
      setReviewError(err.message || 'Impossible de soumettre votre avis.');
    } finally {
      setReviewLoading(false);
    }
  };

  if (loading) {
    return <section className="page-content">Chargement du produit...</section>;
  }

  if (error) {
    return <section className="page-content error-box">{error}</section>;
  }

  if (!product) {
    return <section className="page-content">Produit introuvable.</section>;
  }

  return (
    <section className="page-content product-page">
      <div className="product-detail-card">
        <div>
          <h2>{product.name}</h2>
          <p>{product.description}</p>
          <p><strong>Catégorie:</strong> {product.category_name || 'Inconnue'}</p>
          <p><strong>Prix:</strong> {product.price.toLocaleString('fr-FR', { style: 'currency', currency: 'XOF' })}</p>
          <p><strong>Stock disponible:</strong> {product.stock ?? 'N/A'}</p>
          <p><strong>Unité:</strong> {product.unit || 'pièce'}</p>
          <button onClick={() => addToCart(product)}>Ajouter au panier</button>
        </div>
        <div className="product-detail-meta">
          <Link to="/cart" className="secondary-button">Voir le panier</Link>
        </div>
      </div>

      <div className="product-reviews">
        <div className="review-summary">
          <h3>Avis des clients</h3>
          <p>{reviewStats?.total || 0} avis • note moyenne {reviewStats?.avg ? Number(reviewStats.avg).toFixed(1) : '—'}</p>
        </div>

        {reviews.length === 0 ? (
          <div className="empty-state">Aucun avis pour le moment.</div>
        ) : (
          <div className="review-list">
            {reviews.map((review) => (
              <div key={review.id} className="review-card">
                <div className="review-header">
                  <span>{review.user_name}</span>
                  <span>{'★'.repeat(review.rating)}{'☆'.repeat(5 - review.rating)}</span>
                </div>
                <p>{review.comment}</p>
                <p className="review-date">{new Date(review.created_at).toLocaleDateString('fr-FR')}</p>
              </div>
            ))}
          </div>
        )}

        <div className="review-form-card">
          <h3>Laisser un avis</h3>
          <form onSubmit={handleReviewSubmit} className="review-form">
            <label>
              Note
              <select value={rating} onChange={(e) => setRating(Number(e.target.value))}>
                {[5, 4, 3, 2, 1].map((value) => (
                  <option key={value} value={value}>{value} étoile{value > 1 ? 's' : ''}</option>
                ))}
              </select>
            </label>
            <label>
              Commentaire
              <textarea
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                rows="4"
                placeholder="Partagez ce que vous avez apprécié"
              />
            </label>
            {reviewError && <div className="error-box">{reviewError}</div>}
            <button type="submit" disabled={reviewLoading}>
              {reviewLoading ? 'Envoi...' : 'Envoyer mon avis'}
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}

export default ProductDetail;

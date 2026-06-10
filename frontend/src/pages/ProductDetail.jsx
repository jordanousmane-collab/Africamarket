import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getProductById } from '../api';
import { useCart } from '../context/CartContext';

function ProductDetail() {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { addToCart } = useCart();

  useEffect(() => {
    setLoading(true);
    getProductById(id)
      .then((data) => setProduct(data.data))
      .catch(() => setError('Impossible de charger le produit.'))
      .finally(() => setLoading(false));
  }, [id]);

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
    </section>
  );
}

export default ProductDetail;

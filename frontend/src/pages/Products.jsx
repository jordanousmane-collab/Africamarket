import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { fetchProducts } from '../api';
import Card from '../components/Card';

function Products() {
  const [products, setProducts] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchProducts(1, 12)
      .then((data) => setProducts(data.data))
      .catch((err) => setError(err.message));
  }, []);

  return (
    <section className="page-content">
      <h2>Produits</h2>
      {error ? <div className="error-box">Erreur : {error}</div> : null}
      <div className="grid">
        {products.map((product) => (
          <Link key={product.id} to={`/products/${product.id}`} className="product-card-link">
            <Card
              title={product.name}
              description={`Prix: ${product.price.toLocaleString('fr-FR')} FCFA · Catégorie: ${product.category_name}`}
            />
          </Link>
        ))}
      </div>
    </section>
  );
}

export default Products;

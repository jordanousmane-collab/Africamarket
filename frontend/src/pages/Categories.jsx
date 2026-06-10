import { useEffect, useState } from 'react';
import { fetchCategories } from '../api';
import Card from '../components/Card';

function Categories() {
  const [categories, setCategories] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchCategories()
      .then((data) => setCategories(data.data))
      .catch((err) => setError(err.message));
  }, []);

  return (
    <section className="page-content">
      <h2>Catégories</h2>
      {error ? <div className="error-box">Erreur : {error}</div> : null}
      <div className="grid">
        {categories.map((category) => (
          <Card
            key={category.id}
            title={category.name}
            description={category.description}
          />
        ))}
      </div>
    </section>
  );
}

export default Categories;

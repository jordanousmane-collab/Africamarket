import { useEffect, useState } from 'react';
import { fetchHealth } from '../api';
import Card from '../components/Card';

function Home() {
  const [health, setHealth] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchHealth()
      .then(setHealth)
      .catch((err) => setError(err.message));
  }, []);

  return (
    <section className="page-content">
      <h2>Accueil</h2>
      <div className="grid">
        <Card title="Statut backend" description={error || (health ? `${health.message}` : 'Chargement...')} />
        <Card title="Version API" description={health?.version || '---'} />
        <Card title="Serveur" description={health?.timestamp || '---'} />
      </div>
    </section>
  );
}

export default Home;

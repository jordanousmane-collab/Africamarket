import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function Register() {
  const navigate = useNavigate();
  const { register } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [region, setRegion] = useState('');
  const [phone, setPhone] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setLoading(true);
    try {
      await register({ name, email, password, phone, region });
      navigate('/');
    } catch (err) {
      setError(err.message || 'Erreur lors de la création du compte');
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="page-content auth-page">
      <h2>Créer un compte</h2>
      <form onSubmit={handleSubmit} className="auth-form">
        <label>
          Nom
          <input type="text" value={name} onChange={(e) => setName(e.target.value)} required />
        </label>
        <label>
          Email
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        </label>
        <label>
          Mot de passe
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
        </label>
        <label>
          Téléphone
          <input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} />
        </label>
        <label>
          Région
          <input type="text" value={region} onChange={(e) => setRegion(e.target.value)} />
        </label>
        {error ? <div className="error-box">{error}</div> : null}
        <button type="submit" disabled={loading}>{loading ? 'Création...' : 'Créer un compte'}</button>
      </form>
      <p className="helper-text">
        Déjà inscrit ? <Link to="/login">Se connecter</Link>
      </p>
    </section>
  );
}

export default Register;

import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function Profile() {
  const { user, loading } = useAuth();

  if (loading) {
    return <section className="page-content">Chargement du profil...</section>;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return (
    <section className="page-content profile-page">
      <h2>Mon compte</h2>
      <div className="card">
        <p><strong>Nom :</strong> {user.name || '—'}</p>
        <p><strong>Email :</strong> {user.email}</p>
        <p><strong>Rôle :</strong> {user.role}</p>
        <p><strong>Région :</strong> {user.region || 'Non renseignée'}</p>
        {user.phone ? <p><strong>Téléphone :</strong> {user.phone}</p> : null}
      </div>
    </section>
  );
}

export default Profile;

import { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { Link } from 'react-router-dom';

interface Batch {
  id: number;
  name: string;
  description: string;
  teacher_id: number;
  created_at: string;
  teacher?: { username: string };
}

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

const Dashboard = () => {
  const { token, user, logout } = useAuth();
  const [batches, setBatches] = useState<Batch[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchBatches = async () => {
      if (!token) return;
      const res = await fetch(`${API_BASE_URL}/batches`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        setBatches(data);
      }
      setLoading(false);
    };
    fetchBatches();
  }, [token]);

  if (loading) return <div className="text-center py-10 mt-20">Loading...</div>;

  return (
    <div className="container max-w-5xl mx-auto px-4 py-8 mt-20">
      <h1 className="text-3xl font-bold mb-8 flex justify-between items-center">
        My Batches
        <button
          onClick={logout}
          className="text-sm border border-border px-3 py-1.5 rounded hover:bg-muted transition"
        >
          Logout
        </button>
      </h1>
      <div className="flex gap-4 mb-6">
        {user?.role !== 'student' && (
          <Link
            to="/create-batch"
            className="inline-block bg-primary text-primary-foreground px-4 py-2 rounded font-medium hover:bg-primary/90 transition"
          >
            + Create New Batch
          </Link>
        )}
        {user?.role === 'admin' && (
          <Link
            to="/admin/users"
            className="inline-block bg-accent text-accent-foreground px-4 py-2 rounded font-medium hover:bg-accent/90 transition"
          >
            Manage Users
          </Link>
        )}
      </div>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {batches.map((batch) => (
          <Link
            key={batch.id}
            to={`/batch/${batch.id}`}
            className="border border-border rounded-xl p-5 hover:shadow-md hover:border-accent/50 transition bg-card"
          >
            <h2 className="text-xl font-semibold">{batch.name}</h2>
            <p className="text-muted-foreground mt-2 line-clamp-3">{batch.description}</p>
            <p className="text-sm text-muted-foreground mt-4 font-medium">
              Teacher: {batch.teacher?.username || 'Unknown'}
            </p>
          </Link>
        ))}
      </div>
      {batches.length === 0 && (
        <p className="text-muted-foreground bg-muted p-6 rounded-xl text-center">No batches found.</p>
      )}
    </div>
  );
};

export default Dashboard;

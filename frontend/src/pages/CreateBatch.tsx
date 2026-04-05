import { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useNavigate } from 'react-router-dom';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

const CreateBatch = () => {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [error, setError] = useState('');
  const { token, user } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    try {
      const res = await fetch(`${API_BASE_URL}/batches`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ name, description, teacher_id: user.id }),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.detail);
      }
      navigate('/dashboard');
    } catch (err: any) {
      setError(err.message);
    }
  };

  return (
    <div className="container max-w-2xl mx-auto px-4 py-8 mt-20">
      <h1 className="text-3xl font-bold mb-6">Create New Batch</h1>
      <form onSubmit={handleSubmit} className="space-y-4 bg-card p-6 border border-border rounded-xl shadow-sm">
        {error && <p className="text-red-500 font-medium">{error}</p>}
        <div>
          <label className="block text-sm font-medium mb-2">Batch Name</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            className="w-full border border-border rounded-lg px-3 py-2 bg-transparent focus:outline-none focus:border-accent"
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-2">Description</label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={4}
            className="w-full border border-border rounded-lg px-3 py-2 bg-transparent focus:outline-none focus:border-accent resize-none"
          />
        </div>
        <button
          type="submit"
          className="bg-primary text-primary-foreground px-6 py-2 rounded-lg font-medium hover:bg-primary/90 transition w-full mt-4"
        >
          Create Batch
        </button>
      </form>
    </div>
  );
};

export default CreateBatch;

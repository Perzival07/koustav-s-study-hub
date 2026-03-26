import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';

interface Material {
  id: number;
  title: string;
  description: string;
  file_path: string;
  uploaded_at: string;
  uploader: { username: string };
}

interface Student {
  id: number;
  username: string;
  email: string;
}

const BatchDetail = () => {
  const { id } = useParams();
  const { token, user } = useAuth();
  const [batch, setBatch] = useState<any>(null);
  const [materials, setMaterials] = useState<Material[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchData = async () => {
      if (!token) return;
      try {
        const batchRes = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:8000'}/batches/${id}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!batchRes.ok) {
          const err = await batchRes.json();
          throw new Error(err.detail);
        }
        const batchData = await batchRes.json();
        setBatch(batchData);
        setStudents(batchData.members || []);
        setMaterials(batchData.materials || []);
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [id, token]);

  const handleUpload = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    formData.append('batch_id', id!);
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:8000'}/materials/upload`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      });
      if (!res.ok) throw new Error('Upload failed');
      const newMaterial = await res.json();
      setMaterials([...materials, newMaterial]);
      (e.target as HTMLFormElement).reset();
    } catch (err: any) {
      alert(err.message);
    }
  };

  if (loading) return <div className="text-center py-10 mt-20">Loading...</div>;
  if (error) return <div className="text-center py-10 mt-20 text-red-500">{error}</div>;

  return (
    <div className="container max-w-5xl mx-auto px-4 py-8 mt-20">
      <div className="bg-card p-6 border border-border rounded-xl shadow-sm mb-8">
        <h1 className="text-3xl font-bold">{batch.name}</h1>
        <p className="text-muted-foreground mt-3 text-lg">{batch.description}</p>
        <div className="mt-4 inline-block bg-muted px-3 py-1 rounded-full text-sm font-medium">
          Teacher: {batch.teacher?.username}
        </div>
      </div>

      {user?.role !== 'student' && (
        <div className="mb-8">
          <Link
            to={`/batch/${id}/manage-students`}
            className="bg-accent text-accent-foreground px-4 py-2 rounded-lg font-medium hover:bg-accent/90 transition inline-block"
          >
            Manage Students ({students.length})
          </Link>
        </div>
      )}

      <h2 className="text-2xl font-semibold mb-6">Materials</h2>
      {user?.role !== 'student' && (
        <form onSubmit={handleUpload} className="mb-8 p-6 bg-muted/50 border border-border rounded-xl space-y-4">
          <h3 className="font-semibold text-lg mb-2">Upload New Material</h3>
          <div>
            <label className="block text-sm font-medium mb-1">Title</label>
            <input
              type="text"
              name="title"
              required
              className="w-full border border-border rounded-lg px-3 py-2 bg-background focus:outline-none focus:border-accent"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Description</label>
            <textarea name="description" rows={2} className="w-full border border-border rounded-lg px-3 py-2 bg-background focus:outline-none focus:border-accent resize-none" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">File</label>
            <input type="file" name="file" required className="w-full file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-medium file:bg-primary file:text-primary-foreground hover:file:bg-primary/90 bg-background border border-border rounded-lg px-3 py-2 cursor-pointer" />
          </div>
          <button type="submit" className="bg-primary text-primary-foreground px-6 py-2 rounded-lg font-medium hover:bg-primary/90 transition mt-2">
            Upload File
          </button>
        </form>
      )}

      {materials.length === 0 ? (
        <p className="text-muted-foreground bg-muted p-6 rounded-xl text-center">No materials uploaded yet.</p>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {materials.map((m) => (
            <div key={m.id} className="border border-border rounded-xl p-5 bg-card hover:shadow-sm transition">
              <h3 className="font-semibold text-lg">{m.title}</h3>
              {m.description && <p className="text-muted-foreground mt-2 line-clamp-2 text-sm">{m.description}</p>}
              <div className="mt-4 flex justify-between items-center">
                <a
                  href={`${import.meta.env.VITE_API_URL || 'http://localhost:8000'}/${m.file_path}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-500 font-medium hover:underline text-sm"
                >
                  Download File
                </a>
                <span className="text-xs text-muted-foreground bg-muted px-2 py-1 rounded-md">
                   {new Date(m.uploaded_at).toLocaleDateString()}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default BatchDetail;

import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';

const ManageStudents = () => {
  const { id } = useParams();
  const { token } = useAuth();
  const [students, setStudents] = useState<any[]>([]);
  const [allStudents, setAllStudents] = useState<any[]>([]);
  const [selectedStudentId, setSelectedStudentId] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchData = async () => {
      if (!token) return;
      try {
        // Get batch details (includes enrolled students)
        const batchRes = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:8000'}/batches/${id}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!batchRes.ok) throw new Error('Failed to fetch batch');
        const batch = await batchRes.json();
        setStudents(batch.members || []);

        // Fetch all students (only if admin or teacher)
        const usersRes = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:8000'}/users/`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (usersRes.ok) {
          const allUsers = await usersRes.json();
          setAllStudents(allUsers.filter((u: any) => u.role === 'student'));
        }
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [id, token]);

  const enrollStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedStudentId) return;
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:8000'}/batches/${id}/enroll`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ student_id: parseInt(selectedStudentId) }),
      });
      if (!res.ok) throw new Error('Enrollment failed');
      // Refresh list
      const batchRes = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:8000'}/batches/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const batch = await batchRes.json();
      setStudents(batch.members || []);
      setSelectedStudentId('');
    } catch (err: any) {
      alert(err.message);
    }
  };

  if (loading) return <div className="mt-20 text-center">Loading...</div>;
  if (error) return <div className="mt-20 text-red-500 text-center">{error}</div>;

  return (
    <div className="container max-w-4xl mx-auto px-4 py-8 mt-20">
      <h1 className="text-3xl font-bold mb-8">Manage Students</h1>
      
      <div className="mb-10 p-6 bg-card border border-border rounded-xl shadow-sm">
        <h2 className="text-xl font-semibold mb-4">Enroll New Student</h2>
        <form onSubmit={enrollStudent} className="flex gap-3">
          <select
            value={selectedStudentId}
            onChange={(e) => setSelectedStudentId(e.target.value)}
            className="flex-1 border border-border rounded-lg px-3 py-2 bg-background focus:outline-none focus:border-accent"
            required
          >
            <option value="">Select a student to enroll...</option>
            {allStudents
              .filter((s) => !students.find((enrolled) => enrolled.id === s.id))
              .map((s) => (
                <option key={s.id} value={s.id}>
                  {s.username} ({s.email})
                </option>
              ))}
          </select>
          <button type="submit" className="bg-primary text-primary-foreground px-6 py-2 rounded-lg font-medium hover:bg-primary/90 transition">
            Enroll
          </button>
        </form>
      </div>

      <h2 className="text-2xl font-semibold mb-4">Currently Enrolled ({students.length})</h2>
      {students.length === 0 ? (
        <p className="text-muted-foreground bg-muted p-6 rounded-xl text-center">No students enrolled yet.</p>
      ) : (
        <ul className="space-y-3">
          {students.map((s) => (
            <li key={s.id} className="p-4 bg-card border border-border rounded-xl flex justify-between items-center shadow-sm">
              <div>
                <span className="font-semibold block">{s.username}</span>
                <span className="text-sm text-muted-foreground">{s.email}</span>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default ManageStudents;

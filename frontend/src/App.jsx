import React, { useEffect, useState } from 'react';

const initialForm = {
  id: '',
  name: '',
  email: '',
  course: '',
};

function asNumberOrNull(value) {
  if (value === '' || value === null || value === undefined) return null;
  const n = Number(value);
  return Number.isFinite(n) ? n : null;
}

async function requestJson(method, path, body) {
  const res = await fetch(path, {
    method,
    headers: body ? { 'Content-Type': 'application/json' } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });

  if (!res.ok) {
    let details = '';
    try {
      details = await res.text();
    } catch {
      details = '';
    }
    throw new Error(details || `Request failed: ${res.status} ${res.statusText}`);
  }

  return res.status === 204 ? null : await res.json();
}

async function requestText(method, path, body) {
  const res = await fetch(path, {
    method,
    headers: body ? { 'Content-Type': 'application/json' } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });

  if (!res.ok) {
    let details = '';
    try {
      details = await res.text();
    } catch {
      details = '';
    }
    throw new Error(details || `Request failed: ${res.status} ${res.statusText}`);
  }

  return await res.text();
}

export default function App() {
  const [students, setStudents] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [status, setStatus] = useState({ loading: false, error: null, message: null });

  const setField = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));

  const refreshAll = async () => {
    setStatus({ loading: true, error: null, message: null });
    try {
      const data = await requestJson('GET', '/students');
      setStudents(Array.isArray(data) ? data : []);
      setStatus({ loading: false, error: null, message: null });
    } catch (e) {
      setStatus({ loading: false, error: e.message, message: null });
    }
  };

  useEffect(() => {
    refreshAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const createStudent = async () => {
    const payload = {
      name: form.name.trim(),
      email: form.email.trim(),
      course: form.course.trim(),
    };

    if (!payload.name || !payload.email || !payload.course) {
      setStatus({ loading: false, error: 'Name, Email, and Course are required.', message: null });
      return;
    }

    setStatus({ loading: true, error: null, message: null });
    try {
      await requestText('POST', '/students', payload);
      setForm(initialForm);
      await refreshAll();
    } catch (e) {
      setStatus({ loading: false, error: e.message, message: null });
    }
  };

  const fetchById = async () => {
    const id = asNumberOrNull(form.id);
    if (id === null) {
      setStatus({ loading: false, error: 'Please enter a valid numeric id.', message: null });
      return;
    }

    setStatus({ loading: true, error: null, message: null });
    try {
      const student = await requestJson('GET', `/students/${id}`);
      if (!student) throw new Error('Student not found.');
      setForm({
        id: String(student.id ?? id),
        name: student.name ?? '',
        email: student.email ?? '',
        course: student.course ?? '',
      });
      setStatus({ loading: false, error: null, message: null });
    } catch (e) {
      setStatus({ loading: false, error: e.message, message: null });
    }
  };

  const updateStudent = async () => {
    const id = asNumberOrNull(form.id);
    if (id === null) {
      setStatus({ loading: false, error: 'Please enter a valid numeric id.', message: null });
      return;
    }

    const payload = {
      id,
      name: form.name.trim(),
      email: form.email.trim(),
      course: form.course.trim(),
    };

    if (!payload.name || !payload.email || !payload.course) {
      setStatus({ loading: false, error: 'Name, Email, and Course are required.', message: null });
      return;
    }

    setStatus({ loading: true, error: null, message: null });
    try {
      await requestText('PUT', `/students/${id}`, payload);
      setStatus({ loading: false, error: null, message: 'Student updated successfully.' });
      await refreshAll();
    } catch (e) {
      setStatus({ loading: false, error: e.message, message: null });
    }
  };

  const deleteStudent = async () => {
    const id = asNumberOrNull(form.id);
    if (id === null) {
      setStatus({ loading: false, error: 'Please enter a valid numeric id to delete.', message: null });
      return;
    }

    const ok = window.confirm(`Delete student with id=${id}?`);
    if (!ok) return;

    setStatus({ loading: true, error: null, message: null });
    try {
      await requestText('DELETE', `/students/${id}`);
      setForm(initialForm);
      setStatus({ loading: false, error: null, message: 'Student deleted successfully.' });
      await refreshAll();
    } catch (e) {
      setStatus({ loading: false, error: e.message, message: null });
    }
  };

  return (
    <div className="page">
      <h1>Student CRUD</h1>

      <div className="card">
        <h2>Create / Update</h2>

        <div className="grid">
          <label>
            ID (for fetch/update/delete)
            <input
              value={form.id}
              onChange={(e) => setField('id', e.target.value)}
              placeholder="e.g. 1"
            />
          </label>

          <label>
            Name
            <input value={form.name} onChange={(e) => setField('name', e.target.value)} placeholder="Name" />
          </label>

          <label>
            Email
            <input
              value={form.email}
              onChange={(e) => setField('email', e.target.value)}
              placeholder="Email"
            />
          </label>

          <label>
            Course
            <input
              value={form.course}
              onChange={(e) => setField('course', e.target.value)}
              placeholder="Course"
            />
          </label>
        </div>

        <div className="buttons">
          <button onClick={createStudent} disabled={status.loading}>
            Create
          </button>
          <button onClick={fetchById} disabled={status.loading}>
            Fetch by ID
          </button>
          <button onClick={updateStudent} disabled={status.loading}>
            Update
          </button>
          <button onClick={deleteStudent} disabled={status.loading}>
            Delete
          </button>
          <button onClick={refreshAll} disabled={status.loading} className="secondary">
            Refresh List
          </button>
        </div>

        {status.loading && <p className="info">Loading...</p>}
        {status.error && <p className="error">{status.error}</p>}
        {status.message && <p className="success">{status.message}</p>}
      </div>

      <div className="card">
        <h2>All Students</h2>

        <table className="table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Name</th>
              <th>Email</th>
              <th>Course</th>
            </tr>
          </thead>
          <tbody>
            {students.length === 0 ? (
              <tr>
                <td colSpan="4" className="muted">
                  No students found.
                </td>
              </tr>
            ) : (
              students.map((s) => (
                <tr key={s.id}>
                  <td>{s.id}</td>
                  <td>{s.name}</td>
                  <td>{s.email}</td>
                  <td>{s.course}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}


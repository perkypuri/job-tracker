import { useCallback, useEffect, useState } from 'react';
import ApplicationForm from './components/ApplicationForm';
import ApplicationList from './components/ApplicationList';
import FilterBar from './components/FilterBar';
import StatsBar from './components/StatsBar';
import {
  getApplications,
  getStats,
  createApplication,
  updateApplication,
  deleteApplication,
} from './api/applications';
import './App.css';

function App() {
  const [applications, setApplications] = useState([]);
  const [stats, setStats] = useState({});
  const [filter, setFilter] = useState('');
  const [editing, setEditing] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Load the list and stats together; re-runs whenever the filter changes
  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [apps, statsData] = await Promise.all([getApplications(filter), getStats()]);
      setApplications(apps);
      setStats(statsData);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [filter]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Errors here are caught and shown by the form
  const handleSubmit = async (data) => {
    if (editing) {
      await updateApplication(editing._id, data);
    } else {
      await createApplication(data);
    }
    setEditing(null);
    await loadData();
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this application?')) return;
    try {
      await deleteApplication(id);
      if (editing?._id === id) setEditing(null);
      await loadData();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleStatusChange = async (id, status) => {
    try {
      await updateApplication(id, { status });
      await loadData();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="app">
      <header className="header">
        <h1>Job Application Tracker</h1>
        <p>Keep track of every application and where it stands.</p>
      </header>

      <StatsBar stats={stats} />

      {error && <div className="banner-error">{error}</div>}

      <div className="layout">
        <ApplicationForm
          editing={editing}
          onSubmit={handleSubmit}
          onCancel={() => setEditing(null)}
        />

        <section>
          <FilterBar value={filter} onChange={setFilter} />
          {loading ? (
            <div className="card empty">Loading...</div>
          ) : (
            <ApplicationList
              applications={applications}
              onEdit={setEditing}
              onDelete={handleDelete}
              onStatusChange={handleStatusChange}
            />
          )}
        </section>
      </div>
    </div>
  );
}

export default App;
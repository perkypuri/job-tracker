import { useCallback, useEffect, useRef, useState } from 'react';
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
  const [loadError, setLoadError] = useState(''); // failed to load the list
  const [error, setError] = useState('');         // failed delete / status change

  // Counts requests so only the newest response is used (fixes filter race condition)
  const latestRequest = useRef(0);

  const loadData = useCallback(async () => {
    const requestId = ++latestRequest.current;
    setLoading(true);
    setLoadError('');
    try {
      const [apps, statsData] = await Promise.all([getApplications(filter), getStats()]);
      if (requestId !== latestRequest.current) return; // an older request, ignore it
      setApplications(apps);
      setStats(statsData);
    } catch (err) {
      if (requestId !== latestRequest.current) return;
      setLoadError(err.message);
    } finally {
      if (requestId === latestRequest.current) setLoading(false);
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
    setError('');
    try {
      await deleteApplication(id);
      if (editing?._id === id) setEditing(null);
      await loadData();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleStatusChange = async (id, status) => {
    setError('');
    try {
      await updateApplication(id, { status });
      await loadData();
    } catch (err) {
      setError(err.message);
    }
  };

  const renderList = () => {
    if (loading) {
      return <div className="card empty">Loading...</div>;
    }
    if (loadError) {
      return (
        <div className="card empty">
          <p className="field-error">Couldn't load applications: {loadError}</p>
          <button className="btn" onClick={loadData} style={{ marginTop: 12 }}>Retry</button>
        </div>
      );
    }
    return (
      <ApplicationList
        applications={applications}
        onEdit={setEditing}
        onDelete={handleDelete}
        onStatusChange={handleStatusChange}
      />
    );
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
          {renderList()}
        </section>
      </div>
    </div>
  );
}

export default App;
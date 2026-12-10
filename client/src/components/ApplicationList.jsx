import { STATUSES } from '../constants';

const formatDate = (date) =>
  new Date(date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });

const ApplicationList = ({ applications, onEdit, onDelete, onStatusChange }) => {
  if (applications.length === 0) {
    return <div className="card empty">No applications yet. Add your first one!</div>;
  }

  return (
    <div className="list">
      {applications.map((app) => (
        <div key={app._id} className="card app-item">
          <div>
            <h3>{app.company}</h3>
            <p className="app-role">{app.role}</p>
            <p className="app-date">Applied: {formatDate(app.appliedDate)}</p>
            {app.notes && <p className="app-notes">{app.notes}</p>}
          </div>

          <div className="app-actions">
            <select value={app.status} onChange={(e) => onStatusChange(app._id, e.target.value)}>
              {STATUSES.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
            <button className="btn" onClick={() => onEdit(app)}>Edit</button>
            <button className="btn btn-danger" onClick={() => onDelete(app._id)}>Delete</button>
          </div>
        </div>
      ))}
    </div>
  );
};

export default ApplicationList;
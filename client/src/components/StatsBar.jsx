import { STATUSES } from '../constants';

const StatsBar = ({ stats }) => (
  <div className="stats">
    <div className="stat">
      <span className="stat-value">{stats.total ?? 0}</span>
      <span className="stat-label">Total</span>
    </div>
    {STATUSES.map((status) => (
      <div key={status} className={`stat stat-${status.toLowerCase()}`}>
        <span className="stat-value">{stats[status] ?? 0}</span>
        <span className="stat-label">{status}</span>
      </div>
    ))}
  </div>
);

export default StatsBar;
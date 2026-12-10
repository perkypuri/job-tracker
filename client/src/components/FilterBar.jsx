import { STATUSES } from '../constants';

const FilterBar = ({ value, onChange }) => (
  <div className="filters">
    {['', ...STATUSES].map((status) => (
      <button
        key={status || 'all'}
        className={`btn ${value === status ? 'active' : ''}`}
        onClick={() => onChange(status)}
      >
        {status || 'All'}
      </button>
    ))}
  </div>
);

export default FilterBar;
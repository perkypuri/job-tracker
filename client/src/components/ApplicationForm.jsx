import { useEffect, useState } from 'react';
import { STATUSES } from '../constants';

// UTC date, matching how the backend compares dates.
// Known limitation: between 00:00 and 05:30 IST this is still "yesterday".
const today = () => new Date().toISOString().slice(0, 10);

const emptyForm = () => ({
  company: '',
  role: '',
  status: 'Applied',
  appliedDate: today(),
  notes: '',
});

const ApplicationForm = ({ editing, onSubmit, onCancel }) => {
  const [form, setForm] = useState(emptyForm());
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // When "Edit" is clicked, fill the form with that application's data
  useEffect(() => {
    if (editing) {
      setForm({
        company: editing.company,
        role: editing.role,
        status: editing.status,
        appliedDate: editing.appliedDate ? editing.appliedDate.slice(0, 10) : today(),
        notes: editing.notes || '',
      });
    } else {
      setForm(emptyForm());
    }
    setErrors({});
    setFormError('');
  }, [editing]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setErrors({ ...errors, [e.target.name]: '' });
  };

  // Quick check in the browser; the backend still validates everything
  const validate = () => {
    const newErrors = {};
    if (!form.company.trim()) newErrors.company = 'Company is required';
    if (!form.role.trim()) newErrors.role = 'Role is required';
    if (!form.appliedDate) {
      newErrors.appliedDate = 'Applied date is required'; // fix from Code0 review
    } else if (form.appliedDate > today()) {
      newErrors.appliedDate = 'Date cannot be in the future';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setSubmitting(true);
    setFormError('');
    try {
      await onSubmit({
        ...form,
        company: form.company.trim(),
        role: form.role.trim(),
        notes: form.notes.trim(),
      });
      if (!editing) setForm(emptyForm());
    } catch (err) {
      setFormError(err.message); // shows backend errors too
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form className="card form" onSubmit={handleSubmit} noValidate>
      <h2>{editing ? 'Edit Application' : 'Add Application'}</h2>

      {formError && <div className="form-error">{formError}</div>}

      <div className="field">
        <label htmlFor="company">Company *</label>
        <input id="company" name="company" value={form.company} onChange={handleChange} maxLength={100} />
        {errors.company && <span className="field-error">{errors.company}</span>}
      </div>

      <div className="field">
        <label htmlFor="role">Role *</label>
        <input id="role" name="role" value={form.role} onChange={handleChange} maxLength={100} />
        {errors.role && <span className="field-error">{errors.role}</span>}
      </div>

      <div className="field">
        <label htmlFor="status">Status</label>
        <select id="status" name="status" value={form.status} onChange={handleChange}>
          {STATUSES.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
      </div>

      <div className="field">
        <label htmlFor="appliedDate">Applied Date *</label>
        <input
          id="appliedDate"
          type="date"
          name="appliedDate"
          value={form.appliedDate}
          max={today()}
          onChange={handleChange}
        />
        {errors.appliedDate && <span className="field-error">{errors.appliedDate}</span>}
      </div>

      <div className="field">
        <label htmlFor="notes">Notes</label>
        <textarea id="notes" name="notes" rows="3" value={form.notes} onChange={handleChange} maxLength={500} />
      </div>

      <div className="form-actions">
        <button type="submit" className="btn btn-primary" disabled={submitting}>
          {submitting ? 'Saving...' : editing ? 'Update' : 'Add'}
        </button>
        {editing && (
          <button type="button" className="btn" onClick={onCancel}>Cancel</button>
        )}
      </div>
    </form>
  );
};

export default ApplicationForm;
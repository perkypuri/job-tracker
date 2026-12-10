const Application = require('../models/Application');
const { STATUSES } = Application;

const ALLOWED_FIELDS = ['company', 'role', 'status', 'appliedDate', 'notes'];

// Keep only allowed fields, so users can't set _id, createdAt, etc.
const pickAllowedFields = (body) =>
  Object.fromEntries(
    Object.entries(body).filter(
      ([key, value]) => ALLOWED_FIELDS.includes(key) && value !== undefined
    )
  );

// True only for a real JSON object (not undefined, null, or an array)
const isJsonObject = (body) =>
  body !== null && typeof body === 'object' && !Array.isArray(body);

// GET /api/applications?status=Interview
const getApplications = async (req, res, next) => {
  try {
    const { status } = req.query;
    const filter = {};

    if (status) {
      if (!STATUSES.includes(status)) {
        return res.status(400).json({ message: `Invalid status filter: ${status}` });
      }
      filter.status = status;
    }

    const applications = await Application.find(filter).sort({ appliedDate: -1 });
    res.json(applications);
  } catch (err) {
    next(err);
  }
};

// GET /api/applications/stats
const getStats = async (req, res, next) => {
  try {
    const counts = await Application.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]);

    const stats = { total: 0 };
    STATUSES.forEach((s) => (stats[s] = 0));
    counts.forEach(({ _id, count }) => {
      stats[_id] = count;
      stats.total += count;
    });

    res.json(stats);
  } catch (err) {
    next(err);
  }
};

// GET /api/applications/:id
const getApplicationById = async (req, res, next) => {
  try {
    const application = await Application.findById(req.params.id);
    if (!application) {
      return res.status(404).json({ message: 'Application not found' });
    }
    res.json(application);
  } catch (err) {
    next(err);
  }
};

// POST /api/applications
const createApplication = async (req, res, next) => {
  try {
    if (!isJsonObject(req.body)) {
      return res.status(400).json({ message: 'Request body must be a JSON object' });
    }

    const application = await Application.create(pickAllowedFields(req.body));
    res.status(201).json(application);
  } catch (err) {
    next(err);
  }
};

// PUT /api/applications/:id
const updateApplication = async (req, res, next) => {
  try {
    if (!isJsonObject(req.body)) {
      return res.status(400).json({ message: 'Request body must be a JSON object' });
    }

    const updates = pickAllowedFields(req.body);
    if (Object.keys(updates).length === 0) {
      return res.status(400).json({ message: 'No valid fields to update' });
    }

    const application = await Application.findByIdAndUpdate(
      req.params.id,
      updates,
      { new: true, runValidators: true } // runValidators: from Code0 review
    );
    if (!application) {
      return res.status(404).json({ message: 'Application not found' });
    }
    res.json(application);
  } catch (err) {
    next(err);
  }
};

// DELETE /api/applications/:id
const deleteApplication = async (req, res, next) => {
  try {
    const application = await Application.findByIdAndDelete(req.params.id);
    if (!application) {
      return res.status(404).json({ message: 'Application not found' });
    }
    res.json({ message: 'Application deleted' });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getApplications,
  getStats,
  getApplicationById,
  createApplication,
  updateApplication,
  deleteApplication,
};
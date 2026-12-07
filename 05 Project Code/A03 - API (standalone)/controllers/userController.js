// ============================================================
// Controller: Users (simple helper so tutors and students exist
// for testing; full signup/login is the team's common workflow)
// ============================================================
const { User } = require('../models');

// POST /api/users
exports.createUser = async (req, res) => {
  const { name, email, phone, role } = req.body;
  if (!name || !email) {
    return res.status(400).json({ message: 'name and email are required' });
  }
  if (role && !['student', 'tutor', 'admin'].includes(role)) {
    return res.status(400).json({ message: 'role must be student, tutor or admin' });
  }
  try {
    const exists = await User.findOne({ where: { email } });
    if (exists) return res.status(409).json({ message: 'This email is already used' });

    const user = await User.create({ name, email, phone, role });
    res.status(201).json({ message: 'User created', user });
  } catch (err) {
    console.error('Create user error:', err);
    res.status(500).json({ message: 'Failed to create user' });
  }
};

// GET /api/users
exports.getUsers = async (req, res) => {
  try {
    const where = req.query.role ? { role: req.query.role } : {};
    const users = await User.findAll({ where, order: [['id', 'ASC']] });
    res.json(users);
  } catch (err) {
    console.error('Get users error:', err);
    res.status(500).json({ message: 'Failed to load users' });
  }
};

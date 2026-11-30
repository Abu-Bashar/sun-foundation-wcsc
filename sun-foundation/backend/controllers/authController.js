const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const env = require('../config/env');
const { query, withTransaction } = require('../config/db');
const { AppError, asyncHandler } = require('../middleware/errorHandler');
const { generateReferenceCode } = require('../utils/sanitize');

const signToken = (user) =>
  jwt.sign(
    { userId: user.id, role: user.role },
    env.jwtSecret,
    { expiresIn: env.jwtExpiresIn }
  );

const register = asyncHandler(async (req, res) => {
  const {
    fullName,
    email,
    password,
    phone,
    dateOfBirth,
    educationalQualification,
    city,
    state,
  } = req.body;

  const normalizedEmail = String(email).trim().toLowerCase();

  const existing = await query('SELECT id FROM users WHERE email = $1', [
    normalizedEmail,
  ]);
  if (existing.rows.length > 0) {
    throw new AppError('An account with this email already exists.', 409);
  }

  const passwordHash = await bcrypt.hash(password, env.bcryptRounds);
  const enrollmentNo = generateReferenceCode('WCSC-STU');

  const created = await withTransaction(async (client) => {
    const userRes = await client.query(
      `INSERT INTO users (full_name, email, password_hash, role, phone)
       VALUES ($1, $2, $3, 'student', $4)
       RETURNING id, full_name, email, role, phone, avatar_url, is_active, created_at`,
      [fullName.trim(), normalizedEmail, passwordHash, phone?.trim() || null]
    );
    const user = userRes.rows[0];

    const studentRes = await client.query(
      `INSERT INTO students (user_id, enrollment_no, date_of_birth, educational_qualification, city, state)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING *`,
      [
        user.id,
        enrollmentNo,
        dateOfBirth || null,
        educationalQualification?.trim() || null,
        city?.trim() || null,
        state?.trim() || 'India',
      ]
    );

    return { user, student: studentRes.rows[0] };
  });

  const token = signToken(created.user);

  res.status(201).json({
    success: true,
    message: 'Student account registered successfully.',
    data: {
      token,
      user: created.user,
      student: created.student,
    },
  });
});

const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const normalizedEmail = String(email).trim().toLowerCase();

  const result = await query(
    `SELECT id, full_name, email, password_hash, role, phone, avatar_url, is_active
     FROM users
     WHERE email = $1`,
    [normalizedEmail]
  );

  const user = result.rows[0];
  if (!user) {
    throw new AppError('Invalid email or password.', 401);
  }
  if (!user.is_active) {
    throw new AppError('Your account has been deactivated. Contact administration.', 403);
  }

  const matches = await bcrypt.compare(password, user.password_hash);
  if (!matches) {
    throw new AppError('Invalid email or password.', 401);
  }

  await query('UPDATE users SET last_login_at = NOW() WHERE id = $1', [user.id]);

  let student = null;
  if (user.role === 'student') {
    const stuRes = await query('SELECT * FROM students WHERE user_id = $1', [user.id]);
    student = stuRes.rows[0] || null;
  }

  const { password_hash: _removed, ...safeUser } = user;
  const token = signToken(safeUser);

  res.json({
    success: true,
    message: 'Signed in successfully.',
    data: {
      token,
      user: safeUser,
      student,
    },
  });
});

const getMe = asyncHandler(async (req, res) => {
  let student = null;
  let faculty = null;

  if (req.user.role === 'student') {
    const stuRes = await query('SELECT * FROM students WHERE user_id = $1', [req.user.id]);
    student = stuRes.rows[0] || null;
  } else if (req.user.role === 'trainer') {
    const facRes = await query('SELECT * FROM faculty WHERE user_id = $1', [req.user.id]);
    faculty = facRes.rows[0] || null;
  }

  res.json({
    success: true,
    data: {
      user: req.user,
      student,
      faculty,
    },
  });
});

const updateProfile = asyncHandler(async (req, res) => {
  const {
    fullName,
    phone,
    address,
    city,
    state,
    guardianName,
    guardianPhone,
    educationalQualification,
    bio,
  } = req.body;

  const avatarUrl = req.file ? `/uploads/avatars/${req.file.filename}` : undefined;

  const updated = await withTransaction(async (client) => {
    const userRes = await client.query(
      `UPDATE users
       SET full_name = COALESCE($1, full_name),
           phone = COALESCE($2, phone),
           avatar_url = COALESCE($3, avatar_url)
       WHERE id = $4
       RETURNING id, full_name, email, role, phone, avatar_url, is_active`,
      [fullName?.trim() || null, phone?.trim() || null, avatarUrl || null, req.user.id]
    );

    let student = null;
    if (req.user.role === 'student') {
      const stuRes = await client.query(
        `UPDATE students
         SET address = COALESCE($1, address),
             city = COALESCE($2, city),
             state = COALESCE($3, state),
             guardian_name = COALESCE($4, guardian_name),
             guardian_phone = COALESCE($5, guardian_phone),
             educational_qualification = COALESCE($6, educational_qualification),
             bio = COALESCE($7, bio)
         WHERE user_id = $8
         RETURNING *`,
        [
          address ?? null,
          city ?? null,
          state ?? null,
          guardianName ?? null,
          guardianPhone ?? null,
          educationalQualification ?? null,
          bio ?? null,
          req.user.id,
        ]
      );
      student = stuRes.rows[0] || null;
    }

    return { user: userRes.rows[0], student };
  });

  res.json({
    success: true,
    message: 'Profile updated successfully.',
    data: updated,
  });
});

const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;

  const userRes = await query('SELECT password_hash FROM users WHERE id = $1', [req.user.id]);
  const valid = await bcrypt.compare(currentPassword, userRes.rows[0].password_hash);
  if (!valid) {
    throw new AppError('Current password is incorrect.', 400);
  }

  const newHash = await bcrypt.hash(newPassword, env.bcryptRounds);
  await query('UPDATE users SET password_hash = $1 WHERE id = $2', [newHash, req.user.id]);

  res.json({
    success: true,
    message: 'Password updated successfully.',
  });
});

module.exports = {
  register,
  login,
  getMe,
  updateProfile,
  changePassword,
};

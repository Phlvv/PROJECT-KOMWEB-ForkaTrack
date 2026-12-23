import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { query } from '../config/db.js';
import { AUTH_QUERIES } from '../queries/authQueries.js';

export async function login(req, res, next) {
  try {
    const { identifier, password } = req.body;
    if (!identifier || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email/NIM dan password wajib diisi.'
      });
    }

    const result = await query(AUTH_QUERIES.FIND_USER_BY_IDENTIFIER, [String(identifier).trim()]);
    const user = result.rows[0];

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Kredensial tidak valid (401 Unauthorized).'
      });
    }

    const passwordMatch = await bcrypt.compare(String(password), user.password_hash);
    if (!passwordMatch) {
      return res.status(401).json({
        success: false,
        message: 'Kredensial tidak valid (401 Unauthorized).'
      });
    }

    const payload = {
      id: user.id,
      nim: user.nim,
      nama_lengkap: user.nama_lengkap,
      email: user.email,
      role: user.role,
      department_id: user.department_id,
      kode_departemen: user.kode_departemen,
      nama_departemen: user.nama_departemen
    };

    const token = jwt.sign(payload, process.env.JWT_SECRET, {
      expiresIn: process.env.JWT_EXPIRES_IN || '8h'
    });

    return res.json({
      success: true,
      message: 'Login berhasil.',
      token,
      user: payload
    });
  } catch (error) {
    return next(error);
  }
}

export async function getProfile(req, res, next) {
  try {
    const result = await query(AUTH_QUERIES.FIND_USER_PROFILE_BY_ID, [req.user.id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Pengguna tidak ditemukan.' });
    }
    return res.json({ success: true, data: result.rows[0] });
  } catch (error) {
    return next(error);
  }
}

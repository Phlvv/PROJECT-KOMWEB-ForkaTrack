import jwt from 'jsonwebtoken';

/**
 * Middleware Autentikasi JWT (NFR Security #1: HTTP 401 jika belum login)
 */
export function authenticateToken(req, res, next) {
  const authHeader = req.headers.authorization;
  const token = authHeader && authHeader.startsWith('Bearer ')
    ? authHeader.slice(7)
    : null;

  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'Akses ditolak. Silakan login terlebih dahulu (401 Unauthorized).'
    });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    return next();
  } catch (err) {
    return res.status(401).json({
      success: false,
      message: 'Token tidak valid atau telah kedaluwarsa (401 Unauthorized).'
    });
  }
}

/**
 * Middleware Otorisasi Peran (NFR Security #1: HTTP 403 jika peran tidak berwenang)
 */
export function authorizeRoles(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Autentikasi diperlukan (401 Unauthorized).'
      });
    }

    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `Peran '${req.user.role}' tidak memiliki hak akses untuk operasi ini (403 Forbidden).`
      });
    }

    return next();
  };
}

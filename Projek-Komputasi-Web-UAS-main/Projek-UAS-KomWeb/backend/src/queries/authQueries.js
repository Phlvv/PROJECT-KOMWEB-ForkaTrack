export const AUTH_QUERIES = {
  FIND_USER_BY_IDENTIFIER: `
    SELECT
      u.id,
      u.department_id,
      u.nim,
      u.nama_lengkap,
      u.email,
      u.password_hash,
      u.role,
      u.is_active,
      d.kode_departemen,
      d.nama_departemen
    FROM users u
    LEFT JOIN departments d ON d.id = u.department_id
    WHERE (u.email = $1 OR u.nim = $1) AND u.is_active = TRUE
    LIMIT 1;
  `,

  FIND_USER_PROFILE_BY_ID: `
    SELECT
      u.id,
      u.department_id,
      u.nim,
      u.nama_lengkap,
      u.email,
      u.role,
      d.kode_departemen,
      d.nama_departemen
    FROM users u
    LEFT JOIN departments d ON d.id = u.department_id
    WHERE u.id = $1 AND u.is_active = TRUE;
  `
};

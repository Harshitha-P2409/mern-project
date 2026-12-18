/**
 * Isolated Demo Environment Guard & Persona Configuration.
 * Demo mode is ONLY active when DEMO_MODE === 'true', NODE_ENV !== 'production',
 * and the active MongoDB database name explicitly contains 'demo' (e.g. campusquest_demo).
 */

const DEMO_DB_NAME = 'campusquest_demo';

const DEMO_ACCOUNTS = {
  STUDENT: {
    username: 'demo_student',
    email: 'demo.student@campusquest.demo',
    fullName: 'Aarav Sharma',
    role: 'STUDENT',
  },
  FACULTY: {
    username: 'demo_faculty',
    email: 'demo.faculty@campusquest.demo',
    fullName: 'Dr. Kavita Rao',
    role: 'FACULTY',
  },
  ADMIN: {
    username: 'demo_admin',
    email: 'demo.admin@campusquest.demo',
    fullName: 'Prof. Vikram Menon',
    role: 'ADMIN',
  },
};

function getCurrentDbName(uri = process.env.MONGODB_URI || '') {
  try {
    const parsed = new URL(uri);
    return parsed.pathname.replace(/^\//, '').toLowerCase();
  } catch {
    return '';
  }
}

function isDemoDatabaseUri(uri = process.env.MONGODB_URI || '') {
  const dbName = getCurrentDbName(uri);
  if (dbName === DEMO_DB_NAME) return true;
  if (process.env.ALLOW_DEMO_QA_DB === 'true' && dbName === `${DEMO_DB_NAME}_qa`) {
    return true;
  }
  return false;
}

function isDemoEnvironmentActive() {
  return (
    process.env.DEMO_MODE === 'true' &&
    process.env.NODE_ENV !== 'production' &&
    isDemoDatabaseUri(process.env.MONGODB_URI)
  );
}

function rewriteUriToDemoDb(baseUri) {
  const url = new URL(baseUri || `mongodb://127.0.0.1:27017/${DEMO_DB_NAME}`);
  url.pathname = `/${DEMO_DB_NAME}`;
  return url.toString();
}

module.exports = {
  DEMO_DB_NAME,
  DEMO_ACCOUNTS,
  getCurrentDbName,
  isDemoDatabaseUri,
  isDemoEnvironmentActive,
  rewriteUriToDemoDb,
};

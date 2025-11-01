
function requireAuth(user) {
  // console.log(user)
  if (!user) {
    const err = new Error('Authentication required');
    err.code = 'UNAUTHENTICATED';
    throw err;
  }
}

function requireAdmin(user) {
  requireAuth(user);
  if (user.role !== 'admin') {
    const err = new Error('Admin access required');
    err.code = 'FORBIDDEN';
    throw err;
  }
}

export { requireAuth, requireAdmin };

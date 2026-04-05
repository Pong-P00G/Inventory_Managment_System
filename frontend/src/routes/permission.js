export const ROLES = Object.freeze({
  ADMIN: 'admin',
  STOCKER: 'stocker',
  USER: 'user', // It staff
});

// Route-level access (visibility/access to module screens)
export const routes = Object.freeze({
  users: [ROLES.ADMIN],
  products: [ROLES.ADMIN, ROLES.STOCKER, ROLES.USER],
  categories: [ROLES.ADMIN, ROLES.STOCKER, ROLES.USER],
  warehouses: [ROLES.ADMIN, ROLES.USER],
  suppliers: [ROLES.ADMIN, ROLES.STOCKER, ROLES.USER],
  customers: [ROLES.ADMIN, ROLES.STOCKER, ROLES.USER],
  orders: [ROLES.ADMIN, ROLES.STOCKER, ROLES.USER],
  stock: [ROLES.ADMIN, ROLES.STOCKER, ROLES.USER],
  reports: [ROLES.ADMIN, ROLES.STOCKER, ROLES.USER],
  settings: [ROLES.ADMIN, ROLES.STOCKER, ROLES.USER],
  profile: [ROLES.ADMIN, ROLES.STOCKER, ROLES.USER],
  login: [ROLES.ADMIN, ROLES.STOCKER, ROLES.USER],
  register: [ROLES.ADMIN, ROLES.STOCKER, ROLES.USER],
  logout: [ROLES.ADMIN, ROLES.STOCKER, ROLES.USER, ROLES.USER],
  dashboard: [ROLES.ADMIN, ROLES.STOCKER, ROLES.USER, ROLES.USER],
});

// Action-level access (CRUD by module)
export const actions = Object.freeze({
  users: {
    create: [ROLES.ADMIN],
    read: [ROLES.ADMIN],
    update: [ROLES.ADMIN],
    delete: [ROLES.ADMIN],
  },
  products: {
    create: [ROLES.ADMIN, ROLES.STOCKER],
    read: [ROLES.ADMIN, ROLES.STOCKER, ROLES.USER],
    update: [ROLES.ADMIN, ROLES.STOCKER],
    delete: [ROLES.ADMIN, ROLES.STOCKER],
  },
  categories: {
    create: [ROLES.ADMIN, ROLES.STOCKER],
    read: [ROLES.ADMIN, ROLES.STOCKER, ROLES.USER],
    update: [ROLES.ADMIN, ROLES.STOCKER],
    delete: [ROLES.ADMIN, ROLES.STOCKER],
  },
  warehouses: {
    create: [ROLES.ADMIN, ROLES.STOCKER],
    read: [ROLES.ADMIN, ROLES.STOCKER, ROLES.USER],
    update: [ROLES.ADMIN, ROLES.STOCKER],
    delete: [ROLES.ADMIN, ROLES.STOCKER],
  },
  suppliers: {
    create: [ROLES.ADMIN, ROLES.STOCKER],
    read: [ROLES.ADMIN, ROLES.STOCKER, ROLES.USER],
    update: [ROLES.ADMIN, ROLES.STOCKER],
    delete: [ROLES.ADMIN, ROLES.STOCKER],
  },
  customers: {
    create: [ROLES.ADMIN],
    read: [ROLES.ADMIN, ROLES.STOCKER, ROLES.USER],
    update: [ROLES.ADMIN],
    delete: [ROLES.ADMIN],
  },
  orders: {
    create: [ROLES.ADMIN, ROLES.STOCKER],
    read: [ROLES.ADMIN, ROLES.STOCKER, ROLES.USER],
    update: [ROLES.ADMIN, ROLES.STOCKER],
    delete: [ROLES.ADMIN, ROLES.STOCKER],
  },
  stock: {
    create: [ROLES.ADMIN, ROLES.STOCKER],
    read: [ROLES.ADMIN, ROLES.STOCKER, ROLES.USER],
    update: [ROLES.ADMIN, ROLES.STOCKER],
    delete: [ROLES.ADMIN, ROLES.STOCKER],
  },
  reports: {
    create: [ROLES.ADMIN, ROLES.STOCKER],
    read: [ROLES.ADMIN, ROLES.STOCKER, ROLES.USER],
    update: [ROLES.ADMIN],
    delete: [ROLES.ADMIN],
  },
  settings: {
    create: [ROLES.ADMIN],
    read: [ROLES.ADMIN],
    update: [ROLES.ADMIN],
    delete: [ROLES.ADMIN],
  },
  profile: {
    create: [ROLES.ADMIN],
    read: [ROLES.ADMIN, ROLES.STOCKER, ROLES.USER],
    update: [ROLES.ADMIN],
    delete: [ROLES.ADMIN],
  },
});

export const normalizeRole = (role) => (typeof role === 'string' ? role.toLowerCase().trim() : '');

export const hasRouteAccess = (routeKey, role) => {
  const roleName = normalizeRole(role);
  if (!routeKey || !roleName) return false;
  const allowedRoles = routes[routeKey];
  if (!Array.isArray(allowedRoles)) return false;
  return allowedRoles.includes(roleName);
};

export const hasActionAccess = (resource, action, role) => {
  const roleName = normalizeRole(role);
  if (!resource || !action || !roleName) return false;
  const allowedRoles = actions[resource]?.[action];
  if (!Array.isArray(allowedRoles)) return false;
  return allowedRoles.includes(roleName);
};
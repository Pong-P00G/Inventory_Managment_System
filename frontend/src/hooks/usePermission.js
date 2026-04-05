import { useSelector } from 'react-redux';
import { hasActionAccess } from '../routes/permission';

export const usePermission = (resource, action) => {
  const { user } = useSelector((state) => state.auth);
  return hasActionAccess(resource, action, user?.role);
};

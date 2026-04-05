import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchUsers, deleteUser } from '../../store/slices/userSlice';
import Modal from '../common/Modal';
import UserForm from './UserForm';
import { 
  PencilSquareIcon, 
  TrashIcon, 
  UserPlusIcon, 
  MagnifyingGlassIcon,
  UserCircleIcon,
  SparklesIcon,
  ShieldCheckIcon
} from '@heroicons/react/24/outline';
import { usePermission } from '../../hooks/usePermission';

const UserList = () => {
  const dispatch = useDispatch();
  const { items, loading, error } = useSelector((state) => state.users);
  const { user: currentUser } = useSelector((state) => state.auth);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const canCreate = usePermission('users', 'create');
  const canUpdate = usePermission('users', 'update');
  const canDelete = usePermission('users', 'delete');

  useEffect(() => {
    dispatch(fetchUsers());
  }, [dispatch]);

  const handleCreate = () => {
    setSelectedUser(null);
    setIsModalOpen(true);
  };

  const handleEdit = (user) => {
    setSelectedUser(user);
    setIsModalOpen(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this user?')) {
      try {
        await dispatch(deleteUser(id)).unwrap();
      } catch (error) {
        alert(error || 'Failed to delete user');
      }
    }
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setSelectedUser(null);
  };

  const getRoleBadgeColor = (role) => {
    switch (role) {
      case 'admin':
        return 'bg-purple-50 text-purple-700 ring-purple-600/20';
      case 'stocker':
        return 'bg-blue-50 text-blue-700 ring-blue-600/20';
      default:
        return 'bg-green-50 text-green-700 ring-green-600/20';
    }
  };

  const filteredItems = items.filter(user => 
    user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading && items.length === 0) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="relative">
          <div className="h-12 w-12 rounded-full border-b-2 border-indigo-600 animate-spin"></div>
          <div className="absolute top-0 left-0 h-12 w-12 rounded-full border-t-2 border-indigo-600 animate-spin" style={{ animationDirection: 'reverse' }}></div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-md bg-red-50 p-4 border border-red-200">
        <div className="flex">
          <div className="flex-shrink-0">
            <svg className="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
            </svg>
          </div>
          <div className="ml-3">
            <h3 className="text-sm font-medium text-red-800">Error loading users</h3>
            <div className="mt-2 text-sm text-red-700">{error}</div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <section className="relative overflow-hidden rounded-[30px] border border-slate-200/70 bg-[radial-gradient(circle_at_top_left,_rgba(196,181,253,0.42),_transparent_28%),linear-gradient(135deg,#ffffff_0%,#f8fbff_52%,#f5f3ff_100%)] px-6 py-8 shadow-[0_24px_80px_-44px_rgba(15,23,42,0.28)] sm:px-8">
        <div className="absolute inset-0">
          <div className="absolute -left-8 top-0 h-32 w-32 rounded-full bg-violet-200/35 blur-3xl" />
          <div className="absolute right-0 top-0 h-36 w-36 rounded-full bg-sky-200/25 blur-3xl" />
        </div>
        <div className="relative flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/80 bg-white/70 px-3 py-1 text-xs font-semibold uppercase tracking-[0.28em] text-violet-700 shadow-sm">
              <SparklesIcon className="h-3.5 w-3.5" />
              Access Control
            </div>
            <h1 className="mt-4 text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">Manage team access with a cleaner control panel</h1>
            <p className="mt-3 text-sm leading-6 text-slate-600 sm:text-base">
              Review staff accounts, roles, and permissions in a dashboard-matched layout.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <div className="rounded-[22px] border border-white/70 bg-white/75 px-4 py-3 shadow-sm">
              <p className="text-xs font-semibold uppercase tracking-[0.24em] text-slate-400">Active Users</p>
              <p className="mt-1 text-2xl font-bold text-slate-950">{items.length}</p>
            </div>
            {canCreate && (
              <button
                onClick={handleCreate}
                className="btn-primary gap-2"
              >
                <UserPlusIcon className="h-5 w-5" aria-hidden="true" />
                Add User
              </button>
            )}
          </div>
        </div>
      </section>

      <div className="card">
        {/* Filters & Search */}
          <div className="border-b border-slate-100 p-5">
            <div className="relative max-w-md">
              <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                <MagnifyingGlassIcon className="h-5 w-5 text-slate-400" aria-hidden="true" />
              </div>
            <input
              type="text"
              className="input-field pl-10"
              placeholder="Search users by name or email..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>

        {/* Table Section */}
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-slate-50/80">
              <tr>
                <th scope="col" className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">User</th>
                <th scope="col" className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Role</th>
                <th scope="col" className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Joined Date</th>
                <th scope="col" className="relative px-6 py-4">
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 bg-white">
              {filteredItems.length > 0 ? (
                filteredItems.map((user) => (
                  <tr key={user.id} className="transition-colors duration-150 hover:bg-slate-50/70">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="h-10 w-10 flex-shrink-0">
                          <div className="h-10 w-10 rounded-full bg-gradient-to-br from-indigo-100 to-cyan-50 flex items-center justify-center text-indigo-600 ring-1 ring-white shadow-sm">
                            <span className="font-semibold text-sm">{user.name.charAt(0).toUpperCase()}</span>
                          </div>
                        </div>
                        <div className="ml-4">
                          <div className="font-medium text-gray-900">{user.name}</div>
                          <div className="text-gray-500 text-sm">{user.email}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset ${getRoleBadgeColor(user.role)}`}>
                        <ShieldCheckIcon className="h-3.5 w-3.5" />
                        {user.role.charAt(0).toUpperCase() + user.role.slice(1)}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {new Date(user.created_at).toLocaleDateString(undefined, {
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric'
                      })}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      {(canUpdate || canDelete) && (
                        <div className="flex justify-end gap-3">
                          {canUpdate && (
                            <button
                              onClick={() => handleEdit(user)}
                              className="rounded-lg p-1.5 text-indigo-600 transition-colors hover:bg-indigo-50 hover:text-indigo-900"
                              title="Edit User"
                            >
                              <PencilSquareIcon className="h-5 w-5" />
                            </button>
                          )}
                          {canDelete && user.id !== currentUser?.id && (
                            <button
                              onClick={() => handleDelete(user.id)}
                              className="rounded-lg p-1.5 text-red-600 transition-colors hover:bg-red-50 hover:text-red-900"
                              title="Delete User"
                            >
                              <TrashIcon className="h-5 w-5" />
                            </button>
                          )}
                        </div>
                      )}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="4" className="px-6 py-12 text-center">
                    <UserCircleIcon className="mx-auto h-12 w-12 text-gray-300" />
                    <h3 className="mt-2 text-sm font-semibold text-gray-900">No users found</h3>
                    <p className="mt-1 text-sm text-gray-500">
                      {searchTerm ? 'Try adjusting your search terms.' : 'Get started by adding a new user.'}
                    </p>
                    {!searchTerm && canCreate && (
                      <div className="mt-6">
                        <button
                          onClick={handleCreate}
                          className="btn-primary"
                        >
                          <UserPlusIcon className="-ml-0.5 mr-1.5 h-5 w-5" aria-hidden="true" />
                          Add User
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <Modal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        title={selectedUser ? 'Edit User' : 'Add New User'}
      >
        <UserForm
          initialData={selectedUser}
          onClose={handleCloseModal}
        />
      </Modal>
    </div>
  );
};

export default UserList;

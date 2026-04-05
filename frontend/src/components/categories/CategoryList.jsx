import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchCategories, deleteCategory } from '../../store/slices/categorySlice';
import { showNotification } from '../../store/slices/uiSlice';
import Modal from '../common/Modal';
import CategoryForm from './CategoryForm';
import {
  PencilSquareIcon,
  TrashIcon,
  PlusIcon,
  MagnifyingGlassIcon,
  TagIcon,
  FolderIcon,
  Squares2X2Icon,
  SparklesIcon,
  DocumentTextIcon,
} from '@heroicons/react/24/outline';
import { usePermission } from '../../hooks/usePermission';

const CategoryList = () => {
  const dispatch = useDispatch();
  const { items, loading, error } = useSelector((state) => state.categories);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const canCreate = usePermission('categories', 'create');
  const canUpdate = usePermission('categories', 'update');
  const canDelete = usePermission('categories', 'delete');

  useEffect(() => {
    dispatch(fetchCategories());
  }, [dispatch]);

  const handleCreate = () => {
    setSelectedCategory(null);
    setIsModalOpen(true);
  };

  const handleEdit = (category) => {
    setSelectedCategory(category);
    setIsModalOpen(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this category?')) {
      try {
        await dispatch(deleteCategory(id)).unwrap();
        dispatch(showNotification({
          type: 'success',
          message: 'Category deleted successfully'
        }));
      } catch (err) {
        dispatch(showNotification({
          type: 'error',
          message: err.message || 'Failed to delete category'
        }));
      }
    }
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setSelectedCategory(null);
  };

  const filteredItems = items.filter(category =>
    category.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (category.description && category.description.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const totalDiscounted = items.filter((category) => Number(category.discount) > 0).length;
  const averageDiscount = totalDiscounted
    ? (
        items.reduce((sum, category) => sum + Number(category.discount || 0), 0) / totalDiscounted
      ).toFixed(1)
    : '0.0';
  const categoriesWithDescription = items.filter((category) => category.description?.trim()).length;
  const noDiscountCount = Math.max(items.length - totalDiscounted, 0);

  const overviewCards = [
    {
      label: 'Total Categories',
      value: items.length,
      note: `${filteredItems.length} visible in current view`,
      icon: Squares2X2Icon,
      accent: 'from-slate-950 via-slate-900 to-slate-700',
      tint: 'bg-sky-200/70',
    },
    {
      label: 'Discount Rules',
      value: totalDiscounted,
      note: `${averageDiscount}% average active discount`,
      icon: TagIcon,
      accent: 'from-emerald-600 via-emerald-500 to-lime-500',
      tint: 'bg-emerald-200/80',
    },
    {
      label: 'Described Categories',
      value: categoriesWithDescription,
      note: 'Categories with extra context for the team',
      icon: DocumentTextIcon,
      accent: 'from-blue-600 via-indigo-500 to-cyan-500',
      tint: 'bg-blue-200/80',
    },
  ];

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
            <h3 className="text-sm font-medium text-red-800">Error loading categories</h3>
            <div className="mt-2 text-sm text-red-700">{error}</div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <section className="relative overflow-hidden rounded-[30px] border border-slate-200/70 bg-[radial-gradient(circle_at_top_left,_rgba(196,181,253,0.55),_transparent_28%),radial-gradient(circle_at_bottom_right,_rgba(186,230,253,0.75),_transparent_30%),linear-gradient(135deg,#ffffff_0%,#f8fbff_50%,#f5f3ff_100%)] px-6 py-8 shadow-[0_24px_80px_-44px_rgba(15,23,42,0.28)] sm:px-8">
        <div className="absolute inset-0">
          <div className="absolute -left-8 top-2 h-32 w-32 rounded-full bg-fuchsia-200/40 blur-3xl" />
          <div className="absolute right-0 top-0 h-36 w-36 rounded-full bg-cyan-200/40 blur-3xl" />
        </div>
        <div className="relative flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/70 bg-white/70 px-3 py-1 text-xs font-semibold uppercase tracking-[0.28em] text-violet-700 shadow-sm backdrop-blur">
              <SparklesIcon className="h-3.5 w-3.5" />
              Category Studio
            </div>
            <h1 className="mt-4 text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">
              Organize your catalog with cleaner category management
            </h1>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-600 sm:text-base">
              Keep product groups tidy, apply discount rules faster, and give the team better structure for browsing inventory.
            </p>
          </div>
          {canCreate && (
            <div className="flex flex-wrap gap-3">
              <button
                onClick={handleCreate}
                className="btn-primary gap-2"
              >
                <PlusIcon className="h-5 w-5" aria-hidden="true" />
                Add Category
              </button>
            </div>
          )}
        </div>
      </section>

      <section className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {overviewCards.map((card) => (
          <div
            key={card.label}
            className="relative overflow-hidden rounded-[26px] border border-white/70 bg-white/90 p-5 shadow-[0_24px_60px_-40px_rgba(15,23,42,0.18)] backdrop-blur-sm"
          >
            <div className={`absolute -right-8 -top-10 h-28 w-28 rounded-full ${card.tint} blur-2xl`} />
            <div className="relative flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.24em] text-slate-400">{card.label}</p>
                <p className="mt-3 text-3xl font-bold tracking-tight text-slate-950">{card.value}</p>
                <p className="mt-2 text-sm text-slate-500">{card.note}</p>
              </div>
              <div className={`rounded-2xl bg-gradient-to-br p-3 text-white shadow-lg ${card.accent}`}>
                <card.icon className="h-6 w-6" />
              </div>
            </div>
          </div>
        ))}
      </section>

      <section className="rounded-[28px] border border-slate-200 bg-white/90 p-5 shadow-[0_20px_60px_-42px_rgba(15,23,42,0.18)]">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-slate-400">Filter Categories</p>
            <h2 className="mt-1 text-xl font-semibold text-slate-950">Find the group you need quickly</h2>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700 ring-1 ring-indigo-200">
                {filteredItems.length} visible
              </span>
              <span className="inline-flex items-center rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-200">
                {totalDiscounted} with discount
              </span>
              <span className="inline-flex items-center rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600 ring-1 ring-slate-200">
                {noDiscountCount} without discount
              </span>
            </div>
          </div>
          <div className="relative w-full max-w-xl">
            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-4">
              <MagnifyingGlassIcon className="h-5 w-5 text-slate-400" aria-hidden="true" />
            </div>
            <input
              type="text"
              className="block w-full rounded-2xl border border-slate-200 bg-slate-50/80 py-3 pl-11 pr-4 text-sm text-slate-700 shadow-inner shadow-slate-100 transition focus:border-indigo-400 focus:bg-white focus:outline-none focus:ring-4 focus:ring-indigo-100"
              placeholder="Search by category name or description..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            {searchTerm && (
              <button
                type="button"
                onClick={() => setSearchTerm('')}
                className="absolute inset-y-0 right-2 my-2 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-500 transition hover:bg-slate-50"
              >
                Clear
              </button>
            )}
          </div>
        </div>
      </section>

      <section className="space-y-3">
        {filteredItems.map((category) => (
          <div
            key={category.id}
            className="group relative overflow-hidden rounded-[26px] border border-slate-200/90 bg-white/95 p-5 shadow-[0_18px_50px_-38px_rgba(15,23,42,0.18)] transition-all duration-300 hover:-translate-y-0.5 hover:border-indigo-200 hover:shadow-[0_28px_70px_-40px_rgba(79,70,229,0.25)]"
          >
            <div className="absolute inset-y-0 left-0 w-1.5 rounded-full bg-gradient-to-b from-indigo-500 via-violet-500 to-cyan-400 opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
              <div className="flex min-w-0 flex-1 items-center gap-4">
                <div className="flex-shrink-0">
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-600 via-violet-500 to-cyan-400 shadow-lg shadow-indigo-200/70 transition-transform duration-300 group-hover:scale-105">
                    <FolderIcon className="h-6 w-6 text-white" />
                  </div>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-3">
                    <h3 className="truncate text-lg font-semibold text-slate-950">{category.name}</h3>
                    <span className="inline-flex items-center rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-slate-500 ring-1 ring-slate-200">
                      Category
                    </span>
                  </div>
                  <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
                    {category.description || <span className="italic text-slate-400">No description added for this category yet.</span>}
                  </p>
                  <div className="mt-3 h-px w-full bg-gradient-to-r from-transparent via-slate-200 to-transparent" />
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-3 lg:justify-end">
                {Number(category.discount) > 0 ? (
                  <div className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-emerald-100 to-lime-100 px-4 py-2 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-600/15 shadow-sm">
                    <TagIcon className="h-3.5 w-3.5" />
                    {category.discount}% discount
                  </div>
                ) : (
                  <div className="inline-flex items-center rounded-full bg-slate-100 px-4 py-2 text-xs font-semibold text-slate-500 ring-1 ring-slate-200">
                    No discount
                  </div>
                )}
                {(canUpdate || canDelete) && (
                  <div className="flex items-center gap-2">
                    {canUpdate && (
                      <button
                        onClick={() => handleEdit(category)}
                        className="inline-flex items-center gap-2 rounded-xl border border-indigo-200 bg-indigo-50 px-3 py-2 text-sm font-medium text-indigo-700 transition hover:border-indigo-300 hover:bg-indigo-100"
                        title="Edit"
                      >
                        <PencilSquareIcon className="h-4 w-4" />
                        Edit
                      </button>
                    )}
                    {canDelete && (
                      <button
                        onClick={() => handleDelete(category.id)}
                        className="inline-flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm font-medium text-red-700 transition hover:border-red-300 hover:bg-red-100"
                        title="Delete"
                      >
                        <TrashIcon className="h-4 w-4" />
                        Delete
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        ))}

        {filteredItems.length === 0 && (
          <div className="group relative block w-full overflow-hidden rounded-[28px] border border-dashed border-indigo-300 bg-[linear-gradient(135deg,#eef2ff_0%,#f8fbff_55%,#ffffff_100%)] p-12 text-center shadow-[0_20px_60px_-42px_rgba(79,70,229,0.28)] transition-all duration-300 hover:border-indigo-400">
            <div className="absolute inset-0 bg-gradient-to-br from-indigo-100/70 to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
            <div className="relative z-10">
              <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-indigo-200 to-cyan-100 shadow-inner shadow-white/80 transition-transform duration-300 group-hover:scale-105">
                <FolderIcon className="h-8 w-8 text-indigo-600" />
              </div>
              <h3 className="mb-2 text-lg font-bold text-slate-900 transition-colors duration-200 group-hover:text-indigo-600">No categories found</h3>
              <p className="mb-6 text-sm text-slate-500">
                {searchTerm ? 'Try adjusting your search terms.' : 'Get started by creating a new category.'}
              </p>
              {!searchTerm && canCreate && (
                <button
                  onClick={handleCreate}
                  className="btn-primary gap-2"
                >
                  <PlusIcon className="h-5 w-5" aria-hidden="true" />
                  Add Category
                </button>
              )}
            </div>
          </div>
        )}
      </section>

      <Modal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        title={selectedCategory ? 'Edit Category' : 'Add New Category'}
      >
        <CategoryForm
          initialData={selectedCategory}
          onClose={handleCloseModal}
        />
      </Modal>
    </div>
  );
};

export default CategoryList;

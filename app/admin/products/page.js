'use client';
import CrudManager from '@/components/admin/CrudManager';
import { audienceLabel } from '@/lib/utils';

const fields = [
  { k: 'name', label: 'Product / Design Name', required: true },
  {
    k: 'category',
    label: 'Main Category',
    type: 'select',
    optionsFrom: '/api/categories',
    required: true,
    clearFields: ['subcategory'],
    deriveAudienceFromOption: true,
    filterOptions: (list, form) =>
      list.filter((c) => !c.parent && ['men', 'women', 'kids'].includes(c.audience)),
    formatOption: (c) => c.name,
  },
  {
    k: 'subcategory',
    label: 'Subcategory',
    type: 'select',
    optionsFrom: '/api/categories',
    optional: true,
    filterOptions: (list, form) =>
      list.filter((c) => {
        if (!c.parent) return false;
        const pid = typeof c.parent === 'object' ? c.parent._id : c.parent;
        return Boolean(form.category) && String(pid) === String(form.category);
      }),
    formatOption: (c) => c.name,
  },
  { k: 'price', label: 'Price / Estimate (Optional - e.g. ₹3,200)', optional: true },
  { k: 'images', label: 'Photos (First photo will be the main display cover)', type: 'images', folder: 'products' },
  { k: 'description', label: 'Bespoke Design Description', type: 'textarea' },
  { k: 'active', label: 'Visible on Website', type: 'checkbox' },
  { k: 'showInGallery', label: 'View on Gallery Section', type: 'checkbox' },
];

const filterTabs = [
  { id: 'all', label: 'All Products' },
  { id: 'men', label: 'Men' },
  { id: 'women', label: 'Women' },
  { id: 'kids', label: 'Kids' },
];

const matchesCategoryAudience = (item, target) => {
  const aud = (item.audience || '').toLowerCase();
  const catAud = (item.category?.audience || '').toLowerCase();
  const subAud = (item.subcategory?.audience || '').toLowerCase();
  return aud === target || catAud === target || subAud === target;
};

const filterFn = (item, tab) => {
  if (tab === 'all') return true;
  if (tab === 'men') return matchesCategoryAudience(item, 'men');
  if (tab === 'women') return matchesCategoryAudience(item, 'women');
  if (tab === 'kids') return matchesCategoryAudience(item, 'kids');
  return true;
};

export default function ProductsPage() {
  return (
    <CrudManager
      title="All Products"
      hideHeaderText
      searchPlaceholder="Search products..."
      endpoint="/api/products"
      singular="product"
      fields={fields}
      filterTabs={filterTabs}
      filterFn={filterFn}
      defaults={{
        audience: 'men',
        category: '',
        subcategory: '',
        price: '',
        active: true,
        isVisible: true,
        showInGallery: false,
        images: [],
      }}
      row={(p) => {
        const catName = p.category?.name || '';
        const subName = p.subcategory?.name || '';
        return {
          thumb: p.images?.[0],
          title: p.name,
          badge: p.featured ? 'Featured' : null,
          meta: [audienceLabel(p.audience), catName, subName, p.price].filter(Boolean).join(' • '),
        };
      }}
    />
  );
}

'use client';
import CrudManager from '@/components/admin/CrudManager';

const fields = [
  { k: 'title', label: 'Guide title (e.g. Men Full Body Guide)', required: true },
  {
    k: 'parentCategory', label: 'Measurement category', type: 'select',
    optionsFrom: '/api/categories?parent=null', required: true,
    filterOptions: (list) => list.filter((category) => category.active !== false &&
      ['men', 'women', 'kids'].some((audience) =>
        [category.audience, category.slug, category.name]
          .some((value) => String(value || '').toLowerCase() === audience)
      )
    ),
    formatOption: (category) => category.name,
  },
  { k: 'unit', label: 'Default unit', type: 'select', options: [{ value: 'inches', label: 'Inches' }, { value: 'cm', label: 'Centimetres' }] },
  { k: 'coverImage', label: 'Cover image (shown on the dress type card)', type: 'image', folder: 'measurements' },
  { k: 'description', label: 'Short description', type: 'textarea' },
  { k: 'steps', label: 'Measurements and instruction photos', type: 'steps' },
  { k: 'active', label: 'Visible on website', type: 'checkbox' },
];

export default function Page() {
  return (
    <>
    <div className="adm-bar" style={{ marginBottom: 12 }}>
      <div><h1>Measurement Guides</h1><p className="lead">Edit the Men, Women and Kids guides, add measurement steps and upload photos or diagrams. Add a separate guide when a new one is needed.</p></div>
    </div>
    <CrudManager
      title="Measurement guides"
      hideHeaderText
      searchPlaceholder="Search measurement guides..."
      endpoint="/api/guides"
      singular="guide"
      addLabel="Add Measurement Guide"
      fields={fields}
      defaults={{ unit: 'inches', active: true, coverImage: '', steps: [] }}
      row={(g) => ({
        thumb: g.coverImage || g.steps?.find((s) => s.image)?.image,
        title: g.title,
        meta: `${g.audience}, ${g.steps?.length || 0} measurements, ${g.steps?.filter((s) => s.image).length || 0} photos${g.active ? '' : ', hidden'}`,
      })}
    />
    </>
  );
}

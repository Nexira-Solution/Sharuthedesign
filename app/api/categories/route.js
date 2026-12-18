import { Category } from '@/lib/models';
import { listHandlers, json, fail, unauthorized } from '@/lib/crud';
import dbConnect from '@/lib/mongo';
import { isAdmin } from '@/lib/auth';
import { slugify } from '@/lib/utils';

export const dynamic = 'force-dynamic';

const base = listHandlers(Category, {
  populate: 'parent',
  sort: { order: 1, name: 1 },
  filters: ['audience'],
});

export async function GET(req) {
  try {
    await dbConnect();
    const sp = new URL(req.url).searchParams;
    const q = {};
    if (!(await isAdmin())) q.active = true;
    const audience = sp.get('audience');
    if (audience) q.audience = audience;
    const parent = sp.get('parent');
    if (parent === 'null' || parent === 'none') q.parent = null;
    else if (parent) q.parent = parent;
    const s = sp.get('q');
    if (s) q.name = { $regex: s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), $options: 'i' };
    const docs = await Category.find(q)
      .populate('parent')
      .sort({ order: 1, name: 1 })
      .limit(Math.min(Number(sp.get('limit')) || 200, 500))
      .lean();
    return json(docs);
  } catch (e) {
    return fail(e);
  }
}

export async function POST(req) {
  try {
    if (!(await isAdmin())) return unauthorized();
    await dbConnect();
    const body = await req.json();
    const name = String(body.name || '').trim();
    if (!name) return json({ error: 'Category name is required.' }, 400);

    const parentId = body.parent || null;
    if (parentId) {
      const parentDoc = await Category.findById(parentId).select('_id parent audience').lean();
      if (!parentDoc || parentDoc.parent) return json({ error: 'Select a valid parent category.' }, 400);
    }
    if (!parentId && !String(body.image || '').trim()) {
      return json({ error: 'A parent category image is required.' }, 400);
    }
    const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const duplicate = await Category.findOne({
      parent: parentId,
      name: { $regex: `^${escaped}$`, $options: 'i' },
    }).lean();
    if (duplicate) {
      return json({ error: 'This subcategory already exists under the selected primary category.' }, 400);
    }

    // Also include parent prefix in slug when creating subcategory for clean URLs
    let slugBase = name;
    if (parentId) {
      const parentDoc = await Category.findById(parentId).lean();
      if (parentDoc?.slug) slugBase = `${parentDoc.slug}-${name}`;
      if (!body.audience && parentDoc?.audience) body.audience = parentDoc.audience;
    }

    const cleanBody = {
      name,
      slug: slugify(body.slug || slugBase) || 'category',
      description: String(body.description || '').trim(),
      subtitle: String(body.subtitle || '').trim(),
      image: String(body.image || '').trim(),
      audience: body.audience || 'all',
      parent: parentId,
      active: body.active !== false,
    };

    // Ensure unique slug
    let slug = cleanBody.slug;
    let n = 1;
    while (await Category.exists({ slug })) {
      slug = `${cleanBody.slug}-${++n}`;
    }
    cleanBody.slug = slug;

    const created = await Category.create(cleanBody);
    return json(await Category.findById(created._id).populate('parent').lean(), 201);
  } catch (e) {
    return fail(e);
  }
}

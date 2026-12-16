import mongoose from 'mongoose';
import { Category } from '@/lib/models';
import { itemHandlers, json, fail, unauthorized } from '@/lib/crud';
import dbConnect from '@/lib/mongo';
import { isAdmin } from '@/lib/auth';

export const dynamic = 'force-dynamic';

const base = itemHandlers(Category, { populate: 'parent' });
export const GET = base.GET;
export const DELETE = base.DELETE;

export async function PUT(req, context) {
  try {
    if (!(await isAdmin())) return unauthorized();
    await dbConnect();
    const { id } = context.params;
    const where = mongoose.isValidObjectId(id) ? { _id: id } : { slug: id };
    const doc = await Category.findOne(where);
    if (!doc) return json({ error: 'Not found' }, 404);

    const body = await req.json();
    const nextName = body.name !== undefined ? String(body.name || '').trim() : doc.name;
    if (!nextName) return json({ error: 'Subcategory name is required.' }, 400);

    const nextParent = body.parent !== undefined ? (body.parent || null) : doc.parent;
    const escaped = nextName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const duplicate = await Category.findOne({
      _id: { $ne: doc._id },
      parent: nextParent,
      name: { $regex: `^${escaped}$`, $options: 'i' },
    }).lean();
    if (duplicate) {
      return json({ error: 'This subcategory already exists under the selected primary category.' }, 400);
    }

    ['_id', '__v', 'createdAt', 'updatedAt'].forEach((k) => delete body[k]);
    if (body.parent === '') body.parent = null;
    if (body.name !== undefined) body.name = nextName;
    if (!body.slug) delete body.slug;

    doc.set(body);
    await doc.save();
    return json(await Category.findById(doc._id).populate('parent').lean());
  } catch (e) {
    return fail(e);
  }
}

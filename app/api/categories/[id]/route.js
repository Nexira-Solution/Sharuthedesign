import mongoose from 'mongoose';
import { Category, Product, Guide } from '@/lib/models';
import { itemHandlers, json, fail, unauthorized } from '@/lib/crud';
import dbConnect from '@/lib/mongo';
import { isAdmin } from '@/lib/auth';

export const dynamic = 'force-dynamic';

const base = itemHandlers(Category, { populate: 'parent' });
export const GET = base.GET;

export async function DELETE(_req, context) {
  try {
    if (!(await isAdmin())) return unauthorized();
    await dbConnect();
    const { id } = context.params;
    const where = mongoose.isValidObjectId(id) ? { _id: id } : { slug: id };
    const doc = await Category.findOne(where);
    if (!doc) return json({ error: 'Category not found.' }, 404);
    const childCount = await Category.countDocuments({ parent: doc._id });
    const productCount = await Product.countDocuments({ $or: [{ category: doc._id }, { subcategory: doc._id }] });
    const guideCount = await Guide.countDocuments({ parentCategory: doc._id });
    if (childCount || productCount || guideCount) {
      return json({ error: 'This category has dependent subcategories, products, or measurement guides. Reassign or remove them before deleting.' }, 409);
    }
    await doc.deleteOne();
    return json({ ok: true });
  } catch (e) {
    return fail(e);
  }
}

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
    if (!nextName) return json({ error: 'Category name is required.' }, 400);

    const nextParent = body.parent !== undefined ? (body.parent || null) : doc.parent;
    if (String(nextParent || '') === String(doc._id)) return json({ error: 'A category cannot be its own parent.' }, 400);
    if (nextParent) {
      const parentDoc = await Category.findById(nextParent).select('_id parent').lean();
      if (!parentDoc || parentDoc.parent || String(parentDoc._id) === String(doc._id)) {
        return json({ error: 'Select a valid top-level parent category.' }, 400);
      }
    }
    if (!nextParent && body.image !== undefined && !String(body.image || '').trim()) {
      return json({ error: 'A parent category image is required.' }, 400);
    }
    const escaped = nextName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const duplicate = await Category.findOne({
      _id: { $ne: doc._id },
      parent: nextParent,
      name: { $regex: `^${escaped}$`, $options: 'i' },
    }).lean();
    if (duplicate) {
      return json({ error: 'A category with this name already exists at this level.' }, 409);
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

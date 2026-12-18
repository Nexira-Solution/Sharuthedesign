import mongoose from 'mongoose';
import dbConnect from '@/lib/mongo';
import { isAdmin } from '@/lib/auth';
import { json, fail, unauthorized } from '@/lib/crud';
import { Product } from '@/lib/models';
import { itemHandlers } from '@/lib/crud';

export const dynamic = 'force-dynamic';
export const { GET, DELETE } = itemHandlers(Product, { populate: ['category', 'subcategory'] });

export async function PUT(req, context) {
  try {
    if (!(await isAdmin())) return unauthorized();
    await dbConnect();
    const { id } = context.params;
    const where = mongoose.isValidObjectId(id) ? { _id: id } : { slug: id };
    const doc = await Product.findOne(where);
    if (!doc) return json({ error: 'Product not found.' }, 404);
    const body = await req.json();
    delete body._id;
    delete body.createdAt;
    delete body.updatedAt;
    if (body.active !== undefined || body.isVisible !== undefined) {
      const visible = body.active !== undefined ? body.active !== false : body.isVisible !== false;
      body.active = visible;
      body.isVisible = visible;
    }
    if (body.showInGallery !== undefined) body.showInGallery = body.showInGallery === true;
    doc.set(body);
    await doc.save();
    return json(await Product.findById(doc._id).populate('category').populate('subcategory').lean());
  } catch (e) { return fail(e); }
}

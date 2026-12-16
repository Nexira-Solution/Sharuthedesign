import mongoose from 'mongoose';
import { Product, Category } from '@/lib/models';
import { listHandlers, json, fail } from '@/lib/crud';
import dbConnect from '@/lib/mongo';
import { isAdmin } from '@/lib/auth';

export const dynamic = 'force-dynamic';

const base = listHandlers(Product, {
  populate: ['category', 'subcategory'],
  filters: ['audience', 'category', 'subcategory', 'featured'],
});

export async function GET(req) {
  try {
    await dbConnect();
    const sp = new URL(req.url).searchParams;
    const admin = await isAdmin();
    const q = {};
    const andClauses = [];

    if (!admin) q.active = true;

    const audience = sp.get('audience');
    if (audience) andClauses.push({ audience });

    const category = sp.get('category');
    if (category) {
      const catDoc = mongoose.isValidObjectId(category)
        ? await Category.findById(category).lean()
        : await Category.findOne({ slug: category }).lean();
      if (catDoc) {
        const children = await Category.find({ parent: catDoc._id }).select('_id').lean();
        const ids = [catDoc._id, ...children.map((c) => c._id)];
        const catOr = [{ category: { $in: ids } }, { subcategory: { $in: ids } }];
        if (!catDoc.parent && ['men', 'women', 'kids'].includes(catDoc.audience)) {
          catOr.push({ audience: catDoc.audience });
        }
        andClauses.push({ $or: catOr });
      }
    }

    const subcategory = sp.get('subcategory');
    if (subcategory) {
      const subDoc = mongoose.isValidObjectId(subcategory)
        ? await Category.findById(subcategory).lean()
        : await Category.findOne({ slug: subcategory }).lean();
      if (subDoc) {
        andClauses.push({ $or: [{ subcategory: subDoc._id }, { category: subDoc._id }] });
      }
    }

    const featured = sp.get('featured');
    if (featured === 'true') q.featured = true;

    const s = sp.get('q');
    if (s) {
      const regex = { $regex: s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), $options: 'i' };
      andClauses.push({ $or: [{ name: regex }, { description: regex }, { fabric: regex }] });
    }

    if (andClauses.length) q.$and = andClauses;

    const sortKey = sp.get('sort') || 'featured';
    let sortObj = { featured: -1, order: 1, createdAt: -1 };
    if (sortKey === 'newest') sortObj = { createdAt: -1 };
    else if (sortKey === 'oldest') sortObj = { createdAt: 1 };
    else if (sortKey === 'az') sortObj = { name: 1 };
    else if (sortKey === 'za') sortObj = { name: -1 };
    else if (sortKey === 'order') sortObj = { order: 1, createdAt: -1 };

    const docs = await Product.find(q)
      .populate('category')
      .populate('subcategory')
      .sort(sortObj)
      .limit(Math.min(Number(sp.get('limit')) || 200, 500))
      .lean();

    if (sortKey === 'price-asc') {
      const valAsc = (p) => {
        const num = parseFloat(String(p.price || '').replace(/[^0-9.]/g, ''));
        return Number.isFinite(num) ? num : Number.MAX_SAFE_INTEGER;
      };
      docs.sort((a, b) => valAsc(a) - valAsc(b));
    } else if (sortKey === 'price-desc') {
      const valDesc = (p) => {
        const num = parseFloat(String(p.price || '').replace(/[^0-9.]/g, ''));
        return Number.isFinite(num) ? num : -1;
      };
      docs.sort((a, b) => valDesc(b) - valDesc(a));
    }
    return json(docs);
  } catch (e) {
    return fail(e);
  }
}

export const POST = base.POST;

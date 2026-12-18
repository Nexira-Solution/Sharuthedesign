import { Guide } from '@/lib/models';
import { itemHandlers } from '@/lib/crud';
import { Category } from '@/lib/models';
import dbConnect from '@/lib/mongo';
import { isAdmin } from '@/lib/auth';
import { json, fail, unauthorized } from '@/lib/crud';
import mongoose from 'mongoose';
export const dynamic = 'force-dynamic';
const base = itemHandlers(Guide, { populate: 'parentCategory' });
export const GET = base.GET;
export const DELETE = base.DELETE;

export async function PUT(req, context) {
	try {
		if (!(await isAdmin())) return unauthorized();
		await dbConnect();
		const guide = await Guide.findOne(mongoose.isValidObjectId(context.params.id) ? { _id: context.params.id } : { slug: context.params.id });
		if (!guide) return json({ error: 'Guide not found.' }, 404);
		const body = await req.json();
		const parentId = body.parentCategory || guide.parentCategory;
		const parent = await Category.findOne({ _id: parentId, parent: null, active: true }).lean();
		if (!parent || !['men', 'women', 'kids'].some((audience) =>
			[parent.audience, parent.slug, parent.name].some((value) => String(value || '').toLowerCase() === audience)
		)) return json({ error: 'Select a Men, Women or Kids parent category.' }, 400);
		if (body.active !== false && await Guide.exists({
			parentCategory: parent._id,
			active: true,
			_id: { $ne: guide._id },
		})) return json({ error: 'An active full-body guide already exists for this category.' }, 409);
		if (body.steps !== undefined) {
			const fields = Array.isArray(body.steps) ? body.steps.filter((field) => field?.label?.trim()).map((field, index) => ({
				...field,
				name: String(field.name || field.label).trim(),
				label: String(field.label).trim(),
				displayOrder: Number.isFinite(Number(field.displayOrder)) ? Number(field.displayOrder) : index,
				minValue: field.minValue === '' || field.minValue == null ? undefined : Number(field.minValue),
				maxValue: field.maxValue === '' || field.maxValue == null ? undefined : Number(field.maxValue),
			})) : [];
			if (!fields.length) return json({ error: 'Keep at least one measurement field.' }, 400);
			if (body.active !== false && guide.active !== false && !fields.some((field) => field.isEnabled !== false)) return json({ error: 'An active guide needs at least one enabled measurement field.' }, 400);
			if (fields.some((field) =>
				(field.minValue != null && (!Number.isFinite(field.minValue) || field.minValue <= 0)) ||
				(field.maxValue != null && (!Number.isFinite(field.maxValue) || field.maxValue <= 0)) ||
				(field.minValue != null && field.maxValue != null && field.maxValue < field.minValue)
			)) return json({ error: 'Optional measurement bounds must be positive numbers, and maximum cannot be lower than minimum.' }, 400);
			body.steps = fields;
		}
		body.parentCategory = parent._id;
		body.audience = parent.audience;
		delete body._id; delete body.createdAt; delete body.updatedAt; delete body.__v;
		guide.set(body);
		await guide.save();
		return json(await Guide.findById(guide._id).populate('parentCategory').lean());
	} catch (e) { return fail(e); }
}

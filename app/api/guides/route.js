import { Guide } from '@/lib/models';
import { listHandlers } from '@/lib/crud';
import { Category } from '@/lib/models';
import dbConnect from '@/lib/mongo';
import { isAdmin } from '@/lib/auth';
import { json, fail, unauthorized } from '@/lib/crud';
import { slugify } from '@/lib/utils';
export const dynamic = 'force-dynamic';
const base = listHandlers(Guide, { populate: 'parentCategory', sort: { title: 1 }, nameKey: 'title', filters: ['audience', 'parentCategory'] });

export async function GET(req) {
	try {
		await dbConnect();
		const admin = await isAdmin();
		const params = new URL(req.url).searchParams;
		const filter = admin
			? {}
			: { templateVersion: 1, parentCategory: { $ne: null }, active: true };
		for (const key of ['audience', 'parentCategory']) {
			const value = params.get(key);
			if (value) filter[key] = value;
		}
		const search = params.get('q');
		if (search) filter.title = { $regex: search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), $options: 'i' };
		const guides = await Guide.find(filter)
			.populate('parentCategory')
			.sort({ title: 1 })
			.limit(Math.min(Number(params.get('limit')) || 200, 500))
			.lean();
		return json(guides);
	} catch (error) {
		return fail(error);
	}
}

export async function POST(req) {
	try {
		if (!(await isAdmin())) return unauthorized();
		await dbConnect();
		const body = await req.json();
		if (typeof body.title !== 'string' || !body.title.trim() || !body.parentCategory) return json({ error: 'Guide title and parent category are required.' }, 400);
		const parent = await Category.findOne({ _id: body.parentCategory, parent: null, active: true }).lean();
		if (!parent || !['men', 'women', 'kids'].some((audience) =>
			[parent.audience, parent.slug, parent.name].some((value) => String(value || '').toLowerCase() === audience)
		)) return json({ error: 'Select an active Men, Women or Kids parent category.' }, 400);
		if (body.active !== false && await Guide.exists({ parentCategory: parent._id, active: true })) {
			return json({ error: 'An active full-body guide already exists for this category. Edit its measurement fields instead.' }, 409);
		}
		const fields = Array.isArray(body.steps) ? body.steps.filter((field) => field?.label?.trim()).map((field, index) => ({
			...field,
			name: String(field.name || field.label).trim(),
			label: String(field.label).trim(),
			displayOrder: Number.isFinite(Number(field.displayOrder)) ? Number(field.displayOrder) : index,
			minValue: field.minValue === '' || field.minValue == null ? undefined : Number(field.minValue),
			maxValue: field.maxValue === '' || field.maxValue == null ? undefined : Number(field.maxValue),
		})) : [];
		if (!fields.length) return json({ error: 'Add at least one measurement field.' }, 400);
		if (body.active !== false && !fields.some((field) => field.isEnabled !== false)) return json({ error: 'An active guide needs at least one enabled measurement field.' }, 400);
		if (fields.some((field) =>
			(field.minValue != null && (!Number.isFinite(field.minValue) || field.minValue <= 0)) ||
			(field.maxValue != null && (!Number.isFinite(field.maxValue) || field.maxValue <= 0)) ||
			(field.minValue != null && field.maxValue != null && field.maxValue < field.minValue)
		)) return json({ error: 'Optional measurement bounds must be positive numbers, and maximum cannot be lower than minimum.' }, 400);
		const bodyForCreate = { ...body, parentCategory: parent._id, audience: parent.audience, steps: fields, templateVersion: 1 };
		let slug = slugify(body.slug || body.title) || 'guide';
		let suffix = 1;
		while (await Guide.exists({ slug })) slug = `${slugify(body.slug || body.title)}-${++suffix}`;
		bodyForCreate.slug = slug;
		delete bodyForCreate._id; delete bodyForCreate.createdAt; delete bodyForCreate.updatedAt; delete bodyForCreate.__v;
		const created = await Guide.create(bodyForCreate);
		return json(await Guide.findById(created._id).populate('parentCategory').lean(), 201);
	} catch (e) { return fail(e); }
}

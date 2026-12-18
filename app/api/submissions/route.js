import dbConnect from '@/lib/mongo';
import { Submission, Guide, Setting } from '@/lib/models';
import { isAdmin } from '@/lib/auth';
import { json, fail, unauthorized } from '@/lib/crud';

export const dynamic = 'force-dynamic';
const t = (v, n = 300) => String(v ?? '').trim().slice(0, n);

export async function GET(req) {
  try {
    if (!(await isAdmin())) return unauthorized();
    await dbConnect();
    const url = new URL(req.url);
    const status = url.searchParams.get('status');
    const audience = url.searchParams.get('audience');
    const q = url.searchParams.get('q');

    const filter = {};
    if (status && status !== 'all') filter.status = status;
    if (audience && audience !== 'all') {
      if (audience === 'family') {
        filter.$or = [{ audience: 'family' }, { audience: 'family-group' }];
      } else {
        filter.audience = audience;
      }
    }
    if (q) {
      const regex = { $regex: q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), $options: 'i' };
      filter.$or = [
        { customerName: regex },
        { phone: regex },
        { guideTitle: regex },
        { country: regex },
      ];
    }

    return json(await Submission.find(filter).sort({ createdAt: -1 }).limit(500).lean());
  } catch (e) {
    return fail(e);
  }
}

// Public: a customer sends their measurements
export async function POST(req) {
  try {
    await dbConnect();
    const b = await req.json();
    const phone = t(b.phone, 40);
    if (!t(b.customerName) || !phone) {
      return json({ error: 'Full name and phone number are required.' }, 400);
    }
    if (!/^\d{10}$/.test(phone)) return json({ error: 'Enter a 10-digit WhatsApp number.' }, 400);
    if ((!Array.isArray(b.measurements) || !b.measurements.length) && (!Array.isArray(b.members) || !b.members.length)) {
      return json({ error: 'Please enter your measurements before submitting.' }, 400);
    }

    const guide = b.guide ? await Guide.findOne({ _id: b.guide, active: true }).lean().catch(() => null) : null;
    const settings = await Setting.findOne({ key: 'main' }).select('measurementOccasions').lean();
    const occasions = settings?.measurementOccasions || [];
    if (b.occasion && occasions.length && !occasions.includes(t(b.occasion, 80))) {
      return json({ error: 'Select an occasion from the available options.' }, 400);
    }
    const allowedFields = new Map((guide?.steps || []).filter((step) => step.isEnabled !== false).map((step) => [step.label, step]));
    const incoming = Array.isArray(b.measurements) ? b.measurements : [];
    if (guide && incoming.some((item) => !allowedFields.has(t(item.label, 80)))) {
      return json({ error: 'One or more submitted measurement fields are not part of this guide.' }, 400);
    }
    const invalidValue = incoming.find((item) => {
      const field = allowedFields.get(t(item.label, 80));
      const value = Number(item.value);
      const sourceUnit = field?.unit || guide?.unit || b.unit || 'inches';
      const targetUnit = b.unit === 'cm' ? 'cm' : 'inches';
      const factor = sourceUnit === targetUnit ? 1 : targetUnit === 'cm' ? 2.54 : 1 / 2.54;
      const minValue = field?.minValue == null ? undefined : field.minValue * factor;
      const maxValue = field?.maxValue == null ? undefined : field.maxValue * factor;
      return !Number.isFinite(value) || value <= 0 || (minValue != null && value < minValue) || (maxValue != null && value > maxValue);
    });
    if (invalidValue) return json({ error: `Enter a valid positive measurement for ${t(invalidValue.label, 80)}.` }, 400);
    const values = incoming.map((item) => {
      const label = t(item.label, 80);
      const value = Number(item.value);
      return { label, value: String(value), unit: b.unit === 'cm' ? 'cm' : 'inches' };
    });
    if (guide) {
      const submitted = new Set(values.map((item) => item.label));
      if ((guide.steps || []).some((field) => field.isEnabled !== false && field.isRequired !== false && !submitted.has(field.label))) {
        return json({ error: 'Please submit all required measurements for this guide.' }, 400);
      }
    }
    const doc = await Submission.create({
      customerName: t(b.customerName, 120),
      phone,
      email: t(b.email, 120),
      country: t(b.country, 80),
      city: t(b.city, 80),
      audience: t(b.audience, 30) || 'men',
      guide: guide?._id || null,
      parentCategory: guide?.parentCategory || null,
      guideTitle: guide?.title || t(b.guideTitle, 120) || 'Custom Dress',
      occasion: t(b.occasion, 120),
      eventDate: t(b.eventDate, 60),
      fitPreference: t(b.fitPreference, 60) || 'Regular Fit',
      reference: t(b.reference, 200),
      unit: b.unit === 'cm' ? 'cm' : 'inches',
      measurements: values.slice(0, 50).map((m, i) => ({ ...m, stepIndex: i + 1 })),
      members: Array.isArray(b.members) ? b.members.slice(0, 10).map((m) => ({
        name: t(m.name, 80),
        relation: t(m.relation, 60),
        garment: t(m.garment, 80),
        measurements: (m.measurements || []).map((x) => ({ label: t(x.label, 80), value: t(x.value, 30) })),
      })) : [],
      notes: t(b.notes, 2000),
      status: 'new',
    });

    return json({ ok: true, id: doc._id, ticketId: `SHARU-${doc._id.toString().slice(-6).toUpperCase()}` }, 201);
  } catch (e) {
    return fail(e);
  }
}

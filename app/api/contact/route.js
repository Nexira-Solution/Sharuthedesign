import dbConnect from '@/lib/mongo';
import { ContactEnquiry } from '@/lib/models';
import { isAdmin } from '@/lib/auth';
import { json, fail, unauthorized } from '@/lib/crud';

export const dynamic = 'force-dynamic';

const trimStr = (v, max = 500) => String(v ?? '').trim().slice(0, max);

export async function GET() {
  try {
    if (!(await isAdmin())) return unauthorized();
    await dbConnect();
    const docs = await ContactEnquiry.find().sort({ createdAt: -1 }).limit(300).lean();
    return json(docs);
  } catch (e) {
    return fail(e);
  }
}

export async function POST(req) {
  try {
    await dbConnect();
    const b = await req.json();
    const name = trimStr(b.name, 120);
    const email = trimStr(b.email, 160);
    const phone = trimStr(b.phone, 40);
    const subject = trimStr(b.subject, 160);
    const message = trimStr(b.message, 3000);

    if (!name || !email || !message) {
      return json({ error: 'Name, email, and message are required.' }, 400);
    }

    const doc = await ContactEnquiry.create({
      name,
      email,
      phone,
      subject: subject || 'Studio Enquiry',
      message,
      status: 'new',
    });

    return json({ ok: true, id: doc._id }, 201);
  } catch (e) {
    return fail(e);
  }
}

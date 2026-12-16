import { getSignatureCollections } from '@/lib/data';
import { json, fail } from '@/lib/crud';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const items = await getSignatureCollections();
    return json(items);
  } catch (e) {
    return fail(e);
  }
}

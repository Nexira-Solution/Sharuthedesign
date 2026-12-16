import { ContactEnquiry } from '@/lib/models';
import { itemHandlers } from '@/lib/crud';

export const dynamic = 'force-dynamic';
export const { GET, PUT, DELETE } = itemHandlers(ContactEnquiry);

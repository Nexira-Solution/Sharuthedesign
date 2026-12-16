import ContactSection from '@/components/ContactSection';
import { getSettings } from '@/lib/data';

export const dynamic = 'force-dynamic';

export async function generateMetadata() {
  const s = await getSettings();
  return {
    title: `Contact | ${s.storeName || 'Sharu The Design Studio'}`,
    description: s.contactText || 'Contact Sharu The Design Studio.',
    alternates: { canonical: '/contact' },
  };
}

export default async function ContactPage() {
  const s = await getSettings();

  return (
    <main>
      <ContactSection s={s} />
    </main>
  );
}

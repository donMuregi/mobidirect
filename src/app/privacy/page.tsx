import React from 'react';
import type { Metadata } from 'next';
import { PolicyLayout } from '@/components/PolicyLayout';

export const metadata: Metadata = {
  title: 'Privacy Policy — MobiDirect Kenya',
  description:
    'MobiDirect Data Protection Statement structured in accordance with the Kenya Data Protection Act.',
};

export default function PrivacyPolicyPage() {
  return (
    <PolicyLayout
      eyebrow="Data Protection Statement"
      title="Privacy Policy"
      subtitle="We are committed to protecting your personal information and maintaining full transparency under the Kenya Data Protection Act."
    >
      <section>
        <h2 className="mb-2 text-lg font-extrabold text-slate-900">Introduction</h2>
        <p>
          <strong>mobidirect.co.ke</strong> is operated by MobiDirect (Energy Bora Ltd) (&ldquo;we&rdquo;,
          &ldquo;our&rdquo;, &ldquo;us&rdquo;). We respect your digital privacy and are dedicated to securing your
          personal information. This Privacy Policy explains how we collect, process, use, share,
          and protect your information when you browse our online store, purchase a smartphone, use
          our Phone Finder, or interact with our team in Nairobi. Our operations comply with the{' '}
          <strong>Kenya Data Protection Act</strong>.
        </p>
      </section>

      <section>
        <h2 className="mb-2 text-lg font-extrabold text-slate-900">Information We Collect</h2>
        <p className="mb-2">
          We collect personal information that you voluntarily provide when you:
        </p>
        <ul className="list-disc space-y-1.5 pl-5">
          <li>Complete a smartphone purchase or submit a product inquiry online, by phone, or on WhatsApp.</li>
          <li>Sign up for Phone Finder price-drop alerts or stock notifications.</li>
          <li>Submit contact forms, warranty claims, or customer support inquiries.</li>
          <li>Communicate with us via email, phone, or connected social channels.</li>
        </ul>
        <p className="mt-3">
          Collected data may include your full name, email address, phone number, delivery address,
          M-Pesa confirmation reference, and order history. Payment credentials are handled through
          your mobile money / payment provider rather than stored directly on our servers.
        </p>
      </section>

      <section>
        <h2 className="mb-2 text-lg font-extrabold text-slate-900">How We Use Your Information</h2>
        <ul className="list-disc space-y-1.5 pl-5">
          <li>Fulfilling and tracking smartphone orders, shipments, and deliveries.</li>
          <li>Providing customer service, 1-Year Smartphone Insurance enrollment, and warranty support.</li>
          <li>Sending receipts, invoices, order updates, and essential service notifications.</li>
          <li>Improving our catalog and Phone Finder recommendations using aggregate analytics.</li>
          <li>Sending price-drop alerts or promotional offers where you have opted in.</li>
          <li>Preventing fraud and complying with applicable Kenyan legal obligations.</li>
        </ul>
      </section>

      <section>
        <h2 className="mb-2 text-lg font-extrabold text-slate-900">Sharing Your Information</h2>
        <p>
          MobiDirect does not sell or rent your personal information. We only share data with
          trusted service providers needed to operate our store—including courier partners,
          insurance administrators, payment verification providers, and customer support tools—or
          where required by law.
        </p>
      </section>

      <section>
        <h2 className="mb-2 text-lg font-extrabold text-slate-900">Data Security &amp; Cookies</h2>
        <p>
          We apply technical and organizational safeguards including HTTPS encryption to protect
          your information against unauthorized access, loss, or alteration. Our site uses essential
          cookies and local storage (for your shopping cart and Phone Finder preferences) and may
          use analytics tools such as Google Analytics. You can manage or clear cookies in your
          browser settings at any time.
        </p>
      </section>

      <section>
        <h2 className="mb-2 text-lg font-extrabold text-slate-900">Data Retention</h2>
        <p>
          We retain personal information only as long as required to fulfill orders, administer
          warranty and insurance coverage, maintain statutory business records, and comply with
          applicable law. Once no longer required, data is securely deleted or anonymized.
        </p>
      </section>

      <section>
        <h2 className="mb-2 text-lg font-extrabold text-slate-900">
          Your Rights Under the Kenya Data Protection Act
        </h2>
        <ul className="list-disc space-y-1.5 pl-5">
          <li>Request access to the personal information we hold about you.</li>
          <li>Request correction of inaccurate or outdated information.</li>
          <li>Request deletion of your information where applicable.</li>
          <li>Object to or restrict certain processing activities, or withdraw marketing consent.</li>
        </ul>
        <p className="mt-3">
          To exercise any of these rights, contact us at{' '}
          <strong>info@mobidirect.co.ke</strong> or <strong>+254 759 095 561</strong>.
        </p>
      </section>
    </PolicyLayout>
  );
}

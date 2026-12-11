import React from 'react';
import type { Metadata } from 'next';
import { PolicyLayout } from '@/components/PolicyLayout';

export const metadata: Metadata = {
  title: 'Refund & Returns Policy — MobiDirect Kenya',
  description:
    'Transparent, hassle-free smartphone returns and refunds at MobiDirect Kenya.',
};

export default function ReturnsPolicyPage() {
  return (
    <PolicyLayout
      eyebrow="Fair Returns, Hassle-Free"
      title="Refund & Returns Policy"
      subtitle="We want you to be completely satisfied with your smartphone purchase. If something isn't right, our return process is simple and transparent."
    >
      <section>
        <h2 className="mb-2 text-lg font-extrabold text-slate-900">Introduction</h2>
        <p>
          At MobiDirect, customer trust is our priority. This policy outlines how you can return or
          exchange items purchased from our store or website (<strong>mobidirect.co.ke</strong>).
        </p>
      </section>

      <section>
        <h2 className="mb-2 text-lg font-extrabold text-slate-900">Return Eligibility</h2>
        <p className="mb-2">To qualify for a standard return or refund, items must meet these criteria:</p>
        <ul className="list-disc space-y-1.5 pl-5">
          <li>Returned within <strong>7 days</strong> from the date of delivery or purchase.</li>
          <li>In original, unused retail condition with no signs of alteration, wear, or physical damage.</li>
          <li>Accompanied by all original factory packaging, cables, accessories, manuals, and proof of purchase.</li>
          <li>Not listed under the non-returnable categories below.</li>
        </ul>
      </section>

      <section>
        <h2 className="mb-2 text-lg font-extrabold text-slate-900">Non-Returnable Items</h2>
        <ul className="list-disc space-y-1.5 pl-5">
          <li>Opened or activated software licenses or digital vouchers.</li>
          <li>Prepaid gift cards or promotional vouchers.</li>
          <li>Items explicitly purchased under designated final clearance sales.</li>
        </ul>
      </section>

      <section>
        <h2 className="mb-2 text-lg font-extrabold text-slate-900">Defective or Damaged Items</h2>
        <p>
          If you receive a phone that is faulty, defective, or physically damaged upon arrival,
          contact our support desk within <strong>48 hours</strong> of receipt. We will process a
          direct replacement, standard repair, or full refund at zero additional cost. Beyond this
          initial period, devices are covered under their respective manufacturer warranties (Dubai
          or East Africa warranty as selected) plus any active 1-Year Smartphone Insurance policy.
        </p>
      </section>

      <section>
        <h2 className="mb-2 text-lg font-extrabold text-slate-900">Change of Mind</h2>
        <p>
          If you change your mind about a purchase, you may return the item within{' '}
          <strong>7 days</strong> provided the phone remains completely unused and factory-sealed in
          its original box. For change-of-mind returns, the customer covers standard return transit
          costs to our Nairobi hub. Refunds are credited to your original payment method within{' '}
          <strong>7 business days</strong> after physical inspection.
        </p>
      </section>

      <section>
        <h2 className="mb-2 text-lg font-extrabold text-slate-900">How to Initiate a Return</h2>
        <ol className="list-decimal space-y-1.5 pl-5">
          <li>
            Contact our team via phone/WhatsApp (<strong>+254 759 095 561</strong>) or email (
            <strong>info@mobidirect.co.ke</strong>) with your order number and item details.
          </li>
          <li>Our team will confirm your return path and log your request.</li>
          <li>Securely pack the device with all original accessories, box, and invoice.</li>
          <li>
            Deliver or ship the package to our Nairobi office at{' '}
            <strong>Energy Bora House, Thika Road Exit 7, USIU Road, Nairobi</strong>.
          </li>
        </ol>
      </section>

      <section>
        <h2 className="mb-2 text-lg font-extrabold text-slate-900">Refund Processing &amp; Exchanges</h2>
        <p>
          Once your returned package is received and inspected, we will notify you promptly.
          Approved refunds are processed back to your original payment channel (M-Pesa / bank)
          within <strong>7 business days</strong>. To exchange an unopened phone for a different
          model or storage variant, simply return the sealed unit for a refund/credit and place a
          new order. For defective items, a direct identical replacement will be arranged.
        </p>
      </section>
    </PolicyLayout>
  );
}

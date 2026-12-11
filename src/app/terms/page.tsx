import React from 'react';
import type { Metadata } from 'next';
import { PolicyLayout } from '@/components/PolicyLayout';

export const metadata: Metadata = {
  title: 'Terms of Service — MobiDirect Kenya',
  description:
    'Commercial Terms and Conditions governing purchases and platform use on MobiDirect Kenya (mobidirect.co.ke).',
};

export default function TermsOfServicePage() {
  return (
    <PolicyLayout
      eyebrow="Our Agreement With You"
      title="Terms of Service"
      subtitle="Please review these terms carefully before using our storefront. By placing an order with MobiDirect, you agree to these terms."
    >
      <section>
        <h2 className="mb-2 text-lg font-extrabold text-slate-900">1. Introduction &amp; Scope</h2>
        <p>
          Welcome to MobiDirect. These Terms and Conditions govern your access to, browsing of, and
          purchasing from our online store (<strong>mobidirect.co.ke</strong>). By accessing our
          platform or placing an order, you accept these terms in full.
        </p>
      </section>

      <section>
        <h2 className="mb-2 text-lg font-extrabold text-slate-900">2. Definitions</h2>
        <p>
          &ldquo;We&rdquo;, &ldquo;us&rdquo;, and &ldquo;our&rdquo; refer to MobiDirect (Energy Bora Ltd), operating in Nairobi,
          Kenya. &ldquo;You&rdquo; and &ldquo;your&rdquo; refer to the customer or visitor using our website. &ldquo;Products&rdquo;
          refers to smartphones, devices, and accessories offered for sale on our platform.
        </p>
      </section>

      <section>
        <h2 className="mb-2 text-lg font-extrabold text-slate-900">3. Platform Usage Boundaries</h2>
        <p>
          You agree to use our storefront solely for lawful consumer purposes. You must not misuse
          the platform by introducing malware, attempting unauthorized backend access, or scraping
          catalog data without written permission.
        </p>
      </section>

      <section>
        <h2 className="mb-2 text-lg font-extrabold text-slate-900">4. Catalog Accuracy &amp; Pricing</h2>
        <p>
          While we regularly audit product specifications, stock availability, and KSH selling
          prices, typographical or distributor pricing errors may occasionally occur. All listed
          prices constitute an invitation to treat. If a device is listed at an incorrect price, we
          reserve the right to cancel the order and issue a full refund of any funds received.
        </p>
      </section>

      <section>
        <h2 className="mb-2 text-lg font-extrabold text-slate-900">5. Orders &amp; Payment</h2>
        <p>
          Submitting an order at checkout represents an offer to purchase. A binding contract is
          formed once M-Pesa payment (Paybill <strong>247 247</strong>, Account{' '}
          <strong>552535</strong>) is verified, stock is confirmed, and your item is dispatched. We
          reserve the right to decline an order due to stock limits or flagged payment anomalies.
        </p>
      </section>

      <section>
        <h2 className="mb-2 text-lg font-extrabold text-slate-900">6. Shipping, Delivery &amp; Returns</h2>
        <p>
          Shipping rates, transit timelines, and delivery conditions are governed by our Shipping
          &amp; Delivery Policy. Risk of loss and title transfer to you upon signed delivery. Return
          requests, exchanges, and refunds are governed by our Refund &amp; Returns Policy.
        </p>
      </section>

      <section>
        <h2 className="mb-2 text-lg font-extrabold text-slate-900">7. Warranty &amp; Phone Insurance</h2>
        <p>
          All smartphones carry the manufacturer warranty specified on the product listing (such as
          East Africa or Dubai warranty). MobiDirect assists you in logging and routing genuine
          warranty claims with authorized service centers, provided the device has not suffered
          unauthorized modification. Where 1-Year Smartphone Insurance is selected at checkout,
          coverage applies to accidental and liquid damage, theft, and total loss subject to policy
          terms.
        </p>
      </section>

      <section>
        <h2 className="mb-2 text-lg font-extrabold text-slate-900">8. Intellectual Property</h2>
        <p>
          All designs, logos, copy, code, and images displayed on mobidirect.co.ke are the property
          of MobiDirect (Energy Bora Ltd) or used under license and may not be reproduced or
          republished without prior written authorization.
        </p>
      </section>

      <section>
        <h2 className="mb-2 text-lg font-extrabold text-slate-900">
          9. Disclaimer &amp; Limitation of Liability
        </h2>
        <p>
          Our website and catalog are provided on an &ldquo;as is&rdquo; and &ldquo;as available&rdquo; basis. To the
          maximum extent permitted by Kenyan law, MobiDirect shall not be liable for indirect,
          incidental, or consequential damages arising from the use of purchased hardware. Our
          maximum aggregate liability for any verified claim shall not exceed the purchase price
          paid for the specific item.
        </p>
      </section>

      <section>
        <h2 className="mb-2 text-lg font-extrabold text-slate-900">10. Governing Law &amp; Amendments</h2>
        <p>
          These terms and all purchase contracts are governed exclusively by the laws of the{' '}
          <strong>Republic of Kenya</strong>, with any disputes subject to the courts in Nairobi. We
          may update these terms from time to time; the current version always lives on this page.
        </p>
      </section>
    </PolicyLayout>
  );
}

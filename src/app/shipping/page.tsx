import React from 'react';
import type { Metadata } from 'next';
import { PolicyLayout } from '@/components/PolicyLayout';

export const metadata: Metadata = {
  title: 'Shipping & Delivery Policy — MobiDirect Kenya',
  description:
    'Fast, reliable smartphone delivery across Kenya. Read MobiDirect fulfillment timelines, shipping rates, and delivery terms.',
};

export default function ShippingPolicyPage() {
  return (
    <PolicyLayout
      eyebrow="Fast, Reliable Delivery"
      title="Shipping & Delivery Policy"
      subtitle="We partner with verified domestic couriers to ensure your smartphone arrives safely and on time anywhere in Kenya."
    >
      <section>
        <h2 className="mb-2 text-lg font-extrabold text-slate-900">Introduction</h2>
        <p>
          <strong>mobidirect.co.ke</strong> is operated by MobiDirect (Energy Bora Ltd). We process
          and dispatch your smartphone orders swiftly across Kenya. This policy outlines our
          fulfillment timelines, shipping fees, and delivery destinations. By placing an order, you
          accept the delivery terms detailed here.
        </p>
      </section>

      <section>
        <h2 className="mb-2 text-lg font-extrabold text-slate-900">Processing Time</h2>
        <p>
          All customer orders are processed and prepared for transit within <strong>1–2 business days</strong>{' '}
          (Monday through Saturday, excluding public holidays), subject to M-Pesa payment
          confirmation. A confirmation containing logistics or courier details is sent via WhatsApp,
          SMS, or email once your package leaves our Nairobi hub.
        </p>
      </section>

      <section>
        <h2 className="mb-2 text-lg font-extrabold text-slate-900">Shipping Destinations</h2>
        <p>
          We provide delivery across all 47 counties within Kenya using verified domestic couriers
          to residential addresses, offices, and recognized regional collection hubs.
        </p>
      </section>

      <section>
        <h2 className="mb-3 text-lg font-extrabold text-slate-900">Shipping Rates &amp; Transit Times</h2>
        <p className="mb-4">
          Our standard shipping fee is a flat rate of <strong>KSH 400</strong> (with complimentary
          free shipping on qualifying orders as shown at checkout). Estimated transit times depend
          on your destination:
        </p>
        <div className="overflow-hidden rounded-2xl border border-[#EAECEF]">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#F8F9FB] text-xs font-extrabold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-4 py-3">Destination</th>
                <th className="px-4 py-3">Estimated Transit</th>
                <th className="px-4 py-3">Standard Rate</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              <tr>
                <td className="px-4 py-3 font-semibold text-slate-800">Nairobi CBD &amp; Environs</td>
                <td className="px-4 py-3">Same day – 1 business day</td>
                <td className="px-4 py-3 font-semibold text-[#003B73]">KSH 400</td>
              </tr>
              <tr>
                <td className="px-4 py-3 font-semibold text-slate-800">
                  Major Towns (Mombasa, Kisumu, Nakuru, Eldoret)
                </td>
                <td className="px-4 py-3">1–2 business days</td>
                <td className="px-4 py-3 font-semibold text-[#003B73]">KSH 400</td>
              </tr>
              <tr>
                <td className="px-4 py-3 font-semibold text-slate-800">Other Regional Areas</td>
                <td className="px-4 py-3">2–3 business days</td>
                <td className="px-4 py-3 font-semibold text-[#003B73]">KSH 400</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section>
        <h2 className="mb-2 text-lg font-extrabold text-slate-900">Order Tracking</h2>
        <p>
          When your package is dispatched, tracking or rider contact information is sent to your
          registered phone number or email. You can also message our support team on WhatsApp
          (+254 759 095 561) with your order number for a live update.
        </p>
      </section>

      <section>
        <h2 className="mb-2 text-lg font-extrabold text-slate-900">Delivery Conditions &amp; Restrictions</h2>
        <p>
          To protect high-value electronic devices, a signature is required upon delivery. We do not
          ship to P.O. Box addresses—please provide a physical street address, office building, or
          recognized collection hub. Couriers make up to two delivery attempts before returning
          packages to our Nairobi office at Energy Bora House, Thika Road Exit 7, USIU Road,
          Nairobi. Redelivery after two unsuccessful attempts may incur an additional shipping fee.
        </p>
      </section>

      <section>
        <h2 className="mb-2 text-lg font-extrabold text-slate-900">International Shipping</h2>
        <p>
          MobiDirect currently delivers only within Kenya. We do not offer international or
          cross-border shipping at this time.
        </p>
      </section>

      <section>
        <h2 className="mb-2 text-lg font-extrabold text-slate-900">Damaged or Lost Shipments</h2>
        <p>
          We package every smartphone carefully to prevent transit damage. If an item arrives
          physically damaged, keep the original packaging and contact our support team within{' '}
          <strong>48 hours</strong> with clear photographs. We will review the issue with the
          courier and arrange a replacement or refund. If the courier confirms a shipment was lost
          in transit, we will arrange a replacement shipment or full refund at no additional cost.
        </p>
      </section>
    </PolicyLayout>
  );
}

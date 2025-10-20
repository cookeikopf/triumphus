import { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Refund Policy - Triumphus',
  description: 'Refund and Cancellation Policy for Triumphus',
}

export default function RefundPolicyPage() {
  return (
    <div className="container mx-auto px-6 py-12 max-w-4xl">
      <h1 className="text-4xl font-bold mb-2">Refund Policy</h1>
      <p className="text-muted-foreground mb-8">Last Updated: {new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</p>

      <div className="prose prose-invert max-w-none space-y-6">
        <section>
          <h2 className="text-2xl font-semibold mt-8 mb-4">1. 7-Day Money-Back Guarantee</h2>
          <p>
            We offer a <strong>7-day money-back guarantee</strong> for all new subscriptions. If you're not satisfied
            with Triumphus for any reason, you can request a full refund within 7 days of your initial purchase.
          </p>

          <h3 className="text-xl font-semibold mt-4 mb-2">Eligibility:</h3>
          <ul className="list-disc list-inside ml-4 space-y-2">
            <li>First-time subscribers only</li>
            <li>Request must be made within 7 days of initial payment</li>
            <li>No questions asked - we'll process your refund immediately</li>
          </ul>

          <h3 className="text-xl font-semibold mt-4 mb-2">How to Request:</h3>
          <ol className="list-decimal list-inside ml-4 space-y-2">
            <li>Email <strong>support@triumphus.com</strong> with subject "Refund Request"</li>
            <li>Include your account email and reason (optional)</li>
            <li>We'll process your refund within 5-7 business days</li>
          </ol>
        </section>

        <section>
          <h2 className="text-2xl font-semibold mt-8 mb-4">2. Subscription Cancellation</h2>

          <h3 className="text-xl font-semibold mt-4 mb-2">2.1 How to Cancel</h3>
          <p>You can cancel your subscription at any time through:</p>
          <ol className="list-decimal list-inside ml-4 space-y-2">
            <li>Go to <strong>Settings → Subscription</strong></li>
            <li>Click <strong>"Manage Subscription"</strong></li>
            <li>Click <strong>"Cancel Subscription"</strong></li>
            <li>Confirm cancellation</li>
          </ol>

          <h3 className="text-xl font-semibold mt-4 mb-2">2.2 What Happens After Cancellation</h3>
          <ul className="list-disc list-inside ml-4 space-y-2">
            <li><strong>Immediate access:</strong> Your subscription remains active until the end of the current billing period</li>
            <li><strong>No future charges:</strong> You will not be charged again</li>
            <li><strong>Data retention:</strong> Your projects and data remain accessible for 30 days after cancellation</li>
            <li><strong>Export option:</strong> You can export all your data before the end of the retention period</li>
          </ul>

          <h3 className="text-xl font-semibold mt-4 mb-2">2.3 Reactivation</h3>
          <p>
            You can reactivate your subscription at any time by:
          </p>
          <ul className="list-disc list-inside ml-4 space-y-2">
            <li>Going to Settings → Subscription</li>
            <li>Clicking "Reactivate Subscription"</li>
            <li>Your previous data will be restored if within the 30-day retention period</li>
          </ul>
        </section>

        <section>
          <h2 className="text-2xl font-semibold mt-8 mb-4">3. Refunds After 7 Days</h2>
          <p>
            After the 7-day money-back guarantee period, refunds are granted on a case-by-case basis at our discretion.
          </p>

          <h3 className="text-xl font-semibold mt-4 mb-2">3.1 Exceptional Circumstances</h3>
          <p>We may issue refunds in cases such as:</p>
          <ul className="list-disc list-inside ml-4 space-y-2">
            <li><strong>Service Outage:</strong> Extended downtime preventing use of the Service</li>
            <li><strong>Billing Errors:</strong> Duplicate charges or incorrect amounts</li>
            <li><strong>Feature Issues:</strong> Core features not working as advertised</li>
            <li><strong>Extraordinary Circumstances:</strong> Evaluated on a case-by-case basis</li>
          </ul>

          <h3 className="text-xl font-semibold mt-4 mb-2">3.2 Non-Refundable Scenarios</h3>
          <p>We generally do NOT issue refunds for:</p>
          <ul className="list-disc list-inside ml-4 space-y-2">
            <li>Partial months (subscriptions are billed monthly)</li>
            <li>Unused features or AI tokens</li>
            <li>Change of mind after 7 days</li>
            <li>Account suspension due to Terms of Service violations</li>
            <li>Third-party costs (e.g., your own API keys)</li>
          </ul>
        </section>

        <section>
          <h2 className="text-2xl font-semibold mt-8 mb-4">4. Chargebacks</h2>
          <p>
            <strong>Please contact us before initiating a chargeback.</strong> Chargebacks can result in:
          </p>
          <ul className="list-disc list-inside ml-4 space-y-2">
            <li>Immediate account suspension</li>
            <li>Loss of access to your data</li>
            <li>Difficulty reactivating your account in the future</li>
          </ul>
          <p className="mt-4">
            We're committed to resolving billing issues quickly. Contact <strong>support@triumphus.com</strong> and
            we'll work with you to find a solution.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-semibold mt-8 mb-4">5. Billing Disputes</h2>

          <h3 className="text-xl font-semibold mt-4 mb-2">5.1 Duplicate Charges</h3>
          <p>
            If you see duplicate charges, contact us immediately. We'll investigate and issue a refund if confirmed.
          </p>

          <h3 className="text-xl font-semibold mt-4 mb-2">5.2 Incorrect Amount</h3>
          <p>
            If you were charged the wrong amount, we'll refund the difference immediately.
          </p>

          <h3 className="text-xl font-semibold mt-4 mb-2">5.3 Unauthorized Charges</h3>
          <p>
            If you see charges you didn't authorize:
          </p>
          <ol className="list-decimal list-inside ml-4 space-y-2">
            <li>Contact <strong>support@triumphus.com</strong> immediately</li>
            <li>We'll investigate the charge</li>
            <li>If unauthorized, we'll issue a full refund and secure your account</li>
          </ol>
        </section>

        <section>
          <h2 className="text-2xl font-semibold mt-8 mb-4">6. Refund Processing Time</h2>
          <table className="w-full mt-4 border border-gray-700">
            <thead>
              <tr className="bg-gray-800">
                <th className="p-2 text-left border border-gray-700">Scenario</th>
                <th className="p-2 text-left border border-gray-700">Processing Time</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td className="p-2 border border-gray-700">7-Day Money-Back Guarantee</td>
                <td className="p-2 border border-gray-700">5-7 business days</td>
              </tr>
              <tr>
                <td className="p-2 border border-gray-700">Billing Error</td>
                <td className="p-2 border border-gray-700">3-5 business days</td>
              </tr>
              <tr>
                <td className="p-2 border border-gray-700">Exceptional Circumstance</td>
                <td className="p-2 border border-gray-700">7-10 business days (after approval)</td>
              </tr>
            </tbody>
          </table>

          <p className="mt-4 text-sm">
            Refunds are issued to the original payment method. Depending on your bank, it may take an additional
            2-3 business days for the refund to appear in your account.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-semibold mt-8 mb-4">7. API Token Usage</h2>
          <p>
            <strong>AI token usage is non-refundable.</strong> Once AI tokens have been used (whether through our
            platform API or your own API keys), they cannot be refunded.
          </p>
          <p className="mt-4">
            We recommend:
          </p>
          <ul className="list-disc list-inside ml-4 space-y-2">
            <li>Starting with a lower-tier plan to test the Service</li>
            <li>Using the 7-day trial period to evaluate fit</li>
            <li>Monitoring your token usage in Settings → Usage</li>
          </ul>
        </section>

        <section>
          <h2 className="text-2xl font-semibold mt-8 mb-4">8. Downgrading Plans</h2>
          <p>
            If you downgrade to a lower-tier plan:
          </p>
          <ul className="list-disc list-inside ml-4 space-y-2">
            <li>The change takes effect at the end of your current billing period</li>
            <li>You'll be charged the new (lower) amount on the next billing date</li>
            <li><strong>No prorated refunds</strong> for the difference in the current billing period</li>
            <li>Your data and projects remain intact (subject to new plan limits)</li>
          </ul>
        </section>

        <section>
          <h2 className="text-2xl font-semibold mt-8 mb-4">9. Annual Subscriptions</h2>
          <p>
            Annual subscriptions follow the same refund policy with these additions:
          </p>
          <ul className="list-disc list-inside ml-4 space-y-2">
            <li>7-day money-back guarantee applies (full annual amount refunded)</li>
            <li>After 7 days, refunds are prorated for unused months (exceptional circumstances only)</li>
            <li>Cancellation stops auto-renewal but access continues until subscription end date</li>
          </ul>
        </section>

        <section>
          <h2 className="text-2xl font-semibold mt-8 mb-4">10. Enterprise Plans</h2>
          <p>
            Enterprise/Agency plans have custom refund policies negotiated in your contract. Please refer to your
            signed agreement or contact your account manager.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-semibold mt-8 mb-4">11. Contact Us</h2>
          <p>
            For refund requests, billing questions, or cancellation assistance:
          </p>
          <div className="mt-4 space-y-2">
            <p><strong>Email:</strong> support@triumphus.com</p>
            <p><strong>Subject Line:</strong> "Refund Request" or "Billing Issue"</p>
            <p><strong>Include:</strong> Your account email, order ID (if available), and reason</p>
          </div>
          <p className="mt-4 text-sm">
            We respond to all refund requests within 24-48 hours (business days).
          </p>
        </section>

        <section className="mt-12 p-6 bg-secondary/20 rounded-lg">
          <p className="text-sm font-semibold">
            Our Commitment:
          </p>
          <p className="text-sm mt-2">
            We want you to be completely satisfied with Triumphus. If something isn't working as expected or you're
            unhappy for any reason, please reach out. We're here to help and will work with you to find a fair solution.
          </p>
        </section>
      </div>
    </div>
  )
}

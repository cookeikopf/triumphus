import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Privacy Policy | Triumphus',
  description: 'Privacy Policy for Triumphus AI Business Builder',
};

export default function PrivacyPolicy() {
  return (
    <div className="container mx-auto px-6 py-12 max-w-4xl">
      <h1 className="text-4xl font-bold mb-2">Privacy Policy</h1>
      <p className="text-muted-foreground mb-8">Last Updated: October 16, 2025</p>

      <div className="prose prose-invert max-w-none space-y-6">
        <section>
          <h2 className="text-2xl font-semibold mt-8 mb-4">1. Introduction</h2>
          <p>
            Triumphus ("we," "our," or "us") respects your privacy and is committed to protecting your personal
            information. This Privacy Policy explains how we collect, use, disclose, and safeguard your data when
            you use our Service.
          </p>
          <p className="mt-4">
            By using Triumphus, you consent to the data practices described in this policy.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-semibold mt-8 mb-4">2. Information We Collect</h2>

          <h3 className="text-xl font-semibold mt-4 mb-2">2.1 Information You Provide</h3>
          <ul className="list-disc list-inside ml-4 space-y-2">
            <li><strong>Account Information:</strong> Email address, name, password (hashed)</li>
            <li><strong>Profile Information:</strong> Avatar, display name, preferences</li>
            <li><strong>Project Data:</strong> Business ideas, descriptions, goals, generated content</li>
            <li><strong>Payment Information:</strong> Processed securely by Stripe (we store only subscription status)</li>
            <li><strong>API Keys:</strong> Optional user-provided API keys (encrypted at rest)</li>
            <li><strong>Communications:</strong> Support messages, feedback, survey responses</li>
          </ul>

          <h3 className="text-xl font-semibold mt-4 mb-2">2.2 Information Collected Automatically</h3>
          <ul className="list-disc list-inside ml-4 space-y-2">
            <li><strong>Usage Data:</strong> Pages visited, features used, time spent, actions taken</li>
            <li><strong>Device Information:</strong> Browser type, operating system, device ID</li>
            <li><strong>Log Data:</strong> IP address, access times, error logs</li>
            <li><strong>Cookies:</strong> Session tokens, preferences, analytics (see Cookie Policy below)</li>
          </ul>

          <h3 className="text-xl font-semibold mt-4 mb-2">2.3 Information from Third Parties</h3>
          <ul className="list-disc list-inside ml-4 space-y-2">
            <li><strong>OAuth Providers:</strong> Email, name, profile picture (Google, GitHub)</li>
            <li><strong>Payment Provider:</strong> Stripe provides transaction status and subscription data</li>
            <li><strong>AI Providers:</strong> OpenAI and Google may log API requests per their policies</li>
          </ul>
        </section>

        <section>
          <h2 className="text-2xl font-semibold mt-8 mb-4">3. How We Use Your Information</h2>
          <p>We use collected information for the following purposes:</p>

          <h3 className="text-xl font-semibold mt-4 mb-2">3.1 Service Delivery</h3>
          <ul className="list-disc list-inside ml-4 space-y-2">
            <li>Create and manage your account</li>
            <li>Process AI requests and generate content</li>
            <li>Store and retrieve your projects and outputs</li>
            <li>Provide customer support</li>
            <li>Send transactional emails (welcome, password reset, receipts)</li>
          </ul>

          <h3 className="text-xl font-semibold mt-4 mb-2">3.2 Service Improvement</h3>
          <ul className="list-disc list-inside ml-4 space-y-2">
            <li>Analyze usage patterns to improve features</li>
            <li>Monitor performance and fix bugs</li>
            <li>Develop new features based on user needs</li>
            <li>Conduct research and analytics (aggregated, anonymized)</li>
          </ul>

          <h3 className="text-xl font-semibold mt-4 mb-2">3.3 Communication</h3>
          <ul className="list-disc list-inside ml-4 space-y-2">
            <li>Send important service updates and announcements</li>
            <li>Respond to your inquiries and support requests</li>
            <li>Send marketing communications (with your consent, opt-out available)</li>
          </ul>

          <h3 className="text-xl font-semibold mt-4 mb-2">3.4 Legal and Security</h3>
          <ul className="list-disc list-inside ml-4 space-y-2">
            <li>Prevent fraud, abuse, and security incidents</li>
            <li>Comply with legal obligations</li>
            <li>Enforce our Terms of Service</li>
            <li>Protect our rights and property</li>
          </ul>
        </section>

        <section>
          <h2 className="text-2xl font-semibold mt-8 mb-4">4. How We Share Your Information</h2>
          <p>We do not sell your personal information. We share data only in the following circumstances:</p>

          <h3 className="text-xl font-semibold mt-4 mb-2">4.1 Service Providers</h3>
          <p>We share data with third-party vendors who help us operate the Service:</p>
          <ul className="list-disc list-inside ml-4 space-y-2">
            <li><strong>Hosting:</strong> Vercel (application hosting)</li>
            <li><strong>Database:</strong> Supabase (data storage)</li>
            <li><strong>AI Providers:</strong> OpenAI, Google (AI processing)</li>
            <li><strong>Payments:</strong> Stripe (payment processing)</li>
            <li><strong>Email:</strong> Resend (transactional emails)</li>
            <li><strong>Analytics:</strong> PostHog (product analytics)</li>
            <li><strong>Error Tracking:</strong> Sentry (error monitoring)</li>
          </ul>
          <p className="mt-2 text-sm">
            These providers are contractually obligated to protect your data and use it only for specified purposes.
          </p>

          <h3 className="text-xl font-semibold mt-4 mb-2">4.2 Legal Requirements</h3>
          <p>We may disclose your information if required by law or to:</p>
          <ul className="list-disc list-inside ml-4 space-y-2">
            <li>Comply with legal process (subpoena, court order)</li>
            <li>Enforce our Terms of Service</li>
            <li>Protect the safety and security of our users</li>
            <li>Defend our legal rights</li>
          </ul>

          <h3 className="text-xl font-semibold mt-4 mb-2">4.3 Business Transfers</h3>
          <p>
            If Triumphus is acquired or merged with another company, your information may be transferred
            to the new owner. We will notify you before your data is transferred or becomes subject to a
            different privacy policy.
          </p>

          <h3 className="text-xl font-semibold mt-4 mb-2">4.4 With Your Consent</h3>
          <p>
            We may share your information with other parties when you explicitly consent (e.g., integrating
            with GitHub, connecting third-party tools).
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-semibold mt-8 mb-4">5. Data Retention</h2>
          <p>We retain your information for as long as:</p>
          <ul className="list-disc list-inside ml-4 space-y-2">
            <li>Your account is active</li>
            <li>Needed to provide the Service</li>
            <li>Required by law or for legitimate business purposes</li>
          </ul>
          <p className="mt-4">
            When you delete your account, we delete your personal information within 30 days, except for:
          </p>
          <ul className="list-disc list-inside ml-4 space-y-2">
            <li>Data we're legally required to retain (financial records: 7 years)</li>
            <li>Anonymized, aggregated analytics data</li>
            <li>Data in backups (deleted when backups expire)</li>
          </ul>
        </section>

        <section>
          <h2 className="text-2xl font-semibold mt-8 mb-4">6. Data Security</h2>
          <p>We implement industry-standard security measures to protect your data:</p>

          <h3 className="text-xl font-semibold mt-4 mb-2">6.1 Technical Safeguards</h3>
          <ul className="list-disc list-inside ml-4 space-y-2">
            <li>HTTPS encryption for all data in transit (TLS 1.3)</li>
            <li>Encrypted storage for sensitive data (API keys)</li>
            <li>Password hashing with bcrypt (10+ rounds)</li>
            <li>Secure session management with JWT tokens</li>
            <li>Regular security updates and patches</li>
          </ul>

          <h3 className="text-xl font-semibold mt-4 mb-2">6.2 Access Controls</h3>
          <ul className="list-disc list-inside ml-4 space-y-2">
            <li>Role-based access control (RBAC)</li>
            <li>Two-factor authentication (optional, recommended)</li>
            <li>Audit logs for sensitive operations</li>
            <li>Employee access limited to job requirements</li>
          </ul>

          <h3 className="text-xl font-semibold mt-4 mb-2">6.3 Monitoring</h3>
          <ul className="list-disc list-inside ml-4 space-y-2">
            <li>24/7 security monitoring and alerts</li>
            <li>Regular security audits and penetration testing</li>
            <li>Incident response procedures</li>
          </ul>

          <p className="mt-4 text-sm font-semibold">
            Note: No method of transmission or storage is 100% secure. While we strive to protect your
            information, we cannot guarantee absolute security.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-semibold mt-8 mb-4">7. Your Rights and Choices</h2>

          <h3 className="text-xl font-semibold mt-4 mb-2">7.1 Access and Portability</h3>
          <p>You have the right to:</p>
          <ul className="list-disc list-inside ml-4 space-y-2">
            <li>Access your personal information</li>
            <li>Export your project data</li>
            <li>Request a copy of your data in a machine-readable format</li>
          </ul>

          <h3 className="text-xl font-semibold mt-4 mb-2">7.2 Correction and Deletion</h3>
          <ul className="list-disc list-inside ml-4 space-y-2">
            <li>Update your account information in Settings</li>
            <li>Delete individual projects or outputs</li>
            <li>Request full account deletion (contact support)</li>
          </ul>

          <h3 className="text-xl font-semibold mt-4 mb-2">7.3 Marketing Communications</h3>
          <ul className="list-disc list-inside ml-4 space-y-2">
            <li>Opt out of marketing emails (unsubscribe link in emails)</li>
            <li>Manage email preferences in Settings</li>
            <li>Note: Transactional emails (receipts, security alerts) cannot be disabled</li>
          </ul>

          <h3 className="text-xl font-semibold mt-4 mb-2">7.4 Cookie Preferences</h3>
          <ul className="list-disc list-inside ml-4 space-y-2">
            <li>Manage cookie preferences in the cookie banner</li>
            <li>Disable non-essential cookies in your browser</li>
            <li>Note: Some cookies are necessary for the Service to function</li>
          </ul>

          <h3 className="text-xl font-semibold mt-4 mb-2">7.5 GDPR Rights (EU Users)</h3>
          <p>If you're in the European Economic Area, you have additional rights:</p>
          <ul className="list-disc list-inside ml-4 space-y-2">
            <li>Right to rectification (correct inaccurate data)</li>
            <li>Right to erasure ("right to be forgotten")</li>
            <li>Right to restrict processing</li>
            <li>Right to object to processing</li>
            <li>Right to data portability</li>
            <li>Right to withdraw consent</li>
            <li>Right to lodge a complaint with a supervisory authority</li>
          </ul>

          <h3 className="text-xl font-semibold mt-4 mb-2">7.6 CCPA Rights (California Users)</h3>
          <p>California residents have the right to:</p>
          <ul className="list-disc list-inside ml-4 space-y-2">
            <li>Know what personal information is collected</li>
            <li>Know if personal information is sold or disclosed</li>
            <li>Opt out of the sale of personal information (we don't sell data)</li>
            <li>Request deletion of personal information</li>
            <li>Non-discrimination for exercising privacy rights</li>
          </ul>
        </section>

        <section>
          <h2 className="text-2xl font-semibold mt-8 mb-4">8. Cookie Policy</h2>
          <p>We use cookies and similar tracking technologies to:</p>

          <h3 className="text-xl font-semibold mt-4 mb-2">8.1 Essential Cookies (Always Active)</h3>
          <ul className="list-disc list-inside ml-4 space-y-2">
            <li>Authentication (session tokens)</li>
            <li>Security (CSRF protection)</li>
            <li>Load balancing</li>
          </ul>

          <h3 className="text-xl font-semibold mt-4 mb-2">8.2 Functional Cookies</h3>
          <ul className="list-disc list-inside ml-4 space-y-2">
            <li>Remember your preferences (theme, language)</li>
            <li>Save form progress</li>
          </ul>

          <h3 className="text-xl font-semibold mt-4 mb-2">8.3 Analytics Cookies (With Consent)</h3>
          <ul className="list-disc list-inside ml-4 space-y-2">
            <li>PostHog analytics (usage patterns, feature adoption)</li>
            <li>Performance monitoring (page load times, errors)</li>
          </ul>

          <p className="mt-4 text-sm">
            You can control cookies through your browser settings or our cookie consent banner.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-semibold mt-8 mb-4">9. Children's Privacy</h2>
          <p>
            Triumphus is not intended for users under 18. We do not knowingly collect personal information
            from children. If you believe a child has provided us with personal information, please contact
            us immediately, and we will delete it.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-semibold mt-8 mb-4">10. International Data Transfers</h2>
          <p>
            Your information may be transferred to and processed in countries other than your own. These
            countries may have data protection laws different from your jurisdiction.
          </p>
          <p className="mt-4">
            When we transfer data from the EU to other countries, we ensure adequate safeguards through:
          </p>
          <ul className="list-disc list-inside ml-4 space-y-2">
            <li>Standard Contractual Clauses (SCCs) approved by the EU Commission</li>
            <li>Vendor certifications (e.g., Privacy Shield successor frameworks)</li>
            <li>Explicit consent when required</li>
          </ul>
        </section>

        <section>
          <h2 className="text-2xl font-semibold mt-8 mb-4">11. AI and Machine Learning</h2>

          <h3 className="text-xl font-semibold mt-4 mb-2">11.1 AI Training</h3>
          <p>
            <strong>We do NOT use your project data to train AI models.</strong> Your inputs and outputs
            are not shared with OpenAI or Google for model training purposes unless you explicitly opt-in
            to a data contribution program (currently not available).
          </p>

          <h3 className="text-xl font-semibold mt-4 mb-2">11.2 AI Provider Policies</h3>
          <p>
            When you use AI features, your prompts are sent to third-party AI providers (OpenAI, Google)
            for processing. These providers may log API requests according to their privacy policies:
          </p>
          <ul className="list-disc list-inside ml-4 space-y-2">
            <li><strong>OpenAI Privacy Policy:</strong> https://openai.com/privacy</li>
            <li><strong>Google AI Privacy:</strong> https://policies.google.com/privacy</li>
          </ul>
          <p className="mt-4 text-sm">
            If you use your own API keys, data handling is governed solely by the AI provider's policies.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-semibold mt-8 mb-4">12. Data Breach Notification</h2>
          <p>
            In the event of a data breach that compromises your personal information, we will:
          </p>
          <ul className="list-disc list-inside ml-4 space-y-2">
            <li>Notify affected users within 72 hours (or as required by law)</li>
            <li>Provide details about the breach and data affected</li>
            <li>Explain steps we're taking to address the breach</li>
            <li>Recommend actions you should take to protect yourself</li>
            <li>Notify relevant authorities as required by law (GDPR, CCPA, etc.)</li>
          </ul>
        </section>

        <section>
          <h2 className="text-2xl font-semibold mt-8 mb-4">13. Changes to This Privacy Policy</h2>
          <p>
            We may update this Privacy Policy from time to time. We will notify you of material changes by:
          </p>
          <ul className="list-disc list-inside ml-4 space-y-2">
            <li>Email notification (to your registered email address)</li>
            <li>Prominent notice on the Service</li>
            <li>Updating the "Last Updated" date at the top of this page</li>
          </ul>
          <p className="mt-4">
            Your continued use of the Service after changes constitutes acceptance of the updated policy.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-semibold mt-8 mb-4">14. Contact Us</h2>
          <p>
            If you have questions, concerns, or requests regarding this Privacy Policy or your personal
            information, please contact us:
          </p>
          <div className="mt-4 space-y-2">
            <p><strong>Email:</strong> privacy@triumphus.com</p>
            <p><strong>Support:</strong> support@triumphus.com</p>
            <p><strong>Data Protection Officer:</strong> dpo@triumphus.com</p>
            <p><strong>Address:</strong> [Your Business Address]</p>
          </div>
          <p className="mt-4 text-sm">
            We will respond to your request within 30 days (or as required by applicable law).
          </p>
        </section>

        <section className="mt-12 p-6 bg-secondary/20 rounded-lg">
          <p className="text-sm">
            <strong>Note:</strong> This is a template Privacy Policy. Before launching, you should:
          </p>
          <ul className="list-disc list-inside ml-4 space-y-1 text-sm mt-2">
            <li>Fill in bracketed placeholders (contact info, address)</li>
            <li>Have the document reviewed by a privacy lawyer</li>
            <li>Ensure compliance with GDPR, CCPA, and other applicable laws</li>
            <li>Update based on your actual data practices</li>
            <li>Verify third-party service provider privacy policies</li>
            <li>Add jurisdiction-specific requirements if needed</li>
          </ul>
        </section>
      </div>
    </div>
  );
}

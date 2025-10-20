import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Terms of Service | Triumphus',
  description: 'Terms of Service for Triumphus AI Business Builder',
};

export default function TermsOfService() {
  return (
    <div className="container mx-auto px-6 py-12 max-w-4xl">
      <h1 className="text-4xl font-bold mb-2">Terms of Service</h1>
      <p className="text-muted-foreground mb-8">Last Updated: October 16, 2025</p>

      <div className="prose prose-invert max-w-none space-y-6">
        <section>
          <h2 className="text-2xl font-semibold mt-8 mb-4">1. Agreement to Terms</h2>
          <p>
            By accessing or using Triumphus ("Service"), you agree to be bound by these Terms of Service ("Terms").
            If you disagree with any part of these terms, you may not access the Service.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-semibold mt-8 mb-4">2. Description of Service</h2>
          <p>
            Triumphus is an AI-powered business building platform that helps users create, develop, and launch
            business projects through automated AI agents. The Service includes:
          </p>
          <ul className="list-disc list-inside ml-4 space-y-2">
            <li>AI-powered business strategy and planning</li>
            <li>Automated code generation and deployment</li>
            <li>Marketing content creation</li>
            <li>Project management and collaboration tools</li>
            <li>Integration with third-party services (GitHub, Vercel, Stripe)</li>
          </ul>
        </section>

        <section>
          <h2 className="text-2xl font-semibold mt-8 mb-4">3. User Accounts</h2>
          <h3 className="text-xl font-semibold mt-4 mb-2">3.1 Account Creation</h3>
          <p>
            You must create an account to use the Service. You must provide accurate, current, and complete
            information during registration and keep your account information updated.
          </p>

          <h3 className="text-xl font-semibold mt-4 mb-2">3.2 Account Security</h3>
          <p>
            You are responsible for maintaining the confidentiality of your account credentials and for all
            activities that occur under your account. You must immediately notify us of any unauthorized use
            of your account.
          </p>

          <h3 className="text-xl font-semibold mt-4 mb-2">3.3 Account Termination</h3>
          <p>
            We reserve the right to suspend or terminate your account if you violate these Terms or engage in
            fraudulent or illegal activity.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-semibold mt-8 mb-4">4. Acceptable Use Policy</h2>
          <p>You agree NOT to use the Service to:</p>
          <ul className="list-disc list-inside ml-4 space-y-2">
            <li>Violate any laws or regulations</li>
            <li>Infringe on intellectual property rights</li>
            <li>Generate malicious, harmful, or illegal content</li>
            <li>Abuse or exploit the AI systems (e.g., excessive API calls, prompt injection)</li>
            <li>Reverse engineer or attempt to extract the underlying AI models</li>
            <li>Resell or redistribute the Service without authorization</li>
            <li>Upload viruses, malware, or harmful code</li>
            <li>Harass, abuse, or harm other users</li>
          </ul>
        </section>

        <section>
          <h2 className="text-2xl font-semibold mt-8 mb-4">5. Subscription and Payment</h2>
          <h3 className="text-xl font-semibold mt-4 mb-2">5.1 Subscription Plans</h3>
          <p>
            The Service offers various subscription tiers with different features and usage limits.
            Pricing and plan details are available on our pricing page.
          </p>

          <h3 className="text-xl font-semibold mt-4 mb-2">5.2 Billing</h3>
          <p>
            Subscriptions are billed in advance on a monthly or annual basis. You authorize us to charge
            your payment method for all fees incurred.
          </p>

          <h3 className="text-xl font-semibold mt-4 mb-2">5.3 Cancellation and Refunds</h3>
          <p>
            You may cancel your subscription at any time. Cancellations take effect at the end of the
            current billing period. We offer a 7-day money-back guarantee for new subscriptions.
            After 7 days, refunds are provided at our discretion on a case-by-case basis.
          </p>

          <h3 className="text-xl font-semibold mt-4 mb-2">5.4 Price Changes</h3>
          <p>
            We reserve the right to change pricing with 30 days' notice. Existing subscribers will be
            grandfathered into their current pricing for the remainder of their subscription term.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-semibold mt-8 mb-4">6. AI-Generated Content</h2>
          <h3 className="text-xl font-semibold mt-4 mb-2">6.1 Ownership</h3>
          <p>
            You retain all rights to the inputs you provide and the outputs generated by the Service.
            We do not claim ownership of your projects, code, or content created using Triumphus.
          </p>

          <h3 className="text-xl font-semibold mt-4 mb-2">6.2 Accuracy and Reliability</h3>
          <p>
            AI-generated content may contain errors, inaccuracies, or biases. You are responsible for
            reviewing, verifying, and testing all outputs before use. We do not guarantee the accuracy,
            reliability, or quality of AI-generated content.
          </p>

          <h3 className="text-xl font-semibold mt-4 mb-2">6.3 Third-Party AI Providers</h3>
          <p>
            The Service uses AI models from OpenAI and Google. Your use of AI features is also subject
            to their respective terms of service and usage policies.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-semibold mt-8 mb-4">7. User API Keys</h2>
          <p>
            You may optionally provide your own API keys for OpenAI or Google AI. If you do:
          </p>
          <ul className="list-disc list-inside ml-4 space-y-2">
            <li>You are responsible for all costs incurred with those providers</li>
            <li>Your API keys are encrypted and stored securely</li>
            <li>We are not liable for any issues arising from your API key usage</li>
            <li>You must comply with the AI provider's terms of service</li>
          </ul>
        </section>

        <section>
          <h2 className="text-2xl font-semibold mt-8 mb-4">8. Third-Party Integrations</h2>
          <p>
            The Service integrates with third-party platforms (GitHub, Vercel, Stripe, etc.).
            Your use of these integrations is subject to their respective terms of service.
            We are not responsible for the availability, functionality, or actions of third-party services.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-semibold mt-8 mb-4">9. Intellectual Property</h2>
          <h3 className="text-xl font-semibold mt-4 mb-2">9.1 Service Content</h3>
          <p>
            The Service, including its design, features, and functionality, is owned by Triumphus and
            protected by copyright, trademark, and other intellectual property laws.
          </p>

          <h3 className="text-xl font-semibold mt-4 mb-2">9.2 User Content</h3>
          <p>
            You grant us a non-exclusive, worldwide license to use, store, and process your content solely
            for the purpose of providing the Service. We will not use your content for AI training without
            your explicit consent.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-semibold mt-8 mb-4">10. Privacy and Data Protection</h2>
          <p>
            Your use of the Service is also governed by our Privacy Policy, which describes how we collect,
            use, and protect your personal information. By using the Service, you consent to our data practices
            as described in the Privacy Policy.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-semibold mt-8 mb-4">11. Disclaimer of Warranties</h2>
          <p className="uppercase font-semibold">
            THE SERVICE IS PROVIDED "AS IS" AND "AS AVAILABLE" WITHOUT WARRANTIES OF ANY KIND, EITHER EXPRESS
            OR IMPLIED, INCLUDING BUT NOT LIMITED TO WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR
            PURPOSE, AND NON-INFRINGEMENT.
          </p>
          <p className="mt-4">
            We do not warrant that:
          </p>
          <ul className="list-disc list-inside ml-4 space-y-2">
            <li>The Service will be uninterrupted, secure, or error-free</li>
            <li>The results obtained from the Service will be accurate or reliable</li>
            <li>Any defects will be corrected</li>
            <li>The AI-generated content will meet your requirements</li>
          </ul>
        </section>

        <section>
          <h2 className="text-2xl font-semibold mt-8 mb-4">12. Limitation of Liability</h2>
          <p className="uppercase font-semibold">
            TO THE MAXIMUM EXTENT PERMITTED BY LAW, TRIUMPHUS SHALL NOT BE LIABLE FOR ANY INDIRECT, INCIDENTAL,
            SPECIAL, CONSEQUENTIAL, OR PUNITIVE DAMAGES, INCLUDING BUT NOT LIMITED TO LOSS OF PROFITS, DATA, USE,
            GOODWILL, OR OTHER INTANGIBLE LOSSES, RESULTING FROM:
          </p>
          <ul className="list-disc list-inside ml-4 space-y-2 mt-4">
            <li>Your use or inability to use the Service</li>
            <li>Unauthorized access to your account or data</li>
            <li>Errors or inaccuracies in AI-generated content</li>
            <li>Third-party conduct or content</li>
            <li>Any other matter relating to the Service</li>
          </ul>
          <p className="mt-4 font-semibold">
            OUR TOTAL LIABILITY SHALL NOT EXCEED THE AMOUNT YOU PAID US IN THE 12 MONTHS PRECEDING THE CLAIM,
            OR $100, WHICHEVER IS GREATER.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-semibold mt-8 mb-4">13. Indemnification</h2>
          <p>
            You agree to indemnify and hold harmless Triumphus from any claims, damages, losses, liabilities,
            and expenses (including legal fees) arising from:
          </p>
          <ul className="list-disc list-inside ml-4 space-y-2">
            <li>Your use of the Service</li>
            <li>Your violation of these Terms</li>
            <li>Your violation of any third-party rights</li>
            <li>Content you create or submit through the Service</li>
          </ul>
        </section>

        <section>
          <h2 className="text-2xl font-semibold mt-8 mb-4">14. Service Availability</h2>
          <p>
            We strive for high availability but do not guarantee uninterrupted service. We may suspend
            the Service for maintenance, updates, or emergency repairs. We are not liable for any downtime
            or service interruptions.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-semibold mt-8 mb-4">15. Changes to Terms</h2>
          <p>
            We reserve the right to modify these Terms at any time. We will notify you of material changes
            via email or through the Service. Your continued use of the Service after changes constitutes
            acceptance of the new Terms.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-semibold mt-8 mb-4">16. Termination</h2>
          <p>
            Either party may terminate this agreement at any time. Upon termination:
          </p>
          <ul className="list-disc list-inside ml-4 space-y-2">
            <li>Your access to the Service will be revoked</li>
            <li>You must cease using the Service</li>
            <li>We may delete your account and data after 30 days</li>
            <li>You may export your data before termination</li>
          </ul>
        </section>

        <section>
          <h2 className="text-2xl font-semibold mt-8 mb-4">17. Governing Law and Disputes</h2>
          <p>
            These Terms are governed by the laws of [Your Jurisdiction], without regard to conflict of law
            principles. Any disputes shall be resolved through binding arbitration in accordance with the
            rules of [Arbitration Body], except that either party may seek injunctive relief in court.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-semibold mt-8 mb-4">18. Severability</h2>
          <p>
            If any provision of these Terms is found to be unenforceable, the remaining provisions will
            continue in full force and effect.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-semibold mt-8 mb-4">19. Entire Agreement</h2>
          <p>
            These Terms, together with our Privacy Policy, constitute the entire agreement between you and
            Triumphus regarding the Service and supersede all prior agreements.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-semibold mt-8 mb-4">20. Contact Information</h2>
          <p>
            If you have questions about these Terms, please contact us at:
          </p>
          <p className="mt-2">
            Email: legal@triumphus.com<br />
            Address: [Your Business Address]
          </p>
        </section>

        <section className="mt-12 p-6 bg-secondary/20 rounded-lg">
          <p className="text-sm">
            <strong>Note:</strong> This is a template Terms of Service. Before launching, you should:
          </p>
          <ul className="list-disc list-inside ml-4 space-y-1 text-sm mt-2">
            <li>Fill in bracketed placeholders (jurisdiction, address, etc.)</li>
            <li>Have the document reviewed by a lawyer licensed in your jurisdiction</li>
            <li>Ensure compliance with local laws (GDPR, CCPA, etc.)</li>
            <li>Update contact information and business details</li>
          </ul>
        </section>
      </div>
    </div>
  );
}

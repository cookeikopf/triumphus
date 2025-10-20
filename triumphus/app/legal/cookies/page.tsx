import { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Cookie Policy - Triumphus',
  description: 'Cookie Policy for Triumphus AI Business Builder',
}

export default function CookiePolicyPage() {
  return (
    <div className="container mx-auto px-6 py-12 max-w-4xl">
      <h1 className="text-4xl font-bold mb-2">Cookie Policy</h1>
      <p className="text-muted-foreground mb-8">Last Updated: {new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</p>

      <div className="prose prose-invert max-w-none space-y-6">
        <section>
          <h2 className="text-2xl font-semibold mt-8 mb-4">1. What Are Cookies?</h2>
          <p>
            Cookies are small text files stored on your device when you visit a website. They help websites remember
            your preferences, authenticate you, and analyze how you use the site.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-semibold mt-8 mb-4">2. How We Use Cookies</h2>
          <p>
            Triumphus uses cookies to enhance your experience, secure your account, and improve our Service.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-semibold mt-8 mb-4">3. Types of Cookies We Use</h2>

          <h3 className="text-xl font-semibold mt-4 mb-2">3.1 Strictly Necessary Cookies</h3>
          <p>
            These cookies are essential for the Service to function. You cannot disable them in our settings.
          </p>
          <table className="w-full mt-4 border border-gray-700">
            <thead>
              <tr className="bg-gray-800">
                <th className="p-2 text-left border border-gray-700">Cookie Name</th>
                <th className="p-2 text-left border border-gray-700">Purpose</th>
                <th className="p-2 text-left border border-gray-700">Duration</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td className="p-2 border border-gray-700"><code>next-auth.session-token</code></td>
                <td className="p-2 border border-gray-700">Authentication - keeps you logged in</td>
                <td className="p-2 border border-gray-700">30 days</td>
              </tr>
              <tr>
                <td className="p-2 border border-gray-700"><code>next-auth.csrf-token</code></td>
                <td className="p-2 border border-gray-700">Security - prevents cross-site request forgery</td>
                <td className="p-2 border border-gray-700">Session</td>
              </tr>
              <tr>
                <td className="p-2 border border-gray-700"><code>next-auth.callback-url</code></td>
                <td className="p-2 border border-gray-700">Authentication - redirect after login</td>
                <td className="p-2 border border-gray-700">Session</td>
              </tr>
            </tbody>
          </table>

          <h3 className="text-xl font-semibold mt-6 mb-2">3.2 Functional Cookies</h3>
          <p>
            These cookies remember your preferences and choices.
          </p>
          <table className="w-full mt-4 border border-gray-700">
            <thead>
              <tr className="bg-gray-800">
                <th className="p-2 text-left border border-gray-700">Cookie Name</th>
                <th className="p-2 text-left border border-gray-700">Purpose</th>
                <th className="p-2 text-left border border-gray-700">Duration</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td className="p-2 border border-gray-700"><code>theme</code></td>
                <td className="p-2 border border-gray-700">Remember your dark/light mode preference</td>
                <td className="p-2 border border-gray-700">1 year</td>
              </tr>
              <tr>
                <td className="p-2 border border-gray-700"><code>cookie-consent</code></td>
                <td className="p-2 border border-gray-700">Remember your cookie preferences</td>
                <td className="p-2 border border-gray-700">1 year</td>
              </tr>
            </tbody>
          </table>

          <h3 className="text-xl font-semibold mt-6 mb-2">3.3 Analytics Cookies</h3>
          <p>
            These cookies help us understand how you use the Service. You can opt out of these cookies.
          </p>
          <table className="w-full mt-4 border border-gray-700">
            <thead>
              <tr className="bg-gray-800">
                <th className="p-2 text-left border border-gray-700">Cookie Name</th>
                <th className="p-2 text-left border border-gray-700">Purpose</th>
                <th className="p-2 text-left border border-gray-700">Duration</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td className="p-2 border border-gray-700"><code>ph_*</code> (PostHog)</td>
                <td className="p-2 border border-gray-700">Track usage patterns, feature adoption, errors</td>
                <td className="p-2 border border-gray-700">1 year</td>
              </tr>
            </tbody>
          </table>

          <h3 className="text-xl font-semibold mt-6 mb-2">3.4 Third-Party Cookies</h3>
          <p>
            Some features may set cookies from third-party services:
          </p>
          <ul className="list-disc list-inside ml-4 space-y-2">
            <li><strong>Stripe:</strong> Payment processing (session-based)</li>
            <li><strong>Google OAuth:</strong> Sign in with Google (session-based)</li>
            <li><strong>PostHog:</strong> Product analytics (1 year)</li>
          </ul>
        </section>

        <section>
          <h2 className="text-2xl font-semibold mt-8 mb-4">4. Managing Cookies</h2>

          <h3 className="text-xl font-semibold mt-4 mb-2">4.1 Cookie Consent Banner</h3>
          <p>
            When you first visit Triumphus, you'll see a cookie consent banner. You can:
          </p>
          <ul className="list-disc list-inside ml-4 space-y-2">
            <li><strong>Accept All:</strong> Allow all cookies (essential, functional, analytics)</li>
            <li><strong>Reject Non-Essential:</strong> Only use essential cookies</li>
            <li><strong>Customize:</strong> Choose which cookie categories to enable</li>
          </ul>

          <h3 className="text-xl font-semibold mt-4 mb-2">4.2 Browser Settings</h3>
          <p>
            You can also control cookies through your browser settings:
          </p>
          <ul className="list-disc list-inside ml-4 space-y-2">
            <li><strong>Chrome:</strong> Settings → Privacy and security → Cookies and other site data</li>
            <li><strong>Firefox:</strong> Settings → Privacy & Security → Cookies and Site Data</li>
            <li><strong>Safari:</strong> Preferences → Privacy → Manage Website Data</li>
            <li><strong>Edge:</strong> Settings → Cookies and site permissions → Manage and delete cookies</li>
          </ul>

          <p className="mt-4 text-sm font-semibold text-yellow-600 dark:text-yellow-400">
            ⚠️ Warning: Blocking all cookies may prevent the Service from working properly. Essential cookies are
            required for authentication and security.
          </p>

          <h3 className="text-xl font-semibold mt-4 mb-2">4.3 Do Not Track</h3>
          <p>
            Most browsers have a "Do Not Track" (DNT) feature. When enabled, Triumphus respects this preference
            by disabling non-essential analytics cookies.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-semibold mt-8 mb-4">5. Changes to This Cookie Policy</h2>
          <p>
            We may update this Cookie Policy from time to time. We will notify you of material changes by
            updating the "Last Updated" date. Your continued use constitutes acceptance of the updated policy.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-semibold mt-8 mb-4">6. Contact Us</h2>
          <p>
            If you have questions about our use of cookies, contact us at:
          </p>
          <p className="mt-4">
            <strong>Email:</strong> privacy@triumphus.com<br />
            <strong>Support:</strong> support@triumphus.com
          </p>
        </section>
      </div>
    </div>
  )
}

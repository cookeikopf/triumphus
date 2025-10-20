import { CheckCircle, Zap, Target, Rocket, Users, BarChart3 } from 'lucide-react';
import Link from 'next/link';

export default function GettingStartedPage() {
  return (
    <div className="min-h-screen bg-white">
      {/* Hero */}
      <div className="bg-gradient-to-r from-purple-600 to-purple-800 py-16">
        <div className="mx-auto max-w-4xl px-4">
          <h1 className="mb-4 text-4xl font-bold text-white">Getting Started with Triumphus</h1>
          <p className="text-xl text-purple-100">
            Build your first landing page in 5 minutes. No coding required.
          </p>
        </div>
      </div>

      {/* Main Content */}
      <div className="mx-auto max-w-4xl px-4 py-12">
        {/* Quick Start */}
        <section className="mb-16">
          <h2 className="mb-6 text-3xl font-bold text-gray-900">Quick Start</h2>
          <div className="space-y-6">
            {/* Step 1 */}
            <div className="flex gap-6">
              <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-full bg-purple-100 text-xl font-bold text-purple-600">
                1
              </div>
              <div className="flex-1">
                <h3 className="mb-2 text-xl font-semibold text-gray-900">Create Your Account</h3>
                <p className="mb-3 text-gray-600">
                  Sign up with your email or Google account. It takes less than 30 seconds.
                </p>
                <Link
                  href="/auth/signin"
                  className="inline-flex items-center gap-2 rounded-lg bg-purple-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-purple-700"
                >
                  Sign Up Now
                  <Rocket className="h-4 w-4" />
                </Link>
              </div>
            </div>

            {/* Step 2 */}
            <div className="flex gap-6">
              <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-full bg-purple-100 text-xl font-bold text-purple-600">
                2
              </div>
              <div className="flex-1">
                <h3 className="mb-2 text-xl font-semibold text-gray-900">
                  Describe Your Business
                </h3>
                <p className="mb-3 text-gray-600">
                  Click "Create Landing Page" and chat with our AI. Tell us about your product,
                  target audience, and goals. Be specific!
                </p>
                <div className="rounded-lg border border-gray-200 bg-gray-50 p-4">
                  <p className="mb-2 text-sm font-medium text-gray-700">Example prompt:</p>
                  <p className="text-sm italic text-gray-600">
                    "I'm building a productivity app for freelancers that helps them track time and
                    send invoices. My target customers are designers and developers who struggle
                    with billing clients."
                  </p>
                </div>
              </div>
            </div>

            {/* Step 3 */}
            <div className="flex gap-6">
              <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-full bg-purple-100 text-xl font-bold text-purple-600">
                3
              </div>
              <div className="flex-1">
                <h3 className="mb-2 text-xl font-semibold text-gray-900">
                  Watch the Magic Happen
                </h3>
                <p className="mb-3 text-gray-600">
                  Our AI agents work together to create your landing page. You'll see live progress
                  as they design, write copy, and set up email collection.
                </p>
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <CheckCircle className="h-4 w-4 text-green-500" />
                    <span>Design generated (10 seconds)</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <CheckCircle className="h-4 w-4 text-green-500" />
                    <span>Copy written (20 seconds)</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <CheckCircle className="h-4 w-4 text-green-500" />
                    <span>Email collection setup (5 seconds)</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Step 4 */}
            <div className="flex gap-6">
              <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-full bg-purple-100 text-xl font-bold text-purple-600">
                4
              </div>
              <div className="flex-1">
                <h3 className="mb-2 text-xl font-semibold text-gray-900">
                  Customize & Launch
                </h3>
                <p className="mb-3 text-gray-600">
                  Review your page, make any adjustments you want, and hit publish. Your landing
                  page goes live instantly at your custom URL.
                </p>
                <Link
                  href="/start"
                  className="inline-flex items-center gap-2 text-purple-600 hover:text-purple-700"
                >
                  Start Building →
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* Key Features */}
        <section className="mb-16">
          <h2 className="mb-6 text-3xl font-bold text-gray-900">Key Features to Know</h2>
          <div className="grid gap-6 md:grid-cols-2">
            <div className="rounded-lg border border-gray-200 p-6">
              <Zap className="mb-4 h-8 w-8 text-purple-600" />
              <h3 className="mb-2 text-lg font-semibold text-gray-900">AI-Powered Creation</h3>
              <p className="text-gray-600">
                Multiple AI agents collaborate to build your landing page. They handle design, copy,
                SEO, and technical setup automatically.
              </p>
            </div>
            <div className="rounded-lg border border-gray-200 p-6">
              <Target className="mb-4 h-8 w-8 text-purple-600" />
              <h3 className="mb-2 text-lg font-semibold text-gray-900">Email Collection</h3>
              <p className="text-gray-600">
                Every page includes a beautiful email signup form. Track subscribers in real-time
                and export them as CSV anytime.
              </p>
            </div>
            <div className="rounded-lg border border-gray-200 p-6">
              <BarChart3 className="mb-4 h-8 w-8 text-purple-600" />
              <h3 className="mb-2 text-lg font-semibold text-gray-900">Built-in Analytics</h3>
              <p className="text-gray-600">
                Track views, conversions, and traffic sources. See what's working and optimize your
                page for better results.
              </p>
            </div>
            <div className="rounded-lg border border-gray-200 p-6">
              <Users className="mb-4 h-8 w-8 text-purple-600" />
              <h3 className="mb-2 text-lg font-semibold text-gray-900">No Code Required</h3>
              <p className="text-gray-600">
                Everything works through simple conversations with AI. No technical knowledge needed
                to build professional pages.
              </p>
            </div>
          </div>
        </section>

        {/* Best Practices */}
        <section className="mb-16">
          <h2 className="mb-6 text-3xl font-bold text-gray-900">Best Practices</h2>
          <div className="space-y-6">
            <div>
              <h3 className="mb-2 text-xl font-semibold text-gray-900">
                1. Be Specific with the AI
              </h3>
              <p className="mb-2 text-gray-600">The more details you provide, the better:</p>
              <ul className="list-inside list-disc space-y-1 text-gray-600">
                <li>Who is your target customer? (age, job, pain points)</li>
                <li>What problem does your product solve?</li>
                <li>What makes you different from competitors?</li>
                <li>What action do you want visitors to take?</li>
              </ul>
            </div>

            <div>
              <h3 className="mb-2 text-xl font-semibold text-gray-900">
                2. Review Before Publishing
              </h3>
              <p className="text-gray-600">
                Always check the generated content for accuracy. While our AI is smart, it doesn't
                know your business as well as you do. Make sure facts, pricing, and contact info
                are correct.
              </p>
            </div>

            <div>
              <h3 className="mb-2 text-xl font-semibold text-gray-900">3. Test Your Email Form</h3>
              <p className="text-gray-600">
                Before sharing your page, sign up with your own email to verify everything works.
                Check that you receive the confirmation email and that your email appears in the
                dashboard.
              </p>
            </div>

            <div>
              <h3 className="mb-2 text-xl font-semibold text-gray-900">
                4. Monitor Your Analytics
              </h3>
              <p className="text-gray-600">
                Check your dashboard daily to see how your page performs. Look at conversion rates,
                traffic sources, and visitor behavior to optimize over time.
              </p>
            </div>
          </div>
        </section>

        {/* Common Questions */}
        <section className="mb-16">
          <h2 className="mb-6 text-3xl font-bold text-gray-900">Common First Questions</h2>
          <div className="space-y-4">
            <details className="group rounded-lg border border-gray-200 p-4">
              <summary className="cursor-pointer font-semibold text-gray-900">
                Can I edit the page after it's created?
              </summary>
              <p className="mt-2 text-gray-600">
                Yes! Every element is editable. Click on any text, image, or section to customize
                it. Changes save automatically.
              </p>
            </details>

            <details className="group rounded-lg border border-gray-200 p-4">
              <summary className="cursor-pointer font-semibold text-gray-900">
                How do I share my landing page?
              </summary>
              <p className="mt-2 text-gray-600">
                Once published, you'll get a unique URL (e.g., yourname.triumphus.app). Share this
                link on social media, in emails, or anywhere you want. Pro users can connect custom
                domains.
              </p>
            </details>

            <details className="group rounded-lg border border-gray-200 p-4">
              <summary className="cursor-pointer font-semibold text-gray-900">
                What if I don't like what the AI created?
              </summary>
              <p className="mt-2 text-gray-600">
                You can regenerate the entire page or specific sections. Just tell the AI what you
                want changed (e.g., "make it more professional" or "use blue colors") and it'll
                create a new version.
              </p>
            </details>

            <details className="group rounded-lg border border-gray-200 p-4">
              <summary className="cursor-pointer font-semibold text-gray-900">
                Do I own the content?
              </summary>
              <p className="mt-2 text-gray-600">
                Yes! All generated content, designs, and code belong to you. Use them however you
                want without attribution or restrictions.
              </p>
            </details>
          </div>
        </section>

        {/* Next Steps */}
        <section className="rounded-lg bg-gradient-to-r from-purple-50 to-purple-100 p-8">
          <h2 className="mb-4 text-2xl font-bold text-gray-900">Ready to Build?</h2>
          <p className="mb-6 text-gray-700">
            You now have everything you need to create your first landing page. Let's get started!
          </p>
          <div className="flex flex-col gap-3 sm:flex-row">
            <Link
              href="/start"
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-purple-600 px-6 py-3 font-medium text-white transition-colors hover:bg-purple-700"
            >
              Create Your First Page
              <Rocket className="h-5 w-5" />
            </Link>
            <Link
              href="/faq"
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-purple-600 bg-white px-6 py-3 font-medium text-purple-600 transition-colors hover:bg-purple-50"
            >
              View FAQ
            </Link>
          </div>
        </section>

        {/* Help Section */}
        <section className="mt-12 border-t border-gray-200 pt-12">
          <h2 className="mb-4 text-2xl font-bold text-gray-900">Need Help?</h2>
          <div className="grid gap-6 md:grid-cols-3">
            <div>
              <h3 className="mb-2 font-semibold text-gray-900">Documentation</h3>
              <p className="mb-2 text-sm text-gray-600">
                Browse our complete docs for detailed guides
              </p>
              <Link href="/docs" className="text-sm text-purple-600 hover:text-purple-700">
                View Docs →
              </Link>
            </div>
            <div>
              <h3 className="mb-2 font-semibold text-gray-900">FAQ</h3>
              <p className="mb-2 text-sm text-gray-600">
                Quick answers to common questions
              </p>
              <Link href="/faq" className="text-sm text-purple-600 hover:text-purple-700">
                Read FAQ →
              </Link>
            </div>
            <div>
              <h3 className="mb-2 font-semibold text-gray-900">Support</h3>
              <p className="mb-2 text-sm text-gray-600">Get help from our team</p>
              <a
                href="mailto:support@triumphus.app"
                className="text-sm text-purple-600 hover:text-purple-700"
              >
                Contact Support →
              </a>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

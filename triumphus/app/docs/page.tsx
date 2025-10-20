import { Book, Code, AlertCircle, Rocket, MessageCircle, Zap } from 'lucide-react';
import Link from 'next/link';

export default function DocsIndexPage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white">
      {/* Hero */}
      <div className="bg-gradient-to-r from-purple-600 to-purple-800 py-20">
        <div className="mx-auto max-w-5xl px-4 text-center">
          <h1 className="mb-4 text-5xl font-bold text-white">Documentation</h1>
          <p className="mx-auto max-w-2xl text-xl text-purple-100">
            Everything you need to know about building with Triumphus
          </p>
        </div>
      </div>

      {/* Main Content */}
      <div className="mx-auto max-w-6xl px-4 py-16">
        {/* Quick Start */}
        <section className="mb-16">
          <h2 className="mb-8 text-3xl font-bold text-gray-900">Getting Started</h2>
          <div className="grid gap-6 md:grid-cols-2">
            <Link
              href="/docs/getting-started"
              className="group rounded-lg border border-gray-200 bg-white p-8 shadow-sm transition-all hover:shadow-md"
            >
              <Rocket className="mb-4 h-10 w-10 text-purple-600" />
              <h3 className="mb-2 text-xl font-semibold text-gray-900 group-hover:text-purple-600">
                Getting Started Guide
              </h3>
              <p className="mb-4 text-gray-600">
                Learn how to create your first landing page in 5 minutes. Step-by-step walkthrough
                for beginners.
              </p>
              <span className="text-sm font-medium text-purple-600">
                Start Here →
              </span>
            </Link>

            <Link
              href="/faq"
              className="group rounded-lg border border-gray-200 bg-white p-8 shadow-sm transition-all hover:shadow-md"
            >
              <MessageCircle className="mb-4 h-10 w-10 text-purple-600" />
              <h3 className="mb-2 text-xl font-semibold text-gray-900 group-hover:text-purple-600">
                FAQ
              </h3>
              <p className="mb-4 text-gray-600">
                Quick answers to the most common questions. Search through 30+ topics to find what
                you need.
              </p>
              <span className="text-sm font-medium text-purple-600">
                View Questions →
              </span>
            </Link>
          </div>
        </section>

        {/* Technical Documentation */}
        <section className="mb-16">
          <h2 className="mb-8 text-3xl font-bold text-gray-900">Technical Documentation</h2>
          <div className="grid gap-6 md:grid-cols-2">
            <Link
              href="/docs/api"
              className="group rounded-lg border border-gray-200 bg-white p-8 shadow-sm transition-all hover:shadow-md"
            >
              <Code className="mb-4 h-10 w-10 text-purple-600" />
              <h3 className="mb-2 text-xl font-semibold text-gray-900 group-hover:text-purple-600">
                API Documentation
              </h3>
              <p className="mb-4 text-gray-600">
                Complete API reference for developers. Integrate Triumphus into your applications
                with our REST API.
              </p>
              <div className="mb-3 inline-block rounded bg-yellow-100 px-2 py-1 text-xs font-semibold text-yellow-800">
                Enterprise Only
              </div>
              <div>
                <span className="text-sm font-medium text-purple-600">
                  View API Docs →
                </span>
              </div>
            </Link>

            <Link
              href="/docs/troubleshooting"
              className="group rounded-lg border border-gray-200 bg-white p-8 shadow-sm transition-all hover:shadow-md"
            >
              <AlertCircle className="mb-4 h-10 w-10 text-purple-600" />
              <h3 className="mb-2 text-xl font-semibold text-gray-900 group-hover:text-purple-600">
                Troubleshooting
              </h3>
              <p className="mb-4 text-gray-600">
                Solutions to common issues. Find fixes for login problems, building errors, and
                more.
              </p>
              <span className="text-sm font-medium text-purple-600">
                Get Help →
              </span>
            </Link>
          </div>
        </section>

        {/* Popular Topics */}
        <section className="mb-16">
          <h2 className="mb-8 text-3xl font-bold text-gray-900">Popular Topics</h2>
          <div className="grid gap-4 md:grid-cols-3">
            <Link
              href="/faq#account"
              className="rounded-lg border border-gray-200 bg-white p-6 transition-colors hover:bg-gray-50"
            >
              <h3 className="mb-2 font-semibold text-gray-900">Account & Billing</h3>
              <p className="text-sm text-gray-600">Plans, payments, and subscription management</p>
            </Link>
            <Link
              href="/faq#building"
              className="rounded-lg border border-gray-200 bg-white p-6 transition-colors hover:bg-gray-50"
            >
              <h3 className="mb-2 font-semibold text-gray-900">Building Pages</h3>
              <p className="text-sm text-gray-600">Creating and customizing landing pages</p>
            </Link>
            <Link
              href="/faq#domains"
              className="rounded-lg border border-gray-200 bg-white p-6 transition-colors hover:bg-gray-50"
            >
              <h3 className="mb-2 font-semibold text-gray-900">Custom Domains</h3>
              <p className="text-sm text-gray-600">Connecting your own domain name</p>
            </Link>
            <Link
              href="/faq#emails"
              className="rounded-lg border border-gray-200 bg-white p-6 transition-colors hover:bg-gray-50"
            >
              <h3 className="mb-2 font-semibold text-gray-900">Email Collection</h3>
              <p className="text-sm text-gray-600">Managing subscribers and exports</p>
            </Link>
            <Link
              href="/faq#analytics"
              className="rounded-lg border border-gray-200 bg-white p-6 transition-colors hover:bg-gray-50"
            >
              <h3 className="mb-2 font-semibold text-gray-900">Analytics</h3>
              <p className="text-sm text-gray-600">Tracking views and conversions</p>
            </Link>
            <Link
              href="/faq#security"
              className="rounded-lg border border-gray-200 bg-white p-6 transition-colors hover:bg-gray-50"
            >
              <h3 className="mb-2 font-semibold text-gray-900">Security & Privacy</h3>
              <p className="text-sm text-gray-600">Data protection and compliance</p>
            </Link>
          </div>
        </section>

        {/* Resources */}
        <section className="mb-16">
          <h2 className="mb-8 text-3xl font-bold text-gray-900">Additional Resources</h2>
          <div className="grid gap-6 md:grid-cols-2">
            <div className="rounded-lg border border-gray-200 bg-white p-6">
              <Book className="mb-3 h-8 w-8 text-purple-600" />
              <h3 className="mb-2 font-semibold text-gray-900">Blog</h3>
              <p className="mb-3 text-sm text-gray-600">
                Tips, tutorials, and product updates
              </p>
              <a
                href="https://blog.triumphus.app"
                className="text-sm text-purple-600 hover:text-purple-700"
              >
                Visit Blog →
              </a>
            </div>

            <div className="rounded-lg border border-gray-200 bg-white p-6">
              <Zap className="mb-3 h-8 w-8 text-purple-600" />
              <h3 className="mb-2 font-semibold text-gray-900">Video Tutorials</h3>
              <p className="mb-3 text-sm text-gray-600">
                Watch step-by-step video guides
              </p>
              <a
                href="https://youtube.com/@triumphus"
                className="text-sm text-purple-600 hover:text-purple-700"
              >
                Watch Videos →
              </a>
            </div>
          </div>
        </section>

        {/* Support CTA */}
        <section className="rounded-lg bg-gradient-to-r from-purple-50 to-purple-100 p-8 text-center">
          <h2 className="mb-4 text-2xl font-bold text-gray-900">Need More Help?</h2>
          <p className="mb-6 text-gray-700">
            Can't find what you're looking for? Our support team is here to help!
          </p>
          <div className="flex flex-col items-center justify-center gap-3 sm:flex-row">
            <a
              href="mailto:support@triumphus.app"
              className="rounded-lg bg-purple-600 px-6 py-3 font-medium text-white transition-colors hover:bg-purple-700"
            >
              Contact Support
            </a>
            <Link
              href="/faq"
              className="rounded-lg border border-purple-600 bg-white px-6 py-3 font-medium text-purple-600 transition-colors hover:bg-purple-50"
            >
              Browse FAQ
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}

import { AlertCircle, CheckCircle, XCircle, Info } from 'lucide-react';
import Link from 'next/link';

interface TroubleshootingItem {
  category: string;
  problem: string;
  symptoms: string[];
  solutions: string[];
  severity: 'low' | 'medium' | 'high';
}

const issues: TroubleshootingItem[] = [
  {
    category: 'Account & Login',
    problem: 'Can\'t log in to my account',
    symptoms: [
      '"Invalid email or password" error',
      'Email not recognized',
      'Password reset not working',
    ],
    solutions: [
      'Double-check your email for typos',
      'Try the "Forgot Password" link to reset your password',
      'Check if you signed up with Google/GitHub instead of email',
      'Clear your browser cache and cookies, then try again',
      'Try a different browser or incognito mode',
      'Contact support@triumphus.app if the issue persists',
    ],
    severity: 'high',
  },
  {
    category: 'Account & Login',
    problem: 'Not receiving password reset emails',
    symptoms: ['No email in inbox after requesting reset', 'Reset link not arriving'],
    solutions: [
      'Check your spam/junk folder',
      'Wait 5-10 minutes (emails can be delayed)',
      'Make sure you\'re using the correct email address',
      'Add hello@triumphus.app to your contacts',
      'Try requesting another reset email',
      'Contact support if nothing arrives after 30 minutes',
    ],
    severity: 'medium',
  },
  {
    category: 'Projects & Building',
    problem: 'Page generation is stuck or taking too long',
    symptoms: [
      'Loading spinner for more than 2 minutes',
      '"Building..." status not progressing',
      'No progress updates',
    ],
    solutions: [
      'Refresh the page and check if the project completed',
      'Check your internet connection',
      'Try clearing your browser cache',
      'Wait up to 5 minutes for complex projects',
      'If stuck for 10+ minutes, click "Cancel" and try again',
      'Contact support with your project ID if repeated failures',
    ],
    severity: 'high',
  },
  {
    category: 'Projects & Building',
    problem: 'Generated content doesn\'t match my requirements',
    symptoms: [
      'Wrong tone or style',
      'Missing key information',
      'Incorrect target audience',
    ],
    solutions: [
      'Be more specific in your initial description',
      'Use the "Regenerate" button with clearer instructions',
      'Edit the content manually using the visual editor',
      'Provide examples of what you want',
      'Use specific keywords (e.g., "professional", "casual", "technical")',
      'Break complex requests into smaller, specific changes',
    ],
    severity: 'low',
  },
  {
    category: 'Custom Domains',
    problem: 'Custom domain not working',
    symptoms: [
      'Domain shows "not found" error',
      'SSL certificate error',
      'Still showing default triumphus.app URL',
    ],
    solutions: [
      'Verify you added the CNAME record correctly',
      'Wait 24-48 hours for DNS propagation',
      'Check DNS propagation at whatsmydns.net',
      'Make sure the CNAME points to triumphus.app (no https://)',
      'Remove any existing A records for the same subdomain',
      'Try using a different subdomain (e.g., www.yourdomain.com)',
      'Contact your domain registrar if DNS changes aren\'t working',
    ],
    severity: 'medium',
  },
  {
    category: 'Email Collection',
    problem: 'Email signups not being recorded',
    symptoms: [
      'Form submits but no emails in dashboard',
      'Subscribers count not increasing',
      'Test signups not appearing',
    ],
    solutions: [
      'Check if popup blockers are blocking confirmation',
      'Verify the form is on the published page (not preview)',
      'Test with a different email address',
      'Check the "All Subscribers" tab (not just "Recent")',
      'Wait 1-2 minutes and refresh the dashboard',
      'Make sure you\'re logged into the correct account',
      'Contact support with the test email you used',
    ],
    severity: 'high',
  },
  {
    category: 'Email Collection',
    problem: 'Subscribers not receiving confirmation emails',
    symptoms: [
      'Users report not receiving emails',
      'Double opt-in not working',
    ],
    solutions: [
      'Check if double opt-in is enabled in settings',
      'Ask subscribers to check spam folders',
      'Verify your EMAIL_FROM domain is configured',
      'Test with a different email provider (Gmail, Outlook)',
      'Check email service status in your settings',
      'Ensure SPF/DKIM records are configured if using custom domain',
    ],
    severity: 'medium',
  },
  {
    category: 'Analytics',
    problem: 'Analytics not showing data',
    symptoms: [
      'Zero views despite traffic',
      'Analytics stuck at old numbers',
      'Chart not loading',
    ],
    solutions: [
      'Wait 5-10 minutes for data to process',
      'Refresh the page',
      'Check if ad blockers are enabled (they can block analytics)',
      'Verify you\'re looking at the correct date range',
      'Make sure your page is published (not in draft)',
      'Test by visiting your page yourself',
      'Clear browser cache if data seems very old',
    ],
    severity: 'medium',
  },
  {
    category: 'Payments & Billing',
    problem: 'Payment failed or subscription not activating',
    symptoms: [
      'Credit card declined',
      'Still on free plan after upgrading',
      'Payment succeeded but features locked',
    ],
    solutions: [
      'Check with your bank if the card was declined',
      'Try a different payment method',
      'Verify billing address matches card details',
      'Log out and log back in to refresh subscription status',
      'Check billing page for payment status',
      'Wait 5 minutes after payment for activation',
      'Contact support@triumphus.app with transaction ID',
    ],
    severity: 'high',
  },
  {
    category: 'Performance',
    problem: 'Page loading slowly',
    symptoms: [
      'Long load times',
      'Images taking too long',
      'Dashboard feels sluggish',
    ],
    solutions: [
      'Check your internet connection',
      'Try a different browser',
      'Clear browser cache and cookies',
      'Disable browser extensions temporarily',
      'Compress images before uploading (under 500KB)',
      'Use JPG for photos, PNG for graphics with transparency',
      'Check our status page for any ongoing issues',
    ],
    severity: 'low',
  },
  {
    category: 'Integrations',
    problem: 'Third-party integration not working',
    symptoms: [
      'Zapier connection failing',
      'Email service not syncing',
      'Analytics not connecting',
    ],
    solutions: [
      'Disconnect and reconnect the integration',
      'Check if API keys are still valid',
      'Verify you have the correct permissions in the third-party service',
      'Check the integration settings for error messages',
      'Try revoking and recreating API keys',
      'Check if the third-party service is experiencing issues',
      'Consult the integration-specific documentation',
    ],
    severity: 'medium',
  },
];

const categories = Array.from(new Set(issues.map((issue) => issue.category)));

export default function TroubleshootingPage() {
  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <div className="bg-gradient-to-r from-purple-600 to-purple-800 py-16">
        <div className="mx-auto max-w-4xl px-4">
          <h1 className="mb-4 text-4xl font-bold text-white">Troubleshooting Guide</h1>
          <p className="text-xl text-purple-100">
            Quick solutions to common issues
          </p>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="mx-auto max-w-4xl px-4 py-8">
        <div className="grid gap-4 sm:grid-cols-3">
          <Link
            href="https://status.triumphus.app"
            className="flex items-center gap-3 rounded-lg border border-gray-200 p-4 transition-colors hover:bg-gray-50"
          >
            <CheckCircle className="h-6 w-6 text-green-500" />
            <div>
              <div className="font-semibold text-gray-900">System Status</div>
              <div className="text-sm text-gray-600">Check if services are up</div>
            </div>
          </Link>
          <Link
            href="/faq"
            className="flex items-center gap-3 rounded-lg border border-gray-200 p-4 transition-colors hover:bg-gray-50"
          >
            <Info className="h-6 w-6 text-blue-500" />
            <div>
              <div className="font-semibold text-gray-900">FAQ</div>
              <div className="text-sm text-gray-600">Common questions</div>
            </div>
          </Link>
          <a
            href="mailto:support@triumphus.app"
            className="flex items-center gap-3 rounded-lg border border-gray-200 p-4 transition-colors hover:bg-gray-50"
          >
            <AlertCircle className="h-6 w-6 text-purple-500" />
            <div>
              <div className="font-semibold text-gray-900">Contact Support</div>
              <div className="text-sm text-gray-600">Get help from our team</div>
            </div>
          </a>
        </div>
      </div>

      {/* Issues by Category */}
      <div className="mx-auto max-w-4xl px-4 pb-16">
        {categories.map((category) => {
          const categoryIssues = issues.filter((issue) => issue.category === category);

          return (
            <section key={category} className="mb-12">
              <h2 className="mb-6 text-2xl font-bold text-gray-900">{category}</h2>
              <div className="space-y-6">
                {categoryIssues.map((issue, index) => (
                  <div
                    key={index}
                    className="rounded-lg border border-gray-200 bg-white shadow-sm"
                  >
                    {/* Problem Header */}
                    <div className="border-b border-gray-100 p-6">
                      <div className="flex items-start gap-3">
                        {issue.severity === 'high' && (
                          <XCircle className="mt-1 h-5 w-5 flex-shrink-0 text-red-500" />
                        )}
                        {issue.severity === 'medium' && (
                          <AlertCircle className="mt-1 h-5 w-5 flex-shrink-0 text-yellow-500" />
                        )}
                        {issue.severity === 'low' && (
                          <Info className="mt-1 h-5 w-5 flex-shrink-0 text-blue-500" />
                        )}
                        <div className="flex-1">
                          <h3 className="text-lg font-semibold text-gray-900">{issue.problem}</h3>
                          {issue.severity === 'high' && (
                            <span className="mt-1 inline-block rounded bg-red-100 px-2 py-1 text-xs font-medium text-red-700">
                              High Priority
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Content */}
                    <div className="p-6">
                      {/* Symptoms */}
                      <div className="mb-4">
                        <h4 className="mb-2 font-semibold text-gray-900">Symptoms:</h4>
                        <ul className="list-inside list-disc space-y-1 text-sm text-gray-600">
                          {issue.symptoms.map((symptom, idx) => (
                            <li key={idx}>{symptom}</li>
                          ))}
                        </ul>
                      </div>

                      {/* Solutions */}
                      <div>
                        <h4 className="mb-2 font-semibold text-gray-900">Solutions:</h4>
                        <ol className="list-inside list-decimal space-y-2 text-sm text-gray-700">
                          {issue.solutions.map((solution, idx) => (
                            <li key={idx} className="pl-2">
                              {solution}
                            </li>
                          ))}
                        </ol>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          );
        })}
      </div>

      {/* Still Need Help */}
      <div className="border-t border-gray-200 bg-gray-50 py-12">
        <div className="mx-auto max-w-4xl px-4 text-center">
          <h2 className="mb-4 text-2xl font-bold text-gray-900">Still need help?</h2>
          <p className="mb-6 text-gray-600">
            Can't find a solution? Our support team is here to help!
          </p>
          <div className="flex flex-col items-center justify-center gap-4 sm:flex-row">
            <Link
              href="/faq"
              className="rounded-lg border border-gray-300 bg-white px-6 py-3 font-medium text-gray-700 transition-colors hover:bg-gray-50"
            >
              View FAQ
            </Link>
            <a
              href="mailto:support@triumphus.app"
              className="rounded-lg bg-purple-600 px-6 py-3 font-medium text-white transition-colors hover:bg-purple-700"
            >
              Contact Support
            </a>
          </div>

          <div className="mt-8 rounded-lg border border-blue-200 bg-blue-50 p-6 text-left">
            <h3 className="mb-3 font-semibold text-blue-900">
              When contacting support, please include:
            </h3>
            <ul className="space-y-2 text-sm text-blue-800">
              <li>✓ A detailed description of the problem</li>
              <li>✓ Steps to reproduce the issue</li>
              <li>✓ Your browser and operating system</li>
              <li>✓ Screenshots or screen recordings (if applicable)</li>
              <li>✓ Your project ID or account email</li>
              <li>✓ When the problem started happening</li>
            </ul>
            <p className="mt-4 text-sm text-blue-700">
              💡 <strong>Response time:</strong> Pro/Enterprise customers receive priority support
              with responses within 4 hours. Free tier users typically hear back within 24 hours.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

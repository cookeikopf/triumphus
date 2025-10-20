'use client';

/**
 * Test Email Sending Page
 * Send test emails to verify Resend configuration
 */

import { useState } from 'react';

export default function TestEmailPage() {
  const [email, setEmail] = useState('');
  const [template, setTemplate] = useState('welcome');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{ success: boolean; message: string } | null>(null);

  const handleSendTest = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setResult(null);

    try {
      const response = await fetch('/api/dev/send-test-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, template }),
      });

      const data = await response.json();
      setResult(data);
    } catch (error) {
      setResult({
        success: false,
        message: 'Failed to send test email: ' + (error as Error).message,
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="mx-auto max-w-2xl px-4">
        <div className="rounded-lg bg-white p-8 shadow">
          <h1 className="mb-2 text-2xl font-bold text-gray-900">Send Test Email</h1>
          <p className="mb-6 text-gray-600">
            Test your email configuration by sending a sample email
          </p>

          <form onSubmit={handleSendTest} className="space-y-6">
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-700">
                Recipient Email
              </label>
              <input
                type="email"
                id="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-purple-500 focus:outline-none focus:ring-purple-500"
                placeholder="your.email@example.com"
              />
            </div>

            <div>
              <label htmlFor="template" className="block text-sm font-medium text-gray-700">
                Email Template
              </label>
              <select
                id="template"
                value={template}
                onChange={(e) => setTemplate(e.target.value)}
                className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-purple-500 focus:outline-none focus:ring-purple-500"
              >
                <option value="welcome">Welcome Email</option>
                <option value="password-reset">Password Reset</option>
                <option value="project-completed">Project Completed</option>
                <option value="subscription-confirmed">Subscription Confirmed</option>
              </select>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-md bg-purple-600 px-4 py-2 text-white hover:bg-purple-700 disabled:opacity-50"
            >
              {loading ? 'Sending...' : 'Send Test Email'}
            </button>
          </form>

          {result && (
            <div
              className={`mt-6 rounded-md p-4 ${
                result.success ? 'bg-green-50 text-green-800' : 'bg-red-50 text-red-800'
              }`}
            >
              <p className="font-medium">{result.success ? 'Success!' : 'Error'}</p>
              <p className="mt-1 text-sm">{result.message}</p>
            </div>
          )}

          <div className="mt-8 rounded-lg bg-yellow-50 p-4">
            <h3 className="font-semibold text-yellow-900">Configuration Check</h3>
            <ul className="mt-2 space-y-1 text-sm text-yellow-800">
              <li>• RESEND_API_KEY: {process.env.NEXT_PUBLIC_RESEND_CONFIGURED ? '✓' : '✗'}</li>
              <li>• EMAIL_FROM: {process.env.NEXT_PUBLIC_EMAIL_FROM_CONFIGURED ? '✓' : '✗'}</li>
            </ul>
            {!process.env.NEXT_PUBLIC_RESEND_CONFIGURED && (
              <p className="mt-2 text-sm text-yellow-800">
                → Add <code>RESEND_API_KEY</code> to your .env.local file
              </p>
            )}
          </div>

          <div className="mt-6 text-center">
            <a
              href="/dev/emails"
              className="text-sm text-purple-600 hover:text-purple-700 hover:underline"
            >
              ← Back to Email Preview
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}

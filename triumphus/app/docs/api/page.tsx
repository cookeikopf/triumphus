'use client';

import { useState } from 'react';
import { Copy, Check } from 'lucide-react';

export default function APIDocumentationPage() {
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  const copyCode = (code: string, id: string) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(id);
    setTimeout(() => setCopiedCode(null), 2000);
  };

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <div className="bg-gradient-to-r from-purple-600 to-purple-800 py-16">
        <div className="mx-auto max-w-5xl px-4">
          <h1 className="mb-4 text-4xl font-bold text-white">API Documentation</h1>
          <p className="text-xl text-purple-100">
            Integrate Triumphus into your applications with our REST API
          </p>
        </div>
      </div>

      {/* Content */}
      <div className="mx-auto max-w-5xl px-4 py-12">
        {/* Introduction */}
        <section className="mb-16">
          <h2 className="mb-4 text-3xl font-bold text-gray-900">Introduction</h2>
          <p className="mb-4 text-gray-600">
            The Triumphus API allows you to programmatically create and manage landing pages,
            collect emails, and access analytics. All API requests must be authenticated and use
            HTTPS.
          </p>
          <div className="rounded-lg border border-yellow-200 bg-yellow-50 p-4">
            <p className="text-sm font-medium text-yellow-900">
              🎯 <strong>Beta Notice:</strong> The API is currently in beta and available to
              Enterprise customers only. Contact sales@triumphus.app for access.
            </p>
          </div>
        </section>

        {/* Base URL */}
        <section className="mb-16">
          <h2 className="mb-4 text-3xl font-bold text-gray-900">Base URL</h2>
          <div className="relative">
            <pre className="overflow-x-auto rounded-lg bg-gray-900 p-4 text-sm text-gray-100">
              https://api.triumphus.app/v1
            </pre>
          </div>
        </section>

        {/* Authentication */}
        <section className="mb-16">
          <h2 className="mb-4 text-3xl font-bold text-gray-900">Authentication</h2>
          <p className="mb-4 text-gray-600">
            All API requests require authentication using an API key. Include your key in the
            Authorization header:
          </p>
          <div className="relative">
            <button
              onClick={() =>
                copyCode('Authorization: Bearer your_api_key_here', 'auth-header')
              }
              className="absolute right-2 top-2 rounded p-2 text-gray-400 hover:bg-gray-800 hover:text-white"
            >
              {copiedCode === 'auth-header' ? (
                <Check className="h-4 w-4" />
              ) : (
                <Copy className="h-4 w-4" />
              )}
            </button>
            <pre className="overflow-x-auto rounded-lg bg-gray-900 p-4 text-sm text-gray-100">
              Authorization: Bearer your_api_key_here
            </pre>
          </div>
          <p className="mt-4 text-sm text-gray-600">
            Get your API key from{' '}
            <a href="/settings" className="text-purple-600 hover:text-purple-700">
              Settings → API Keys
            </a>
          </p>
        </section>

        {/* Rate Limiting */}
        <section className="mb-16">
          <h2 className="mb-4 text-3xl font-bold text-gray-900">Rate Limiting</h2>
          <div className="overflow-hidden rounded-lg border border-gray-200">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">
                    Plan
                  </th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">
                    Rate Limit
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                <tr>
                  <td className="px-6 py-4 text-sm text-gray-900">Free</td>
                  <td className="px-6 py-4 text-sm text-gray-600">No API access</td>
                </tr>
                <tr>
                  <td className="px-6 py-4 text-sm text-gray-900">Pro</td>
                  <td className="px-6 py-4 text-sm text-gray-600">No API access</td>
                </tr>
                <tr>
                  <td className="px-6 py-4 text-sm text-gray-900">Enterprise</td>
                  <td className="px-6 py-4 text-sm text-gray-600">1,000 requests/hour</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p className="mt-4 text-sm text-gray-600">
            Rate limit info is included in response headers:
            <code className="ml-1 rounded bg-gray-100 px-2 py-1 text-xs">X-RateLimit-Remaining</code>
          </p>
        </section>

        {/* Endpoints */}
        <section className="mb-16">
          <h2 className="mb-6 text-3xl font-bold text-gray-900">Endpoints</h2>

          {/* Projects */}
          <div className="mb-12">
            <h3 className="mb-4 text-2xl font-semibold text-gray-900">Projects</h3>

            {/* List Projects */}
            <div className="mb-8 rounded-lg border border-gray-200 p-6">
              <div className="mb-4 flex items-center gap-3">
                <span className="rounded bg-blue-100 px-2 py-1 text-sm font-semibold text-blue-700">
                  GET
                </span>
                <code className="text-lg font-mono text-gray-900">/projects</code>
              </div>
              <p className="mb-4 text-gray-600">List all projects for the authenticated user.</p>

              <h4 className="mb-2 font-semibold text-gray-900">Response</h4>
              <div className="relative">
                <button
                  onClick={() =>
                    copyCode(
                      JSON.stringify(
                        {
                          data: [
                            {
                              id: 'proj_123',
                              name: 'My Landing Page',
                              url: 'mypage.triumphus.app',
                              status: 'published',
                              subscribers: 142,
                              views: 1523,
                              createdAt: '2025-10-15T10:30:00Z',
                            },
                          ],
                          pagination: { page: 1, perPage: 20, total: 1 },
                        },
                        null,
                        2
                      ),
                      'list-projects'
                    )
                  }
                  className="absolute right-2 top-2 rounded p-2 text-gray-400 hover:bg-gray-800 hover:text-white"
                >
                  {copiedCode === 'list-projects' ? (
                    <Check className="h-4 w-4" />
                  ) : (
                    <Copy className="h-4 w-4" />
                  )}
                </button>
                <pre className="overflow-x-auto rounded-lg bg-gray-900 p-4 text-sm text-gray-100">
                  {JSON.stringify(
                    {
                      data: [
                        {
                          id: 'proj_123',
                          name: 'My Landing Page',
                          url: 'mypage.triumphus.app',
                          status: 'published',
                          subscribers: 142,
                          views: 1523,
                          createdAt: '2025-10-15T10:30:00Z',
                        },
                      ],
                      pagination: { page: 1, perPage: 20, total: 1 },
                    },
                    null,
                    2
                  )}
                </pre>
              </div>
            </div>

            {/* Create Project */}
            <div className="mb-8 rounded-lg border border-gray-200 p-6">
              <div className="mb-4 flex items-center gap-3">
                <span className="rounded bg-green-100 px-2 py-1 text-sm font-semibold text-green-700">
                  POST
                </span>
                <code className="text-lg font-mono text-gray-900">/projects</code>
              </div>
              <p className="mb-4 text-gray-600">Create a new landing page project.</p>

              <h4 className="mb-2 font-semibold text-gray-900">Request Body</h4>
              <div className="relative mb-4">
                <button
                  onClick={() =>
                    copyCode(
                      JSON.stringify(
                        {
                          name: 'My New Landing Page',
                          description: 'A productivity app for freelancers',
                          targetAudience: 'Designers and developers',
                          goal: 'Collect email signups',
                        },
                        null,
                        2
                      ),
                      'create-project-req'
                    )
                  }
                  className="absolute right-2 top-2 rounded p-2 text-gray-400 hover:bg-gray-800 hover:text-white"
                >
                  {copiedCode === 'create-project-req' ? (
                    <Check className="h-4 w-4" />
                  ) : (
                    <Copy className="h-4 w-4" />
                  )}
                </button>
                <pre className="overflow-x-auto rounded-lg bg-gray-900 p-4 text-sm text-gray-100">
                  {JSON.stringify(
                    {
                      name: 'My New Landing Page',
                      description: 'A productivity app for freelancers',
                      targetAudience: 'Designers and developers',
                      goal: 'Collect email signups',
                    },
                    null,
                    2
                  )}
                </pre>
              </div>

              <h4 className="mb-2 font-semibold text-gray-900">Response</h4>
              <div className="relative">
                <pre className="overflow-x-auto rounded-lg bg-gray-900 p-4 text-sm text-gray-100">
                  {JSON.stringify(
                    {
                      id: 'proj_456',
                      name: 'My New Landing Page',
                      url: 'mynewpage.triumphus.app',
                      status: 'building',
                      createdAt: '2025-10-16T14:22:00Z',
                    },
                    null,
                    2
                  )}
                </pre>
              </div>
            </div>

            {/* Get Project */}
            <div className="mb-8 rounded-lg border border-gray-200 p-6">
              <div className="mb-4 flex items-center gap-3">
                <span className="rounded bg-blue-100 px-2 py-1 text-sm font-semibold text-blue-700">
                  GET
                </span>
                <code className="text-lg font-mono text-gray-900">/projects/:id</code>
              </div>
              <p className="mb-4 text-gray-600">Get details of a specific project.</p>

              <h4 className="mb-2 font-semibold text-gray-900">Response</h4>
              <div className="relative">
                <pre className="overflow-x-auto rounded-lg bg-gray-900 p-4 text-sm text-gray-100">
                  {JSON.stringify(
                    {
                      id: 'proj_123',
                      name: 'My Landing Page',
                      url: 'mypage.triumphus.app',
                      status: 'published',
                      subscribers: 142,
                      views: 1523,
                      conversionRate: 9.3,
                      createdAt: '2025-10-15T10:30:00Z',
                      publishedAt: '2025-10-15T11:00:00Z',
                    },
                    null,
                    2
                  )}
                </pre>
              </div>
            </div>
          </div>

          {/* Subscribers */}
          <div className="mb-12">
            <h3 className="mb-4 text-2xl font-semibold text-gray-900">Subscribers</h3>

            {/* List Subscribers */}
            <div className="mb-8 rounded-lg border border-gray-200 p-6">
              <div className="mb-4 flex items-center gap-3">
                <span className="rounded bg-blue-100 px-2 py-1 text-sm font-semibold text-blue-700">
                  GET
                </span>
                <code className="text-lg font-mono text-gray-900">/projects/:id/subscribers</code>
              </div>
              <p className="mb-4 text-gray-600">Get email subscribers for a project.</p>

              <h4 className="mb-2 font-semibold text-gray-900">Response</h4>
              <div className="relative">
                <pre className="overflow-x-auto rounded-lg bg-gray-900 p-4 text-sm text-gray-100">
                  {JSON.stringify(
                    {
                      data: [
                        {
                          email: 'user@example.com',
                          subscribedAt: '2025-10-16T09:15:00Z',
                          source: 'landing_page',
                          confirmed: true,
                        },
                      ],
                      pagination: { page: 1, perPage: 50, total: 142 },
                    },
                    null,
                    2
                  )}
                </pre>
              </div>
            </div>
          </div>

          {/* Analytics */}
          <div>
            <h3 className="mb-4 text-2xl font-semibold text-gray-900">Analytics</h3>

            {/* Get Analytics */}
            <div className="rounded-lg border border-gray-200 p-6">
              <div className="mb-4 flex items-center gap-3">
                <span className="rounded bg-blue-100 px-2 py-1 text-sm font-semibold text-blue-700">
                  GET
                </span>
                <code className="text-lg font-mono text-gray-900">/projects/:id/analytics</code>
              </div>
              <p className="mb-4 text-gray-600">Get analytics data for a project.</p>

              <h4 className="mb-2 font-semibold text-gray-900">Query Parameters</h4>
              <div className="mb-4 space-y-2">
                <div className="flex gap-4">
                  <code className="font-mono text-sm text-gray-900">period</code>
                  <span className="text-sm text-gray-600">7d, 30d, 90d (default: 30d)</span>
                </div>
              </div>

              <h4 className="mb-2 font-semibold text-gray-900">Response</h4>
              <div className="relative">
                <pre className="overflow-x-auto rounded-lg bg-gray-900 p-4 text-sm text-gray-100">
                  {JSON.stringify(
                    {
                      views: 1523,
                      uniqueVisitors: 987,
                      subscribers: 142,
                      conversionRate: 9.3,
                      topSources: [
                        { source: 'twitter', visits: 456 },
                        { source: 'direct', visits: 321 },
                      ],
                      dailyStats: [
                        { date: '2025-10-16', views: 52, subscribers: 5 },
                      ],
                    },
                    null,
                    2
                  )}
                </pre>
              </div>
            </div>
          </div>
        </section>

        {/* Error Handling */}
        <section className="mb-16">
          <h2 className="mb-4 text-3xl font-bold text-gray-900">Error Handling</h2>
          <p className="mb-4 text-gray-600">
            The API uses standard HTTP status codes. All errors return a JSON object with details:
          </p>
          <div className="relative">
            <pre className="overflow-x-auto rounded-lg bg-gray-900 p-4 text-sm text-gray-100">
              {JSON.stringify(
                {
                  error: {
                    code: 'invalid_request',
                    message: 'Missing required field: name',
                    field: 'name',
                  },
                },
                null,
                2
              )}
            </pre>
          </div>

          <h3 className="mb-3 mt-6 text-xl font-semibold text-gray-900">Status Codes</h3>
          <div className="overflow-hidden rounded-lg border border-gray-200">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">
                    Code
                  </th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">
                    Meaning
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                <tr>
                  <td className="px-6 py-4 font-mono text-sm text-gray-900">200</td>
                  <td className="px-6 py-4 text-sm text-gray-600">Success</td>
                </tr>
                <tr>
                  <td className="px-6 py-4 font-mono text-sm text-gray-900">400</td>
                  <td className="px-6 py-4 text-sm text-gray-600">Bad Request - Invalid input</td>
                </tr>
                <tr>
                  <td className="px-6 py-4 font-mono text-sm text-gray-900">401</td>
                  <td className="px-6 py-4 text-sm text-gray-600">
                    Unauthorized - Invalid API key
                  </td>
                </tr>
                <tr>
                  <td className="px-6 py-4 font-mono text-sm text-gray-900">429</td>
                  <td className="px-6 py-4 text-sm text-gray-600">
                    Too Many Requests - Rate limit exceeded
                  </td>
                </tr>
                <tr>
                  <td className="px-6 py-4 font-mono text-sm text-gray-900">500</td>
                  <td className="px-6 py-4 text-sm text-gray-600">
                    Internal Server Error - Contact support
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        {/* Code Examples */}
        <section className="mb-16">
          <h2 className="mb-4 text-3xl font-bold text-gray-900">Code Examples</h2>

          <h3 className="mb-3 text-xl font-semibold text-gray-900">JavaScript / Node.js</h3>
          <div className="relative mb-6">
            <button
              onClick={() =>
                copyCode(
                  `const response = await fetch('https://api.triumphus.app/v1/projects', {
  method: 'POST',
  headers: {
    'Authorization': 'Bearer YOUR_API_KEY',
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    name: 'My Landing Page',
    description: 'A productivity app',
    targetAudience: 'Freelancers',
    goal: 'Collect emails'
  })
});

const project = await response.json();
console.log('Created project:', project.id);`,
                  'js-example'
                )
              }
              className="absolute right-2 top-2 rounded p-2 text-gray-400 hover:bg-gray-800 hover:text-white"
            >
              {copiedCode === 'js-example' ? (
                <Check className="h-4 w-4" />
              ) : (
                <Copy className="h-4 w-4" />
              )}
            </button>
            <pre className="overflow-x-auto rounded-lg bg-gray-900 p-4 text-sm text-gray-100">
              {`const response = await fetch('https://api.triumphus.app/v1/projects', {
  method: 'POST',
  headers: {
    'Authorization': 'Bearer YOUR_API_KEY',
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    name: 'My Landing Page',
    description: 'A productivity app',
    targetAudience: 'Freelancers',
    goal: 'Collect emails'
  })
});

const project = await response.json();
console.log('Created project:', project.id);`}
            </pre>
          </div>

          <h3 className="mb-3 text-xl font-semibold text-gray-900">Python</h3>
          <div className="relative">
            <button
              onClick={() =>
                copyCode(
                  `import requests

response = requests.post(
    'https://api.triumphus.app/v1/projects',
    headers={
        'Authorization': 'Bearer YOUR_API_KEY',
        'Content-Type': 'application/json'
    },
    json={
        'name': 'My Landing Page',
        'description': 'A productivity app',
        'targetAudience': 'Freelancers',
        'goal': 'Collect emails'
    }
)

project = response.json()
print(f"Created project: {project['id']}")`,
                  'python-example'
                )
              }
              className="absolute right-2 top-2 rounded p-2 text-gray-400 hover:bg-gray-800 hover:text-white"
            >
              {copiedCode === 'python-example' ? (
                <Check className="h-4 w-4" />
              ) : (
                <Copy className="h-4 w-4" />
              )}
            </button>
            <pre className="overflow-x-auto rounded-lg bg-gray-900 p-4 text-sm text-gray-100">
              {`import requests

response = requests.post(
    'https://api.triumphus.app/v1/projects',
    headers={
        'Authorization': 'Bearer YOUR_API_KEY',
        'Content-Type': 'application/json'
    },
    json={
        'name': 'My Landing Page',
        'description': 'A productivity app',
        'targetAudience': 'Freelancers',
        'goal': 'Collect emails'
    }
)

project = response.json()
print(f"Created project: {project['id']}")`}
            </pre>
          </div>
        </section>

        {/* Support */}
        <section className="rounded-lg bg-purple-50 p-8">
          <h2 className="mb-4 text-2xl font-bold text-gray-900">Need Help?</h2>
          <p className="mb-4 text-gray-700">
            Have questions about the API? We're here to help!
          </p>
          <div className="flex gap-4">
            <a
              href="mailto:api@triumphus.app"
              className="rounded-lg bg-purple-600 px-6 py-3 font-medium text-white transition-colors hover:bg-purple-700"
            >
              Contact API Support
            </a>
            <a
              href="/faq"
              className="rounded-lg border border-purple-600 bg-white px-6 py-3 font-medium text-purple-600 transition-colors hover:bg-purple-50"
            >
              View FAQ
            </a>
          </div>
        </section>
      </div>
    </div>
  );
}

'use client';

/**
 * Email Preview Page
 * Development-only page to preview email templates
 * Access at: http://localhost:3000/dev/emails
 */

import { useState } from 'react';

const emailTemplates = [
  { id: 'welcome', name: 'Welcome Email', path: '/dev/emails/preview?template=welcome' },
  {
    id: 'password-reset',
    name: 'Password Reset',
    path: '/dev/emails/preview?template=password-reset',
  },
  {
    id: 'project-completed',
    name: 'Project Completed',
    path: '/dev/emails/preview?template=project-completed',
  },
  {
    id: 'project-progress',
    name: 'Project Progress',
    path: '/dev/emails/preview?template=project-progress',
  },
  {
    id: 'project-error',
    name: 'Project Error',
    path: '/dev/emails/preview?template=project-error',
  },
  {
    id: 'subscription-confirmed',
    name: 'Subscription Confirmed',
    path: '/dev/emails/preview?template=subscription-confirmed',
  },
  {
    id: 'subscription-failed',
    name: 'Subscription Failed',
    path: '/dev/emails/preview?template=subscription-failed',
  },
  {
    id: 'subscription-cancelled',
    name: 'Subscription Cancelled',
    path: '/dev/emails/preview?template=subscription-cancelled',
  },
];

export default function EmailPreviewPage() {
  const [selectedTemplate, setSelectedTemplate] = useState(emailTemplates[0]);

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="mx-auto max-w-7xl px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Email Template Preview</h1>
          <p className="mt-2 text-gray-600">
            Preview and test email templates (Development only)
          </p>
        </div>

        <div className="flex gap-6">
          {/* Sidebar */}
          <div className="w-64 flex-shrink-0">
            <div className="rounded-lg bg-white p-4 shadow">
              <h2 className="mb-4 text-sm font-semibold uppercase text-gray-500">Templates</h2>
              <nav className="space-y-1">
                {emailTemplates.map((template) => (
                  <button
                    key={template.id}
                    onClick={() => setSelectedTemplate(template)}
                    className={`block w-full rounded-md px-3 py-2 text-left text-sm transition-colors ${
                      selectedTemplate.id === template.id
                        ? 'bg-purple-100 text-purple-900 font-medium'
                        : 'text-gray-700 hover:bg-gray-100'
                    }`}
                  >
                    {template.name}
                  </button>
                ))}
              </nav>
            </div>

            <div className="mt-4 rounded-lg bg-white p-4 shadow">
              <h2 className="mb-2 text-sm font-semibold text-gray-900">Actions</h2>
              <div className="space-y-2">
                <a
                  href={selectedTemplate.path}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block rounded-md bg-purple-600 px-4 py-2 text-center text-sm font-medium text-white hover:bg-purple-700"
                >
                  Open in New Tab
                </a>
                <a
                  href="/dev/emails/test"
                  className="block rounded-md border border-gray-300 px-4 py-2 text-center text-sm font-medium text-gray-700 hover:bg-gray-50"
                >
                  Send Test Email
                </a>
              </div>
            </div>
          </div>

          {/* Preview */}
          <div className="flex-1">
            <div className="rounded-lg bg-white shadow">
              <div className="border-b border-gray-200 px-6 py-4">
                <h2 className="text-lg font-semibold text-gray-900">{selectedTemplate.name}</h2>
              </div>
              <div className="p-6">
                <iframe
                  src={selectedTemplate.path}
                  className="h-[800px] w-full rounded-md border border-gray-300"
                  title={`Preview of ${selectedTemplate.name}`}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

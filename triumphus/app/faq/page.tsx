'use client';

import { useState } from 'react';
import { ChevronDown, Search } from 'lucide-react';
import Link from 'next/link';

interface FAQItem {
  question: string;
  answer: string;
  category: string;
}

const faqs: FAQItem[] = [
  // Getting Started
  {
    category: 'Getting Started',
    question: 'What is Triumphus?',
    answer:
      'Triumphus is an AI-powered business building platform that helps entrepreneurs create landing pages, marketing copy, and business documents in minutes. Our AI agents work together to build your business assets while you focus on your vision.',
  },
  {
    category: 'Getting Started',
    question: 'How do I create my first project?',
    answer:
      'Click "Create Landing Page" from your dashboard, then have a conversation with our AI about your business idea. The AI will ask questions about your target audience, value proposition, and goals. Within 60 seconds, you\'ll have a fully functional landing page ready to deploy.',
  },
  {
    category: 'Getting Started',
    question: 'Do I need coding skills?',
    answer:
      'No! Triumphus is designed for non-technical founders. Simply describe your business in plain English, and our AI handles all the technical work. You can customize everything through our visual interface without writing a single line of code.',
  },
  {
    category: 'Getting Started',
    question: 'How long does it take to build a landing page?',
    answer:
      'Most landing pages are generated in under 60 seconds. The AI creates the design, writes copy, and sets up email collection automatically. You can then customize and refine as needed.',
  },

  // Account & Billing
  {
    category: 'Account & Billing',
    question: 'What plans do you offer?',
    answer:
      'We offer three plans: Free (1 landing page, 1,000 subscribers), Pro ($99/month - 5 landing pages, 10,000 subscribers, custom domains, A/B testing), and Enterprise (custom pricing - unlimited pages, white-label, priority support, API access).',
  },
  {
    category: 'Account & Billing',
    question: 'Can I cancel anytime?',
    answer:
      'Yes! You can cancel your subscription at any time from your billing page. You\'ll retain access to all features until the end of your billing period, then you\'ll be moved to the free tier. All your data remains safe.',
  },
  {
    category: 'Account & Billing',
    question: 'Do you offer refunds?',
    answer:
      'We offer a 14-day money-back guarantee. If you\'re not satisfied with Triumphus within the first 14 days, contact us for a full refund. After 14 days, refunds are evaluated on a case-by-case basis.',
  },
  {
    category: 'Account & Billing',
    question: 'How do I upgrade my plan?',
    answer:
      'Go to your dashboard and click "Upgrade" in the top right corner. Choose your plan and enter payment details. You\'ll be upgraded immediately and only charged for the remaining days in your billing cycle.',
  },

  // Projects & Building
  {
    category: 'Projects & Building',
    question: 'Can I edit the generated landing pages?',
    answer:
      'Yes! Every element is customizable. Change colors, fonts, copy, images, and layout through our visual editor. For advanced users, you can also export the code and host it yourself.',
  },
  {
    category: 'Projects & Building',
    question: 'Can I use my own domain?',
    answer:
      'Yes, on Pro and Enterprise plans. Go to your project settings, click "Custom Domain", and follow the instructions to point your domain to Triumphus. DNS changes typically take 1-24 hours to propagate.',
  },
  {
    category: 'Projects & Building',
    question: 'How do I collect emails from my landing page?',
    answer:
      'Email collection is built-in! Every landing page includes an email signup form. Collected emails appear in your dashboard, and you can export them as CSV anytime. Pro users can also integrate with Mailchimp, ConvertKit, and other email platforms.',
  },
  {
    category: 'Projects & Building',
    question: 'Can I create multiple pages for one project?',
    answer:
      'Currently, each project generates one landing page. However, you can create multiple projects (5 on Pro, unlimited on Enterprise) for different campaigns or products.',
  },
  {
    category: 'Projects & Building',
    question: 'What happens if I exceed my subscriber limit?',
    answer:
      'You\'ll receive an email notification at 80% capacity. If you reach 100%, new signups will still work, but you\'ll need to upgrade to download the additional emails. No data is lost.',
  },

  // Technical Issues
  {
    category: 'Technical Issues',
    question: 'My page isn\'t loading. What should I do?',
    answer:
      'First, try refreshing your browser (Ctrl+F5 or Cmd+Shift+R). If that doesn\'t work, clear your browser cache and cookies. Still having issues? Check our status page or contact support with your project ID.',
  },
  {
    category: 'Technical Issues',
    question: 'Why is my custom domain not working?',
    answer:
      'DNS changes can take up to 24 hours. Verify that you\'ve added the correct CNAME record pointing to triumphus.app. You can check DNS propagation at whatsmydns.net. If it\'s been over 24 hours, contact support.',
  },
  {
    category: 'Technical Issues',
    question: 'The AI isn\'t understanding my requests. Help!',
    answer:
      'Try being more specific. Instead of "make it better", say "make the headline more action-oriented" or "change the color scheme to blue and white". The AI responds best to concrete instructions.',
  },
  {
    category: 'Technical Issues',
    question: 'How do I report a bug?',
    answer:
      'Email support@triumphus.app with: 1) What you were trying to do, 2) What happened instead, 3) Your browser and OS, 4) Screenshots if possible. We aim to respond within 24 hours (faster for Pro/Enterprise users).',
  },

  // Features & Limits
  {
    category: 'Features & Limits',
    question: 'Can I A/B test different versions?',
    answer:
      'Yes, on Pro and Enterprise plans! Create multiple variants of your page and we\'ll automatically split traffic. View conversion metrics in your analytics dashboard to see which version performs better.',
  },
  {
    category: 'Features & Limits',
    question: 'Do you provide analytics?',
    answer:
      'Yes! Track page views, unique visitors, email signups, conversion rates, and traffic sources. Pro users get advanced analytics with cohort analysis, funnel tracking, and custom event tracking.',
  },
  {
    category: 'Features & Limits',
    question: 'Can I integrate with other tools?',
    answer:
      'Yes! We integrate with Mailchimp, ConvertKit, Zapier, Google Analytics, Facebook Pixel, and more. Enterprise users get API access to build custom integrations.',
  },
  {
    category: 'Features & Limits',
    question: 'What file formats can I export?',
    answer:
      'Export emails as CSV or JSON. Export your landing page as HTML/CSS/JS code (Pro+). Export analytics as CSV or PDF reports (Pro+).',
  },

  // Security & Privacy
  {
    category: 'Security & Privacy',
    question: 'Is my data secure?',
    answer:
      'Yes. We use industry-standard encryption (AES-256) for data at rest and TLS 1.3 for data in transit. All data is stored in SOC 2 compliant data centers. We never sell your data.',
  },
  {
    category: 'Security & Privacy',
    question: 'Do you comply with GDPR?',
    answer:
      'Yes, we\'re fully GDPR compliant. You own all your data and can export or delete it anytime. We\'re also CCPA compliant for California users.',
  },
  {
    category: 'Security & Privacy',
    question: 'Who owns the content generated by AI?',
    answer:
      'You do! All AI-generated content, code, and designs belong to you. You can use them commercially without any restrictions or attribution.',
  },
  {
    category: 'Security & Privacy',
    question: 'How do you handle subscriber data?',
    answer:
      'Subscriber emails are encrypted and stored securely. We never send them marketing emails unless they opt-in to Triumphus updates. You\'re responsible for complying with email marketing laws (CAN-SPAM, GDPR) when emailing your subscribers.',
  },
];

const categories = Array.from(new Set(faqs.map((faq) => faq.category)));

export default function FAQPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  const filteredFAQs = faqs.filter((faq) => {
    const matchesSearch =
      faq.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
      faq.answer.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = !selectedCategory || faq.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white">
      {/* Header */}
      <div className="bg-gradient-to-r from-purple-600 to-purple-800 py-16">
        <div className="mx-auto max-w-4xl px-4 text-center">
          <h1 className="mb-4 text-4xl font-bold text-white">Frequently Asked Questions</h1>
          <p className="text-lg text-purple-100">
            Find answers to common questions about Triumphus
          </p>
        </div>
      </div>

      {/* Search Bar */}
      <div className="mx-auto max-w-4xl px-4 py-8">
        <div className="relative">
          <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Search questions..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full rounded-lg border border-gray-300 py-3 pl-12 pr-4 shadow-sm focus:border-purple-500 focus:outline-none focus:ring-2 focus:ring-purple-500"
          />
        </div>
      </div>

      {/* Category Filter */}
      <div className="mx-auto max-w-4xl px-4 pb-8">
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setSelectedCategory(null)}
            className={`rounded-full px-4 py-2 text-sm font-medium transition-colors ${
              selectedCategory === null
                ? 'bg-purple-600 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            All Categories
          </button>
          {categories.map((category) => (
            <button
              key={category}
              onClick={() => setSelectedCategory(category)}
              className={`rounded-full px-4 py-2 text-sm font-medium transition-colors ${
                selectedCategory === category
                  ? 'bg-purple-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {category}
            </button>
          ))}
        </div>
      </div>

      {/* FAQ List */}
      <div className="mx-auto max-w-4xl px-4 pb-16">
        {filteredFAQs.length === 0 ? (
          <div className="rounded-lg bg-white p-8 text-center shadow">
            <p className="text-gray-600">
              No questions found matching "{searchQuery}". Try a different search term.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {filteredFAQs.map((faq, index) => (
              <div key={index} className="overflow-hidden rounded-lg bg-white shadow">
                <button
                  onClick={() => setOpenIndex(openIndex === index ? null : index)}
                  className="flex w-full items-center justify-between p-6 text-left transition-colors hover:bg-gray-50"
                >
                  <div className="flex-1">
                    <div className="mb-1 text-xs font-semibold uppercase text-purple-600">
                      {faq.category}
                    </div>
                    <h3 className="text-lg font-semibold text-gray-900">{faq.question}</h3>
                  </div>
                  <ChevronDown
                    className={`ml-4 h-5 w-5 flex-shrink-0 text-gray-500 transition-transform ${
                      openIndex === index ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {openIndex === index && (
                  <div className="border-t border-gray-100 bg-gray-50 px-6 py-4">
                    <p className="text-gray-700 leading-relaxed">{faq.answer}</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Still Have Questions */}
      <div className="border-t border-gray-200 bg-gray-50 py-12">
        <div className="mx-auto max-w-4xl px-4 text-center">
          <h2 className="mb-4 text-2xl font-bold text-gray-900">Still have questions?</h2>
          <p className="mb-6 text-gray-600">
            Can't find what you're looking for? We're here to help!
          </p>
          <div className="flex flex-col items-center justify-center gap-4 sm:flex-row">
            <Link
              href="/docs/getting-started"
              className="rounded-lg border border-gray-300 bg-white px-6 py-3 font-medium text-gray-700 transition-colors hover:bg-gray-50"
            >
              View Documentation
            </Link>
            <a
              href="mailto:support@triumphus.app"
              className="rounded-lg bg-purple-600 px-6 py-3 font-medium text-white transition-colors hover:bg-purple-700"
            >
              Contact Support
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}

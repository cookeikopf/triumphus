import { Heading, Link, Section, Text } from '@react-email/components';
import * as React from 'react';
import BaseLayout from './components/BaseLayout';
import Button from './components/Button';

interface WelcomeEmailProps {
  firstName: string;
}

export const WelcomeEmail = ({ firstName = 'there' }: WelcomeEmailProps) => {
  return (
    <BaseLayout preview={`Welcome to Triumphus! Let's build something amazing 🚀`}>
      <Text style={greeting}>Hey {firstName}!</Text>

      <Text style={paragraph}>
        Welcome to Triumphus! We're excited to help you turn your business ideas into real assets.
      </Text>

      <Heading as="h2" style={heading2}>
        Here's what you can do right now:
      </Heading>

      <Section style={stepsContainer}>
        <Section style={step}>
          <Text style={stepTitle}>1. Create your first landing page</Text>
          <Text style={stepDesc}>Takes less than 60 seconds</Text>
          <Button href="https://triumphus.app/start">Start Building</Button>
        </Section>

        <Section style={step}>
          <Text style={stepTitle}>2. Explore your dashboard</Text>
          <Text style={stepDesc}>See all your pages, emails, and analytics</Text>
          <Button href="https://triumphus.app/dashboard-v2">Go to Dashboard</Button>
        </Section>

        <Section style={step}>
          <Text style={stepTitle}>3. Join our community</Text>
          <Text style={stepDesc}>Get help and share wins</Text>
          <Button href="https://discord.gg/triumphus">Join Discord</Button>
        </Section>
      </Section>

      <Heading as="h3" style={heading3}>
        Quick Start Guide:
      </Heading>
      <ul style={list}>
        <li style={listItem}>Click "Create Landing Page"</li>
        <li style={listItem}>Chat with our AI about your business</li>
        <li style={listItem}>Watch as it builds and deploys your page</li>
        <li style={listItem}>Share your new page and start collecting emails!</li>
      </ul>

      <Text style={paragraph}>
        <strong>Need help?</strong> Just reply to this email or use the chat widget on our site.
      </Text>

      <Text style={paragraph}>Let's build something amazing together! 💪</Text>

      <Text style={signature}>
        Best,
        <br />
        The Triumphus Team
      </Text>

      <Text style={postscript}>
        P.S. Check out our{' '}
        <Link href="https://triumphus.app/tutorials" style={link}>
          video tutorials
        </Link>{' '}
        to get the most out of Triumphus.
      </Text>
    </BaseLayout>
  );
};

export default WelcomeEmail;

// Styles
const greeting = {
  fontSize: '20px',
  fontWeight: '600',
  marginBottom: '20px',
};

const paragraph = {
  fontSize: '16px',
  lineHeight: '24px',
  margin: '16px 0',
  color: '#333333',
};

const heading2 = {
  fontSize: '22px',
  fontWeight: '600',
  margin: '32px 0 20px',
  color: '#333333',
};

const heading3 = {
  fontSize: '18px',
  fontWeight: '600',
  margin: '24px 0 16px',
  color: '#333333',
};

const stepsContainer = {
  backgroundColor: '#f7f9fc',
  padding: '20px',
  borderRadius: '8px',
  margin: '20px 0',
};

const step = {
  margin: '24px 0',
};

const stepTitle = {
  fontSize: '16px',
  fontWeight: '600',
  margin: '0 0 8px',
  color: '#333333',
};

const stepDesc = {
  fontSize: '14px',
  margin: '0 0 12px',
  color: '#666666',
};

const list = {
  paddingLeft: '20px',
  margin: '16px 0',
};

const listItem = {
  fontSize: '16px',
  lineHeight: '28px',
  color: '#333333',
};

const signature = {
  fontSize: '16px',
  lineHeight: '24px',
  margin: '24px 0',
  color: '#333333',
};

const postscript = {
  fontSize: '14px',
  lineHeight: '22px',
  margin: '16px 0',
  color: '#666666',
};

const link = {
  color: '#667eea',
  textDecoration: 'underline',
};

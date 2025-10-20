import { Heading, Section, Text } from '@react-email/components';
import * as React from 'react';
import BaseLayout from './components/BaseLayout';
import Button from './components/Button';

interface SubscriptionConfirmedEmailProps {
  firstName: string;
  tier: string;
  tierFeatures: string[];
}

export const SubscriptionConfirmedEmail = ({
  firstName = 'there',
  tier = 'Pro',
  tierFeatures = [
    '5 landing pages',
    '10,000 email subscribers',
    'Custom domains',
    'Advanced analytics',
    'A/B testing',
    'Priority support',
  ],
}: SubscriptionConfirmedEmailProps) => {
  return (
    <BaseLayout preview={`Payment confirmed! Welcome to ${tier} 🎉`}>
      <Text style={greeting}>Hey {firstName}!</Text>

      <Section style={celebrationBox}>
        <Text style={celebrationEmoji}>🎉</Text>
        <Heading as="h2" style={celebrationHeading}>
          Your subscription to Triumphus {tier} is active!
        </Heading>
      </Section>

      <Heading as="h3" style={heading3}>
        Your plan includes:
      </Heading>
      <ul style={featureList}>
        {tierFeatures.map((feature, index) => (
          <li key={index} style={featureItem}>
            ✅ {feature}
          </li>
        ))}
      </ul>

      <Heading as="h3" style={heading3}>
        What's next:
      </Heading>
      <ol style={stepsList}>
        <li style={stepItem}>Create more landing pages</li>
        <li style={stepItem}>Connect your custom domain</li>
        <li style={stepItem}>Start A/B testing</li>
        <li style={stepItem}>Track your growth</li>
      </ol>

      <Section style={buttonContainer}>
        <Button href="https://triumphus.app/dashboard-v2">Go to Dashboard</Button>
      </Section>

      <Section style={supportBox}>
        <Text style={supportText}>
          <strong>Need help?</strong> You now have priority support! Chat with us anytime or email
          support@triumphus.app.
        </Text>
      </Section>

      <Text style={paragraph}>Welcome to the {tier} tier! Let's build something amazing 🚀</Text>

      <Text style={signature}>
        The Triumphus Team
      </Text>
    </BaseLayout>
  );
};

export default SubscriptionConfirmedEmail;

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

const celebrationBox = {
  backgroundColor: '#f0f9ff',
  border: '2px solid #667eea',
  borderRadius: '12px',
  padding: '32px 20px',
  textAlign: 'center' as const,
  margin: '24px 0',
};

const celebrationEmoji = {
  fontSize: '48px',
  margin: '0 0 16px',
};

const celebrationHeading = {
  fontSize: '24px',
  fontWeight: '600',
  margin: '0',
  color: '#333333',
};

const heading3 = {
  fontSize: '18px',
  fontWeight: '600',
  margin: '24px 0 16px',
  color: '#333333',
};

const featureList = {
  paddingLeft: '20px',
  margin: '16px 0',
};

const featureItem = {
  fontSize: '16px',
  lineHeight: '32px',
  color: '#333333',
};

const stepsList = {
  paddingLeft: '20px',
  margin: '16px 0',
};

const stepItem = {
  fontSize: '16px',
  lineHeight: '32px',
  color: '#333333',
};

const buttonContainer = {
  textAlign: 'center' as const,
  margin: '32px 0',
};

const supportBox = {
  backgroundColor: '#f7f9fc',
  border: '1px solid #667eea',
  borderRadius: '8px',
  padding: '16px',
  margin: '24px 0',
};

const supportText = {
  fontSize: '14px',
  lineHeight: '22px',
  margin: '0',
  color: '#333333',
};

const signature = {
  fontSize: '16px',
  lineHeight: '24px',
  margin: '24px 0',
  color: '#333333',
};

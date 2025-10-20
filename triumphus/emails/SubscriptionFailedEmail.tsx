import { Heading, Link, Section, Text } from '@react-email/components';
import * as React from 'react';
import BaseLayout from './components/BaseLayout';
import Button from './components/Button';

interface SubscriptionFailedEmailProps {
  firstName: string;
  tier: string;
}

export const SubscriptionFailedEmail = ({
  firstName = 'there',
  tier = 'Pro',
}: SubscriptionFailedEmailProps) => {
  return (
    <BaseLayout preview="Action required: Payment failed">
      <Text style={greeting}>Hey {firstName}!</Text>

      <Section style={alertBox}>
        <Text style={alertEmoji}>⚠️</Text>
        <Heading as="h2" style={alertHeading}>
          Payment Failed
        </Heading>
        <Text style={alertText}>
          We tried to process your payment for Triumphus {tier}, but it didn't go through.
        </Text>
      </Section>

      <Heading as="h3" style={heading3}>
        What happens now:
      </Heading>
      <ul style={list}>
        <li style={listItem}>Your subscription is currently on hold</li>
        <li style={listItem}>You have 7 days to update your payment method</li>
        <li style={listItem}>After 7 days, your account will be downgraded to the free tier</li>
      </ul>

      <Text style={paragraph}>
        <strong>Common reasons for payment failure:</strong>
      </Text>
      <ul style={list}>
        <li style={listItem}>Expired credit card</li>
        <li style={listItem}>Insufficient funds</li>
        <li style={listItem}>Card declined by bank</li>
        <li style={listItem}>Billing address mismatch</li>
      </ul>

      <Section style={buttonContainer}>
        <Button href="https://triumphus.app/billing">Update Payment Method</Button>
      </Section>

      <Section style={helpBox}>
        <Text style={helpText}>
          <strong>Need help?</strong> Reply to this email or{' '}
          <Link href="https://triumphus.app/support" style={link}>
            contact our support team
          </Link>
          . We're here to help!
        </Text>
      </Section>

      <Text style={signature}>
        The Triumphus Team
      </Text>
    </BaseLayout>
  );
};

export default SubscriptionFailedEmail;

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

const alertBox = {
  backgroundColor: '#fff3cd',
  border: '2px solid #ffc107',
  borderRadius: '12px',
  padding: '32px 20px',
  textAlign: 'center' as const,
  margin: '24px 0',
};

const alertEmoji = {
  fontSize: '48px',
  margin: '0 0 16px',
};

const alertHeading = {
  fontSize: '24px',
  fontWeight: '600',
  margin: '0 0 16px',
  color: '#856404',
};

const alertText = {
  fontSize: '16px',
  margin: '0',
  color: '#856404',
};

const heading3 = {
  fontSize: '18px',
  fontWeight: '600',
  margin: '24px 0 16px',
  color: '#333333',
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

const buttonContainer = {
  textAlign: 'center' as const,
  margin: '32px 0',
};

const helpBox = {
  backgroundColor: '#f7f9fc',
  border: '1px solid #667eea',
  borderRadius: '8px',
  padding: '16px',
  margin: '24px 0',
};

const helpText = {
  fontSize: '14px',
  lineHeight: '22px',
  margin: '0',
  color: '#333333',
};

const link = {
  color: '#667eea',
  textDecoration: 'underline',
};

const signature = {
  fontSize: '16px',
  lineHeight: '24px',
  margin: '24px 0',
  color: '#333333',
};

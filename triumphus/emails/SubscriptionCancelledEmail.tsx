import { Heading, Link, Section, Text } from '@react-email/components';
import * as React from 'react';
import BaseLayout from './components/BaseLayout';
import Button from './components/Button';

interface SubscriptionCancelledEmailProps {
  firstName: string;
  tier: string;
  endDate: string;
}

export const SubscriptionCancelledEmail = ({
  firstName = 'there',
  tier = 'Pro',
  endDate = 'December 31, 2025',
}: SubscriptionCancelledEmailProps) => {
  return (
    <BaseLayout preview="Sorry to see you go 😢">
      <Text style={greeting}>Hey {firstName}!</Text>

      <Section style={sadBox}>
        <Text style={sadEmoji}>😢</Text>
        <Heading as="h2" style={sadHeading}>
          We're sorry to see you go
        </Heading>
      </Section>

      <Text style={paragraph}>
        We've processed your cancellation. Your Triumphus {tier} subscription will remain active
        until <strong>{endDate}</strong>.
      </Text>

      <Heading as="h3" style={heading3}>
        What happens next:
      </Heading>
      <ul style={list}>
        <li style={listItem}>You can use all features until {endDate}</li>
        <li style={listItem}>After that, you'll be on the free tier</li>
        <li style={listItem}>All your data stays with you</li>
        <li style={listItem}>You can resubscribe anytime</li>
      </ul>

      <Section style={feedbackBox}>
        <Text style={feedbackText}>
          <strong>Before you go:</strong> Would you mind sharing why you cancelled? Your feedback
          helps us improve.
        </Text>
        <Section style={buttonContainer}>
          <Button href="https://triumphus.app/feedback">Quick Feedback Form</Button>
        </Section>
      </Section>

      <Section style={changeBox}>
        <Heading as="h4" style={changeHeading}>
          Change your mind?
        </Heading>
        <Text style={changeText}>
          You can reactivate your subscription at any time from your billing page.
        </Text>
        <Section style={buttonContainer}>
          <Button href="https://triumphus.app/billing">Reactivate Subscription</Button>
        </Section>
      </Section>

      <Text style={paragraph}>We'd love to have you back! 💚</Text>

      <Text style={signature}>
        The Triumphus Team
      </Text>

      <Text style={postscript}>
        P.S. If you cancelled by mistake or have any questions, just reply to this email and we'll
        help you out immediately.
      </Text>
    </BaseLayout>
  );
};

export default SubscriptionCancelledEmail;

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

const sadBox = {
  backgroundColor: '#f7f9fc',
  border: '2px solid #9ca3af',
  borderRadius: '12px',
  padding: '32px 20px',
  textAlign: 'center' as const,
  margin: '24px 0',
};

const sadEmoji = {
  fontSize: '48px',
  margin: '0 0 16px',
};

const sadHeading = {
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

const list = {
  paddingLeft: '20px',
  margin: '16px 0',
};

const listItem = {
  fontSize: '16px',
  lineHeight: '28px',
  color: '#333333',
};

const feedbackBox = {
  backgroundColor: '#f0f9ff',
  border: '1px solid #667eea',
  borderRadius: '8px',
  padding: '20px',
  margin: '24px 0',
};

const feedbackText = {
  fontSize: '16px',
  lineHeight: '24px',
  margin: '0 0 16px',
  color: '#333333',
  textAlign: 'center' as const,
};

const changeBox = {
  backgroundColor: '#f7f9fc',
  borderRadius: '8px',
  padding: '20px',
  margin: '24px 0',
  textAlign: 'center' as const,
};

const changeHeading = {
  fontSize: '18px',
  fontWeight: '600',
  margin: '0 0 12px',
  color: '#333333',
};

const changeText = {
  fontSize: '16px',
  lineHeight: '24px',
  margin: '0 0 16px',
  color: '#666666',
};

const buttonContainer = {
  textAlign: 'center' as const,
  margin: '16px 0',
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
  fontStyle: 'italic',
};

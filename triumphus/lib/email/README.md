# Email Service

Professional email templates and sending service for Triumphus using React Email and Resend.

## Setup

1. Install dependencies (already done):
   ```bash
   npm install react-email @react-email/components resend
   ```

2. Configure environment variables in `.env.local`:
   ```env
   RESEND_API_KEY=re_xxxxxxxxxxxxx
   EMAIL_FROM=hello@triumphus.app
   ```

3. Verify domain with Resend:
   - Add your domain in Resend dashboard
   - Configure DNS records (SPF, DKIM, DMARC)
   - See `docs/EXTERNAL_SERVICES_SETUP.md` for detailed instructions

## Available Email Templates

### Welcome Email
Sent immediately after user signup.

```typescript
import { sendWelcomeEmail } from '@/lib/email';

await sendWelcomeEmail('user@example.com', 'John');
```

### Password Reset
Sent when user requests password reset.

```typescript
import { sendPasswordResetEmail } from '@/lib/email';

await sendPasswordResetEmail(
  'user@example.com',
  'John',
  'https://triumphus.app/reset-password?token=abc123'
);
```

### Project Update
Sent when project status changes (completed, progress, error).

```typescript
import { sendProjectUpdateEmail } from '@/lib/email';

await sendProjectUpdateEmail(
  'user@example.com',
  'John',
  'My Landing Page',
  'completed', // or 'progress' | 'error'
  'Your landing page is ready!',
  'https://triumphus.app/building/123'
);
```

### Subscription Confirmed
Sent when subscription payment succeeds.

```typescript
import { sendSubscriptionConfirmedEmail } from '@/lib/email';

await sendSubscriptionConfirmedEmail(
  'user@example.com',
  'John',
  'Pro',
  [
    '5 landing pages',
    '10,000 email subscribers',
    'Custom domains',
    'Advanced analytics',
  ]
);
```

### Subscription Failed
Sent when subscription payment fails.

```typescript
import { sendSubscriptionFailedEmail } from '@/lib/email';

await sendSubscriptionFailedEmail('user@example.com', 'John', 'Pro');
```

### Subscription Cancelled
Sent when user cancels subscription.

```typescript
import { sendSubscriptionCancelledEmail } from '@/lib/email';

await sendSubscriptionCancelledEmail(
  'user@example.com',
  'John',
  'Pro',
  'December 31, 2025'
);
```

## Testing Emails Locally

Without Resend API key configured, emails will be logged to console instead of sent.

To preview emails in browser:
```bash
# Start Next.js dev server
npm run dev

# Visit the preview page
http://localhost:3000/dev/emails
```

## Email Templates Structure

```
emails/
├── components/
│   ├── BaseLayout.tsx      # Base email layout with header/footer
│   └── Button.tsx           # Reusable button component
├── WelcomeEmail.tsx         # Welcome email template
├── PasswordResetEmail.tsx   # Password reset template
├── ProjectUpdateEmail.tsx   # Project update template
├── SubscriptionConfirmedEmail.tsx
├── SubscriptionFailedEmail.tsx
└── SubscriptionCancelledEmail.tsx
```

## Email Service

```
lib/email/
├── service.ts    # Email sending logic with Resend
├── index.ts      # Public API exports
└── README.md     # This file
```

## Best Practices

1. **Always handle errors**: Email sending can fail, wrap in try-catch
2. **Preview mode**: Works without API key for development
3. **Personalization**: Use firstName and other user data
4. **Unsubscribe links**: Automatically included in footer
5. **Mobile responsive**: All templates work on mobile devices

## Resend Dashboard

Monitor email delivery, opens, clicks, and bounces:
https://resend.com/emails

## Adding New Templates

1. Create new template in `emails/` directory:
   ```tsx
   import BaseLayout from './components/BaseLayout';

   export const MyNewEmail = ({ name }) => (
     <BaseLayout preview="Preview text">
       <Text>Hello {name}!</Text>
     </BaseLayout>
   );
   ```

2. Add sending function in `lib/email/service.ts`:
   ```typescript
   export async function sendMyNewEmail(to: string, name: string) {
     const emailHtml = render(MyNewEmail({ name }));
     const { data, error } = await resend.emails.send({
       from: `${FROM_NAME} <${FROM_EMAIL}>`,
       to,
       subject: 'My Subject',
       html: emailHtml,
     });
     // Handle response...
   }
   ```

3. Export from `lib/email/index.ts`:
   ```typescript
   export { sendMyNewEmail } from './service';
   ```

## Troubleshooting

### Emails not sending
- Check `RESEND_API_KEY` is set correctly
- Verify domain is verified in Resend dashboard
- Check DNS records are configured

### Emails going to spam
- Configure SPF, DKIM, and DMARC records
- Use verified domain
- Avoid spam trigger words

### Preview mode not working
- Emails are logged to console when API key is missing
- Check terminal output for [Email Preview] logs

## Related Documentation

- [External Services Setup](../../docs/EXTERNAL_SERVICES_SETUP.md)
- [Email Templates Copy](../../docs/EMAIL_TEMPLATES.md)
- [React Email Docs](https://react.email)
- [Resend Docs](https://resend.com/docs)

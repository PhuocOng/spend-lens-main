# Plaid Integration Environment Variables

## Backend (.env)

```bash
# Plaid Configuration
PLAID_CLIENT_ID=your_plaid_client_id
PLAID_SECRET=your_plaid_secret_key
PLAID_ENV=sandbox  # sandbox, development, or production
PLAID_REDIRECT_URI=http://localhost:3000/dashboard
PLAID_WEBHOOK_URL=https://your-backend-domain.com/api/webhooks/plaid

# Encryption for Access Tokens
ENCRYPTION_SECRET=your-strong-encryption-secret-key-32-chars

# MongoDB Connection (if not already configured)
MONGODB_URI=mongodb://localhost:27017/spendlens
```

## Frontend (.env.local)

```bash
# API Base URL
VITE_API_BASE_URL=http://localhost:3001

# Plaid Public Configuration (if needed)
VITE_PLAID_ENV=sandbox
```

## Getting Plaid Credentials

1. Sign up at https://plaid.com/
2. Go to your Plaid Dashboard
3. Create a new application
4. Get your Client ID and Secret Key
5. Configure webhook URL (for production)

## Sandbox Testing

For development, you can use these test credentials in Plaid Link:

- **Username**: `user_good`
- **Password**: `pass_good`
- **MFA**: `1234` (if prompted)

## Webhook Configuration

The webhook endpoint will be available at:
`https://your-domain.com/api/webhooks/plaid`

Make sure to:

1. Configure this URL in your Plaid Dashboard
2. Ensure your server is accessible from the internet (use ngrok for local development)
3. Implement proper webhook signature verification

## Security Notes

1. Never expose your Plaid Secret Key in frontend code
2. Use a strong encryption secret for access tokens
3. Implement proper authentication for API endpoints
4. Validate webhook signatures
5. Use HTTPS in production

## Testing the Integration

1. Start your backend server
2. Start your frontend application
3. Navigate to the dashboard
4. Click "Connect Bank Account"
5. Use Plaid Link with sandbox credentials
6. Verify transactions are synced

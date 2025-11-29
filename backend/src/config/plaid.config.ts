import { ConfigService } from '@nestjs/config';
import { PlaidApi, PlaidEnvironments, Configuration, CountryCode, Products } from 'plaid';

export const createPlaidConfig = (configService: ConfigService) => {
  const configuration = new Configuration({
    basePath: PlaidEnvironments[configService.get('PLAID_ENV') || 'sandbox'],
    baseOptions: {
      headers: {
        'PLAID-CLIENT-ID': configService.get('PLAID_CLIENT_ID'),
        'PLAID-SECRET': configService.get('PLAID_SECRET')
      }
    }
  });

  return new PlaidApi(configuration);
};

export const plaidConfig = {
  products: [Products.Transactions, Products.Auth, Products.Identity],
  countryCodes: [CountryCode.Us],
  clientName: 'SpendLens',
  redirectUri: process.env.PLAID_REDIRECT_URI || 'http://localhost:3000/dashboard',
  webhook: process.env.PLAID_WEBHOOK_URL || 'https://api.spendlens.com/webhooks/plaid'
};

export default {
  clientId: process.env.PLAID_CLIENT_ID,
  secret: process.env.PLAID_SECRET,
  environment: process.env.PLAID_ENV || 'sandbox',
  redirectUri: process.env.PLAID_REDIRECT_URI || 'http://localhost:3000/dashboard',
  webhook: process.env.PLAID_WEBHOOK_URL || 'https://api.spendlens.com/webhooks/plaid'
};

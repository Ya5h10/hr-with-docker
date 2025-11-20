# Frontend Environment Setup

Create a `.env` file in the `scoutly-frontend` directory with these variables:

## Required Variables

```env
# Backend API URL
VITE_API_URL=http://localhost:3000/api

# WebSocket URL
VITE_SOCKET_URL=http://localhost:3000

# Environment
VITE_ENV=development
```

## Optional Variables

```env
# Stripe Public Key (for payments)
VITE_STRIPE_PUBLISHABLE_KEY=pk_test_your-stripe-publishable-key

# Google Analytics (optional)
VITE_GA_TRACKING_ID=G-XXXXXXXXXX

# Sentry DSN (optional, for error tracking)
VITE_SENTRY_DSN=https://xxxxx@sentry.io/xxxxx
```

## Production Configuration

For production deployment, update:

```env
VITE_API_URL=https://api.yourcompany.com/api
VITE_SOCKET_URL=https://api.yourcompany.com
VITE_ENV=production
VITE_STRIPE_PUBLISHABLE_KEY=pk_live_your-stripe-key
```

## Notes

- All Vite environment variables must start with `VITE_`
- Never commit `.env` files to version control
- Use different values for development and production
- Restart the dev server after changing environment variables


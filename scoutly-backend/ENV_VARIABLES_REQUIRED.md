# Environment Variables Required

Create a `.env` file in the backend root directory with these variables:

## Server Configuration
```
NODE_ENV=development
PORT=3000
CORS_ORIGIN=http://localhost:5173,http://localhost:3000
```

## Database
```
DATABASE_URL="postgresql://user:password@localhost:5432/scoutly_db?schema=public"
```

## Authentication
```
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
JWT_EXPIRES_IN=7d
```

## OpenAI API (REQUIRED for AI features)
```
OPENAI_API_KEY=sk-your-openai-api-key-here
OPENAI_MODEL=gpt-4-turbo-preview
OPENAI_EMBEDDING_MODEL=text-embedding-3-small
```

## Vapi AI Calling (REQUIRED for AI calls)
```
VAPI_API_KEY=your-vapi-api-key-here
VAPI_ASSISTANT_ID=your-single-vapi-assistant-id
VAPI_WEBHOOK_SECRET=your-webhook-secret-for-verification
```

**Important**: 
- `VAPI_ASSISTANT_ID` should be your single assistant ID that will be used for all calls
- The backend will dynamically supply context via `assistantOverrides.variableValues`
- See `Docs/VAPI_VARIABLES_INTEGRATION.md` for all available variables

## Anthropic Claude (Alternative/Additional AI - Optional)
```
ANTHROPIC_API_KEY=sk-ant-your-anthropic-key-here
ANTHROPIC_MODEL=claude-3-sonnet-20240229
```

## Email Services
```
SENDGRID_API_KEY=your-sendgrid-api-key-here
SENDGRID_FROM_EMAIL=noreply@yourcompany.com
RESEND_API_KEY=re_your-resend-key-here
```

## SMS/WhatsApp (Twilio)
```
TWILIO_ACCOUNT_SID=your-twilio-account-sid
TWILIO_AUTH_TOKEN=your-twilio-auth-token
TWILIO_PHONE_NUMBER=+1234567890
TWILIO_WHATSAPP_NUMBER=whatsapp:+1234567890
```

## LinkedIn API (for candidate sourcing)
```
LINKEDIN_CLIENT_ID=your-linkedin-client-id
LINKEDIN_CLIENT_SECRET=your-linkedin-client-secret
LINKEDIN_ACCESS_TOKEN=your-linkedin-access-token
```

## GitHub API (for developer sourcing)
```
GITHUB_ACCESS_TOKEN=ghp_your-github-personal-access-token
```

## Stack Overflow API
```
STACKOVERFLOW_API_KEY=your-stackoverflow-api-key
```

## Indeed API
```
INDEED_PUBLISHER_ID=your-indeed-publisher-id
```

## Vector Database (for semantic search - Optional)
### Option 1: Pinecone
```
PINECONE_API_KEY=your-pinecone-api-key
PINECONE_ENVIRONMENT=us-west1-gcp
PINECONE_INDEX=scoutly-candidates
```

### Option 2: Weaviate
```
WEAVIATE_URL=https://your-cluster.weaviate.network
WEAVIATE_API_KEY=your-weaviate-api-key
```

## Payment Gateway (for credits)
```
STRIPE_SECRET_KEY=sk_test_xxxxx
STRIPE_PUBLISHABLE_KEY=pk_test_xxxxx
```

## AWS (for file storage - Optional)
```
AWS_ACCESS_KEY_ID=your-aws-access-key
AWS_SECRET_ACCESS_KEY=your-aws-secret-key
AWS_REGION=us-east-1
AWS_S3_BUCKET=scoutly-uploads
```

# Scoutly Backend API

Complete backend API for the Scoutly recruitment platform, supporting all 15 phases of the frontend.

## 🚀 Tech Stack

- **Runtime:** Node.js 20+
- **Framework:** Express.js
- **Language:** TypeScript
- **Database:** PostgreSQL
- **ORM:** Prisma
- **Authentication:** JWT (JSON Web Tokens)
- **Validation:** express-validator
- **Security:** bcryptjs, CORS

## 📋 Features

### Phase 1-2: Authentication & RBAC
- ✅ User registration and login
- ✅ JWT access & refresh tokens
- ✅ 6 user roles (SUPER_ADMIN, ADMIN, RECRUITER, TEAM_MEMBER, VIEWER, CLIENT)
- ✅ Granular permission system
- ✅ Password hashing with bcrypt

### Phase 2-4: Candidate Management
- ✅ Full CRUD operations
- ✅ Skills, experience, education tracking
- ✅ Document management
- ✅ Notes and activities
- ✅ 7-stage hiring funnel
- ✅ Advanced filtering and search

### Phase 6: Job Management
- ✅ Job CRUD operations
- ✅ Job status management (draft, published, closed, paused)
- ✅ Applicant tracking
- ✅ Multiple job types and experience levels

### Database Schema Includes:
- Users & Consultancies
- Candidates with full profiles
- Jobs with applications
- Client Portal (Shortlists & Feedback)
- Campaigns (Email/SMS)
- AI Calls
- Interviews
- Messages
- Credit System
- And more...

## 🛠️ Setup

### Prerequisites

- Node.js 20+
- PostgreSQL 14+
- npm or yarn

### Installation

1. **Clone and navigate to backend:**
   ```bash
   cd scoutly-backend
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Set up environment variables:**
   Create a `.env` file:
   ```env
   DATABASE_URL="postgresql://user:password@localhost:5432/scoutly"
   PORT=3000
   NODE_ENV=development
   JWT_SECRET=your-secret-key
   JWT_REFRESH_SECRET=your-refresh-secret
   JWT_EXPIRES_IN=15m
   JWT_REFRESH_EXPIRES_IN=7d
   CORS_ORIGIN=http://localhost:5173
   ```

4. **Set up database:**
   ```bash
   # Generate Prisma client
   npm run prisma:generate
   
   # Run migrations
   npm run prisma:migrate
   
   # (Optional) Seed database
   npm run prisma:seed
   ```

5. **Start development server:**
   ```bash
   npm run dev
   ```

   Server will start on `http://localhost:3000`

## 📁 Project Structure

```
scoutly-backend/
├── prisma/
│   └── schema.prisma          # Database schema
├── src/
│   ├── controllers/           # Route controllers
│   │   ├── auth.controller.ts
│   │   ├── candidate.controller.ts
│   │   └── job.controller.ts
│   ├── middleware/            # Express middleware
│   │   ├── auth.ts           # Authentication & RBAC
│   │   └── errorHandler.ts  # Error handling
│   ├── routes/                # API routes
│   │   ├── auth.routes.ts
│   │   ├── candidate.routes.ts
│   │   └── job.routes.ts
│   └── server.ts              # Express app setup
├── .env                       # Environment variables
├── package.json
├── tsconfig.json
└── README.md
```

## 🔌 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user/consultancy
- `POST /api/auth/login` - User login
- `POST /api/auth/refresh` - Refresh access token
- `POST /api/auth/logout` - Logout user
- `GET /api/auth/me` - Get current user profile
- `PUT /api/auth/me` - Update user profile

### Candidates
- `GET /api/candidates` - List candidates (with filters)
- `GET /api/candidates/:id` - Get candidate details
- `POST /api/candidates` - Create candidate
- `PUT /api/candidates/:id` - Update candidate
- `DELETE /api/candidates/:id` - Delete candidate
- `PATCH /api/candidates/:id/stage` - Update candidate stage
- `GET /api/candidates/:id/activities` - Get candidate activities
- `POST /api/candidates/:id/notes` - Add note to candidate

### Jobs
- `GET /api/jobs` - List jobs (with filters)
- `GET /api/jobs/:id` - Get job details
- `POST /api/jobs` - Create job
- `PUT /api/jobs/:id` - Update job
- `DELETE /api/jobs/:id` - Delete job
- `POST /api/jobs/:id/publish` - Publish job
- `POST /api/jobs/:id/unpublish` - Unpublish job

## 🔐 Authentication

All protected endpoints require a JWT token in the Authorization header:

```
Authorization: Bearer <your-jwt-token>
```

### Token Flow:
1. Login/Register → Receive `accessToken` and `refreshToken`
2. Use `accessToken` for API requests (expires in 15 minutes)
3. When `accessToken` expires, use `refreshToken` to get new tokens
4. `refreshToken` expires in 7 days

## 🛡️ Permissions

The backend implements Role-Based Access Control (RBAC):

### Roles:
- **SUPER_ADMIN**: Full system access
- **ADMIN**: Full consultancy access
- **RECRUITER**: Core recruiting features
- **TEAM_MEMBER**: Limited recruiting access
- **VIEWER**: Read-only access
- **CLIENT**: Client portal only

### Permission Middleware:
```typescript
router.get('/candidates', 
  authenticate, 
  hasPermission(['CANDIDATE_VIEW']), 
  getCandidates
);
```

## 🗄️ Database

### Prisma Commands:

```bash
# Generate Prisma Client
npm run prisma:generate

# Create migration
npm run prisma:migrate

# Open Prisma Studio (GUI)
npm run prisma:studio

# Reset database (WARNING: deletes all data)
npx prisma migrate reset
```

### Database Models:
- User, Consultancy, RefreshToken
- Candidate, Skill, Experience, Education, Certification, Language
- Document, Note, Activity
- Job, Application
- Shortlist, ClientFeedback
- Campaign, CampaignRecipient
- AICall
- Interview
- Message
- CreditBalance, CreditTransaction

## 🚢 Deployment

### Build for production:
```bash
npm run build
npm start
```

### Environment Variables for Production:
- Set strong `JWT_SECRET` and `JWT_REFRESH_SECRET`
- Update `DATABASE_URL` to production database
- Set `NODE_ENV=production`
- Configure `CORS_ORIGIN` to your frontend URL

### Docker:
```bash
docker-compose up -d
```

## 🧪 Testing

```bash
# Run tests (when implemented)
npm test
```

## 📝 Development Notes

### Adding New Routes:
1. Create controller in `src/controllers/`
2. Create route file in `src/routes/`
3. Import and use in `src/server.ts`
4. Add permission checks with `hasPermission()`

### Adding New Database Models:
1. Update `prisma/schema.prisma`
2. Run `npm run prisma:migrate`
3. Prisma Client auto-updates

### Error Handling:
All errors are caught by the global error handler in `src/middleware/errorHandler.ts`

## 🔧 Extending the Backend

This backend provides core functionality for:
- Authentication & RBAC
- Candidate Management
- Job Management

**To add remaining features (Phases 7-15):**
1. Create new route files (e.g., `campaign.routes.ts`)
2. Create controllers (e.g., `campaign.controller.ts`)
3. Add routes to `server.ts`
4. Update Prisma schema if needed

The database schema already includes models for all 15 phases!

## 📚 Additional Resources

- [Prisma Documentation](https://www.prisma.io/docs)
- [Express.js Guide](https://expressjs.com/)
- [JWT Best Practices](https://jwt.io/introduction)

## 🤝 Contributing

1. Create feature branch
2. Make changes
3. Test thoroughly
4. Submit pull request

## 📄 License

Proprietary - All rights reserved

---

**Backend Status:** ✅ Core functionality complete and ready for extension!

**Next Steps:**
1. Set up PostgreSQL database
2. Run migrations
3. Test API endpoints
4. Connect frontend
5. Add remaining phase endpoints as needed


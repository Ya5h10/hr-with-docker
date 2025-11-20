# Scoutly Frontend

A modern recruitment platform built with React, TypeScript, and Tailwind CSS.

## 🚀 Tech Stack

- **Framework:** React 18 + TypeScript
- **Build Tool:** Vite
- **Styling:** Tailwind CSS
- **State Management:** Zustand
- **Data Fetching:** TanStack Query (React Query)
- **Routing:** React Router v6
- **HTTP Client:** Axios
- **Form Handling:** React Hook Form + Zod
- **UI Components:** Shadcn/ui (coming soon)
- **Icons:** Lucide React
- **Charts:** Recharts
- **Animations:** Framer Motion
- **Date Utilities:** date-fns

## 📦 Project Structure

```
src/
├── components/
│   ├── layout/         # Layout components (Header, Sidebar, etc.)
│   ├── shared/         # Shared/reusable components
│   └── ui/             # UI primitives (buttons, inputs, etc.)
├── pages/              # Page components
├── stores/             # Zustand state stores
├── services/           # API services
├── hooks/              # Custom React hooks
├── lib/                # Utility functions and configs
├── types/              # TypeScript type definitions
└── utils/              # Helper utilities
```

## 🛠️ Getting Started

### Prerequisites

- Node.js 18+ 
- npm or yarn

### Installation

```bash
# Install dependencies
npm install

# Copy environment variables
cp .env.example .env
# Edit .env with your configuration

# Start development server
npm run dev
```

The app will be available at `http://localhost:5173`

### Available Scripts

**Development:**
- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

**Deployment:**
- `npm run deploy:vercel` - Deploy to Vercel
- `npm run deploy:netlify` - Deploy to Netlify
- `npm run deploy:docker` - Build and run Docker container
- `npm run deploy:aws` - Deploy to AWS S3 + CloudFront
- `npm run test:build` - Test production build locally

## 🔑 Environment Variables

Create a `.env` file based on `.env.example`:

```env
VITE_API_URL=https://api.yourdomain.com
VITE_APP_NAME=Scoutly
VITE_APP_URL=https://app.yourdomain.com
VITE_ENABLE_ANALYTICS=true
VITE_ENABLE_AI_FEATURES=true
```

**Required:**
- `VITE_API_URL` - Backend API base URL

**Optional:**
- `VITE_APP_NAME` - Application name
- `VITE_APP_URL` - Frontend URL
- `VITE_ENABLE_ANALYTICS` - Enable analytics features
- `VITE_ENABLE_AI_FEATURES` - Enable AI features

## 🎨 Features

### ✅ Completed Features

- [x] **Phase 1:** Foundation (Auth, RBAC, Layout)
- [x] **Phase 2:** Candidate Profiles (Advanced visualizations, scoring)
- [x] **Phase 3:** Hiring Funnel (Kanban + Table views, drag & drop)
- [x] **Phase 4:** Profile Enhancements (Timeline, documents, notes)
- [x] **Phase 5:** Analytics Dashboard (KPIs, charts, exports)
- [x] **Phase 6:** Job Management (CRUD, publishing, applicants)
- [x] **Phase 7:** Client Portal (Dashboard, shortlist, feedback)
- [x] **Phase 8:** Outbound Campaigns (Email/SMS, sequences, tracking)
- [x] **Phase 9:** AI Calls (Voice calling, transcription, sentiment)
- [x] **Phase 10:** Interview Scheduling (Calendar, automation, conflicts)
- [x] **Phase 11:** Communications Center (Unified inbox, threading)
- [x] **Phase 12:** Credit System (Packages, billing, subscriptions)
- [x] **Phase 13:** Advanced Search (AI-powered, filters, saved searches)
- [x] **Phase 14:** Reports & Export (Custom reports, dashboards)
- [x] **Phase 15:** Integrations Hub (ATS, job boards, webhooks)

**All 15 phases complete!** See [PROJECT_COMPLETE.md](./PROJECT_COMPLETE.md) for details.

## 👥 User Roles

1. **SUPER_ADMIN** - Full system access
2. **ADMIN** - Consultancy admin
3. **RECRUITER** - Full recruitment features
4. **TEAM_MEMBER** - Limited recruitment access
5. **VIEWER** - Read-only access
6. **CLIENT** - Client portal access only

## 🔒 Security

- JWT token-based authentication
- Automatic token refresh
- Protected routes
- Role-based permissions
- XSS protection
- CSRF tokens

## 📱 Responsive Design

- Mobile-first approach
- Breakpoints: 640px (mobile), 1024px (tablet), 1280px+ (desktop)
- Touch-friendly UI
- Adaptive layouts

## 🎨 Design System

- Color palette: Primary (Indigo), Success (Green), Warning (Orange), Danger (Red)
- Typography: Inter font family
- Dark mode support
- Consistent spacing and shadows
- Accessible components (WCAG AA)

## 🚢 Deployment

### Quick Deploy (Choose One)

**Vercel (Recommended):**
```bash
npm run deploy:vercel
```

**Netlify:**
```bash
npm run deploy:netlify
```

**Docker:**
```bash
npm run deploy:docker
```

**AWS S3 + CloudFront:**
```bash
npm run deploy:aws
```

### Test Before Deploying
```bash
npm run test:build
```

### Documentation
- 📖 [Quick Deployment Guide](./QUICK_DEPLOY.md) - Get started in 5 minutes
- 📚 [Full Deployment Guide](./DEPLOYMENT_GUIDE.md) - Complete deployment options

### Deployment Files Included
- `vercel.json` - Vercel configuration
- `netlify.toml` - Netlify configuration
- `Dockerfile` - Docker containerization
- `docker-compose.yml` - Docker Compose setup
- `nginx.conf` - Nginx configuration for Docker
- `.github/workflows/` - CI/CD pipelines

## 📄 License

Proprietary - All rights reserved

## 🤝 Contributing

This is a private project. Contact the team for contribution guidelines.

---

Built with ❤️ by the Scoutly Team

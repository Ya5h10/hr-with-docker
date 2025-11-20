# Quick Deployment Guide

## 🚀 Fastest Deployment Options

### Option 1: Vercel (Recommended - 5 minutes)

**Why Vercel?**
- Zero configuration needed
- Automatic HTTPS
- Global CDN
- Instant deployments
- Free tier available

**Steps:**
```bash
# 1. Install Vercel CLI
npm install -g vercel

# 2. Login to Vercel
vercel login

# 3. Deploy (from project root)
npm run deploy:vercel
```

**Or use the web interface:**
1. Go to [vercel.com](https://vercel.com)
2. Click "Import Project"
3. Connect your GitHub repo
4. Click "Deploy"

✅ **Done!** Your app is live in ~2 minutes.

---

### Option 2: Netlify (5 minutes)

**Steps:**
```bash
# 1. Install Netlify CLI
npm install -g netlify-cli

# 2. Login to Netlify
netlify login

# 3. Deploy
npm run deploy:netlify
```

**Or drag & drop:**
1. Run `npm run build`
2. Go to [app.netlify.com/drop](https://app.netlify.com/drop)
3. Drag the `dist` folder

✅ **Done!** Your app is live.

---

### Option 3: Docker (10 minutes)

**Requirements:** Docker installed

**Steps:**
```bash
# Build and run
npm run deploy:docker

# Your app is now running at http://localhost
```

**Or use docker-compose:**
```bash
docker-compose up -d
```

---

## 📋 Pre-Deployment Checklist

Before deploying, make sure:

- [ ] Backend API is deployed and accessible
- [ ] You have the API URL ready
- [ ] You've tested the build locally: `npm run test:build`
- [ ] Environment variables are prepared

---

## 🔧 Environment Variables

You'll need to set these in your deployment platform:

```env
VITE_API_URL=https://api.yourdomain.com
VITE_APP_NAME=Scoutly
VITE_APP_URL=https://app.yourdomain.com
```

### Where to add them:

**Vercel:**
- Dashboard → Settings → Environment Variables

**Netlify:**
- Site settings → Environment variables

**Docker:**
- Add to `docker-compose.yml` or use `.env` file

---

## 🧪 Test Before Deploying

```bash
# Test the production build locally
npm run test:build

# This will:
# 1. Build the app
# 2. Show build size
# 3. Start a preview server
```

---

## 🆘 Troubleshooting

### Build fails
```bash
# Clear cache and rebuild
rm -rf node_modules dist
npm install
npm run build
```

### "404 on page refresh"
- Make sure rewrites are configured (already done in `vercel.json` and `netlify.toml`)

### API calls fail
- Check `VITE_API_URL` is set correctly
- Verify CORS is enabled on your backend

---

## 📚 Need More Details?

See the full [DEPLOYMENT_GUIDE.md](./DEPLOYMENT_GUIDE.md) for:
- AWS S3 + CloudFront setup
- Custom domain configuration
- CI/CD pipelines
- Performance optimization
- Security best practices

---

## 🎯 Recommended Workflow

1. **Development:** `npm run dev`
2. **Test Build:** `npm run test:build`
3. **Deploy:** `npm run deploy:vercel` (or your chosen platform)
4. **Verify:** Visit your deployed URL and test

---

## 💡 Pro Tips

- Use **Vercel** for the fastest setup with zero config
- Use **Docker** if you need full control or multi-cloud
- Use **AWS** for enterprise-grade deployments
- Always test with `npm run test:build` before deploying

---

**Happy Deploying! 🎉**


# Deployment Guide for Intelligent Random Quote Generator

## Netlify Deployment

### Prerequisites
- Netlify account (free tier is sufficient)
- Git repository (GitHub, GitLab, or Bitbucket)
- Production build configured

### Quick Deploy Steps

1. **Connect Repository to Netlify**
   - Go to [Netlify](https://app.netlify.com)
   - Click "New site from Git"
   - Choose your Git provider
   - Select the repository

2. **Build Settings**
   - Build command: `npm run build:prod`
   - Publish directory: `dist`
   - Node version: `18`

3. **Environment Variables**
   - `VITE_API_BASE_URL`: `https://api.quotable.io`
   - `VITE_API_TIMEOUT`: `5000`
   - `VITE_APP_NAME`: `Intelligent Random Quote Generator`
   - `VITE_APP_VERSION`: `1.0.0`
   - `VITE_BUILD_MODE`: `production`
   - `VITE_APP_ENV`: `production`

### Custom Domain Setup

1. **Purchase Domain** (optional)
   - Buy domain from any registrar
   - Go to Netlify > Site settings > Domain management

2. **Add Custom Domain**
   - Click "Add custom domain"
   - Enter your domain name
   - Follow DNS instructions

3. **DNS Configuration**
   - Point A-records to Netlify's load balancer:
     - `104.198.14.52`
     - `52.216.14.222`
   - Or use CNAME: `your-domain.com -> your-site.netlify.app`

### SSL Certificate

- Automatic SSL provided by Netlify
- Certificate auto-renewal
- HTTPS redirects enabled by default

### Redirect Rules

The `netlify.toml` file includes:
- SPA routing redirect (`/*` to `/index.html`)
- Security headers
- Cache control headers

### Deploy Commands

```bash
# Build for production
npm run build:prod

# Deploy to Netlify (requires netlify-cli)
npm install -g netlify-cli
netlify deploy --prod --dir=dist
```

### Continuous Deployment

Netlify automatically:
- Triggers builds on git push
- Deploys to production on main branch
- Creates deploy previews for pull requests

### Monitoring

- Build logs available in Netlify dashboard
- Form submissions (if any) tracked
- Analytics available in paid plans

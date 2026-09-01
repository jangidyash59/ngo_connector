# Vercel Deployment Guide

## Quick Fix for Current Error

The build is failing because React is encountering errors during compilation. Here's how to fix it:

### 1. Configure Environment Variables in Vercel Dashboard

Go to your Vercel project settings and add these environment variables:

**Production Environment Variables:**
```
REACT_APP_API_URL=https://ngo-connect-api.onrender.com/api
REACT_APP_SOCKET_URL=https://ngo-connect-api.onrender.com
CI=false
GENERATE_SOURCEMAP=false
```

### 2. Project Settings in Vercel

- **Root Directory**: `frontend`
- **Framework Preset**: Create React App
- **Build Command**: `npm run build`
- **Output Directory**: `build`
- **Install Command**: `npm install --legacy-peer-deps`
- **Node Version**: 18.x

### 3. Deploy from Root or Frontend?

You have two options:

#### Option A: Deploy from root directory (Recommended)
- Set root directory in Vercel to: `frontend`
- The root `vercel.json` will handle the configuration
- This is cleaner for monorepo setups

#### Option B: Deploy frontend directly
- Point Vercel to the `frontend` folder
- Use the `frontend/vercel.json` configuration

## Common Issues and Solutions

### Issue 1: Build Warnings as Errors
**Solution**: Set `CI=false` in environment variables (already configured)

### Issue 2: Missing Environment Variables
**Solution**: All REACT_APP_* variables must be set in Vercel dashboard at build time

### Issue 3: Memory Issues
**Solution**: 
- Disable source maps: `GENERATE_SOURCEMAP=false`
- Use `npm install --legacy-peer-deps` to reduce dependency conflicts

### Issue 4: Routing Issues (404 on refresh)
**Solution**: The `vercel.json` includes rewrites to handle client-side routing

## Deployment Steps

1. **Push to GitHub**
   ```bash
   git add .
   git commit -m "Fix Vercel deployment configuration"
   git push origin main
   ```

2. **Configure Vercel**
   - Go to https://vercel.com/dashboard
   - Select your project
   - Go to Settings → Environment Variables
   - Add all required variables (see section 1 above)

3. **Redeploy**
   - Go to Deployments tab
   - Click "Redeploy" on the latest deployment
   - OR push a new commit to trigger auto-deployment

## Verifying the Build Locally

Test the production build locally before deploying:

```bash
cd frontend
npm run build
npx serve -s build
```

Visit http://localhost:3000 to verify the build works.

## Troubleshooting

### If build still fails:

1. **Check the build logs** for specific errors (component imports, syntax errors, etc.)

2. **Test locally** with production settings:
   ```bash
   cd frontend
   CI=false GENERATE_SOURCEMAP=false npm run build
   ```

3. **Check for:**
   - Unused imports
   - Console.log statements (not errors, but warnings)
   - Missing files or incorrect imports
   - TypeScript errors (if using TS)

4. **Common fixes:**
   - Remove unused variables: `// eslint-disable-next-line no-unused-vars`
   - Or clean up the code properly

## Performance Optimization

The current configuration includes:
- ✅ Disabled CI warnings-as-errors
- ✅ Disabled source maps (faster builds)
- ✅ Legacy peer deps for compatibility
- ✅ SPA routing configured
- ✅ Static asset caching

## Next Steps After Successful Deploy

1. Update backend CORS to allow your Vercel domain
2. Test all features on production
3. Set up custom domain (optional)
4. Configure preview deployments for PRs

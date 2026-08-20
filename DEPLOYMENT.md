# NGO Connect - Deployment Guide

Complete guide for deploying NGO Connect to production.

## Prerequisites

- GitHub account with repository access
- Production servers/hosting accounts (Heroku, Vercel, or similar)
- MongoDB Atlas account or production database
- Email service (for password resets, notifications)

## Production Checklist

- [ ] Update environment variables for production
- [ ] Set strong JWT_SECRET
- [ ] Configure CORS for production domain
- [ ] Set up MongoDB backups
- [ ] Configure email service
- [ ] Set up monitoring and error tracking
- [ ] Run security audit
- [ ] Test all workflows
- [ ] Set up logging
- [ ] Configure SSL/HTTPS
- [ ] Set up CDN for static assets
- [ ] Configure rate limiting

## Backend Deployment

### Option 1: Deploy to Render

1. **Create Render Account**
   - Go to render.com
   - Sign up with GitHub

2. **Create Web Service**
   - New → Web Service
   - Connect GitHub repository
   - Select backend folder
   - Choose Node runtime

3. **Configure Environment**
   - Set environment variables:
     ```
     PORT=10000
     NODE_ENV=production
     MONGODB_URI=<production_mongodb_uri>
     JWT_SECRET=<strong_random_secret>
     JWT_EXPIRE=30d
     FRONTEND_URL=https://yourdomain.com
     GROQ_API_KEY=<your_groq_key>
     PHOTON_API_URL=https://photon.komoot.io
     ```

4. **Set Build & Start Commands**
   - Build: `npm install`
   - Start: `npm start`

5. **Deploy**
   - Click Deploy
   - Monitor build logs

### Option 2: Deploy to Heroku

1. **Install Heroku CLI**
   ```bash
   npm install -g heroku
   ```

2. **Login to Heroku**
   ```bash
   heroku login
   ```

3. **Create App**
   ```bash
   heroku create ngo-connect-api
   cd backend
   ```

4. **Add MongoDB**
   ```bash
   heroku addons:create mongolab:sandbox
   ```

5. **Set Environment Variables**
   ```bash
   heroku config:set JWT_SECRET=<strong_random_secret>
   heroku config:set GROQ_API_KEY=<your_groq_key>
   heroku config:set FRONTEND_URL=https://yourdomain.com
   ```

6. **Deploy**
   ```bash
   git push heroku main
   ```

### Option 3: Deploy to Docker

1. **Create Dockerfile**
   ```dockerfile
   FROM node:18-alpine
   
   WORKDIR /app
   
   COPY package*.json ./
   RUN npm install --production
   
   COPY . .
   
   EXPOSE 5000
   
   CMD ["npm", "start"]
   ```

2. **Build & Push**
   ```bash
   docker build -t ngo-connect-api .
   docker tag ngo-connect-api:latest your-registry/ngo-connect-api:latest
   docker push your-registry/ngo-connect-api:latest
   ```

3. **Deploy to Cloud Run (Google Cloud)**
   ```bash
   gcloud run deploy ngo-connect-api \
     --image your-registry/ngo-connect-api:latest \
     --platform managed \
     --region us-central1
   ```

## Frontend Deployment

### Option 1: Deploy to Vercel

1. **Connect Repository**
   - Go to vercel.com
   - Click "New Project"
   - Import GitHub repository

2. **Configure Build**
   - Root directory: `frontend`
   - Build command: `npm run build`
   - Output directory: `build`

3. **Set Environment Variables**
   - REACT_APP_API_URL: `https://api.yourdomain.com/api`
   - REACT_APP_SOCKET_URL: `https://api.yourdomain.com`

4. **Deploy**
   - Click Deploy
   - Production URL generated automatically

### Option 2: Deploy to Netlify

1. **Connect Repository**
   - Go to netlify.com
   - Click "New site from Git"
   - Select GitHub repository

2. **Configure Build**
   - Build command: `cd frontend && npm run build`
   - Publish directory: `frontend/build`

3. **Set Environment Variables**
   - Add in Build & deploy → Environment
   - REACT_APP_API_URL: `https://api.yourdomain.com/api`

4. **Deploy**
   - Click Deploy

### Option 3: Deploy to AWS S3 + CloudFront

1. **Build Frontend**
   ```bash
   cd frontend
   npm run build
   ```

2. **Create S3 Bucket**
   ```bash
   aws s3 mb s3://ngo-connect-frontend
   ```

3. **Upload Build**
   ```bash
   aws s3 sync build/ s3://ngo-connect-frontend --delete
   ```

4. **Configure CloudFront**
   - Create distribution with S3 bucket as origin
   - Set default root object to index.html

5. **Set Domain**
   - Point domain to CloudFront distribution

## Database Setup (MongoDB Atlas)

1. **Create Cluster**
   - Go to mongodb.com/cloud/atlas
   - Create account
   - Create new cluster
   - Choose region close to your servers

2. **Create Database User**
   - Database → Database Users
   - Create user with strong password

3. **Get Connection String**
   - Cluster → Connect
   - Copy connection string
   - Format: `mongodb+srv://username:password@cluster.mongodb.net/ngo_connector`

4. **Configure IP Whitelist**
   - Allow access from your server IPs
   - Or allow all IPs (0.0.0.0/0) for development

5. **Backup Strategy**
   - Enable automated backups
   - Set backup schedule (daily)
   - Test restore procedure

## Domain & SSL Setup

1. **Purchase Domain**
   - Buy domain from registrar (GoDaddy, Namecheap, etc.)

2. **Point Domain**
   - Backend: Point to your API server
   - Frontend: Point to Vercel/Netlify custom domain

3. **Configure SSL**
   - Vercel/Netlify: Automatic SSL
   - Custom server: Use Let's Encrypt
     ```bash
     sudo certbot certonly --standalone -d api.yourdomain.com
     ```

4. **Update CORS**
   - Backend .env: `FRONTEND_URL=https://yourdomain.com`

## Environment Variables for Production

### Backend
```env
PORT=5000
NODE_ENV=production
MONGODB_URI=mongodb+srv://user:pass@cluster.mongodb.net/ngo_connector
JWT_SECRET=generate_strong_random_secret_here
JWT_EXPIRE=30d
GROQ_API_KEY=your_groq_api_key
PHOTON_API_URL=https://photon.komoot.io
FRONTEND_URL=https://yourdomain.com
LOG_LEVEL=info
SENTRY_DSN=your_sentry_dsn_for_error_tracking
```

### Frontend
```env
REACT_APP_API_URL=https://api.yourdomain.com/api
REACT_APP_SOCKET_URL=https://api.yourdomain.com
REACT_APP_ENVIRONMENT=production
```

## Monitoring & Maintenance

### Error Tracking
```bash
# Install Sentry
npm install @sentry/node @sentry/tracing

# Add to server.js
import * as Sentry from "@sentry/node";
Sentry.init({ dsn: process.env.SENTRY_DSN });
```

### Logging
```bash
# Install Winston
npm install winston

# Create logger instance for monitoring
```

### Health Checks
```bash
# Add to monitoring service
curl https://api.yourdomain.com/health
```

### Database Backups
- Set automatic daily backups on MongoDB Atlas
- Test restore procedure monthly
- Keep backups for at least 30 days

## Scaling Strategy

### Horizontal Scaling
- Use load balancer (Nginx, HAProxy)
- Run multiple backend instances
- Use connection pooling for database

### Vertical Scaling
- Increase server CPU/RAM
- Optimize database indexes
- Enable caching (Redis)

### CDN Configuration
- Cache static assets (images, CSS, JS)
- Compress assets (gzip, brotli)
- Serve from edge locations

## Performance Optimization

### Backend
```javascript
// Enable compression
app.use(compression());

// Set security headers
app.use(helmet());

// Rate limiting
app.use(rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100
}));
```

### Frontend
- Code splitting: `React.lazy()`
- Image optimization
- Tree shaking with webpack
- Minification and compression

### Database
- Add indexes to frequently queried fields
- Use aggregation pipeline for complex queries
- Monitor slow queries

## Continuous Deployment

### GitHub Actions Example
```yaml
name: Deploy

on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - name: Deploy to production
        run: |
          # Add deployment steps
```

## Post-Deployment Verification

1. **Test All Endpoints**
   ```bash
   # Use Postman or curl
   curl -X GET https://api.yourdomain.com/health
   ```

2. **Check Frontend**
   - Load https://yourdomain.com
   - Test login flow
   - Test core features

3. **Monitor Logs**
   - Check backend logs for errors
   - Monitor API response times
   - Track error rates

4. **Load Testing**
   ```bash
   # Using Apache Bench
   ab -n 1000 -c 10 https://api.yourdomain.com/health
   ```

5. **Security Scan**
   - Run security audit
   - Check SSL certificate validity
   - Verify firewall rules

## Rollback Procedure

1. **Quick Rollback**
   ```bash
   # Git rollback
   git revert HEAD
   git push
   ```

2. **Database Rollback**
   - Restore from backup
   - Test data integrity

3. **Environment Revert**
   - Restore previous .env
   - Clear caches
   - Restart services

## Troubleshooting

### API Not Responding
1. Check server status
2. Check logs for errors
3. Verify database connection
4. Verify firewall rules

### High Response Times
1. Check database query performance
2. Monitor server CPU/memory
3. Check network connectivity
4. Review logs for slow requests

### Database Issues
1. Check connection limit
2. Monitor database CPU/memory
3. Check for locked collections
4. Review slow query logs

### Static Asset Issues
1. Check CDN configuration
2. Verify CORS headers
3. Clear browser cache
4. Check file permissions

## Cost Optimization

- Use free tier services during development
- Auto-scale based on demand
- Use spot instances for non-critical workloads
- Optimize database queries
- Compress and cache assets
- Use CDN for static files

## Security in Production

- Keep dependencies updated
- Use environment variables for secrets
- Enable HTTPS/SSL
- Implement rate limiting
- Add API authentication
- Regular security audits
- Enable CORS only for allowed domains
- Use helmet.js for security headers
- Implement CSRF protection
- Regular backups with encryption

---

**Last Updated:** August 2026
**Version:** 1.0.0

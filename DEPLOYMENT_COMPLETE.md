# 🚀 NGO Connect - Production Deployment Guide

## ✅ Deployment Status

### Frontend (Vercel)
- **URL**: https://ngo-connector.vercel.app/
- **Status**: ✅ Deployed
- **Auto-Deploy**: Enabled (triggers on GitHub push)

### Backend (Render)
- **URL**: https://ngo-connect-api.onrender.com
- **Status**: ✅ Running
- **Database**: MongoDB Atlas (connected)

---

## 🔧 CRITICAL: Complete These Steps

### Step 1: Update Render Backend Environment Variables

You need to add the frontend URL to Render so CORS works properly:

1. Go to: https://dashboard.render.com
2. Find your service: **ngo-connect-api**
3. Click **Environment** tab
4. Add/Update this variable:
   ```
   FRONTEND_URL=https://ngo-connector.vercel.app
   ```
5. Click **Save Changes** (this will redeploy the backend automatically)

### Step 2: Wait for Vercel to Rebuild

Vercel should automatically rebuild with the new `.env.production` file. Check:
- Go to: https://vercel.com/dashboard
- Find project: **ngo-connector**
- Wait for latest deployment to complete (2-3 minutes)

### Step 3: Test the Application

Once both deployments complete, test these features:

1. **Registration**:
   - Go to https://ngo-connector.vercel.app/
   - Click "Register"
   - Create both NGO and Volunteer accounts

2. **Login**:
   - Test login with created accounts
   - Verify JWT token storage

3. **NGO Features**:
   - Create a need
   - Upload documents
   - View analytics dashboard
   - Check notifications

4. **Volunteer Features**:
   - Browse needs
   - Apply to needs
   - Track tasks
   - View dashboard

5. **Real-time Features**:
   - Test notifications (Socket.IO)
   - Verify instant updates

---

## 🐛 Known Issues & Fixes

### Issue 1: CORS Errors
**Symptom**: "Access to fetch at ... from origin ... has been blocked by CORS policy"

**Fix**: Make sure you completed Step 1 above (add FRONTEND_URL to Render)

### Issue 2: API Connection Failed
**Symptom**: "Network Error" or "Failed to fetch"

**Fix**: 
- Check if backend is sleeping on Render (free tier spins down after 15 min inactivity)
- Visit https://ngo-connect-api.onrender.com/ to wake it up
- Wait 30-60 seconds for backend to start

### Issue 3: Login Not Working
**Symptom**: Can't login after registration

**Fix**: 
- Clear browser cache and cookies
- Try incognito/private browsing
- Check browser console for errors

### Issue 4: Real-time Notifications Not Working
**Symptom**: No notifications appearing

**Fix**:
- Check that FRONTEND_URL is set correctly on Render
- Verify Socket.IO connection in browser Network tab
- Ensure you're logged in properly

---

## 📊 Monitoring

### Backend Health Check
```bash
curl https://ngo-connect-api.onrender.com/health
```

Expected response:
```json
{
  "success": true,
  "message": "Server is running",
  "timestamp": "2026-08-21T..."
}
```

### Check API Endpoints
```bash
# Test registration
curl -X POST https://ngo-connect-api.onrender.com/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"Test123!","userType":"volunteer","name":"Test User"}'

# Test login
curl -X POST https://ngo-connect-api.onrender.com/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"Test123!"}'
```

---

## 🔐 Security Checklist

⚠️ **IMPORTANT**: Before going live, update these in Render:

1. **JWT_SECRET**: 
   ```
   JWT_SECRET=your_secure_random_string_here_use_crypto_random
   ```
   Generate: `node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"`

2. **NODE_ENV**:
   ```
   NODE_ENV=production
   ```

3. **AI API Keys** (if using AI features):
   ```
   GROQ_API_KEY=your_actual_groq_key
   OPENAI_API_KEY=your_actual_openai_key
   ```

---

## 📝 Environment Variables Reference

### Render Backend (Required)
```env
PORT=5000
NODE_ENV=production
MONGODB_URI=mongodb+srv://jangidyash1259_db_user:ii052J1zcEX0Mc3E@cluster0.wtldbcu.mongodb.net/ngo_connect?retryWrites=true&w=majority&appName=Cluster0
JWT_SECRET=your_secure_jwt_secret
JWT_EXPIRE=30d
FRONTEND_URL=https://ngo-connector.vercel.app
PHOTON_API_URL=https://photon.komoot.io
MAX_FILE_SIZE=10485760
```

### Vercel Frontend (Automatic)
The `.env.production` file is automatically used:
```env
REACT_APP_API_URL=https://ngo-connect-api.onrender.com/api
REACT_APP_SOCKET_URL=https://ngo-connect-api.onrender.com
```

---

## 🔄 Deployment Workflow

### Making Changes

1. **Update code locally**:
   ```bash
   cd /home/jangidworld/Desktop/ngo_connector
   # Make your changes
   ```

2. **Test locally**:
   ```bash
   # Terminal 1: Backend
   cd backend
   npm run dev
   
   # Terminal 2: Frontend
   cd frontend
   npm start
   ```

3. **Commit and push**:
   ```bash
   git add .
   git commit -m "Description of changes"
   git push origin main
   ```

4. **Auto-deployment**:
   - Vercel: Rebuilds automatically (2-3 min)
   - Render: Rebuilds automatically (3-5 min)

---

## 🎯 Next Steps

1. ✅ Complete Step 1 above (add FRONTEND_URL to Render)
2. ✅ Wait for deployments to complete
3. ✅ Test all features end-to-end
4. ⚠️ Update security credentials (JWT_SECRET)
5. 📱 Share the live app: https://ngo-connector.vercel.app/
6. 🐛 Monitor for errors and fix as needed

---

## 📞 Support

### Check Logs

**Render Backend Logs**:
1. Go to https://dashboard.render.com
2. Click on your service
3. Click "Logs" tab

**Vercel Frontend Logs**:
1. Go to https://vercel.com/dashboard
2. Click on your project
3. Click on latest deployment
4. View "Build Logs" and "Function Logs"

### Common Commands

```bash
# Check if backend is responding
curl https://ngo-connect-api.onrender.com/

# Test frontend build locally
cd frontend
npm run build
npx serve -s build

# Test backend locally
cd backend
npm run dev
```

---

## 🎉 Congratulations!

Your NGO Connect platform is now deployed to production!

- **Frontend**: https://ngo-connector.vercel.app/
- **Backend**: https://ngo-connect-api.onrender.com
- **GitHub**: https://github.com/jangidyash59/ngo_connector

Remember to complete the CORS configuration (Step 1) for everything to work properly!

# 🚀 Quick Deployment Guide for NGO Connect

Follow these steps to deploy your application to production.

## ✅ Prerequisites Checklist

- [x] MongoDB Atlas configured and connected
- [x] GitHub repository: https://github.com/jangidyash59/ngo_connector
- [ ] Render account (free)
- [ ] Vercel account (free)

---

## 📦 Part 1: Deploy Backend to Render

### Step 1: Push Code to GitHub

```bash
cd /home/jangidworld/Desktop/ngo_connector
git add .
git commit -m "Prepare for production deployment"
git push origin main
```

### Step 2: Deploy on Render

1. **Go to Render**: https://render.com
2. **Sign up** with GitHub account
3. Click **"New +"** → **"Web Service"**
4. **Connect your repository**: `jangidyash59/ngo_connector`
5. **Configure the service**:
   ```
   Name: ngo-connect-api
   Region: Oregon (or closest to you)
   Branch: main
   Root Directory: backend
   Runtime: Node
   Build Command: npm install
   Start Command: npm start
   ```

6. **Add Environment Variables** (click "Advanced" → "Add Environment Variable"):
   ```
   NODE_ENV=production
   PORT=10000
   MONGODB_URI=mongodb+srv://jangidyash1259_db_user:ii052J1zcEX0Mc3E@cluster0.wtldbcu.mongodb.net/ngo_connect?retryWrites=true&w=majority&appName=Cluster0
   JWT_SECRET=ngo_connect_production_secret_key_2026_change_this
   JWT_EXPIRE=30d
   GROQ_API_KEY=your_groq_api_key_here
   PHOTON_API_URL=https://photon.komoot.io
   FRONTEND_URL=https://your-app-name.vercel.app
   ```

7. **Click "Create Web Service"**
8. **Wait 2-3 minutes** for deployment
9. **Copy your backend URL**: `https://ngo-connect-api.onrender.com`

---

## 🌐 Part 2: Deploy Frontend to Vercel

### Step 1: Deploy on Vercel

1. **Go to Vercel**: https://vercel.com
2. **Sign up** with GitHub account
3. Click **"Add New Project"**
4. **Import your repository**: `jangidyash59/ngo_connector`
5. **Configure the project**:
   ```
   Framework Preset: Create React App
   Root Directory: frontend
   Build Command: npm run build
   Output Directory: build
   Install Command: npm install
   ```

6. **Add Environment Variables**:
   ```
   REACT_APP_API_URL=https://ngo-connect-api.onrender.com/api
   REACT_APP_SOCKET_URL=https://ngo-connect-api.onrender.com
   ```

7. **Click "Deploy"**
8. **Wait 2-3 minutes** for deployment
9. **Copy your frontend URL**: `https://ngo-connect-xyz.vercel.app`

### Step 2: Update Backend FRONTEND_URL

1. Go back to **Render Dashboard**
2. Select your **ngo-connect-api** service
3. Go to **Environment** tab
4. Update **FRONTEND_URL** to your Vercel URL
5. Click **"Save Changes"** (service will redeploy)

---

## 🎯 Part 3: Verify Deployment

### Test Backend:
```bash
curl https://ngo-connect-api.onrender.com/health
```

Expected response:
```json
{"success":true,"message":"Server is running"}
```

### Test Frontend:
Open your Vercel URL in browser: `https://ngo-connect-xyz.vercel.app`

You should see the NGO Connect login page.

---

## 🔐 Part 4: Update MongoDB Atlas Network Access

1. Go to **MongoDB Atlas Dashboard**
2. Click **"Network Access"** (left sidebar)
3. If you restricted IPs, add Render's IP ranges:
   - **Option 1**: Click **"Allow Access from Anywhere"** (0.0.0.0/0) - easiest
   - **Option 2**: Add specific Render IP ranges (see Render docs)

---

## ✅ Deployment Complete!

Your application is now live at:

- **Frontend**: https://ngo-connect-xyz.vercel.app
- **Backend**: https://ngo-connect-api.onrender.com
- **Database**: MongoDB Atlas

---

## 📝 Post-Deployment Tasks

### 1. Test the Application
- Register a new NGO account
- Register a volunteer account
- Create a need
- Apply to needs
- Test all features

### 2. Custom Domain (Optional)
- **Vercel**: Add custom domain in project settings
- **Render**: Add custom domain in service settings

### 3. Set Up Monitoring
- Enable Render metrics
- Check Vercel analytics
- Monitor MongoDB Atlas performance

---

## 🐛 Troubleshooting

### Backend not connecting to database?
- Check MongoDB Atlas Network Access
- Verify MONGODB_URI in Render environment variables
- Check Render logs for errors

### Frontend API calls failing?
- Verify REACT_APP_API_URL in Vercel
- Check CORS settings in backend
- Check Render backend is running

### CORS errors?
- Make sure FRONTEND_URL in Render matches your Vercel URL exactly
- No trailing slash in URLs

---

## 🔄 Future Updates

To update your deployment:

```bash
# Make changes to code
git add .
git commit -m "Update feature"
git push origin main
```

Both Render and Vercel will auto-deploy from your GitHub repository!

---

## 💡 Free Tier Limits

**Render Free Tier:**
- Spins down after 15 minutes of inactivity
- First request may be slow (cold start)
- 750 hours/month free

**Vercel Free Tier:**
- 100 GB bandwidth/month
- Serverless function execution time limits

**MongoDB Atlas Free Tier:**
- 512 MB storage
- Shared cluster

---

## 🎉 Success!

Your NGO Connect platform is now deployed and accessible worldwide!

Share your URL: `https://your-app.vercel.app`

---

**Need Help?** Check the logs:
- Render: Dashboard → Service → Logs
- Vercel: Dashboard → Project → Deployments → View Function Logs
- MongoDB: Atlas → Metrics


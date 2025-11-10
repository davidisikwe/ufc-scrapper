# Testing Guide

## 📊 Testing Data Shape

### Method 1: Local Test Script

Run the test script to see the exact data structure:

```bash
npx ts-node test-data-shape.ts
```

This will show you:

- The structure of each event object
- The complete payload that will be sent to your API
- Example data from actual scraping

### Method 2: Test via API Endpoints (Local)

Start your app locally:

```bash
npm run start:dev
```

Then test the endpoints:

**Get upcoming events:**

```bash
curl http://localhost:3002/scrapper/upcoming
```

**Get completed events:**

```bash
curl http://localhost:3002/scrapper/past
```

### Method 3: Check Lambda Logs (After Deployment)

After Lambda runs, check CloudWatch logs to see the data shape logged before sending.

---

## 🧪 Testing Lambda Function After Deployment

### Step 1: Verify Environment Variables

1. Go to AWS Lambda Console
2. Select your function: `ufc-scraper-service`
3. Go to **Configuration** → **Environment variables**
4. Verify these are set:
   - `BUSINESS_LOGIC_API_URL` = Your Railway/Heroku API URL
   - `API_KEY` = Your JWT key

### Step 2: Test Lambda Manually

1. Go to AWS Lambda Console
2. Select your function
3. Click **Test** tab
4. Click **Create new test event**
5. Event name: `test-scrape`
6. Event JSON: `{}` (empty object is fine)
7. Click **Save**
8. Click **Test** button
9. Wait for execution to complete

### Step 3: Check Execution Results

After testing, you'll see:

**Success Response:**

```json
{
  "statusCode": 200,
  "body": "{\"message\":\"Scrape successful\",\"upcoming\":10}"
}
```

**Error Response:**

```json
{
  "statusCode": 500,
  "body": "{\"message\":\"Scrape failed\",\"error\":\"...\"}"
}
```

### Step 4: Check CloudWatch Logs

1. In Lambda Console, click **Monitor** tab
2. Click **View CloudWatch logs**
3. Click on the latest log stream
4. Look for:
   - `--- Starting Daily UFC Scrape ---`
   - `Scraping upcoming events...`
   - `📊 Data Shape - Upcoming Events:` (shows data structure)
   - `📦 Payload structure:` (shows what will be sent)
   - `Sending X upcoming_events events to API...`
   - `API Response: 200` (if successful)
   - `--- Scrape and Send Successful ---`

### Step 5: Verify Data Received in Your API

Check your business logic API logs (Railway/Heroku):

1. Go to your API service logs
2. Look for incoming POST requests to `/events/sync`
3. Verify the data structure matches what Lambda sent
4. Check if data was saved to database

---

## 📋 Expected Data Structure

### Event Object Structure

Each event in the `data` array has this structure:

```typescript
{
  name: string; // e.g., "UFC 322: Pereira vs. Ankalaev"
  date: string; // e.g., "November 15, 2025"
  location: string; // e.g., "New York, New York, USA"
  eventUrl: string; // e.g., "http://ufcstats.com/event-details/..."
}
```

### Payload Structure

The payload sent to your API:

```typescript
{
  type: string;        // "upcoming_events" or "completed_events"
  data: Event[];       // Array of event objects
}
```

### Example Payload

```json
{
  "type": "upcoming_events",
  "data": [
    {
      "name": "UFC 322: Pereira vs. Ankalaev",
      "date": "November 15, 2025",
      "location": "New York, New York, USA",
      "eventUrl": "http://ufcstats.com/event-details/8944a0f9b2f0ce6d"
    },
    {
      "name": "UFC 323: Another Event",
      "date": "December 01, 2025",
      "location": "Las Vegas, Nevada, USA",
      "eventUrl": "http://ufcstats.com/event-details/abc123def456"
    }
  ]
}
```

---

## 🔍 Troubleshooting

### Issue: Lambda times out

**Solution:**

- Increase Lambda timeout to 15 minutes (900 seconds)
- Check CloudWatch logs for where it's hanging

### Issue: "BUSINESS_LOGIC_API_URL or API_KEY not set"

**Solution:**

- Verify environment variables are set in Lambda Console
- Check spelling: `BUSINESS_LOGIC_API_URL` and `API_KEY` (exact match)

### Issue: API returns 401/403

**Solution:**

- Verify `API_KEY` matches in both Lambda and your API
- Check your API's authentication middleware

### Issue: API returns 404

**Solution:**

- Verify `BUSINESS_LOGIC_API_URL` includes the full path: `/events/sync`
- Check your API endpoint exists and accepts POST requests

### Issue: No data in API logs

**Solution:**

- Check Lambda logs to see if scraping succeeded
- Verify `sendDataToApi` was called
- Check network connectivity from Lambda to your API

---

## ✅ Testing Checklist

Before considering Lambda "working":

- [ ] Lambda function executes without errors
- [ ] CloudWatch logs show successful scraping
- [ ] Data shape is logged correctly
- [ ] API receives POST request
- [ ] API returns 200 status
- [ ] Data is saved to database (if applicable)
- [ ] No errors in API logs

---

## 🎯 Quick Test Commands

**Test locally:**

```bash
# See data shape
npx ts-node test-data-shape.ts

# Test API endpoints
npm run start:dev
curl http://localhost:3002/scrapper/upcoming
```

**Test Lambda:**

1. AWS Console → Lambda → Test
2. Check CloudWatch logs
3. Verify API received data

---

## 📝 Next Steps

After confirming Lambda works:

1. Set up EventBridge schedule (daily trigger)
2. Monitor first few automated runs
3. Set up CloudWatch alarms for failures
4. Verify data is being saved correctly in your database

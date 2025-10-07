# 🤖 AI-Powered Meeting Minutes Extractor

An intelligent Node.js backend service that automatically extracts structured information from meeting notes using Google's Gemini AI. Get summaries, key decisions, and action items in clean JSON format.

## 📋 Features

- ✅ **Multiple Input Formats**: Accepts raw text, JSON, or `.txt` file uploads
- 🧠 **AI-Powered Extraction**: Uses Google Gemini 1.5 Flash for intelligent parsing
- 📊 **Structured Output**: Returns summary, decisions, and action items in JSON
- ⚡ **Built with Next.js 14**: Modern API routes with excellent performance
- 🛡️ **Robust Error Handling**: Handles timeouts, rate limits, and invalid inputs
- 🎯 **Production-Ready**: Includes validation, logging, and comprehensive testing

---

## 🚀 Quick Start

### Prerequisites

- **Node.js** 18.0 or higher
- **npm**
- **Gemini API Key** (free tier available)

### Installation

1. **Clone or download this repository**

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   
   Create a `.env.local` file in the root directory:
   ```bash
   cp .env.local.example .env.local
   ```
   
   Edit `.env.local` and add your Gemini API key:
   ```
   GEMINI_API_KEY=your_actual_api_key_here
   ```
   
   **Get your free API key**: https://aistudio.google.com/app/apikey

4. **Run the development server**
   ```bash
   npm run dev
   ```
   
   Server will start at: **http://localhost:3000**

---

## 🎯 API Usage

### Endpoint

```
POST http://localhost:3000/api/process-meeting
```

### Input Formats

#### Option 1: JSON Body (Recommended)

```bash
curl -X POST http://localhost:3000/api/process-meeting \
  -H "Content-Type: application/json" \
  -d '{
    "text": "Team Sync – May 26\n\n- We will launch the new product on June 10.\n- Ravi to prepare onboarding docs by June 5.\n- Priya will follow up with logistics team on packaging delay.\n- Beta users requested a mobile-first dashboard."
  }'
```

#### Option 2: File Upload

```bash
curl -X POST http://localhost:3000/api/process-meeting \
  -F "file=@public/sample-meetings/team-sync-may26.txt"
```

#### Option 3: Plain Text Body

```bash
curl -X POST http://localhost:3000/api/process-meeting \
  -H "Content-Type: text/plain" \
  -d "Team Sync – May 26

- We will launch the new product on June 10.
- Ravi to prepare onboarding docs by June 5."
```

---

## 📤 Output Format

### Success Response (200 OK)

```json
{
  "summary": "The team confirmed the product launch on June 10, assigned onboarding preparation and logistics follow-up, and discussed user feedback on mobile design.",
  "decisions": [
    "Launch set for June 10",
    "Need mobile-first dashboard for beta users"
  ],
  "actionItems": [
    {
      "task": "Prepare onboarding docs",
      "owner": "Ravi",
      "due": "June 5"
    },
    {
      "task": "Follow up with logistics team",
      "owner": "Priya",
      "due": null
    }
  ]
}
```

### Error Response (4xx/5xx)

```json
{
  "error": "Meeting notes are required. Please provide text content."
}
```

---

## 🧪 Testing with Sample Files

Two sample meeting files are included in `public/sample-meetings/`:

### Test 1: Team Sync Meeting

```bash
curl -X POST http://localhost:3000/api/process-meeting \
  -F "file=@public/sample-meetings/team-sync-may26.txt"
```

**Expected output**: Summary of product launch, decisions on mobile dashboard, and 4 action items.

### Test 2: Sprint Planning Meeting

```bash
curl -X POST http://localhost:3000/api/process-meeting \
  -F "file=@public/sample-meetings/sprint-planning-oct7.txt"
```

**Expected output**: Summary of authentication system sprint, OAuth decisions, and 7 action items.

---

## 📮 Postman Testing

### Import the following collection:

1. **Create a new request** in Postman
2. **Method**: `POST`
3. **URL**: `http://localhost:3000/api/process-meeting`

### For JSON Body:
- **Headers**: `Content-Type: application/json`
- **Body** → **raw** → **JSON**:
  ```json
  {
    "text": "Your meeting notes here..."
  }
  ```

### For File Upload:
- **Body** → **form-data**
- **Key**: `file` (set type to "File")
- **Value**: Select a `.txt` file

---

## 🛠️ API Endpoints Reference

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/process-meeting` | `POST` | Extract meeting minutes (main endpoint) |
| `/api/process-meeting` | `GET` | API documentation |
| `/api/health` | `GET` | Health check |
| `/` | `GET` | Landing page |

---

## ⚠️ Error Handling

The API handles the following error scenarios:

| Status Code | Error | Description |
|-------------|-------|-------------|
| `400` | Bad Request | Missing or invalid input |
| `429` | Too Many Requests | API rate limit exceeded |
| `500` | Internal Server Error | Unexpected error |
| `504` | Gateway Timeout | AI service timeout (30s) |

### Example Error Response:

```bash
curl -X POST http://localhost:3000/api/process-meeting \
  -H "Content-Type: application/json" \
  -d '{"text": ""}'
```

**Response:**
```json
{
  "error": "Meeting notes are required. Please provide text content."
}
```

---

## 📁 Project Structure

```
ai-meeting-minutes-extractor/
├── app/
│   ├── api/
│   │   ├── process-meeting/
│   │   │   └── route.js          # Main API endpoint
│   │   └── health/
│   │       └── route.js          # Health check
│   ├── layout.js                 # Root layout
│   └── page.js                   # Landing page
├── lib/
│   └── gemini.js                 # AI service layer
├── public/
│   └── sample-meetings/
│       ├── team-sync-may26.txt   # Sample 1
│       └── sprint-planning-oct7.txt  # Sample 2
├── .env.local.example            # Environment template
├── .gitignore
├── next.config.js
├── package.json
└── README.md
```

---

## 🔧 Configuration

### Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `GEMINI_API_KEY` | Google Gemini API key | ✅ Yes |
| `NODE_ENV` | Environment (`development`/`production`) | ❌ No |

### AI Model Settings

Located in `lib/gemini.js`:

```javascript
{
  model: 'gemini-2.0-flash-exp',
  temperature: 0.3,        // Lower = more consistent
  maxOutputTokens: 2048,
  timeout: 30000          // 30 seconds
}
```

---

## 🚢 Deployment

### Deploy to Vercel (Recommended)

1. Push your code to GitHub
2. Import project in [Vercel](https://vercel.com)
3. Add `GEMINI_API_KEY` in Environment Variables
4. Deploy!

### Deploy Anywhere Else

```bash
npm run build
npm start
```

---

## 📊 Sample Output Examples

### Example 1: Simple Team Meeting

**Input:**
```
Quick sync - Oct 7
- Launch marketing campaign on Oct 15
- John to create landing page by Oct 12
- We decided to use Instagram and LinkedIn for ads
```

**Output:**
```json
{
  "summary": "Team discussed launching a marketing campaign on October 15 with a focus on social media advertising through Instagram and LinkedIn.",
  "decisions": [
    "Launch campaign on Oct 15",
    "Use Instagram and LinkedIn for advertising"
  ],
  "actionItems": [
    {
      "task": "Create landing page",
      "owner": "John",
      "due": "Oct 12"
    }
  ]
}
```

### Example 2: No Clear Owner

**Input:**
```
Budget Review - Oct 7
- Approved $50k for Q4 marketing
- Need to review vendor contracts
- Extend deadline for proposal submissions to Oct 20
```

**Output:**
```json
{
  "summary": "Budget review meeting approved Q4 marketing spend and extended proposal deadline while identifying need for vendor contract review.",
  "decisions": [
    "Approved $50k for Q4 marketing",
    "Extend proposal deadline to Oct 20"
  ],
  "actionItems": [
    {
      "task": "Review vendor contracts",
      "owner": null,
      "due": null
    }
  ]
}
```

---

## 🤝 Contributing

This is an internship assignment project. Feel free to:
- Report issues
- Suggest improvements
- Fork and experiment

---

## 📄 License

MIT License - feel free to use this for learning and portfolio purposes.

---

## 🆘 Troubleshooting

### "API key not configured" error
- Ensure `.env.local` exists in root directory
- Check that `GEMINI_API_KEY` is set correctly
- Restart the dev server after adding the key

### "Request timeout" error
- Check your internet connection
- Gemini API might be experiencing issues
- Try again in a few moments

### File upload not working
- Ensure file is `.txt` format
- Check file size is under 50KB
- Use `curl -F` or Postman form-data

### No response from API
- Check server is running: `npm run dev`
- Verify URL: `http://localhost:3000/api/process-meeting`
- Check terminal for error logs

---

## 📞 Support

For questions or issues:
1. Check the troubleshooting section above
2. Review the sample files in `public/sample-meetings/`
3. Test with the provided `curl` commands
4. Check server logs for detailed error messages

---

**Built with ❤️ using Next.js and Google Gemini AI**

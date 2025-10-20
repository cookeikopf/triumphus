# 🚀 Quick Start: Test Triumphus with Ollama (5 Minutes)

## ✅ Checklist

### 1. Install Ollama (2 min)
```powershell
winget install Ollama.Ollama
```

### 2. Pull Models (3-5 min)
```powershell
ollama pull phi3.5:mini-instruct
ollama pull mistral:instruct
ollama pull qwen2.5-coder:7b-instruct
```

### 3. Configure Environment
```powershell
cd triumphus
copy .env.example .env.local
```

Edit `.env.local`:
```env
DEFAULT_AI_PROVIDER="ollama"
OLLAMA_BASE_URL="http://localhost:11434"

# These are already set in .env.example - just verify they're there:
OLLAMA_MODEL_DEFAULT="phi3.5:mini-instruct"
OLLAMA_MODEL_SMALL="phi3.5:mini-instruct"
OLLAMA_MODEL_LARGE="mistral:instruct"
OLLAMA_MODEL_CODER="qwen2.5-coder:7b-instruct"
```

### 4. Update Database Schema
```powershell
npx prisma generate
```

### 5. Start Triumphus
```powershell
npm run dev
```

Visit: http://localhost:3000

---

## 🎯 First Test: Onboarding

1. Click "Get Started" or go to `/start`
2. Type: "I want to build a SaaS for freelancers to manage their invoices"
3. Watch the console - you should see:
   ```
   [OnboardingAgent] Calling OLLAMA API...
   [OnboardingAgent] Ollama (mistral:instruct) response received. Estimated tokens: 189
   ```
4. Continue the conversation (5-10 messages)
5. Onboarding will complete and redirect to `/building/[id]`

---

## 🔍 Check It's Working

### Console Output Should Show:
```
[OnboardingAgent] Calling OLLAMA API...
[OnboardingAgent] Ollama (mistral:instruct) response received. Estimated tokens: 189
[Manager] Calling OLLAMA API...
[Manager] Ollama (mistral:instruct) response received. Estimated tokens: 567
[Developer] Calling OLLAMA API...
[Developer] Ollama (qwen2.5-coder:7b-instruct) response received. Estimated tokens: 1234
```

### If You See Errors:
```
Error: Ollama API error: 404
```
**Fix:** Model not pulled yet
```powershell
ollama pull mistral:instruct
```

---

## 🎓 Model Assignment Reference

| Agent | Role | Model Used | Why |
|-------|------|------------|-----|
| **OnboardingAgent** | Strategic Business Advisor | `mistral:instruct` | Conversational, strategic questioning |
| **ManagerAgent** | Business Strategist | `mistral:instruct` | Planning, strategy, reviews |
| **DeveloperAgent** | Product Engineer | `qwen2.5-coder:7b-instruct` | Code generation |
| **MarketerAgent** | Marketer | `phi3.5:mini-instruct` | Fast, creative copy |

---

## 💡 Quick Tips

### Speed Up Testing
Use only the small model:
```env
OLLAMA_MODEL_DEFAULT="phi3.5:mini-instruct"
OLLAMA_MODEL_LARGE="phi3.5:mini-instruct"
OLLAMA_MODEL_CODER="phi3.5:mini-instruct"
```

### Better Quality
Keep the default setup - each agent gets its optimal model.

### Monitor Ollama
```powershell
# List models
ollama list

# Check if running
curl http://localhost:11434/api/tags

# View logs (if needed)
ollama logs
```

---

## ⚡ That's It!

You're now running a complete AI agent system **100% locally** with **$0 cloud costs**! 🎉

Full guide: See `OLLAMA_SETUP.md` for detailed information.

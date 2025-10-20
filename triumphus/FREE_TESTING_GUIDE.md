# 🆓 Free AI Testing Guide for Triumphus

## Quick Summary

Your system has **Ollama installed but it's VERY slow** (30+ seconds per response) due to CPU-only inference.

**✅ RECOMMENDED:** Use Google AI (already configured) - it's FREE and 10x faster!

---

## Option 1: Google AI Studio (RECOMMENDED) ⭐

### Why Google AI is Best
- ✅ **FREE** - 1,500 requests/day on free tier
- ✅ **FAST** - Cloud inference (1-3 seconds per response)
- ✅ **ALREADY CONFIGURED** - Your API key is in `.env.local`
- ✅ **Better Models** - Gemini 2.5 Flash & Pro

### Setup (Already Done!)
```env
# In .env.local (already set)
DEFAULT_AI_PROVIDER="google"
GOOGLE_AI_API_KEY="AIzaSyAJcAs6tr9akaNyxFnz_NBZQNSCUVtOvv8"
```

### Quota
- **Free tier:** 1,500 requests/day
- **Cost per request:** $0
- **Estimated daily usage:** 50-200 requests (well under limit)

### Start Testing
```bash
npm run dev
# Visit http://localhost:3000/start
```

---

## Option 2: Ollama (Local but SLOW)

### Current Performance
- ⚠️ **30-60 seconds per response** (your CPU is slow)
- ⚠️ **3-5 minute timeouts** needed
- ⚠️ **Poor user experience** for testing

### When to Use Ollama
- ✅ You have a GPU (makes it 10x faster)
- ✅ You're offline/no internet
- ✅ You need 100% privacy
- ✅ You're OK with slow responses

### Optimized Settings (Already Applied)
```env
DEFAULT_AI_PROVIDER="ollama"
OLLAMA_MODEL_DEFAULT="phi3.5:latest"     # Smallest/fastest model
OLLAMA_MODEL_SMALL="phi3.5:latest"
OLLAMA_MODEL_LARGE="phi3.5:latest"       # All use fast model
OLLAMA_MODEL_CODER="phi3.5:latest"

# Performance tuning
OLLAMA_TIMEOUT_MS="180000"      # 3 min timeout
OLLAMA_NUM_CTX="512"            # Minimal context
OLLAMA_NUM_PREDICT="150"        # Minimal output
OLLAMA_NUM_THREAD="8"           # Max CPU threads
```

### Further Optimization
If you still want to use Ollama, reduce output even more:
```env
OLLAMA_NUM_PREDICT="50"     # Even shorter responses
OLLAMA_NUM_CTX="256"        # Even smaller context
```

---

## Option 3: Hybrid Approach

Use Google AI for development, Ollama for specific tests:

```typescript
// In your code, you can override per-agent:
const agent = new OnboardingAgent()
agent.model = 'gpt-3.5-turbo'  // Will use Google Gemini 2.5 Flash
```

Or switch providers on the fly:
```bash
# Test with Google AI (fast)
DEFAULT_AI_PROVIDER="google" npm run dev

# Test with Ollama (slow but local)
DEFAULT_AI_PROVIDER="ollama" npm run dev
```

---

## Testing Your Setup

### Quick Test (10 seconds)
```bash
cd triumphus
npm run dev
```

Visit `http://localhost:3000/start` and type:
> "I want to build a SaaS for freelancers"

**Expected response time:**
- Google AI: 1-3 seconds ✅
- Ollama (your CPU): 30-60 seconds ⚠️

### Check Which Provider You're Using
```bash
# See console output when you chat
[OnboardingAgent] Calling GOOGLE API...    # ✅ Using Google
[OnboardingAgent] Calling OLLAMA API...    # ⚠️ Using Ollama (slow)
```

---

## Cost Comparison

| Provider | Speed | Cost/1000 requests | Free Tier | Your Usage |
|----------|-------|-------------------|-----------|------------|
| **Google AI** | ⚡ Fast (1-3s) | $0 | 1,500/day | ~100/day |
| **Ollama** | 🐌 Slow (30-60s) | $0 | Unlimited | Unlimited |
| **OpenAI** | ⚡ Fast (1-2s) | $0.50-$2.00 | $5 credit | ~100/day |

### Your Estimated Costs
With Google AI free tier:
- **Daily usage:** ~100-200 requests
- **Monthly cost:** **$0** (well under 1,500/day limit)
- **Annual cost:** **$0**

You won't hit the limit unless you're doing 1,500+ requests per day (which is A LOT).

---

## Recommendations

### For Development & Testing ⭐
**Use Google AI** - It's free, fast, and already working.

```env
DEFAULT_AI_PROVIDER="google"
```

### For Production
**Stick with Google AI** OR upgrade to OpenAI later if you need:
- Longer context windows
- More advanced reasoning
- Specific OpenAI features

### For 100% Local Privacy
**Use Ollama** BUT:
- Get a GPU (NVIDIA recommended)
- Or accept 30-60s response times
- Or use it only for specific offline tests

---

## Next Steps

1. **Keep current settings** (Google AI is already configured)
2. **Start development:**
   ```bash
   npm run dev
   ```
3. **Monitor usage** at https://aistudio.google.com/app/apikey
4. **If you hit limits:** Ollama is your backup (but slow)

---

## Troubleshooting

### "Agents not responding"
Check console for:
```bash
[OnboardingAgent] Calling GOOGLE API...    # Should see this
```

If you see errors:
1. Check `GOOGLE_AI_API_KEY` in `.env.local`
2. Verify API key at https://aistudio.google.com/app/apikey
3. Check quotas

### "Responses are slow"
If using Google AI and still slow:
- Check your internet connection
- Verify API key is valid

If using Ollama:
- This is expected (30-60s per response on your system)
- Switch to Google AI for better UX

### "Want to switch providers"
Edit `.env.local`:
```env
# Option 1: Google AI (fast, free)
DEFAULT_AI_PROVIDER="google"

# Option 2: Ollama (slow, local)
DEFAULT_AI_PROVIDER="ollama"

# Option 3: OpenAI (fast, paid)
DEFAULT_AI_PROVIDER="openai"
```

Then restart: `npm run dev`

---

## Summary

✅ **Your agents ARE working** - code has no errors
✅ **Google AI is configured** - free & fast
✅ **Ollama is installed** - but slow on your CPU
✅ **You have FREE testing** - Google AI gives you 1,500 requests/day

**Action:** Keep using Google AI (already set as default) and start testing!

```bash
npm run dev
# Visit http://localhost:3000/start
```

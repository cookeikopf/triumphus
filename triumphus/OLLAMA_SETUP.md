# 🤖 Ollama Local AI Setup Guide for Triumphus

## What is This?

This guide will help you run Triumphus **completely locally** with **FREE AI models** using Ollama. Perfect for testing without spending money on cloud APIs!

---

## 📋 Prerequisites

- Windows 10/11
- At least 8GB RAM (16GB recommended)
- 10GB free disk space for models

---

## 🚀 Step 1: Install Ollama

Open **PowerShell as Administrator** and run:

```powershell
# Install Ollama
winget install Ollama.Ollama
```

Wait for installation to complete. Ollama will start automatically as a background service.

---

## 📦 Step 2: Pull AI Models

Pull the models needed for different agents:

```powershell
# Fast model for general tasks (2GB) - Marketer, quick responses
ollama pull phi3.5:mini-instruct

# Strategic model for planning (4GB) - Manager, Onboarding
ollama pull mistral:instruct

# Code-specialized model (4GB) - Developer
ollama pull qwen2.5-coder:7b-instruct
```

**⏱️ This will take 5-15 minutes depending on your internet speed.**

---

## ✅ Step 3: Test Ollama Works

Run a quick test:

```powershell
ollama run phi3.5:mini-instruct
```

Type: `Hello, who are you?`

If you get a response, everything works! Type `/bye` to exit.

---

## ⚙️ Step 4: Configure Triumphus

1. Copy `.env.example` to `.env.local`:
   ```powershell
   cd triumphus
   copy .env.example .env.local
   ```

2. Edit `.env.local` and set:
   ```env
   # Set Ollama as default provider
   DEFAULT_AI_PROVIDER="ollama"

   # Ollama configuration
   OLLAMA_BASE_URL="http://localhost:11434"
   OLLAMA_MODEL_DEFAULT="phi3.5:mini-instruct"
   OLLAMA_MODEL_SMALL="phi3.5:mini-instruct"
   OLLAMA_MODEL_LARGE="mistral:instruct"
   OLLAMA_MODEL_CODER="qwen2.5-coder:7b-instruct"

   # Agent-specific models (optimal assignments)
   OLLAMA_MODEL_BUSINESS_STRATEGIST="mistral:instruct"        # Manager
   OLLAMA_MODEL_PRODUCT_ENGINEER="qwen2.5-coder:7b-instruct"  # Developer
   OLLAMA_MODEL_MARKETER="phi3.5:mini-instruct"               # Marketer
   OLLAMA_MODEL_STRATEGIC_BUSINESS_ADVISOR="mistral:instruct" # Onboarding
   ```

3. Make sure you have a database configured (Supabase or PostgreSQL).

---

## 🎯 Step 5: Run Triumphus

```powershell
npm run dev
```

Visit: http://localhost:3000

---

## 🧪 Testing the System

### Test 1: Onboarding Flow
1. Go to `/start`
2. Start a conversation: "I want to build a SaaS for freelancers"
3. The **OnboardingAgent** (using `mistral:instruct`) will ask strategic questions
4. Complete the onboarding (5-10 exchanges)
5. You'll be redirected to the command center

### Test 2: Agent Orchestration
After onboarding completes:
1. The **ManagerAgent** (using `mistral:instruct`) creates strategy
2. The **DeveloperAgent** (using `qwen2.5-coder`) generates code
3. The **MarketerAgent** (using `phi3.5`) creates campaigns
4. Check the console logs to see which model each agent uses

### Test 3: Manual Agent Test
Create a test script:

```typescript
// test-agents.ts
import { ManagerAgent } from './lib/agents/ManagerAgent'
import { DeveloperAgent } from './lib/agents/DeveloperAgent'

async function testAgents() {
  const manager = new ManagerAgent()

  const result = await manager.execute({
    id: 'test-1',
    projectId: 'test-project',
    userId: 'test-user',
    agentName: 'Manager',
    type: 'TEST',
    input: {},
    status: 'RUNNING',
    createdAt: new Date(),
  })

  console.log('Manager Result:', result)
}

testAgents()
```

---

## 📊 Model Performance

| Agent | Model | RAM Usage | Speed | Best For |
|-------|-------|-----------|-------|----------|
| **Manager** | mistral:instruct | ~4GB | Medium | Strategy, planning, reviews |
| **Developer** | qwen2.5-coder | ~4GB | Medium | Code generation, technical tasks |
| **Marketer** | phi3.5:mini | ~2GB | Fast | Marketing copy, campaigns |
| **Onboarding** | mistral:instruct | ~4GB | Medium | Conversational, strategic questions |

---

## ⚡ Performance Tips

### Too Slow?
Use only `phi3.5:mini-instruct` for all agents:
```env
OLLAMA_MODEL_DEFAULT="phi3.5:mini-instruct"
OLLAMA_MODEL_LARGE="phi3.5:mini-instruct"
OLLAMA_MODEL_CODER="phi3.5:mini-instruct"
```

### Want Better Quality?
Use larger models (requires more RAM):
```powershell
# Pull larger models
ollama pull llama3.1:8b-instruct-q4_0  # 4.9GB, better quality
ollama pull codellama:13b               # 7.3GB, best for code
```

Then update `.env.local`:
```env
OLLAMA_MODEL_LARGE="llama3.1:8b-instruct-q4_0"
OLLAMA_MODEL_CODER="codellama:13b"
```

### Customize Response Length
In `.env.local`, each agent can have custom settings:
```env
# Faster responses (shorter output)
OLLAMA_NUM_PREDICT=300

# Longer, detailed responses
OLLAMA_NUM_PREDICT=800
```

---

## 🔍 Troubleshooting

### Problem: "Ollama API error: 404"
**Solution:** Make sure Ollama is running:
```powershell
# Check if Ollama is running
curl http://localhost:11434/api/tags

# If not, start it:
ollama serve
```

### Problem: "Model not found"
**Solution:** Pull the model:
```powershell
ollama pull mistral:instruct
```

### Problem: Too slow / Out of memory
**Solution:** Use smaller models or close other applications
```powershell
# Use mini model for everything
OLLAMA_MODEL_DEFAULT="phi3.5:mini-instruct"
OLLAMA_MODEL_LARGE="phi3.5:mini-instruct"
OLLAMA_MODEL_CODER="phi3.5:mini-instruct"
```

### Problem: Agents give poor responses
**Solution:**
1. Increase `num_ctx` (context window) in `BaseAgent.ts` line 308
2. Use larger models like `mistral:instruct` or `llama3.1:8b`
3. Adjust temperature (lower = more focused, higher = more creative)

---

## 🔄 Switching Between Local & Cloud

You can easily switch providers without changing code:

### Use Ollama (Local):
```env
DEFAULT_AI_PROVIDER="ollama"
```

### Use OpenAI (Cloud):
```env
DEFAULT_AI_PROVIDER="openai"
OPENAI_API_KEY="sk-..."
```

### Use Google Gemini (Cloud):
```env
DEFAULT_AI_PROVIDER="google"
GOOGLE_AI_API_KEY="..."
```

---

## 📝 Available Models in Ollama

List all available models:
```powershell
ollama list
```

Browse more models:
- https://ollama.com/library

Popular options:
- **phi3.5:mini** (2GB) - Fast, good quality
- **mistral:instruct** (4GB) - Strategic, reasoning
- **qwen2.5-coder** (4GB) - Code specialist
- **llama3.1:8b** (4.9GB) - High quality, slower
- **codellama:13b** (7.3GB) - Best code generation

---

## 🎓 How It Works

1. **BaseAgent** detects `DEFAULT_AI_PROVIDER="ollama"` in `.env.local`
2. When an agent needs AI, it calls `callAI(userId, messages)`
3. `callAI()` checks provider → routes to `callOllama()`
4. `callOllama()` determines which model to use:
   - Checks for agent-specific override (`OLLAMA_MODEL_BUSINESS_STRATEGIST`)
   - Falls back to role-based mapping (`gpt-4` → `mistral:instruct`)
   - Falls back to default (`OLLAMA_MODEL_DEFAULT`)
5. Sends request to `http://localhost:11434/api/generate`
6. Ollama returns response → agent continues execution

---

## 🎉 You're Ready!

Run `npm run dev` and start building businesses with FREE local AI! 🚀

**Pro Tip:** Watch the console logs to see which model each agent is using:
```
[Manager] Calling OLLAMA API...
[Manager] Ollama (mistral:instruct) response received. Estimated tokens: 245
```

---

## 💡 Need Help?

- Ollama Docs: https://ollama.com/docs
- Triumphus Issues: https://github.com/your-repo/triumphus/issues
- Model Library: https://ollama.com/library

Happy building! 🎯

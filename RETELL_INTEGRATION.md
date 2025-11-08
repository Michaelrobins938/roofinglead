# 🤖 Retell AI Integration

## Overview

The Forsythe Dashboard now includes comprehensive Retell AI integration for managing phone agents, automating call flows, and tracking AI-powered conversations.

## Features Implemented

### 1. **Retell Agent Management**
- ✅ **Agent Import**: CSV import from Retell dashboard
- ✅ **Agent Configuration**: Voice, phone numbers, agent types
- ✅ **Default Agent Selection**: Set default outbound agents
- ✅ **Agent Testing**: One-click test calls
- ✅ **Agent Search & Filter**: Find agents quickly

### 2. **Database Schema**
```prisma
model RetellAgent {
  id           String    @id @default(cuid())
  name         String    @unique
  agentType    AgentType  // SINGLE_PROMPT | CONVERSATION_FLOW
  voice        String?
  phone        String?    // E.164 format
  phoneDisplay String?
  editedAt     DateTime?
  editedBy     String?
  createdAt    DateTime  @default(now())
  updatedAt    DateTime  @updatedAt
}
```

### 3. **API Endpoints**
- `GET /api/retell-agents` - List all agents
- `POST /api/retell-agents` - Create new agent
- `POST /api/retell-agents/default` - Set default agent
- `POST /api/retell/webhook` - Handle Retell events

### 4. **UI Components**
- **Settings → Retell Agents**: Full agent management interface
- **Call Queue**: Agent selector for each call
- **Agent Cards**: Visual agent configuration
- **Import/Export**: CSV data management

## Usage

### Import Agents
```bash
# Import from CSV
npm run import:agents retell_agents_2025-10-18.csv

# Expected CSV format:
# agent_name,agent_type,voice,phone_display,phone_e164,edited_at_local,edited_at_iso,edited_by
```

### Set Default Agent
1. Go to **Settings → Retell Agents**
2. Click **"Set Default"** on preferred agent
3. Agent will be pre-selected in Call Queue

### Make Calls with Agent
1. Go to **Call Queue**
2. Select agent from dropdown
3. Click **"Call"** - uses selected agent's phone number

## Webhook Integration

The system automatically handles Retell webhook events:

```typescript
// Auto-progress pipeline based on call outcomes
if (payload.event === "demo_scheduled") {
  await prisma.deal.updateMany({
    where: { accountId: payload.account_id, stage: "INTERESTED" },
    data: { stage: "DEMO_BOOKED" }
  });
}
```

## Agent Types

- **Single Prompt**: Simple conversation agents
- **Conversation Flow**: Complex multi-step agents

## Phone Number Format

- **Storage**: E.164 format (`+18172855295`)
- **Display**: Human-readable (`(817) 285-5295`)
- **Validation**: Automatic format conversion

## Security

- ✅ **Admin-only** agent management
- ✅ **Input validation** with Zod schemas
- ✅ **Webhook verification** (signature checking)
- ✅ **Role-based access** control

## Future Enhancements

- [ ] **Agent Analytics**: Call success rates per agent
- [ ] **Dynamic Routing**: Auto-select agent based on account vertical
- [ ] **Agent Templates**: Pre-configured agent setups
- [ ] **Call Recording**: Store and playback recordings
- [ ] **Sentiment Analysis**: Track call sentiment scores

## Troubleshooting

### Common Issues

1. **Import Fails**
   ```bash
   # Check CSV format
   head -1 retell_agents_2025-10-18.csv
   
   # Verify required columns
   # agent_name,agent_type,voice,phone_display,phone_e164
   ```

2. **Webhook Not Working**
   ```bash
   # Check webhook URL
   # Verify CRON_SECRET environment variable
   # Test with curl
   ```

3. **Agent Not Appearing**
   ```bash
   # Refresh browser cache
   # Check database: npx prisma studio
   # Verify import success
   ```

## API Examples

### Create Agent
```bash
curl -X POST http://localhost:3000/api/retell-agents \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Medical Receptionist",
    "agentType": "SINGLE_PROMPT",
    "voice": "Alloy",
    "phone": "+18172855295",
    "phoneDisplay": "(817) 285-5295"
  }'
```

### Set Default Agent
```bash
curl -X POST http://localhost:3000/api/retell-agents/default \
  -H "Content-Type: application/json" \
  -d '{"agentId": "agent-id-here"}'
```

### Test Webhook
```bash
curl -X POST http://localhost:3000/api/retell/webhook \
  -H "Content-Type: application/json" \
  -d '{
    "event": "call_ended",
    "call_id": "test-1",
    "duration": 142,
    "sentiment": "Positive"
  }'
```

## Integration Benefits

1. **Automated Pipeline**: Calls automatically progress deals
2. **Agent Optimization**: Track which agents perform best
3. **Unified Interface**: Manage all AI agents in one place
4. **Real-time Updates**: Webhook events update dashboard instantly
5. **Professional Workflow**: Seamless agent selection for calls

---

**Ready to scale your AI-powered sales operation!** 🚀

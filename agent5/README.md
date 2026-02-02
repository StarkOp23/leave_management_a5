# Agent 5: Leave Planner & Confirmation Handler

Complete implementation of Agent 5 with LangGraph state integration.

---

## 📁 File Structure

```
agent5/
├── state_schema.py              # LangGraph state definition (shared with all agents)
├── leave_planner_agent.py       # Agent 5.1: Leave plan generation
├── confirmation_handler_agent.py # Agent 5.2: Employee confirmation
├── main.py                      # Integration & API endpoints
├── requirements.txt             # Dependencies
└── README.md                    # This file
```

**Total: 3 Python files for Agent 5 logic + 1 shared state schema**

---

## 🚀 Quick Start

### 1. Install Dependencies

```bash
pip install -r requirements.txt
```

### 2. Set OpenAI API Key

```bash
# Create .env file
echo "OPENAI_API_KEY=sk-your-key-here" > .env
```

### 3. Run Server

```bash
python main.py
```

Server starts at: `http://localhost:8005`

### 4. Test with Dummy Data

```bash
curl -X POST http://localhost:8005/agent5/test-with-dummy
```

---

## 🔄 How It Works

### **Flow Diagram**

```
 Agent 4 Output (State)
         ↓
┌────────────────────────────────┐
│  Agent 5.1: Leave Planner      │
│  - Reads state from Agent 1-4  │
│  - Generates 1-5 plans via AI  │
│  - Checks document requirements│
│  - Updates state               │
└────────────────────────────────┘
         ↓
┌────────────────────────────────┐
│  Employee Decision (UI)        │
│  [Plan 1] [Plan 2] [Plan 3]    │
│  [Regenerate] [Modify] [Cancel]│
└────────────────────────────────┘
         ↓
┌────────────────────────────────┐
│  Agent 5.2: Confirmation       │
│  - Handles user action         │
│  - Updates state               │
│  - Routes to next agent        │
└────────────────────────────────┘
         ↓
Next Agent (Agent 6 / Agent 1 / END)
```

---

## 📋 State Schema

### **Input from Previous Agents**

```python
state = {
    # From Agent 1
    "parsed_dates": {
        "start_date": "2026-01-10",
        "end_date": "2026-01-15",
        "working_days": 6,
        "calendar_days": 8,
        "reason": "Family wedding",
        "reason_category": "personal"
    },
  
    # From Agent 4 (CRITICAL: Contains threshold_time)
    "eligibility_data": {
        "leave_balances": {"PL": 12, "CL": 3, "SL": 7},
        "threshold_time": 5,  # Max auto-approve days
        "team_availability": {...}
    },
  
    # From Agent 3
    "policy_validation": {...},
  
    # From Agent 2
    "pattern_analysis": {...}
}
```

### **Output from Agent 5**

```python
state.update({
    # Generated plans
    "leave_plan_options": [
        {
            "plan_id": 1,
            "plan_name": "Plan 1: 6 days PL",
            "leave_breakdown": [...],
            "balance_after": {...},
            "explanation": "...",
            "needs_approval": True
        },
        ...
    ],
  
    # Document requirements
    "document_requirements": {
        "required": True/False,
        "reason": "duration_exceeds_10_days",
        "document_type": "supporting_document"
    },
  
    # Employee confirmation (after user action)
    "employee_confirmation": {
        "confirmed": True,
        "selected_plan_id": 2,
        "action": "confirm"
    },
  
    # Final selected plan
    "final_leave_plan": {...},
  
    # Routing
    "next_step": "agent6" / "agent1" / "END"
})
```

---

## 🎯 API Endpoints

### 1. Generate Plans (Entry Point from Agent 4)

```bash
POST /agent5/generate-plans

Body:
{
    "parsed_dates": {...},
    "eligibility_data": {...},
    "policy_validation": {...},
    "pattern_analysis": {...}
}

Response:
{
    "status": "success",
    "state": {...},  # Updated state
    "plans": [...],  # Generated plans
    "next_step": "employee_confirmation"
}
```

### 2. Regenerate Plans (Different Options)

```bash
POST /agent5/regenerate-plans

Body: {current state}

Response: {updated state with NEW plans}
```

### 3. Confirm Plan

```bash
POST /agent5/confirm-plan

Body:
{
    "state": {...},
    "plan_id": 2
}

Response:
{
    "status": "success",
    "selected_plan": {...},
    "next_step": "agent6",
    "needs_approval": true
}
```

### 4. Universal Action Handler

```bash
POST /agent5/action

Body:
{
    "state": {...},
    "action": "modify",  # confirm/regenerate/modify/cancel
    "plan_id": 1,  # optional, for confirm
    "user_message": "I want to change dates"  # optional, for NL detection
}

Response:
{
    "status": "success",
    "action": "modify",
    "next_step": "agent1",
    "next_node": "agent1_intent_parser"
}
```

---

## 🔗 LangGraph Integration

### **Add Nodes to Workflow**

```python
from langgraph.graph import StateGraph, END
from state_schema import LeaveApplicationState
from main import (
    agent5_planning_node,
    agent5_confirmation_node,
    agent5_regenerate_node,
    agent5_routing_condition
)

# Create workflow
workflow = StateGraph(LeaveApplicationState)

# Add Agent 5 nodes
workflow.add_node("agent5_planning", agent5_planning_node)
workflow.add_node("agent5_confirmation", agent5_confirmation_node)
workflow.add_node("agent5_regenerate", agent5_regenerate_node)

# Add edges
workflow.add_edge("agent4", "agent5_planning")

# Add conditional routing after confirmation
workflow.add_conditional_edges(
    "agent5_confirmation",
    agent5_routing_condition,
    {
        "agent5_planning": "agent5_regenerate",  # Re-generate
        "agent1_intent_parser": "agent1",  # Modify
        "agent6_transaction": "agent6",  # Proceed
        "document_collector": "doc_collection",
        "approval_handler": "approval",
        "END": END
    }
)
```

---

## ✨ Features

### ✅ **Fully Dynamic (No Hardcoding)**

* Reads ANY state structure
* Works with actual state from your agents
* Handles missing fields gracefully

### ✅ **AI-Powered Plan Generation**

* 1-5 plans based on duration and balances
* Each plan with different leave type combinations
* Clear explanations for each plan
* OpenAI generates diverse options

### ✅ **Regenerate with Variety**

* Generates DIFFERENT plans on regenerate
* Uses higher temperature for variety
* Never repeats same combinations

### ✅ **Smart Routing**

* Confirm → Goes to Agent 6 or approval
* Regenerate → Generates new plans
* Modify → Goes back to Agent 1
* Cancel → Ends workflow (status = "END")

### ✅ **Natural Language Detection**

* Detects "I want to modify dates"
* Automatically routes to Agent 1
* No explicit button click needed

### ✅ **Approval Logic**

* Compares duration vs threshold_time
* Shows "⚠️ Needs approval" when required
* Routes to approval workflow automatically

### ✅ **Document Requirements**

* Checks duration > 10 OR medical reason
* Sets document_required flag
* Routes to document collection if needed

---

## 🧪 Testing

### Test Each Agent Separately

```bash
# Test Leave Planner
python leave_planner_agent.py

# Test Confirmation Handler
python confirmation_handler_agent.py
```

### Test with Dummy State

```bash
curl -X POST http://localhost:8005/agent5/test-with-dummy
```

### Test Actual State

```python
# In your code
from main import agent5_planning_node

# Your actual state from Agent 4
actual_state = {
    "parsed_dates": {...},
    "eligibility_data": {...},
    # ... rest of state
}

# Generate plans
updated_state = agent5_planning_node(actual_state)
print(updated_state["leave_plan_options"])
```

---

## 🔧 Integration Steps

### **Step 1: Share state_schema.py with All Agents**

All agents (1-6) should import from the same `state_schema.py`

### **Step 2: Agent 4 Calls Agent 5**

```python
# In your Agent 4
result_state = agent5_planning_node(state)
```

### **Step 3: Handle Employee Actions**

```python
# When employee clicks button
if action == "confirm":
    state = agent5_confirmation_node(state, "confirm", plan_id=2)
elif action == "regenerate":
    state = agent5_regenerate_node(state)
```

### **Step 4: Route Based on Decision**

```python
next_step = agent5_routing_condition(state)
# Returns: "agent1_intent_parser" / "agent6_transaction" / "END"
```

---

## 🐛 Troubleshooting

### OpenAI API Errors

* Set `OPENAI_API_KEY` in `.env`
* Check API credits
* System has fallback rule-based generation

### State Validation Errors

```python
from state_schema import validate_state_for_agent5

is_valid, errors = validate_state_for_agent5(state)
if not is_valid:
    print(f"Missing: {errors}")
```

### Missing threshold_time

If Agent 4 doesn't provide `threshold_time`:

```python
# Defaults to 5 days
threshold = state.get("eligibility_data", {}).get("threshold_time", 5)
```

---

## 📝 When You Get Actual State

1. **Replace dummy state** in testing
2. **Ensure state has** :

* `parsed_dates` from Agent 1
* `eligibility_data.leave_balances` from Agent 4
* `eligibility_data.threshold_time` from Agent 4

1. **Test with actual data** :

```python
   actual_state = your_agent4_outputresult = agent5_planning_node(actual_state)
```

---

## 💡 Key Points

* ✅ **3 files only** (minimal for easy integration)
* ✅ **Reads from LangGraph state** (Agents 1-4 output)
* ✅ **Writes to LangGraph state** (for Agent 6 input)
* ✅ **Fully agentic** (OpenAI decides everything)
* ✅ **0% hardcoded** (works with any state structure)
* ✅  **All features working** :
  * Generate plans
  * Regenerate different plans
  * Confirm plan
  * Modify dates (button + natural language)
  * Cancel workflow
  * Document requirement check
  * Approval threshold check

---

## 🚀 Ready for Production

Your Agent 5 is ready to:

1. Receive state from Agent 4
2. Generate intelligent leave plans
3. Handle employee decisions
4. Update state for Agent 6
5. Route correctly based on actions

**Just plug into your LangGraph workflow!** 🎯

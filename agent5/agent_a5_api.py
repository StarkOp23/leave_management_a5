"""
AGENT A5 API V2.1 - WITH CUSTOM PLAN MODIFICATION
FastAPI server for UI interaction with custom plan generation

NEW IN V2.1:
- Employee can request custom leave plan combinations
- POST /agent5/generate-custom-plan endpoint
- Dynamic validation of employee requests
- Smart error messages for invalid requests
"""

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from typing import Dict, Any
import uvicorn
from pydantic import BaseModel

# Import Agent A5 V2.1 functions
from agent_a5_plan_optimizer import (
    optimize_leave_plan,
    confirm_leave_plan,
    get_last_confirmed_plan,
    cancel_leave_request,
    modify_leave_request,
    generate_custom_plan  # NEW: Import custom plan generator
)

# Import state accessor
from agent_a5_plan_optimizer_helper import get_all_agents_data


class ConfirmPlanRequest(BaseModel):
    plan_id: int


class CustomPlanRequest(BaseModel):
    employee_request: str  # e.g., "Give me plan with 3 PL and 2 CL"


# ============================================
# MODULE-LEVEL STATE TRACKING
# ============================================

_modification_state = None  # Stores modification state when modify is called
_cancellation_state = None  # Stores cancellation state when cancel is called


# ============================================
# FASTAPI APP
# ============================================

app = FastAPI(
    title="Agent A5 V2.1: Leave Plan Optimizer API",
    description="Ultra-optimized API with custom plan modification support",
    version="2.1.0"
)

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ============================================
# API ENDPOINTS
# ============================================

@app.get("/")
async def root():
    """Health check and API info"""
    return {
        "agent": "Agent A5 V2.1: Leave Plan Optimizer",
        "version": "2.1.0",
        "status": "active",
        "new_features": [
            "Custom plan generation from employee requests",
            "Dynamic validation of requested leave combinations",
            "Smart error messages for invalid requests"
        ],
        "improvements": [
            "Dynamic constraint calculation",
            "Intelligent plan generation",
            "100% validation guarantee",
            "Enhanced error handling",
            "Complete audit trail",
            "Modify/Cancel state management"
        ],
        "endpoints": {
            "generate": "GET /agent5/generate-plans",
            "confirm": "POST /agent5/confirm-plan",
            "modify": "POST /agent5/modify-dates (shows balance, awaits custom plan)",
            "custom_plan": "POST /agent5/generate-custom-plan (NEW)",
            "cancel": "POST /agent5/cancel",
            "regenerate": "GET /agent5/regenerate-plans",
            "state": "GET /agent5/state-preview",
            "complete": "GET /agent5/complete-state-after-confirmation",
            "modified": "GET /agent5/complete-state-after-modification",
            "cancelled": "GET /agent5/complete-state-after-cancellation"
        }
    }


@app.get("/agent5/generate-plans")
async def api_generate_plans():
    """
    Generate leave plan options using V2.1 optimizer
    
    Returns:
        {
            "status": "success",
            "data": {
                "leave_request": {...},
                "leave_plan_options": [...],
                "document_required": bool,
                "approval_flag": bool,
                "status": "plans_generated",
                "current_leave_balance": {"CL": X, "PL": Y}
            }
        }
    """
    
    try:
        print("\n" + "="*70)
        print("📥 API V2.1: Generate Plans Request")
        print("="*70)
        
        result = optimize_leave_plan()
        
        # Check for error states
        if result.get("status") == "error":
            raise HTTPException(
                status_code=500,
                detail=result.get("chat_response", "Internal error")
            )
        
        if result.get("status") in ["not_approved", "rejected_team_unavailable", "not_eligible"]:
            return {
                "status": "rejected",
                "reason": result.get("status"),
                "message": result.get("chat_response"),
                "data": result
            }
        
        if result.get("status") == "no_plans":
            return {
                "status": "no_plans",
                "message": result.get("chat_response"),
                "data": result
            }
        
        plans_count = len(result.get("leave_plan_options", []))
        print(f"✅ Generated {plans_count} plans")
        print("="*70 + "\n")
        
        return {
            "status": "success",
            "data": result,
            "message": f"Successfully generated {plans_count} leave plan options"
        }
        
    except HTTPException:
        raise
    except Exception as e:
        print(f"❌ API Error: {str(e)}")
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=f"Server error: {str(e)}")


@app.post("/agent5/confirm-plan")
async def api_confirm_plan(request: ConfirmPlanRequest):
    """
    Confirm employee's selected plan
    
    Body:
        {
            "plan_id": 0  # Index of selected plan (0-based)
        }
    
    Returns:
        {
            "status": "success",
            "data": {
                "selected_plan": {...},
                "chat_response": "You have selected...",
                "status": "confirmed"
            }
        }
    """
    
    try:
        plan_id = request.plan_id
        
        print("\n" + "="*70)
        print(f"📥 API V2.1: Confirm Plan Request")
        print(f"   Plan ID: {plan_id}")
        print("="*70)
        
        result = confirm_leave_plan(plan_id)
        
        # Check for errors
        if result.get("error"):
            raise HTTPException(
                status_code=400,
                detail=result["error"]
            )
        
        if result.get("status") == "error":
            raise HTTPException(
                status_code=500,
                detail=result.get("chat_response", "Confirmation failed")
            )
        
        plan_name = result.get("selected_plan", {}).get("plan_name", "Unknown")
        print(f"✅ Confirmed: {plan_name}")
        print("="*70 + "\n")
        
        return {
            "status": "success",
            "data": result,
            "message": f"Successfully confirmed: {plan_name}"
        }
        
    except HTTPException:
        raise
    except Exception as e:
        print(f"❌ API Error: {str(e)}")
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=f"Server error: {str(e)}")


@app.post("/agent5/modify-dates")
async def api_modify_dates():
    """
    Handle "Modify Dates" action - NOW shows balance and prompts for custom plan
    
    Employee clicks modify, sees their balance, and can request custom plan.
    
    Returns:
        {
            "status": "success",
            "data": {
                "status": "awaiting_custom_plan",
                "chat_response": "Please submit modified plan. Your leave balance is CL: X, PL: Y",
                "current_leave_balance": {"CL": X, "PL": Y},
                "original_request": {...},
                "plans_before_modification": [...],
                "modified_at": "..."
            },
            "message": "Ready for custom plan input"
        }
    """
    global _modification_state
    
    try:
        print("\n" + "="*70)
        print("🔄 API V2.1: Modify Dates Request")
        print("="*70)
        
        result = modify_leave_request()
        
        if result.get("status") == "error":
            raise HTTPException(
                status_code=500,
                detail=result.get("chat_response", "Modification failed")
            )
        
        # Store modification state for later retrieval
        _modification_state = result
        
        print("✅ Modification processed - showing balance")
        print(f"📝 Chat: {result.get('chat_response')}")
        print("="*70 + "\n")
        
        return {
            "status": "success",
            "data": result,
            "message": "Ready for custom plan input",
            "action": "modify"
        }
        
    except HTTPException:
        raise
    except Exception as e:
        print(f"❌ API Error: {str(e)}")
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=f"Server error: {str(e)}")


@app.post("/agent5/generate-custom-plan")
async def api_generate_custom_plan(request: CustomPlanRequest):
    """
    NEW ENDPOINT: Generate custom plan based on employee's specific request
    
    Body:
        {
            "employee_request": "Give me plan with 3 PL and 2 CL"
        }
    
    Returns:
        {
            "status": "success",
            "data": {
                "leave_plan_options": [<custom_plan>],
                "status": "custom_plan_generated",
                "chat_response": "Custom plan generated as per your request: ...",
                "custom_request": "Give me plan with 3 PL and 2 CL"
            }
        }
        
        OR if invalid:
        
        {
            "status": "error",
            "error": "CL: Requested 5 days but maximum usable is 3 days...",
            "message": "Cannot generate your requested plan"
        }
    """
    
    try:
        employee_request = request.employee_request
        
        print("\n" + "="*70)
        print(f"🎯 API V2.1: Generate Custom Plan Request")
        print(f"   Employee Request: {employee_request}")
        print("="*70)
        
        result = generate_custom_plan(employee_request)
        
        # Check for errors
        if result.get("status") == "error":
            raise HTTPException(
                status_code=400,
                detail=result.get("error", "Failed to generate custom plan")
            )
        
        custom_plan_name = result.get("leave_plan_options", [{}])[0].get("plan_name", "Custom Plan")
        print(f"✅ Generated: {custom_plan_name}")
        print("="*70 + "\n")
        
        return {
            "status": "success",
            "data": result,
            "message": f"Successfully generated custom plan"
        }
        
    except HTTPException:
        raise
    except Exception as e:
        print(f"❌ API Error: {str(e)}")
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=f"Server error: {str(e)}")


@app.post("/agent5/cancel")
async def api_cancel():
    """
    Handle "Cancel" action
    
    Employee wants to cancel entire leave request.
    Updates LangGraph state with status: "cancelled"
    
    Returns:
        {
            "status": "success",
            "data": {
                "status": "cancelled",
                "workflow_completed": true,
                "cancelled_request": {...},
                "plans_before_cancellation": [...],
                "cancelled_at": "..."
            },
            "message": "Leave request cancelled"
        }
    """
    global _cancellation_state
    
    try:
        print("\n" + "="*70)
        print("❌ API V2.1: Cancel Request")
        print("="*70)
        
        result = cancel_leave_request()
        
        if result.get("status") == "error":
            raise HTTPException(
                status_code=500,
                detail=result.get("chat_response", "Cancellation failed")
            )
        
        # Store cancellation state for later retrieval
        _cancellation_state = result
        
        print("✅ Cancellation processed - workflow completed")
        print("="*70 + "\n")
        
        return {
            "status": "success",
            "data": result,
            "message": "Leave request cancelled successfully",
            "action": "cancel",
            "workflow_status": "completed"
        }
        
    except HTTPException:
        raise
    except Exception as e:
        print(f"❌ API Error: {str(e)}")
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=f"Server error: {str(e)}")


@app.get("/agent5/state-preview")
async def api_state_preview():
    """
    Preview data from Agents 1-4 (what Agent 5 reads)
    
    Returns:
        {
            "status": "success",
            "data": {
                "agent1": {...},
                "agent2": {...},
                "agent3": {...},
                "agent4": {...}
            }
        }
    """
    try:
        all_data = get_all_agents_data()
        
        return {
            "status": "success",
            "data": all_data,
            "message": "Agents 1-4 data (Agent 5 reads this)"
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/agent5/complete-state-after-confirmation")
async def api_complete_state_after_confirmation():
    """
    View COMPLETE state AFTER employee confirms a plan
    
    This shows what Agent 6 will see when it reads from LangGraph state
    
    Returns:
        Complete LangGraph state with confirmed plan
    """
    
    try:
        # Get confirmed plan
        confirmed_data = get_last_confirmed_plan()
        
        if confirmed_data.get("error"):
            raise HTTPException(
                status_code=400,
                detail=f"No plan confirmed yet. {confirmed_data.get('error')}"
            )
        
        # Get all agents' data
        all_data = get_all_agents_data()
        
        # Construct complete state
        complete_langgraph_state = {
            "parse_intent_and_dates": all_data["agent1"],
            "assess_genuineness": all_data["agent2"],
            "check_policy": all_data["agent3"],
            "check_eligibility": all_data["agent4"],
            "optimize_leave_plan": confirmed_data  # status: "confirmed"
        }
        
        return {
            "status": "success",
            "langgraph_state": complete_langgraph_state,
            "message": "Complete state after confirmation (Agent 6 reads this)",
            "selected_plan": confirmed_data.get("selected_plan"),
            "confirmed_plan_id": confirmed_data.get("selected_plan", {}).get("plan_id"),
            "agent5_status": confirmed_data.get("status")
        }
        
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/agent5/complete-state-after-modification")
async def api_complete_state_after_modification():
    """
    View COMPLETE state AFTER employee clicks "Modify Dates"
    
    ⚠️ This endpoint ONLY works if the employee has actually clicked "Modify Dates"
    
    Returns:
        Complete LangGraph state with modification details
    """
    global _modification_state
    
    try:
        print("\n" + "="*70)
        print("📋 API V2.1: Get Modified State")
        print("="*70)
        
        # Check if modification has been performed
        if _modification_state is None:
            raise HTTPException(
                status_code=400,
                detail="No modification performed yet. Employee must click 'Modify Dates' first to access this endpoint."
            )
        
        # Get all agents' data
        all_data = get_all_agents_data()
        
        # Construct complete state
        complete_langgraph_state = {
            "parse_intent_and_dates": all_data["agent1"],
            "assess_genuineness": all_data["agent2"],
            "check_policy": all_data["agent3"],
            "check_eligibility": all_data["agent4"],
            "optimize_leave_plan": _modification_state  # status: "awaiting_custom_plan"
        }
        
        print("✅ Modified state retrieved")
        print("="*70 + "\n")
        
        return {
            "status": "success",
            "langgraph_state": complete_langgraph_state,
            "message": "Complete state after modification",
            "original_request": _modification_state.get("original_request"),
            "plans_before_modification": _modification_state.get("plans_before_modification"),
            "current_leave_balance": _modification_state.get("current_leave_balance"),
            "agent5_status": _modification_state.get("status"),
            "modified_at": _modification_state.get("modified_at")
        }
        
    except HTTPException:
        raise
    except Exception as e:
        print(f"❌ API Error: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/agent5/complete-state-after-cancellation")
async def api_complete_state_after_cancellation():
    """
    View COMPLETE state AFTER employee clicks "Cancel"
    
    ⚠️ This endpoint ONLY works if the employee has actually clicked "Cancel"
    
    Returns:
        Complete LangGraph state with cancellation details
    """
    global _cancellation_state
    
    try:
        print("\n" + "="*70)
        print("📋 API V2.1: Get Cancelled State")
        print("="*70)
        
        # Check if cancellation has been performed
        if _cancellation_state is None:
            raise HTTPException(
                status_code=400,
                detail="No cancellation performed yet. Employee must click 'Cancel' first to access this endpoint."
            )
        
        # Get all agents' data
        all_data = get_all_agents_data()
        
        # Construct complete state
        complete_langgraph_state = {
            "parse_intent_and_dates": all_data["agent1"],
            "assess_genuineness": all_data["agent2"],
            "check_policy": all_data["agent3"],
            "check_eligibility": all_data["agent4"],
            "optimize_leave_plan": _cancellation_state  # status: "cancelled"
        }
        
        print("✅ Cancelled state retrieved")
        print("="*70 + "\n")
        
        return {
            "status": "success",
            "langgraph_state": complete_langgraph_state,
            "message": "Complete state after cancellation",
            "cancelled_request": _cancellation_state.get("cancelled_request"),
            "plans_before_cancellation": _cancellation_state.get("plans_before_cancellation"),
            "workflow_completed": _cancellation_state.get("workflow_completed"),
            "agent5_status": _cancellation_state.get("status"),
            "cancelled_at": _cancellation_state.get("cancelled_at")
        }
        
    except HTTPException:
        raise
    except Exception as e:
        print(f"❌ API Error: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/agent5/regenerate-plans")
async def api_regenerate_plans():
    """
    Regenerate different plan options
    
    Returns:
        New set of leave_plan_options
    """
    
    try:
        print("\n" + "="*70)
        print("🔄 API V2.1: Regenerate Plans Request")
        print("="*70)
        
        result = optimize_leave_plan()
        
        if result.get("status") == "error":
            raise HTTPException(
                status_code=500,
                detail=result.get("chat_response", "Generation failed")
            )
        
        plans_count = len(result.get("leave_plan_options", []))
        print(f"✅ Regenerated {plans_count} plans")
        print("="*70 + "\n")
        
        return {
            "status": "success",
            "data": result,
            "message": f"Regenerated {plans_count} plan options"
        }
        
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/agent5/debug/usable-limits")
async def api_debug_usable_limits():
    """
    DEBUG ENDPOINT: View calculated usable limits
    
    Shows how constraints are combined
    """
    
    try:
        from agent_a5_plan_optimizer import (
            get_agent3_data,
            get_agent4_data,
            calculate_usable_limits
        )
        
        agent3 = get_agent3_data()
        agent4 = get_agent4_data()
        
        eligibility = agent4.get("eligibility", {})
        balance = agent4.get("employee_details", {}).get("leave_balance", {})
        
        max_cl_policy = agent3.get("max_cl_consecutive_days", 3)
        max_pl_policy = agent3.get("max_pl_consecutive_days", 3)
        
        usable = calculate_usable_limits(
            eligibility_data=eligibility,
            leave_balance=balance,
            max_cl_policy=max_cl_policy,
            max_pl_policy=max_pl_policy
        )
        
        return {
            "status": "success",
            "usable_limits": usable,
            "explanation": {
                "CL": f"min(balance={balance.get('CL')}, max_possible={eligibility.get('CL', {}).get('max_days_possible')}, policy={max_cl_policy}) = {usable['CL']['max_usable']}",
                "PL": f"min(balance={balance.get('PL')}, max_possible={eligibility.get('PL', {}).get('max_days_possible')}, policy={max_pl_policy}) = {usable['PL']['max_usable']}"
            }
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/agent5/debug/action-status")
async def api_debug_action_status():
    """
    DEBUG ENDPOINT: Check which actions have been performed
    
    Shows whether modify/cancel has been called
    """
    global _modification_state, _cancellation_state
    
    return {
        "status": "success",
        "action_states": {
            "modification_performed": _modification_state is not None,
            "cancellation_performed": _cancellation_state is not None,
            "modification_timestamp": _modification_state.get("modified_at") if _modification_state else None,
            "cancellation_timestamp": _cancellation_state.get("cancelled_at") if _cancellation_state else None
        },
        "message": "Use this to check if modify/cancel endpoints are accessible"
    }


# ============================================
# RUN SERVER
# ============================================

if __name__ == "__main__":
    print("""
    ╔════════════════════════════════════════════════════════╗
    ║  AGENT A5 V2.1: Leave Plan Optimizer API             ║
    ║  Ultra-Optimized | Custom Plans | 100% Accurate       ║
    ╚════════════════════════════════════════════════════════╝
    
    🚀 Starting server...
    
    📡 Available Endpoints:
    
    MAIN OPERATIONS:
    • GET  /agent5/generate-plans           - Generate leave plans
    • POST /agent5/confirm-plan             - Confirm selected plan (status: confirmed)
    • POST /agent5/modify-dates             - Shows balance, prompts for custom plan
    • POST /agent5/generate-custom-plan     - 🆕 Generate plan from employee request
    • POST /agent5/cancel                   - Cancel request (status: cancelled)
    • GET  /agent5/regenerate-plans         - Generate new options
    
    STATE INSPECTION:
    • GET  /agent5/state-preview            - View Agents 1-4 data
    • GET  /agent5/complete-state-after-confirmation
    • GET  /agent5/complete-state-after-modification
    • GET  /agent5/complete-state-after-cancellation
    
    DEBUG:
    • GET  /agent5/debug/usable-limits      - View constraint calculations
    • GET  /agent5/debug/action-status      - Check if modify/cancel performed
    
    🔄 EMPLOYEE WORKFLOW:
    
    1. Generate Plans → See AI-generated options
    
    2. Employee Actions:
       a) Confirm Plan   → status: "confirmed", continues to Agent 6
       b) Modify         → Shows: "Please submit modified plan. Your balance is CL: X, PL: Y"
                         → Employee types: "Give me plan with 3 PL and 2 CL"
                         → POST /generate-custom-plan validates & generates
                         → Employee confirms custom plan
       c) Cancel         → status: "cancelled", workflow ends
    
    ✨ V2.1 NEW FEATURES:
    • Employee can request custom leave combinations
    • AI parses natural language requests ("give me 3 PL and 2 CL")
    • Dynamic validation against eligibility, balance, policy
    • Smart error messages (e.g., "Requested 5 CL but max usable is 3")
    • Single custom plan generation (only what employee asked for)
    
    ✨ V2.0 CORE FEATURES:
    • Dynamic constraint calculation (min of balance, eligibility, policy)
    • Intelligent rule-based plan generation
    • AI with strict validation
    • Zero invalid plans guaranteed
    • Enhanced error handling
    • Complete audit trail
    • Modify/Cancel state management
    
    🔗 Integration:
    • Reads from LangGraph state via function calls
    • Auto-stores output in LangGraph
    • Separate functions for each operation
    
    """)
    
    uvicorn.run(app, host="0.0.0.0", port=8000, reload=True)
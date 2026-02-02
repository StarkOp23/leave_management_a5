import React, { useState } from 'react';
import { Calendar, Clock, FileText, CheckCircle, AlertTriangle, Loader, RefreshCw, Edit, X, Send, Upload, AlertCircle, ChevronRight, Sparkles, TrendingUp, Zap, Target, Maximize2, Minimize2, Cpu, BrainCircuit, Network, Shield, Database, Rocket, Brain, Cctv, Terminal, Sandwich } from 'lucide-react';

const Agent5CompleteUI = () => {
  const [state, setState] = useState(null);
  const [loading, setLoading] = useState(false);
  const [confirmingPlanIndex, setConfirmingPlanIndex] = useState(null);
  const [error, setError] = useState(null);
  const [showModifyInput, setShowModifyInput] = useState(false);
  const [confirmed, setConfirmed] = useState(false);
  const [selectedPlanData, setSelectedPlanData] = useState(null);
  const [uploadedFile, setUploadedFile] = useState(null);
  const [expandedPlanIndex, setExpandedPlanIndex] = useState(null);
  
  // NEW: Custom plan modification states
  const [modifyMode, setModifyMode] = useState(false);
  const [customPlanInput, setCustomPlanInput] = useState('');
  const [generatingCustomPlan, setGeneratingCustomPlan] = useState(false);

  const BACKEND_URL = 'http://localhost:8000';

  // Generate plans
  const generatePlans = async () => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch(`${BACKEND_URL}/agent5/generate-plans`);
      if (!response.ok) throw new Error('Failed to generate plans');

      const result = await response.json();
      setState(result.data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Regenerate
  const handleRegenerate = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${BACKEND_URL}/agent5/regenerate-plans`);
      if (!response.ok) throw new Error('Failed to regenerate');
      const result = await response.json();
      setState(result.data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Confirm plan
  const handleConfirm = async (planIndex) => {
    setConfirmingPlanIndex(planIndex);
    try {
      const response = await fetch(`${BACKEND_URL}/agent5/confirm-plan`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ plan_id: planIndex })
      });
      if (!response.ok) throw new Error('Failed to confirm');
      const result = await response.json();
      setSelectedPlanData(result.data);
      setConfirmed(true);
      setModifyMode(false); // Exit modify mode
    } catch (err) {
      setError(err.message);
    } finally {
      setConfirmingPlanIndex(null);
    }
  };

  // NEW: Handle modify - shows balance and input field
  const handleModify = async () => {
    try {
      const response = await fetch(`${BACKEND_URL}/agent5/modify-dates`, { method: 'POST' });
      if (!response.ok) throw new Error('Failed to initiate modification');
      
      const result = await response.json();
      
      // Update state with modification data (includes balance)
      setState(result.data);
      setModifyMode(true);
      setShowModifyInput(false);
      setError(null);
    } catch (err) {
      setError(err.message);
    }
  };

  // NEW: Generate custom plan based on employee input
  const handleGenerateCustomPlan = async () => {
    if (!customPlanInput.trim()) {
      setError('Please enter your plan request');
      return;
    }

    setGeneratingCustomPlan(true);
    setError(null);

    try {
      const response = await fetch(`${BACKEND_URL}/agent5/generate-custom-plan`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ employee_request: customPlanInput })
      });

      const result = await response.json();

      if (!response.ok) {
        // Show validation error
        throw new Error(result.detail || 'Failed to generate custom plan');
      }

      // Success - update state with custom plan
      setState(result.data);
      setCustomPlanInput('');
      setModifyMode(false); // Exit modify mode, show the custom plan
    } catch (err) {
      setError(err.message);
    } finally {
      setGeneratingCustomPlan(false);
    }
  };

  // Cancel
  const handleCancel = async () => {
    if (!window.confirm('Cancel leave request?')) return;
    try {
      await fetch(`${BACKEND_URL}/agent5/cancel`, { method: 'POST' });
      alert('❌ Leave request cancelled');
      setState(null);
      setConfirmed(false);
      setModifyMode(false);
    } catch (err) {
      setError(err.message);
    }
  };

  // File upload
  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      setUploadedFile(file);
      alert(`📎 File "${file.name}" ready for upload`);
    }
  };

  const getLeaveTypeColor = (type) => {
    const colors = {
      'CL': 'bg-emerald-900/40 border-emerald-700 text-emerald-300 glow-emerald',
      'PL': 'bg-blue-900/40 border-blue-700 text-blue-300 glow-blue',
      'SL': 'bg-purple-900/40 border-purple-700 text-purple-300 glow-purple',
      'LWP': 'bg-amber-900/40 border-amber-700 text-amber-300 glow-amber'
    };
    return colors[type] || 'bg-gray-900/40 border-gray-700 text-gray-300';
  };

  const getPlanIcon = (index) => {
    const icons = [BrainCircuit, Network, Cpu, Rocket, Brain, Terminal];
    return icons[index % icons.length];
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-950 p-6 relative overflow-hidden">
        {/* Animated background elements */}
        <div className="absolute inset-0">
          <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-cyan-500/10 rounded-full blur-3xl animate-pulse"></div>
          <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl animate-pulse delay-1000"></div>
          <div className="absolute top-3/4 left-3/4 w-48 h-48 bg-emerald-500/10 rounded-full blur-3xl animate-pulse delay-500"></div>
        </div>

        <div className="relative z-10 flex items-center justify-center min-h-screen">
          <div className="glass-panel p-12 max-w-md w-full text-center border border-cyan-500/20 shadow-2xl">
            <div className="relative inline-block mb-8">
              <div className="absolute inset-0 bg-cyan-500/20 blur-xl rounded-full animate-ping"></div>
              <div className="relative">
                <BrainCircuit className="animate-spin text-cyan-400 mx-auto mb-6" size={64} />
                <div className="absolute -inset-1 bg-cyan-500/10 blur-sm rounded-full"></div>
              </div>
            </div>
            <h2 className="text-3xl font-bold bg-gradient-to-r from-cyan-400 to-emerald-400 bg-clip-text text-transparent mb-3">
              {state ? 'ANALYZING' : 'INITIALIZING'}
            </h2>
            <p className="text-gray-400 mb-6 font-mono">Multi-agent system processing...</p>
            <div className="relative h-1 w-48 bg-gray-800 rounded-full mx-auto overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-r from-cyan-500 to-emerald-500 animate-[shimmer_2s_ease-in-out_infinite]"></div>
            </div>
            <div className="mt-4 text-xs text-gray-500 font-mono">AGENT_5 :: LEAVE_OPTIMIZER</div>
          </div>
        </div>
      </div>
    );
  }

  if (confirmed && selectedPlanData) {
    const sel = selectedPlanData.selected_plan;
    const req = state?.leave_request || {};

    return (
      <div className="min-h-screen bg-gray-950 p-6 relative overflow-hidden">
        {/* Background grid */}
        <div className="absolute inset-0 bg-grid-pattern opacity-5"></div>

        <div className="relative z-10 flex items-center justify-center min-h-screen">
          <div className="glass-panel p-8 max-w-3xl w-full border border-emerald-500/20 shadow-2xl">
            <div className="text-center mb-8">
              <div className="relative inline-block mb-6">
                <div className="absolute inset-0 bg-emerald-500/20 blur-xl rounded-full animate-pulse"></div>
                <div className="w-20 h-20 bg-gradient-to-br from-emerald-900/50 to-cyan-900/50 rounded-full flex items-center justify-center mx-auto relative border border-emerald-500/30">
                  <CheckCircle className="text-emerald-400" size={40} />
                </div>
                <div className="absolute -inset-2 border border-emerald-500/10 rounded-full animate-ping"></div>
              </div>

              <h1 className="text-4xl font-bold bg-gradient-to-r from-emerald-400 to-cyan-400 bg-clip-text text-transparent mb-2">
                LEAVE SUBMITTED SUCCESSFULLY
              </h1>
              <p className="text-gray-400 font-mono">State persisted to LangGraph Network</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
              <div className="glass-panel p-6 border border-cyan-500/20">
                <h3 className="font-bold text-gray-300 mb-4 text-lg flex items-center gap-2">
                  <Database className="text-cyan-400" size={20} />
                  <span className="font-mono">REQUEST_DATA</span>
                </h3>
                <div className="space-y-4">
                  {[
                    { label: 'START_DATE', value: req?.start_date },
                    { label: 'END_DATE', value: req?.end_date },
                    { label: 'DURATION', value: `${req?.duration} days` },
                    { label: 'REASON', value: req?.reason }
                  ].map((item, idx) => (
                    <div key={idx} className="flex justify-between items-center py-2 border-b border-gray-800">
                      <span className="text-gray-500 font-mono text-sm">{item.label}</span>
                      <span className="font-semibold text-gray-300 font-mono">{item.value}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="glass-panel p-6 border border-emerald-500/20">
                <h3 className="font-bold text-gray-300 mb-4 text-lg flex items-center gap-2">
                  <Cpu className="text-emerald-400" size={20} />
                  <span className="font-mono">SELECTED_PLAN</span>
                </h3>
                <div className="space-y-4">
                  <div className="flex justify-between items-center py-2 border-b border-gray-800">
                    <span className="text-gray-500 font-mono text-sm">PLAN_ID</span>
                    <span className="font-bold text-gray-300 font-mono">{sel?.plan_name}</span>
                  </div>

                  <div>
                    <span className="text-gray-500 font-mono text-xs">BREAKDOWN</span>
                    <div className="flex flex-wrap gap-2 mt-2">
                      {sel?.leave_breakdown.map((leave, idx) => (
                        <div key={idx} className={`px-3 py-1.5 rounded-lg ${getLeaveTypeColor(leave.type)} border`}>
                          <span className="font-bold text-sm font-mono">
                            {leave.days} {leave.type}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div>
                    <span className="text-gray-500 font-mono text-xs">BALANCE_POST_OP</span>
                    <div className="flex flex-wrap gap-3 mt-2">
                      {Object.entries(sel?.balance_after || {}).map(([type, days]) => (
                        <div key={type} className="flex items-center gap-1 glass-panel px-3 py-1.5 rounded-lg">
                          <span className="text-xs text-gray-500 font-mono">{type.toUpperCase()}</span>
                          <span className="font-bold text-gray-300 font-mono ml-2">{days}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {selectedPlanData.approval_flag && (
              <div className="glass-panel bg-amber-900/20 rounded-xl p-4 mb-6 border border-amber-500/30">
                <p className="text-amber-300 font-medium flex items-center gap-2">
                  <Cctv className="animate-pulse" size={20} />
                  <span className="font-mono">{selectedPlanData.approval_message}</span>
                </p>
              </div>
            )}
            {selectedPlanData.sandwich_message && (
              <div className="glass-panel bg-orange-900/20 rounded-xl p-4 mb-6 border border-orange-500/30">
                <p className="text-orange-300 font-medium flex items-center gap-2">
                  <Sandwich className="animate-pulse" size={20} />
                  <span className="font-mono">{selectedPlanData.sandwich_message}</span>
                </p>
              </div>
            )}

            {selectedPlanData.document_required && (
              <div className="glass-panel bg-blue-900/20 rounded-xl p-4 mb-6 border border-blue-500/30">
                <p className="text-blue-300 font-medium flex items-center gap-2 mb-2">
                  <Network size={20} />
                  <span className="font-mono">{selectedPlanData.document_message}</span>
                </p>
                <p className="text-sm text-blue-400 font-mono">REASON: {selectedPlanData.document_reason}</p>
              </div>
            )}

            <button
              onClick={() => {
                setConfirmed(false);
                setSelectedPlanData(null);
                setState(null);
                setModifyMode(false);
              }}
              className="w-full px-8 py-3 bg-gray-900/50 hover:bg-gray-800/50 text-gray-300 rounded-xl font-medium transition-all duration-300 border border-gray-700 hover:border-cyan-500/50 flex items-center justify-center gap-2 font-mono"
            >
              <Terminal size={16} />
              INITIATE_NEW_REQUEST
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!state) {
    return (
      <div className="min-h-screen bg-gray-950 flex items-center justify-center p-6 relative overflow-hidden">
        {/* Animated background */}
        <div className="absolute inset-0">
          <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-gray-900 via-gray-950 to-black"></div>
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-cyan-500/5 rounded-full blur-3xl"></div>
          <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-purple-500/5 rounded-full blur-3xl"></div>
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-emerald-500/5 rounded-full blur-3xl"></div>
        </div>

        <div className="relative z-10">
          <div className="glass-panel p-12 max-w-2xl w-full text-center border border-cyan-500/20 shadow-2xl">
            <div className="mb-8">
              <div className="relative inline-block mb-6">
                <div className="absolute inset-0 bg-cyan-500/10 blur-2xl rounded-full"></div>
                <div className="w-24 h-24 bg-gradient-to-br from-cyan-900/30 to-emerald-900/30 rounded-full flex items-center justify-center mx-auto relative border border-cyan-500/20">
                  <Brain className="text-cyan-400" size={48} />
                </div>
                <div className="absolute -inset-4 border border-cyan-500/10 rounded-full animate-pulse"></div>
              </div>
              <h1 className="text-5xl font-bold bg-gradient-to-r from-cyan-400 via-emerald-400 to-cyan-400 bg-clip-text text-transparent mb-4 tracking-tighter">
                LEAVE OPTIMIZER
              </h1>
              <p className="text-gray-400 mb-10 font-mono">Multi-agent coordination for optimal leave strategies</p>
            </div>
            <button
              onClick={generatePlans}
              className="group px-12 py-4 bg-gradient-to-r from-cyan-900/40 to-emerald-900/40 hover:from-cyan-900/60 hover:to-emerald-900/60 text-white rounded-xl font-semibold text-lg transition-all duration-300 border border-cyan-500/30 hover:border-cyan-400/50 relative overflow-hidden"
            >
              <span className="absolute inset-0 bg-gradient-to-r from-cyan-500/0 via-cyan-500/20 to-cyan-500/0 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000"></span>
              <span className="relative flex items-center justify-center gap-3">
                <BrainCircuit className="group-hover:animate-pulse" size={24} />
                <span className="font-mono">INITIATE_AGENT_5</span>
                <ChevronRight className="group-hover:translate-x-2 transition-transform" size={24} />
              </span>
            </button>
            <div className="mt-6 text-xs text-gray-600 font-mono">
              SYSTEM_READY :: AWAITING_INPUT
            </div>
          </div>
        </div>
      </div>
    );
  }

  const req = state.leave_request || {};
  const plans = state.leave_plan_options || [];
  const balance = state.current_leave_balance || {};

  return (
    <div className="min-h-screen bg-gray-950 p-6 relative overflow-hidden">
      {/* Background elements */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-b from-gray-900/0 via-gray-950/50 to-black"></div>
        <div className="absolute inset-0 bg-grid-pattern opacity-5"></div>
        <div className="absolute top-1/4 left-10 w-32 h-32 bg-cyan-500/10 rounded-full blur-2xl"></div>
        <div className="absolute bottom-1/4 right-10 w-48 h-48 bg-purple-500/10 rounded-full blur-2xl"></div>
      </div>

      <div className="relative z-10 max-w-7xl mx-auto">

        {/* Header */}
        <div className="glass-panel p-6 mb-6 border border-cyan-500/20">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div>
              <h1 className="text-2xl font-bold bg-gradient-to-r from-cyan-400 to-emerald-400 bg-clip-text text-transparent mb-1">
                AGENT_5 :: STRATEGY_ANALYSIS
              </h1>
              <p className="text-gray-400 font-mono text-sm">
                {modifyMode 
                  ? 'Custom plan mode - Enter your request' 
                  : state.status === 'custom_plan_generated' 
                  ? '1 custom plan generated'
                  : `${plans.length} optimal patterns detected`
                }
              </p>
            </div>
            {!modifyMode && (
              <button
                onClick={handleRegenerate}
                className="group px-5 py-2.5 bg-gray-900/50 hover:bg-gray-800/50 text-gray-300 rounded-lg font-medium transition-all duration-300 border border-gray-700 hover:border-cyan-500/50 flex items-center gap-2 text-sm font-mono"
              >
                <RefreshCw className="group-hover:rotate-180 transition-transform duration-500" size={16} />
                <span>RECALCULATE</span>
              </button>
            )}
          </div>
        </div>

        {/* NEW: Custom Plan Input Mode */}
        {modifyMode && (
          <div className="glass-panel p-6 mb-6 border border-cyan-500/30 shadow-cyan-glow">
            <div className="mb-4">
              <div className="flex items-center gap-3 mb-2">
                <div className="p-2 bg-cyan-900/30 rounded-lg border border-cyan-500/20">
                  <Edit className="text-cyan-400" size={20} />
                </div>
                <h3 className="font-semibold text-gray-300 font-mono">CUSTOM_PLAN_REQUEST</h3>
              </div>
              <p className="text-sm text-gray-400 font-mono mb-4">
                {state.chat_response || `Your current balance: CL: ${balance.CL}, PL: ${balance.PL}`}
              </p>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-xs text-gray-500 font-mono mb-2">ENTER YOUR REQUEST</label>
                <textarea
                  value={customPlanInput}
                  onChange={(e) => setCustomPlanInput(e.target.value)}
                  placeholder="Example: Give me plan with 3 PL and 2 CL"
                  className="w-full px-4 py-3 bg-gray-900/50 border border-gray-700 rounded-lg text-gray-300 placeholder-gray-500 focus:outline-none focus:border-cyan-500/50 focus:ring-1 focus:ring-cyan-500/20 text-sm font-mono resize-none"
                  rows={3}
                  disabled={generatingCustomPlan}
                />
              </div>

              <div className="flex gap-3">
                <button
                  onClick={handleGenerateCustomPlan}
                  disabled={generatingCustomPlan || !customPlanInput.trim()}
                  className="flex-1 px-6 py-3 bg-gradient-to-r from-cyan-900/40 to-emerald-900/40 hover:from-cyan-900/60 hover:to-emerald-900/60 text-gray-300 rounded-lg font-medium transition-all duration-300 border border-cyan-500/30 hover:border-cyan-400/50 flex items-center justify-center gap-2 text-sm font-mono disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {generatingCustomPlan ? (
                    <>
                      <Loader className="animate-spin" size={16} />
                      <span>GENERATING...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles size={16} />
                      <span>GENERATE_PLAN</span>
                    </>
                  )}
                </button>

                <button
                  onClick={() => {
                    setModifyMode(false);
                    setCustomPlanInput('');
                    setError(null);
                  }}
                  className="px-6 py-3 bg-gray-900/50 hover:bg-gray-800/50 text-gray-300 rounded-lg font-medium transition-all duration-300 border border-gray-700 hover:border-red-500/50 flex items-center justify-center gap-2 text-sm font-mono"
                >
                  <X size={16} />
                  <span>Cancel</span>
                </button>
              </div>

              <div className="glass-panel bg-blue-900/10 rounded-lg p-3 border border-blue-500/20">
                <p className="text-xs text-blue-300 font-mono">
                  💡 TIP: Specify leave types and days clearly (e.g., "3 PL and 2 CL", "5 CL only", "2 CL and 3 LWP")
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Leave Request Summary */}
        {!modifyMode && (
          <div className="glass-panel p-6 mb-6 border border-purple-500/20">
            <h2 className="text-lg font-semibold text-gray-300 mb-4 flex items-center gap-3">
              <div className="p-2 bg-gray-900/50 rounded-lg border border-purple-500/20">
                <Calendar className="text-purple-400" size={20} />
              </div>
              <span className="font-mono">REQUEST_SUMMARY</span>
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {[
                { icon: Calendar, label: 'START_DATE', value: req.start_date },
                { icon: Calendar, label: 'END_DATE', value: req.end_date },
                { icon: Clock, label: 'DURATION', value: `${req.duration} days` },
                { icon: FileText, label: 'REASON', value: req.reason }
              ].map((item, idx) => (
                <div key={idx} className="glass-panel p-4 border border-gray-800">
                  <div className="flex items-center gap-2 mb-2">
                    <div className="p-1.5 bg-gray-900/50 rounded-md border border-gray-700">
                      <item.icon className="text-gray-400" size={16} />
                    </div>
                    <p className="text-xs text-gray-500 font-mono">{item.label}</p>
                  </div>
                  <p className="font-semibold text-gray-300 text-sm truncate font-mono">{item.value}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Flags */}
        {!modifyMode && (
          <div className="space-y-3 mb-6">
            {/* Custom Plan Badge */}
            {state.status === 'custom_plan_generated' && (
              <div className="glass-panel bg-cyan-900/20 rounded-xl p-5 border border-cyan-500/30">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-cyan-900/30 rounded-lg border border-cyan-500/20">
                    <Sparkles className="text-cyan-400 animate-pulse" size={20} />
                  </div>
                  <div>
                    <p className="font-medium text-cyan-300 font-mono">{state.chat_response}</p>
                    <p className="text-sm text-cyan-400/80 font-mono mt-1">Request: "{state.custom_request}"</p>
                  </div>
                </div>
              </div>
            )}

            {/* Sandwich Message */}
            {state.sandwich_message && (
              <div className="glass-panel bg-orange-900/20 rounded-xl p-5 border border-orange-500/30">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-orange-900/30 rounded-lg border border-orange-500/20">
                    <Sandwich className="text-orange-400 animate-pulse" size={20} />
                  </div>
                  <p className="font-medium text-orange-300 font-mono">{state.sandwich_message}</p>
                </div>
              </div>
            )}
            {state.approval_flag && (
              <div className="glass-panel bg-amber-900/20 rounded-xl p-5 border border-amber-500/30">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-amber-900/30 rounded-lg border border-amber-500/20">
                    <Cctv className="text-amber-400 animate-pulse" size={20} />
                  </div>
                  <p className="font-medium text-amber-300 font-mono">{state.approval_message}</p>
                </div>
              </div>
            )}

            {state.document_required && (
              <div className="glass-panel bg-blue-900/20 rounded-xl p-5 border border-blue-500/30">
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-blue-900/30 rounded-lg border border-blue-500/20">
                      <Network className="text-blue-400" size={20} />
                    </div>
                    <div>
                      <p className="font-medium text-blue-300 font-mono">{state.document_message}</p>
                      <p className="text-blue-400/80 text-sm font-mono">REASON: {state.document_reason}</p>
                    </div>
                  </div>
                  <label className="cursor-pointer">
                    <div className="px-4 py-2 bg-blue-900/30 hover:bg-blue-800/30 text-gray-300 rounded-lg font-medium transition-colors duration-200 border border-blue-500/30 hover:border-blue-400/50 flex items-center gap-2 text-sm font-mono">
                      <Upload size={16} />
                      {uploadedFile ? `UPLOADED: ${uploadedFile.name.substring(0, 10)}...` : 'UPLOAD_DOC'}
                    </div>
                    <input type="file" className="hidden" onChange={handleFileUpload} accept=".pdf,.jpg,.jpeg,.png" />
                  </label>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Error */}
        {error && (
          <div className="glass-panel bg-red-900/20 rounded-xl p-4 mb-6 border border-red-500/30 flex items-start gap-3">
            <AlertCircle className="text-red-400 flex-shrink-0 mt-0.5" size={16} />
            <p className="text-red-300 text-sm font-mono">{error}</p>
          </div>
        )}

        {/* Plans Grid */}
        {!modifyMode && plans.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
            {plans.map((plan, idx) => {
              const PlanIcon = getPlanIcon(idx);
              const isExpanded = expandedPlanIndex === idx;
              const isConfirming = confirmingPlanIndex === idx;

              return (
                <div
                  key={idx}
                  className={`glass-panel rounded-xl border transition-all duration-300 relative overflow-hidden ${plan.is_recommended
                    ? 'border-emerald-500/30 shadow-emerald-glow'
                    : 'border-gray-800 hover:border-cyan-500/30'
                    } ${isExpanded ? 'lg:col-span-2' : ''}`}
                >
                  {plan.is_recommended && (
                    <div className="absolute top-2 right-2">
                      <div className="px-2 py-1 bg-emerald-900/40 text-emerald-300 text-xs font-bold rounded-full border border-emerald-500/30 font-mono animate-pulse">
                        ⚡ {plan.custom_request ? 'CUSTOM' : 'OPTIMAL'}
                      </div>
                    </div>
                  )}

                  <div className="p-4">
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-gray-900/50 rounded-lg border border-gray-700">
                          <PlanIcon className="text-gray-400" size={18} />
                        </div>
                        <div>
                          <h3 className="font-semibold text-gray-300 text-sm font-mono">{plan.plan_name}</h3>
                          <div className="flex items-center gap-1 mt-1">
                            <span className="text-xs text-gray-500 font-mono">
                              {plan.custom_request ? 'CUSTOM_REQUEST' : `STRATEGY_${idx + 1}`}
                            </span>
                          </div>
                        </div>
                      </div>
                      <button
                        onClick={() => setExpandedPlanIndex(isExpanded ? null : idx)}
                        className="p-1.5 hover:bg-gray-800/50 rounded-lg transition-colors border border-gray-700"
                      >
                        {isExpanded ? (
                          <Minimize2 className="text-gray-500 hover:text-gray-300" size={14} />
                        ) : (
                          <Maximize2 className="text-gray-500 hover:text-gray-300" size={14} />
                        )}
                      </button>
                    </div>

                    {/* Leave Breakdown */}
                    <div className="flex flex-wrap gap-1.5 mb-3">
                      {plan.leave_breakdown.map((leave, i) => (
                        <div key={i} className={`px-2 py-1 rounded-lg ${getLeaveTypeColor(leave.type)} border`}>
                          <span className="font-semibold text-xs font-mono">
                            {leave.days} {leave.type}
                          </span>
                        </div>
                      ))}
                    </div>

                    {/* Balance After */}
                    <div className="glass-panel rounded-lg p-2.5 mb-3 border border-gray-800">
                      <p className="text-xs text-gray-500 font-medium mb-1.5 font-mono">POST_OP_BALANCE</p>
                      <div className="flex flex-wrap gap-2">
                        {Object.entries(plan.balance_after).map(([type, days]) => (
                          <div key={type} className="flex items-center gap-1 bg-gray-900/50 rounded px-2 py-1 border border-gray-700">
                            <span className="text-xs text-gray-500 font-mono">{type.toUpperCase()}</span>
                            <span className="font-semibold text-gray-300 text-sm ml-1 font-mono">{days}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* AI Explanation */}
                    <div className={`glass-panel rounded-lg p-3 border border-blue-500/20 ${isExpanded ? '' : 'max-h-32 overflow-y-auto'}`}>
                      <p className="text-xs text-gray-500 font-medium mb-1.5 font-mono">EXPLANATION</p>
                      <p className="text-xs text-gray-300 leading-relaxed font-mono">
                        {plan.explanation}
                      </p>
                    </div>
                  </div>

                  <div className="px-4 pb-4">
                    <button
                      onClick={() => handleConfirm(idx)}
                      disabled={confirmingPlanIndex !== null}
                      className={`w-full px-4 py-2.5 rounded-lg font-medium transition-all duration-300 flex items-center justify-center gap-2 text-sm font-mono relative overflow-hidden ${isConfirming
                        ? 'bg-gray-800 text-gray-400 cursor-not-allowed'
                        : plan.is_recommended
                          ? 'bg-gradient-to-r from-emerald-900/40 to-emerald-800/40 hover:from-emerald-900/60 hover:to-emerald-800/60 text-emerald-300 border border-emerald-500/30'
                          : 'bg-gradient-to-r from-gray-900/40 to-gray-800/40 hover:from-gray-900/60 hover:to-gray-800/60 text-gray-300 border border-gray-700 hover:border-cyan-500/50'
                        }`}
                    >
                      {isConfirming ? (
                        <>
                          <Loader className="animate-spin" size={14} />
                          <span>CONFIRMING...</span>
                        </>
                      ) : (
                        <>
                          <Shield size={14} />
                          <span>CONFIRM</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Actions */}
        {!modifyMode && (
          <div className="glass-panel p-6 border border-gray-800">
            <h3 className="font-semibold text-gray-300 mb-4 font-mono">SYSTEM_ACTIONS</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <button
                onClick={handleModify}
                className="px-6 py-3 bg-gray-900/50 hover:bg-gray-800/50 text-gray-300 rounded-lg font-medium transition-all duration-300 border border-gray-700 hover:border-cyan-500/50 flex items-center justify-center gap-2 text-sm font-mono"
              >
                <Edit size={16} />
                <span>Request Custom Plan</span>
              </button>
              <button
                onClick={handleCancel}
                className="px-6 py-3 bg-red-900/20 hover:bg-red-900/40 text-red-300 rounded-lg font-medium transition-all duration-300 border border-red-500/30 hover:border-red-400/50 flex items-center justify-center gap-2 text-sm font-mono"
              >
                <X size={16} />
                <span>Cancel</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Add CSS for custom effects */}
      <style jsx>{`
        .glass-panel {
          backdrop-filter: blur(10px);
          background: linear-gradient(135deg, rgba(17, 24, 39, 0.7) 0%, rgba(17, 24, 39, 0.5) 100%);
        }
        
        .bg-grid-pattern {
          background-image: 
            linear-gradient(rgba(6, 182, 212, 0.1) 1px, transparent 1px),
            linear-gradient(90deg, rgba(6, 182, 212, 0.1) 1px, transparent 1px);
          background-size: 50px 50px;
        }
        
        @keyframes shimmer {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(100%); }
        }
        
        .glow-emerald {
          box-shadow: 0 0 10px rgba(16, 185, 129, 0.3);
        }
        
        .glow-blue {
          box-shadow: 0 0 10px rgba(59, 130, 246, 0.3);
        }
        
        .glow-purple {
          box-shadow: 0 0 10px rgba(168, 85, 247, 0.3);
        }
        
        .glow-amber {
          box-shadow: 0 0 10px rgba(245, 158, 11, 0.3);
        }
        
        .shadow-emerald-glow {
          box-shadow: 0 0 20px rgba(16, 185, 129, 0.2);
        }

        .shadow-cyan-glow {
          box-shadow: 0 0 20px rgba(6, 182, 212, 0.2);
        }
      `}</style>
    </div>
  );
};

export default Agent5CompleteUI;
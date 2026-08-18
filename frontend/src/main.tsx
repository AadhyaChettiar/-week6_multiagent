import React, { useEffect, useState } from 'react';
import ReactDOM from 'react-dom/client';
import './style.css';

type AgentName = 'Detective' | 'Examiner' | 'Cops';
type AgentStatusMap = Record<AgentName, boolean>;

type ChatMessage = {
  id: string;
  sender: 'orchestrator' | AgentName;
  content: string;
  timestamp: number;
};

type WorkflowTrace = {
  id: string;
  message: string;
  timestamp: number;
};

const AGENT_ORDER: AgentName[] = ['Detective', 'Examiner', 'Cops'];
const DEFAULT_AGENT_STATUS: AgentStatusMap = {
  Detective: true,
  Examiner: true,
  Cops: true
};

function App() {
  const [agentStatus, setAgentStatus] = useState<AgentStatusMap>(DEFAULT_AGENT_STATUS);
  const [orchestratorInput, setOrchestratorInput] = useState('');
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([
    {
      id: '0',
      sender: 'orchestrator',
      content: 'Welcome to the Multi-Agent Orchestrator. Send instructions to coordinate agents.',
      timestamp: Date.now()
    }
  ]);
  const [workflowTraces, setWorkflowTraces] = useState<WorkflowTrace[]>([
    { id: '0', message: 'Orchestrator initialized', timestamp: Date.now() }
  ]);
  const [messageId, setMessageId] = useState(1);
  const [traceId, setTraceId] = useState(1);

  const toggleAgentStatus = (agent: AgentName) => {
    setAgentStatus((prev) => ({
      ...prev,
      [agent]: !prev[agent]
    }));
    addTrace(`${agent} toggled to ${!agentStatus[agent] ? 'online' : 'offline'}`);
  };

  const addTrace = (message: string) => {
    const newTrace: WorkflowTrace = {
      id: String(traceId),
      message,
      timestamp: Date.now()
    };
    setWorkflowTraces((prev) => [newTrace, ...prev].slice(0, 12));
    setTraceId((prev) => prev + 1);
  };

  const handleSendInstruction = async () => {
    if (!orchestratorInput.trim()) return;

    // Add orchestrator message
    const newMessage: ChatMessage = {
      id: String(messageId),
      sender: 'orchestrator',
      content: orchestratorInput,
      timestamp: Date.now()
    };

    setChatMessages((prev) => [...prev, newMessage]);
    addTrace(`Orchestrator sent instruction: "${orchestratorInput.substring(0, 40)}..."`);
    setMessageId((prev) => prev + 1);

    const availableAgents = AGENT_ORDER.filter((agent) => agentStatus[agent]);
    if (availableAgents.length === 0) {
      const errorMessage: ChatMessage = {
        id: String(messageId + 1),
        sender: 'orchestrator',
        content: 'No agents are online. Enable at least one agent to proceed.',
        timestamp: Date.now()
      };
      setChatMessages((prev) => [...prev, errorMessage]);
      setMessageId((prev) => prev + 2);
      setOrchestratorInput('');
      return;
    }

    // Simulate agent processing
    await new Promise((resolve) => setTimeout(resolve, 800));

    availableAgents.forEach((agent, index) => {
      const agentResponse: ChatMessage = {
        id: String(messageId + 1 + index),
        sender: agent,
        content: `Acknowledged. Processing: "${orchestratorInput.substring(0, 35)}..."`,
        timestamp: Date.now() + 100 * (index + 1)
      };
      setChatMessages((prev) => [...prev, agentResponse]);
      addTrace(`${agent} processing task`);
    });

    setMessageId((prev) => prev + availableAgents.length + 1);
    setOrchestratorInput('');
  };

  const handleClearTraces = () => {
    setWorkflowTraces([]);
    addTrace('Traces cleared by user');
  };

  const onlineCount = AGENT_ORDER.filter((a) => agentStatus[a]).length;

  return (
    <div className="orchestrator-layout">
      {/* Left Panel: Agent Network */}
      <aside className="left-panel">
        <div className="panel-header">
          <h2>Agent Network</h2>
        </div>

        <div className="agent-list">
          {AGENT_ORDER.map((agent) => (
            <div key={agent} className="agent-row">
              <div className="agent-info">
                <span className={`agent-dot ${agentStatus[agent] ? 'online' : 'offline'}`} />
                <span className="agent-name">{agent}</span>
              </div>
              <button
                type="button"
                className={`agent-btn ${agentStatus[agent] ? 'online' : 'offline'}`}
                onClick={() => toggleAgentStatus(agent)}
              >
                {agentStatus[agent] ? 'Online' : 'Offline'}
              </button>
            </div>
          ))}
        </div>

        <div className="agent-summary">
          <p className="summary-label">Status</p>
          <p className="summary-value">
            {onlineCount}/{AGENT_ORDER.length} Online
          </p>
        </div>
      </aside>

      {/* Center Panel: Orchestrator Interface */}
      <main className="center-panel">
        <div className="panel-header">
          <h2>Orchestrator Control</h2>
        </div>

        <div className="messages-container">
          {chatMessages.map((msg) => (
            <div key={msg.id} className={`message message-${msg.sender}`}>
              <div className="message-sender">
                <span className={`sender-badge ${msg.sender === 'orchestrator' ? 'you' : 'agent'}`}>
                  {msg.sender === 'orchestrator' ? 'You' : msg.sender}
                </span>
              </div>
              <p className="message-text">{msg.content}</p>
              <span className="message-time">
                {new Date(msg.timestamp).toLocaleTimeString()}
              </span>
            </div>
          ))}
        </div>

        <div className="input-section">
          <textarea
            className="instruction-input"
            placeholder="Enter instructions for the agents..."
            value={orchestratorInput}
            onChange={(e) => setOrchestratorInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && e.ctrlKey) {
                handleSendInstruction();
              }
            }}
            rows={3}
          />
          <button
            type="button"
            className="send-btn primary-button"
            onClick={handleSendInstruction}
            disabled={!orchestratorInput.trim() || onlineCount === 0}
          >
            Send Instruction
          </button>
        </div>
      </main>

      {/* Right Panel: Traces and Workflow */}
      <aside className="right-panel">
        <div className="panel-header">
          <h2>Workflow Traces</h2>
          {workflowTraces.length > 1 && (
            <button
              type="button"
              className="clear-traces-btn secondary-button"
              onClick={handleClearTraces}
            >
              Clear
            </button>
          )}
        </div>

        <div className="traces-container">
          {workflowTraces.map((trace) => (
            <div key={trace.id} className="trace-entry">
              <span className="trace-time">
                {new Date(trace.timestamp).toLocaleTimeString()}
              </span>
              <p className="trace-message">{trace.message}</p>
            </div>
          ))}
        </div>
      </aside>
    </div>
  );
}

const root = ReactDOM.createRoot(document.getElementById('app')!);
root.render(React.createElement(App));

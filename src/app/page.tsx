"use client";

import React, { useState, useEffect, useRef } from 'react';
import dynamic from 'next/dynamic';

// Dynamically import ForceGraph2D because it's a client-side component (uses browser APIs)
const ForceGraph2D = dynamic(() => import('react-force-graph-2d'), { ssr: false });

export default function App() {
  const [chatLog, setChatLog] = useState<{ sender: "user" | "ai", text: string, data?: any, sql?: string, graph?: any }[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const [activeGraph, setActiveGraph] = useState<any>(null);
  const fgRef = useRef<any>(null);
  
  // Selection state for Details Panel
  const [selectedNode, setSelectedNode] = useState<any>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [chatLog]);

  // Trigger resize when sidebar opens/closes to ensure graphfills container
  useEffect(() => {
    const timer = setTimeout(() => {
      window.dispatchEvent(new Event('resize'));
    }, 300);
    return () => clearTimeout(timer);
  }, [selectedNode]);

  // Apply D3 Forces after engine starts (using the ref)
  useEffect(() => {
    if (fgRef.current) {
      // Set link distance
      fgRef.current.d3Force('link')?.distance(160);
      // Set charge strength (repulsion)
      fgRef.current.d3Force('charge')?.strength(-420);
    }
  }, [activeGraph]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    const userText = input;
    setInput("");
    setChatLog(prev => [...prev, { sender: "user", text: userText }]);
    setLoading(true);
    setSelectedNode(null); 

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          message: userText,
          lastSql: chatLog.filter(m => m.sender === "ai" && m.sql).slice(-1)[0]?.sql
        })
      });
      const data = await res.json();

      if (data.error) throw new Error(data.error);

      setChatLog(prev => [...prev, {
        sender: "ai",
        text: data.explanation || "Query successful.",
        sql: data.sql,
        data: data.data,
        graph: data.graph
      }]);

      setActiveGraph({
         nodes: data.graph?.nodes || [],
         links: data.graph?.links || []
      });

    } catch (err: any) {
      setChatLog(prev => [...prev, { sender: "ai", text: `Error: ${err.message}` }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="layout">
      {/* GRAPH VISUALIZATION PANEL */}
      <div className="graph-container">
        <div className="graph-top-bar">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="var(--accent)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2v20" /><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" /></svg>
          Supply Chain Topology: Risk Propagation
        </div>
        {activeGraph ? (
          <ForceGraph2D
            ref={fgRef}
            graphData={activeGraph}
            backgroundColor="#0f172a"

            cooldownTicks={350}
            d3AlphaDecay={0.015}
            d3VelocityDecay={0.3}

            nodeRelSize={6}

            nodeCanvasObject={(node: any, ctx, globalScale) => {
              const size = (node.val || 6) / globalScale

              ctx.beginPath()
              ctx.arc(node.x, node.y, size, 0, 2 * Math.PI, false)
              ctx.fillStyle = node.color || "#888"
              ctx.fill()

              ctx.font = `${12 / globalScale}px Inter`
              ctx.fillStyle = "#e2e8f0"
              ctx.textAlign = "center"
              ctx.fillText(node.label, node.x, node.y + size + 6 / globalScale)
            }}

            linkWidth={1.6}
            linkColor={() => "#94a3b8"}

            linkDirectionalArrowLength={6}
            linkDirectionalArrowRelPos={1}

            linkDirectionalParticles={2}
            linkDirectionalParticleSpeed={0.004}

            onNodeClick={(node: any) => {
              console.log("🖱️ CLICKED NODE (DEBUG):", node);
              setSelectedNode(node)
              fgRef.current.centerAt(node.x, node.y, 600)
              fgRef.current.zoom(3, 600)
            }}

            onNodeHover={(node: any) => {
              const fg = fgRef.current
              if (fg?.container) {
                fg.container.style.cursor = node ? "pointer" : "default"
              }
            }}

            onEngineStop={() => {
              if (activeGraph) {
                console.log("📐 GRAPH SIZE (DEBUG):", activeGraph.nodes.length, "nodes,", activeGraph.links.length, "links");
              }
              fgRef.current?.zoomToFit(600)
            }}
          />
        ) : (
          <div className="empty-graph">
            <div className="empty-graph-content">
              <h3>System Topology</h3>
              <p>Execute a query to visualize node relationships and risk dependencies.</p>
            </div>
          </div>
        )}

        {/* LEGEND PANEL */}
        <div className="graph-legend">
           <div className="legend-title">Entity Key</div>
           <div className="legend-item"><span className="legend-dot" style={{ backgroundColor: "#10b981" }}></span> Sales Orders</div>
           <div className="legend-item"><span className="legend-dot" style={{ backgroundColor: "#3b82f6" }}></span> Deliveries</div>
           <div className="legend-item"><span className="legend-dot" style={{ backgroundColor: "#8b5cf6" }}></span> Billing Docs</div>
           <div className="legend-item"><span className="legend-dot" style={{ backgroundColor: "#eab308" }}></span> Customers</div>
           <div className="legend-item"><span className="legend-dot" style={{ backgroundColor: "#0f172a", border: "1px solid #94a3b8" }}></span> Payments</div>
           <div className="legend-item"><span className="legend-dot" style={{ backgroundColor: "#6366f1" }}></span> Materials</div>
        </div>
      </div>

      {/* DETAILS SIDE-PANEL (REFACTORED TO SIDEBAR) */}
      {selectedNode && (
        <div className="details-panel slide-right">
          <div className="details-header">
             <span className="dot" style={{ backgroundColor: selectedNode.color }}></span>
             {selectedNode.type} Details
             <button className="close-btn" onClick={() => setSelectedNode(null)}>&times;</button>
          </div>
          <div className="details-body">
             <div className="detail-item">
                <span className="label">Entity ID:</span>
                <span className="value standout">{selectedNode.label}</span>
             </div>
              <div className="detail-item">
                 <span className="label">Status:</span>
                 <span className="value" style={{ color: selectedNode.color || 'var(--text-main)', fontWeight: 600 }}>
                    {selectedNode.type === "Order" ? (
                      selectedNode.color === "#ef4444" ? "⚠️ CRITICAL BLOCK" : 
                      selectedNode.color === "#f97316" ? "🔸 MEDIUM RISK" : "✅ HEALTHY"
                    ) : (
                      selectedNode.type === "Product" ? "📦 MATERIAL / PRODUCT" : 
                      selectedNode.type === "Customer" ? "👤 CUSTOMER ENTITY" : 
                      selectedNode.type === "Delivery" ? "🚚 OUTBOUND DELIVERY" :
                      selectedNode.type === "Billing" ? "📑 BILLING DOCUMENT" :
                      selectedNode.type === "Payment" ? "💰 CLEARING / PAYMENT" : "DETAILS"
                    )}
                 </span>
              </div>
             <hr/>
             <div className="detail-item">
                <span className="label">Delivery Block:</span>
                <span className="value">{selectedNode.block || "None"}</span>
             </div>
             <div className="detail-item">
                <span className="label">Credit Status:</span>
                <span className="value">{selectedNode.credit || "A (Cleared)"}</span>
             </div>
             <div className="detail-item">
                <span className="label">Delivery Status:</span>
                <span className="value">{selectedNode.status || "N/A"}</span>
             </div>
             <div className="detail-item">
                <span className="label">Billing Status:</span>
                <span className="value">{selectedNode.billingStatus || "N/A"}</span>
             </div>
             <div className="detail-item">
                <span className="label">Category:</span>
                <span className="value">{selectedNode.category || "N/A"}</span>
             </div>
             {selectedNode.riskScore > 0 && (
                <div className="detail-item" style={{ marginTop: '8px', padding: '10px', background: 'rgba(239, 68, 68, 0.1)', borderRadius: '8px', border: '1px solid rgba(239, 68, 68, 0.2)' }}>
                   <span className="label" style={{ color: '#ef4444' }}>Calculated Risk Level:</span>
                   <span className="value" style={{ fontSize: '1.1rem', fontWeight: 800, color: '#ef4444' }}>
                      {selectedNode.riskScore >= 4 ? "🚨 HIGH" : (selectedNode.riskScore >= 2 ? "⚠️ MEDIUM" : "🛡️ LOW")}
                      <small style={{ fontSize: '0.7rem', marginLeft: '6px', opacity: 0.8 }}>(Score: {selectedNode.riskScore})</small>
                   </span>
                </div>
             )}
             <div className="detail-hint">Click any node to explore supply chain impacts.</div>
          </div>
        </div>
      )}

      {/* CHAT INTERFACE PANEL */}
      <div className="chat-panel">
        <div className="chat-header">O2C Conversational Explorer</div>
        <div className="chat-messages" ref={scrollRef}>
          {chatLog.length === 0 && (
            <div className="message ai">
              Hello! Use me to explore the SAP dataset. I can query <b>Sales Orders</b>, <b>Customers</b>, and <b>Materials</b>.
              <br/><br/>
              <i>Try asking: "Which products are currently at risk?"</i>
            </div>
          )}
          {chatLog.map((msg, i) => (
            <div key={i} className={`message ${msg.sender}`}>
              <div className="message-content">{msg.text}</div>
              {msg.sql && <div className="code-block">{msg.sql}</div>}
              {msg.data && msg.data.length > 0 && (
                <div className="message-data">
                  <div className="data-summary">{msg.data.length} records retrieved</div>
                  <div className="table-wrapper">
                    <table>
                      <thead>
                        <tr>
                          {Object.keys(msg.data[0]).map(k => <th key={k}>{k}</th>)}
                        </tr>
                      </thead>
                      <tbody>
                        {msg.data.slice(0, 5).map((row: any, ri: number) => (
                          <tr key={ri}>
                            {Object.values(row).map((val: any, ci: number) => (
                              <td key={ci}>{String(val)}</td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  {msg.data.length > 5 && <div className="table-footer">Showing first 5 rows...</div>}
                </div>
              )}
            </div>
          ))}
          {loading && <div className="message ai" style={{ opacity: 0.7 }}>Analyzing dependencies...</div>}
        </div>
        <form onSubmit={handleSend} className="chat-input-container">
          <input
            type="text"
            className="chat-input"
            value={input}
            onChange={e => setInput(e.target.value)}
            placeholder="Search dataset (e.g., risk, priority, customers)..."
          />
        </form>
      </div>
    </div>
  );
}

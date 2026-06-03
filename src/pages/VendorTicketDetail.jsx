import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router";
import { fetchVendorTicket, resolveVendorTicket } from "../api/vendorTickets";

export default function VendorTicketDetail() {
  const { ticketId } = useParams();
  const navigate = useNavigate();
  
  const [ticket, setTicket] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [resolving, setResolving] = useState(false);
  const [resolveSuccess, setResolveSuccess] = useState(false);

  useEffect(() => {
    let isMounted = true;
    setLoading(true);
    setError(null);
    setResolveSuccess(false);

    fetchVendorTicket(ticketId)
      .then((res) => {
        if (isMounted) setTicket(res.data);
      })
      .catch((err) => {
        if (isMounted) setError(err.message || "Failed to load ticket details.");
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    return () => { isMounted = false; };
  }, [ticketId]);

  const handleResolve = async () => {
    if (!window.confirm("Are you sure you want to resolve this ticket?")) return;
    
    setResolving(true);
    setError(null);
    try {
      await resolveVendorTicket(ticketId);
      setResolveSuccess(true);
      // Update local state to reflect resolved status without a full refetch
      setTicket((prev) => ({
        ...prev,
        status: "RESOLVED",
        resolvedAt: new Date().toISOString()
      }));
      
      // Auto-hide success message after 3 seconds
      setTimeout(() => setResolveSuccess(false), 3000);
    } catch (err) {
      setError(err.message || "Failed to resolve ticket.");
    } finally {
      setResolving(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-4 border-violet-500 border-t-transparent rounded-full animate-spin"></div>
          <span className="text-slate-600 font-medium animate-pulse">Loading ticket details...</span>
        </div>
      </div>
    );
  }

  if (error && !ticket) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
        <div className="bg-white p-8 rounded-2xl shadow-sm border border-red-100 max-w-md w-full text-center">
          <div className="text-4xl mb-4">⚠️</div>
          <h2 className="text-xl font-bold text-slate-800 mb-2">Error Loading Ticket</h2>
          <p className="text-slate-500 mb-6">{error}</p>
          <button 
            onClick={() => navigate("/vendor")}
            className="px-6 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium rounded-lg transition-colors"
          >
            Go Back
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 pb-12">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button
              onClick={() => navigate(-1)}
              className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-slate-100 text-slate-500 transition-colors"
              title="Go Back"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18"></path></svg>
            </button>
            <div>
              <h1 className="text-xl font-bold text-slate-800 flex items-center gap-3">
                Ticket Details
                {ticket && <StatusBadge status={ticket.status} />}
              </h1>
              <p className="text-sm text-slate-500 font-mono mt-0.5">{ticket?.id}</p>
            </div>
          </div>
          
          {ticket?.status === "OPEN" && (
            <button
              onClick={handleResolve}
              disabled={resolving}
              className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:from-violet-700 hover:to-fuchsia-700 text-white text-sm font-semibold rounded-lg shadow-sm shadow-violet-500/30 transition-all disabled:opacity-70 disabled:cursor-not-allowed transform hover:-translate-y-0.5 active:translate-y-0"
            >
              {resolving ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                  Resolving...
                </>
              ) : (
                <>
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path></svg>
                  Resolve Ticket
                </>
              )}
            </button>
          )}
        </div>
      </header>

      {/* Notifications */}
      {resolveSuccess && (
        <div className="max-w-5xl mx-auto px-6 mt-6">
          <div className="bg-emerald-50 border border-emerald-200 text-emerald-700 px-4 py-3 rounded-lg flex items-center gap-3 animate-fade-in-down">
            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd"></path></svg>
            <span className="font-medium">Ticket resolved successfully!</span>
          </div>
        </div>
      )}

      <main className="max-w-5xl mx-auto px-6 mt-8">
        {ticket && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            
            {/* Left Column: Details */}
            <div className="lg:col-span-2 space-y-6">
              
              {/* Vendor & Order Info */}
              <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
                <div className="px-6 py-4 border-b border-slate-100 bg-slate-50/50">
                  <h2 className="text-lg font-semibold text-slate-800">Vendor & Order Details</h2>
                </div>
                <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-y-6 gap-x-8">
                  <DetailItem label="Vendor Name" value={ticket.vendorName} />
                  <DetailItem label="Vendor Phone" value={ticket.vendorPhone} />
                  <DetailItem label="Vendor Email" value={ticket.vendorEmail} />
                  <div className="col-span-1 md:col-span-2 border-t border-slate-100 pt-4 mt-2"></div>
                  <DetailItem label="Order Number" value={ticket.orderNumber} highlight />
                  <DetailItem label="Order Amount" value={ticket.orderAmount ? `₹${ticket.orderAmount}` : null} />
                  <DetailItem label="Store Name" value={ticket.storeName} className="col-span-1 md:col-span-2" />
                  <DetailItem label="Order Status" value={ticket.orderStatus} />
                </div>
              </div>

              {/* Chat Summary */}
              <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
                <div className="px-6 py-4 border-b border-slate-100 bg-slate-50/50">
                  <h2 className="text-lg font-semibold text-slate-800">Chat Summary</h2>
                </div>
                <div className="p-6 bg-slate-50/30">
                  {ticket.chatSummary ? (
                    <div className="space-y-4 font-mono text-sm">
                      {ticket.chatSummary.split('\n').map((line, idx) => {
                        if (!line.trim()) return null;
                        const isUser = line.startsWith('USER:');
                        const isBot = line.startsWith('BOT:');
                        
                        return (
                          <div key={idx} className={`p-3 rounded-lg ${isUser ? 'bg-violet-50 text-violet-900 border border-violet-100 ml-4' : isBot ? 'bg-white text-slate-700 border border-slate-200 mr-4' : 'bg-transparent text-slate-600'}`}>
                            {line}
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="text-center py-8 text-slate-400 italic">No chat summary available.</div>
                  )}
                </div>
              </div>
              
              {/* Description (If any) */}
              {ticket.description && (
                <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
                  <div className="px-6 py-4 border-b border-slate-100 bg-slate-50/50">
                    <h2 className="text-lg font-semibold text-slate-800">Additional Description</h2>
                  </div>
                  <div className="p-6 text-slate-700 leading-relaxed whitespace-pre-wrap">
                    {ticket.description}
                  </div>
                </div>
              )}
            </div>

            {/* Right Column: Ticket Metadata */}
            <div className="space-y-6">
              <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
                <div className="px-6 py-4 border-b border-slate-100 bg-slate-50/50">
                  <h2 className="text-lg font-semibold text-slate-800">Ticket Information</h2>
                </div>
                <div className="p-6 flex flex-col gap-5">
                  <DetailItem label="Category" value={ticket.category} />
                  <DetailItem label="Assigned To" value={ticket.assignedTo} />
                  <div className="border-t border-slate-100 pt-4"></div>
                  <DetailItem label="Created At" value={formatDateWithTime(ticket.createdAt)} />
                  <DetailItem label="Updated At" value={formatDateWithTime(ticket.updatedAt)} />
                  <DetailItem label="Resolved At" value={formatDateWithTime(ticket.resolvedAt)} />
                </div>
              </div>

              {/* Technical IDs */}
              <div className="bg-slate-100 rounded-2xl border border-slate-200 overflow-hidden text-xs">
                <div className="px-4 py-3 border-b border-slate-200 font-semibold text-slate-600 uppercase tracking-wider">
                  Technical IDs
                </div>
                <div className="p-4 flex flex-col gap-3 font-mono text-slate-500 break-all">
                  <div>
                    <span className="block text-slate-400 mb-0.5">Session ID:</span>
                    {ticket.sessionId || "—"}
                  </div>
                  <div>
                    <span className="block text-slate-400 mb-0.5">Vendor ID:</span>
                    {ticket.vendorId || "—"}
                  </div>
                  <div>
                    <span className="block text-slate-400 mb-0.5">Order ID:</span>
                    {ticket.orderId || "—"}
                  </div>
                </div>
              </div>
            </div>

          </div>
        )}
      </main>
    </div>
  );
}

function DetailItem({ label, value, highlight, className = "" }) {
  return (
    <div className={`flex flex-col gap-1 ${className}`}>
      <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">{label}</span>
      <span className={`text-sm ${highlight ? 'font-bold text-violet-700' : 'font-medium text-slate-800'}`}>
        {value || "—"}
      </span>
    </div>
  );
}

function StatusBadge({ status }) {
  const s = status?.toUpperCase();
  let colors = "bg-slate-100 text-slate-700 border-slate-200";
  
  if (s === "OPEN") {
    colors = "bg-amber-100 text-amber-800 border-amber-200";
  } else if (s === "RESOLVED" || s === "CLOSED") {
    colors = "bg-emerald-100 text-emerald-800 border-emerald-200";
  } else if (s === "IN_PROGRESS") {
    colors = "bg-violet-100 text-violet-800 border-violet-200";
  }

  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold border uppercase tracking-wide ${colors}`}>
      {status ? status.replace("_", " ") : "—"}
    </span>
  );
}

function formatDateWithTime(iso) {
  if (!iso) return "—";
  const d = new Date(iso);
  return d.toLocaleString('en-US', { 
    month: 'short', 
    day: 'numeric', 
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
}

import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router";
import { fetchVendorTickets, fetchVendorTicketStats } from "../api/vendorTickets";

const STATUS_OPTIONS = ["", "OPEN", "RESOLVED", "CLOSED", "IN_PROGRESS"];
const PAGE_SIZE = 50;

export default function VendorTicketList() {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();

  const status = searchParams.get("status") ?? "";
  const page = parseInt(searchParams.get("page") ?? "0", 10);

  const [ticketsData, setTicketsData] = useState(null);
  const [statsData, setStatsData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let isMounted = true;
    
    async function loadData() {
      setLoading(true);
      setError(null);
      try {
        const [statsRes, ticketsRes] = await Promise.all([
          fetchVendorTicketStats(),
          fetchVendorTickets({ status, page, size: PAGE_SIZE })
        ]);
        if (isMounted) {
          setStatsData(statsRes.data);
          setTicketsData(ticketsRes.data);
        }
      } catch (err) {
        if (isMounted) {
          setError(err.message || "An error occurred while fetching data.");
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    }

    loadData();
    return () => { isMounted = false; };
  }, [status, page]);

  function setParam(key, value) {
    const next = new URLSearchParams(searchParams);
    if (value === "" || value === null) next.delete(key);
    else next.set(key, String(value));
    if (key !== "page") next.delete("page");
    setSearchParams(next);
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 pb-12">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 px-8 py-5 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <h1 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-violet-600 to-fuchsia-600">
            Vendor Support Tickets
          </h1>
          <div className="flex items-center gap-4">
            <button 
              onClick={() => navigate("/")}
              className="text-sm font-semibold text-slate-600 hover:text-blue-600 px-3 py-1.5 rounded-md hover:bg-blue-50 transition-colors"
            >
              Switch to Consumer Dashboard
            </button>
            <span className="text-sm text-slate-400 font-medium hidden md:inline">|</span>
            <span className="text-sm text-slate-500 font-medium">Admin Dashboard</span>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-8 mt-8 space-y-8">
        
        {/* Stats Section */}
        {statsData && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <StatCard 
              title="Total Tickets" 
              value={statsData.total} 
              icon="🎫" 
              gradient="from-slate-700 to-slate-900" 
            />
            <StatCard 
              title="Open Tickets" 
              value={statsData.open} 
              icon="🔥" 
              gradient="from-amber-500 to-orange-600" 
            />
            <StatCard 
              title="Resolved Tickets" 
              value={statsData.resolved} 
              icon="✨" 
              gradient="from-emerald-500 to-teal-600" 
            />
          </div>
        )}

        {/* Filter and List Section */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden flex flex-col">
          
          {/* Controls Bar */}
          <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
            <div className="flex items-center gap-3">
              <label className="text-sm font-semibold text-slate-600">Filter by Status</label>
              <div className="relative">
                <select
                  value={status}
                  onChange={(e) => setParam("status", e.target.value)}
                  className="appearance-none border border-slate-300 rounded-lg pl-4 pr-10 py-2 text-sm font-medium bg-white focus:outline-none focus:ring-2 focus:ring-violet-500/50 focus:border-violet-500 transition-all cursor-pointer hover:border-slate-400"
                >
                  {STATUS_OPTIONS.map((s) => (
                    <option key={s} value={s}>
                      {s === "" ? "All Statuses" : s.replace("_", " ")}
                    </option>
                  ))}
                </select>
                <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-slate-500">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
                </div>
              </div>
            </div>
            
            {ticketsData && !loading && (
              <div className="text-sm text-slate-500 font-medium">
                Showing {ticketsData.numberOfElements} of {ticketsData.totalElements}
              </div>
            )}
          </div>

          {/* Content Area */}
          <div className="relative min-h-[400px]">
            {loading && (
              <div className="absolute inset-0 bg-white/60 backdrop-blur-sm flex items-center justify-center z-10">
                <div className="flex flex-col items-center gap-3">
                  <div className="w-8 h-8 border-4 border-violet-500 border-t-transparent rounded-full animate-spin"></div>
                  <span className="text-sm font-medium text-slate-600 animate-pulse">Loading data...</span>
                </div>
              </div>
            )}

            {error && (
              <div className="p-12 text-center flex flex-col items-center justify-center">
                <div className="w-16 h-16 bg-red-100 text-red-500 rounded-full flex items-center justify-center mb-4 text-2xl">⚠️</div>
                <h3 className="text-lg font-semibold text-slate-800 mb-1">Failed to load tickets</h3>
                <p className="text-slate-500">{error}</p>
              </div>
            )}

            {!loading && !error && ticketsData?.empty && (
              <div className="p-16 text-center flex flex-col items-center justify-center">
                <div className="text-5xl mb-4 opacity-50">📭</div>
                <h3 className="text-lg font-semibold text-slate-700 mb-1">No tickets found</h3>
                <p className="text-slate-500 text-sm">Try adjusting your filters or check back later.</p>
              </div>
            )}

            {!loading && !error && !ticketsData?.empty && ticketsData && (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50 text-slate-500 text-xs uppercase tracking-wider font-semibold border-b border-slate-200">
                      <th className="px-6 py-4">Vendor</th>
                      <th className="px-6 py-4">Order / Store</th>
                      <th className="px-6 py-4">Category</th>
                      <th className="px-6 py-4">Status</th>
                      <th className="px-6 py-4 text-right">Created</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {ticketsData.content.map((ticket) => (
                      <tr
                        key={ticket.id}
                        onClick={() => navigate(`/vendor/tickets/${ticket.id}`)}
                        className="group hover:bg-violet-50/50 cursor-pointer transition-colors duration-200"
                      >
                        <td className="px-6 py-4">
                          <div className="font-medium text-slate-800">{ticket.vendorName || "Unknown Vendor"}</div>
                          <div className="text-xs text-slate-500 mt-1 font-mono">{ticket.id.split('-')[0]}</div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="text-sm font-medium text-slate-700">{ticket.orderNumber || "—"}</div>
                          <div className="text-xs text-slate-500 mt-1 line-clamp-1 max-w-[200px]" title={ticket.storeName}>
                            {ticket.storeName || "—"}
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <span className="text-sm text-slate-600 bg-slate-100 px-2 py-1 rounded-md">
                            {ticket.category || "—"}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <StatusBadge status={ticket.status} />
                        </td>
                        <td className="px-6 py-4 text-right">
                          <div className="text-sm text-slate-700">{formatDate(ticket.createdAt)}</div>
                          <div className="text-xs text-slate-400 mt-1">{formatTime(ticket.createdAt)}</div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Pagination Footer */}
          {!loading && !error && ticketsData && ticketsData.totalPages > 1 && (
            <div className="px-6 py-4 border-t border-slate-200 bg-slate-50/50 flex items-center justify-between">
              <span className="text-sm font-medium text-slate-600">
                Page <span className="text-slate-900">{page + 1}</span> of <span className="text-slate-900">{ticketsData.totalPages}</span>
              </span>
              <div className="flex gap-2">
                <button
                  disabled={page === 0}
                  onClick={() => setParam("page", page - 1)}
                  className="px-4 py-2 text-sm font-medium rounded-lg border border-slate-300 bg-white text-slate-700 shadow-sm disabled:opacity-50 disabled:cursor-not-allowed hover:bg-slate-50 hover:text-slate-900 transition-colors focus:outline-none focus:ring-2 focus:ring-violet-500/50"
                >
                  Previous
                </button>
                <button
                  disabled={page >= ticketsData.totalPages - 1}
                  onClick={() => setParam("page", page + 1)}
                  className="px-4 py-2 text-sm font-medium rounded-lg border border-slate-300 bg-white text-slate-700 shadow-sm disabled:opacity-50 disabled:cursor-not-allowed hover:bg-slate-50 hover:text-slate-900 transition-colors focus:outline-none focus:ring-2 focus:ring-violet-500/50"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

function StatCard({ title, value, icon, gradient }) {
  return (
    <div className={`relative overflow-hidden rounded-2xl bg-gradient-to-br ${gradient} p-6 shadow-lg transform transition-transform hover:-translate-y-1`}>
      <div className="relative z-10 flex items-start justify-between">
        <div>
          <h3 className="text-white/80 text-sm font-medium uppercase tracking-wider mb-1">{title}</h3>
          <p className="text-white text-4xl font-bold tracking-tight">{value}</p>
        </div>
        <div className="text-4xl opacity-90">{icon}</div>
      </div>
      <div className="absolute -bottom-6 -right-6 w-32 h-32 bg-white opacity-10 rounded-full blur-2xl"></div>
    </div>
  );
}

function StatusBadge({ status }) {
  const s = status?.toUpperCase();
  let colors = "bg-slate-100 text-slate-700 border-slate-200";
  
  if (s === "OPEN") {
    colors = "bg-amber-50 text-amber-700 border-amber-200";
  } else if (s === "RESOLVED" || s === "CLOSED") {
    colors = "bg-emerald-50 text-emerald-700 border-emerald-200";
  } else if (s === "IN_PROGRESS") {
    colors = "bg-violet-50 text-violet-700 border-violet-200";
  }

  return (
    <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold border ${colors}`}>
      {status ? status.replace("_", " ") : "—"}
    </span>
  );
}

function formatDate(iso) {
  if (!iso) return "—";
  const d = new Date(iso);
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

function formatTime(iso) {
  if (!iso) return "";
  const d = new Date(iso);
  return d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
}

import axios from "axios";

const BASE = "https://chatbot-service-eb2k.onrender.com";

// Admin Consumer Ticketing APIs

export async function fetchTicketStats() {
  const response = await axios.get(`${BASE}/consumer/admin/tickets/stats`);
  return response;
}

export async function fetchTickets({ status, page, size }) {
  const params = { page, size };
  if (status) params.status = status;
  
  const response = await axios.get(`${BASE}/consumer/admin/tickets`, { params });
  return response;
}

export function fetchTicket(ticketId) {
  return axios.get(`${BASE}/consumer/admin/tickets/${ticketId}`);
}

export function resolveTicket(ticketId) {
  // Pass an empty payload as it seems the structure is flexible
  return axios.put(`${BASE}/consumer/admin/tickets/${ticketId}/resolve`, {});
}

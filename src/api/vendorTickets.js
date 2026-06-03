import axios from "axios";

const BASE = "https://chatbot-service-eb2k.onrender.com";

// Admin Vendor Ticketing APIs

export async function fetchVendorTicketStats() {
  const response = await axios.get(`${BASE}/vendor/admin/tickets/stats`);
  return response;
}

export async function fetchVendorTickets({ status, page, size }) {
  const params = { page, size };
  if (status) params.status = status;

  const response = await axios.get(`${BASE}/vendor/admin/tickets`, { params });
  console.log("this is response for all vendor tickets", response);
  return response;
}

export async function fetchVendorTicket(ticketId) {

  const response = await axios.get(`${BASE}/vendor/admin/tickets/${ticketId}`);
  console.log(response);
  return response;
}

export function resolveVendorTicket(ticketId) {
  // Pass an empty payload as the consumer API does
  return axios.put(`${BASE}/vendor/admin/tickets/${ticketId}/resolve`, {});
}

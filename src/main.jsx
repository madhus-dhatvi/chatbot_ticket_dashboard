import ReactDOM from "react-dom/client";
import { createBrowserRouter } from "react-router";
import { RouterProvider } from "react-router/dom";
import './index.css'
import TicketList from "./pages/TicketList.jsx";
import TicketDetail from "./pages/TicketDetail.jsx";
import VendorTicketList from "./pages/VendorTicketList.jsx";
import VendorTicketDetail from "./pages/VendorTicketDetail.jsx";

const router = createBrowserRouter([
  { path: "/", element: <TicketList /> },
  { path: "/tickets/:ticketId", element: <TicketDetail /> },
  { path: "/vendor", element: <VendorTicketList /> },
  { path: "/vendor/tickets/:ticketId", element: <VendorTicketDetail /> },
]);

ReactDOM.createRoot(document.getElementById("root")).render(
  <RouterProvider router={router} />
);


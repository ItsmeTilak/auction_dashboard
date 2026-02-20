import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./globals.css";
import { AuctionDataProvider } from "@/context/AuctionDataContext";

createRoot(document.getElementById("root")!).render(
  <AuctionDataProvider>
    <App />
  </AuctionDataProvider>,
);

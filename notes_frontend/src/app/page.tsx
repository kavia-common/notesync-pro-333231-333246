"use client";

/**
 * Home Page — Root route that renders the authenticated Dashboard.
 *
 * Flow: AppEntryFlow
 * Contract:
 * - If authenticated → shows Dashboard with 3-panel notes UI
 * - If not authenticated → ProtectedRoute redirects to /login
 */

import React from "react";
import ProtectedRoute from "@/components/ProtectedRoute";
import Dashboard from "@/components/Dashboard";

// PUBLIC_INTERFACE
/**
 * Home page that wraps the Dashboard in authentication protection.
 */
export default function Home() {
  return (
    <ProtectedRoute>
      <Dashboard />
    </ProtectedRoute>
  );
}

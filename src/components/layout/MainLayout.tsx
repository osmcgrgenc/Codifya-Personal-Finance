"use client";

import { Sidebar } from "./Sidebar";
import { Topbar } from "./Topbar";
import { ReactNode, useState } from "react";

export function MainLayout({ children }: { children: ReactNode }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen flex flex-col bg-gray-50 dark:bg-gray-950">
      <Topbar />
      <div className="flex flex-1">
        {/* Sidebar: mobile toggle */}
        <div className="block sm:hidden">
          <button
            className="btn btn-ghost m-2"
            onClick={() => setSidebarOpen((v) => !v)}
            aria-label="Menüyü Aç/Kapat"
          >
            {sidebarOpen ? "Kapat" : "Menü"}
          </button>
        </div>
        <div className={`fixed inset-y-0 left-0 z-40 w-64 transition-transform bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-gray-800 sm:static sm:translate-x-0 ${sidebarOpen ? "translate-x-0" : "-translate-x-full"} sm:block`}>
          <Sidebar />
        </div>
        <main className="flex-1 p-4 sm:ml-0 ml-0 w-full">
          {children}
        </main>
      </div>
    </div>
  );
}
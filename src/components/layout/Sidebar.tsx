"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const navItems = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/accounts", label: "Hesaplar" },
  { href: "/transactions", label: "İşlemler" },
  { href: "/reminders", label: "Hatırlatmalar" },
  { href: "/settings", label: "Ayarlar" },
];

export function Sidebar() {
  const pathname = usePathname();
  return (
    <aside className="w-full sm:w-64 bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-gray-800 h-full flex flex-col p-4">
      <nav className="flex flex-col gap-2">
        {navItems.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={`rounded px-3 py-2 font-medium transition-colors text-sm
              ${pathname.startsWith(item.href)
                ? "bg-primary text-white dark:bg-primary"
                : "hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-700 dark:text-gray-200"}
            `}
          >
            {item.label}
          </Link>
        ))}
      </nav>
    </aside>
  );
}
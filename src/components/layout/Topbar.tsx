"use client";

export function Topbar() {
  return (
    <header className="w-full h-16 flex items-center justify-between px-4 border-b border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900">
      <div className="font-bold text-lg tracking-tight">Codifya Finans</div>
      <div className="flex items-center gap-2">
        {/* Kullanıcı menüsü veya avatar buraya gelecek */}
        <button className="btn btn-ghost">Kullanıcı</button>
      </div>
    </header>
  );
}
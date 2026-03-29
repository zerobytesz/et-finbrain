"use client"; // 🟢 Required for interactive buttons

import { useState } from "react";
import { useRouter } from "next/navigation";
import { RotateCw } from "lucide-react";

export default function RefreshButton() {
  const router = useRouter();
  const [isRefreshing, setIsRefreshing] = useState(false);

  const handleRefresh = () => {
    setIsRefreshing(true);

    // 🟢 This triggers Next.js to re-run the async Page functions
    router.refresh();

    // Visual feedback for 1 second
    setTimeout(() => {
      setIsRefreshing(false);
    }, 1000);
  };

  return (
    <button
      onClick={handleRefresh}
      disabled={isRefreshing}
      className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-800/50 text-white text-[10px] font-black uppercase tracking-[0.2em] rounded-xl transition-all shadow-[0_0_20px_rgba(79,70,229,0.3)] border border-indigo-400/50 active:scale-95"
    >
      <RotateCw
        size={14}
        className={`${isRefreshing ? "animate-spin" : ""} transition-transform`}
      />
      {isRefreshing ? "Syncing..." : "Refresh Feed"}
    </button>
  );
}

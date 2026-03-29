"use client";

import dynamic from "next/dynamic";

const MarketChat = dynamic(() => import("@/components/chat/MarketChat"), {
  ssr: false,
  loading: () => (
    <div className="min-h-screen bg-black flex items-center justify-center">
      <div className="flex flex-col items-center gap-4">
        <div className="w-12 h-12 border-2 border-indigo-500/20 border-t-indigo-500 rounded-full animate-spin" />
        <p className="font-mono text-[9px] uppercase tracking-[0.4em] text-indigo-500">
          Linking Neural Hub...
        </p>
      </div>
    </div>
  ),
});

export default function ChatPage() {
  return (
    <main className="min-h-screen bg-black px-4 py-8 md:p-10">
      <MarketChat />
    </main>
  );
}

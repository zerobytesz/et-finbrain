"use client";

import dynamic from "next/dynamic";

const ChartClient = dynamic(() => import("./ChartClient"), {
  ssr: false,
  loading: () => (
    <div className="min-h-screen bg-black flex items-center justify-center">
      <div className="flex flex-col items-center gap-4">
        <div className="w-16 h-1 w-32 bg-indigo-500/10 rounded-full overflow-hidden">
          <div className="h-full bg-indigo-500 animate-progress w-[40%]" />
        </div>
        <p className="font-mono text-[9px] uppercase tracking-[0.5em] text-indigo-500">
          Loading Market Core...
        </p>
      </div>
    </div>
  ),
});

export default function Page() {
  return (
    <main className="min-h-screen bg-black text-white p-6 md:p-12">
      <ChartClient />
    </main>
  );
}

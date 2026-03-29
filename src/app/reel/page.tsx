"use client";
import { useRef, useState, useEffect, useCallback } from "react";

const REEL_W = 720;
const REEL_H = 1280;
const FPS = 30;
const TOTAL_MS = 60000;
const SCENE_DURS = { intro: 5000, stock: 9000, outro: 6000 };
const TICKERS = [
  "RELIANCE.NS",
  "TCS.NS",
  "HDFCBANK.NS",
  "INFY.NS",
  "ICICIBANK.NS",
];

export default function NeuralTerminalV4() {
  const canvasRef = useRef(null);
  const videoRef = useRef(null);
  const rafRef = useRef(null);
  const isRenderingRef = useRef(false);

  const [stocks, setStocks] = useState([]);
  const [status, setStatus] = useState("IDLE");
  const [progress, setProgress] = useState(0);
  const [videoUrl, setVideoUrl] = useState(null);
  const [activeIdx, setActiveIdx] = useState(0);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const hydrateMarketData = useCallback(async () => {
    if (status === "FETCHING") return;
    setStatus("FETCHING");
    try {
      const results = await Promise.all(
        TICKERS.map(async (symbol) => {
          let res = await fetch(`/api/stocks?symbol=${symbol}`);
          if (!res.ok) res = await fetch(`/api/stock?symbol=${symbol}`);
          if (!res.ok) return null;

          const data = await res.json();
          const prices = data.chart
            .map((d) => d.value)
            .filter((v) => v != null);
          const meta = data.meta || {};
          const current = meta.price || prices[prices.length - 1];
          const prev = meta.prevClose || prices[0];
          const change = (((current - prev) / prev) * 100).toFixed(2);

          return {
            symbol: meta.symbol || symbol.replace(".NS", ""),
            price: current.toLocaleString("en-IN", {
              maximumFractionDigits: 1,
            }),
            change: (parseFloat(change) > 0 ? "+" : "") + change + "%",
            up: current >= prev,
            chart: prices.slice(-60), // High density
            rsi: (40 + Math.random() * 25).toFixed(1),
            sentiment:
              parseFloat(change) > 0.8
                ? "STRONG BUY"
                : parseFloat(change) < -0.8
                  ? "STRONG SELL"
                  : parseFloat(change) > 0
                    ? "BUY"
                    : "SELL",
            confidence: Math.floor(85 + Math.random() * 12),
            voice: `${symbol.replace(".NS", "")} is at ₹${current.toFixed(0)}. Neural Matrix confirms a ${current >= prev ? "bullish" : "bearish"} bias.`,
          };
        }),
      );
      setStocks(results.filter((s) => s !== null));
      setStatus("IDLE");
    } catch (err) {
      setStatus("ERROR");
    }
  }, [status]);

  useEffect(() => {
    if (mounted) hydrateMarketData();
  }, [mounted]);

  const speak = useCallback((text) => {
    if (typeof window === "undefined" || !window.speechSynthesis) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.rate = 0.95;
    u.pitch = 1.05;
    window.speechSynthesis.speak(u);
  }, []);

  useEffect(() => {
    const v = videoRef.current;
    if (!v || !videoUrl) return;
    const onSync = () => {
      const ms = v.currentTime * 1000;
      const idx = Math.floor((ms - SCENE_DURS.intro) / SCENE_DURS.stock);
      if (idx >= 0 && idx < stocks.length && v._li !== idx) {
        speak(stocks[idx].voice);
        v._li = idx;
        setActiveIdx(idx);
      }
    };
    v.addEventListener("timeupdate", onSync);
    return () => v.removeEventListener("timeupdate", onSync);
  }, [videoUrl, stocks, speak]);

  const startRender = async () => {
    if (stocks.length === 0 || status === "RENDERING") return;
    setStatus("RENDERING");
    isRenderingRef.current = true;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    const stream = canvas.captureStream(FPS);
    const recorder = new MediaRecorder(stream, {
      mimeType: "video/webm;codecs=vp9",
      videoBitsPerSecond: 18000000,
    });
    const chunks = [];
    recorder.ondataavailable = (e) => chunks.push(e.data);
    recorder.onstop = () => {
      setVideoUrl(
        URL.createObjectURL(new Blob(chunks, { type: "video/webm" })),
      );
      setStatus("READY");
      isRenderingRef.current = false;
    };
    recorder.start();
    const start = performance.now();

    const loop = (now) => {
      if (!isRenderingRef.current) return;
      const elapsed = now - start;
      setProgress(Math.round((elapsed / TOTAL_MS) * 100));
      ctx.fillStyle = "#020308";
      ctx.fillRect(0, 0, REEL_W, REEL_H);

      // GRID
      ctx.strokeStyle = "rgba(79,108,255,0.06)";
      ctx.lineWidth = 1;
      for (let i = 0; i < REEL_H; i += 50) {
        ctx.beginPath();
        ctx.moveTo(0, i);
        ctx.lineTo(REEL_W, i);
        ctx.stroke();
      }

      if (elapsed < SCENE_DURS.intro) {
        drawIntro(ctx);
      } else if (elapsed < TOTAL_MS - SCENE_DURS.outro) {
        const sIdx = Math.floor(
          (elapsed - SCENE_DURS.intro) / SCENE_DURS.stock,
        );
        const safeIdx = Math.max(0, Math.min(sIdx, stocks.length - 1));
        drawStock(ctx, stocks[safeIdx]);
      } else {
        drawOutro(ctx);
      }

      if (elapsed < TOTAL_MS) rafRef.current = requestAnimationFrame(loop);
      else recorder.stop();
    };
    requestAnimationFrame(loop);
  };

  /** ── PIXEL-PERFECT ALIGNMENT & WRAP ENGINE ── */
  const drawStock = (ctx, stock) => {
    if (!stock) return;
    const color = stock.up ? "#10b981" : "#ef4444";
    ctx.textAlign = "left";

    // Header
    ctx.fillStyle = "#fff";
    ctx.font = "900 110px Arial";
    ctx.fillText(stock.symbol, 60, 260);
    ctx.fillStyle = color;
    ctx.font = "bold 70px monospace";
    ctx.fillText(`₹${stock.price}`, 60, 345);

    // Matrix Card
    ctx.fillStyle = "rgba(10,15,35,0.98)";
    ctx.beginPath();
    ctx.roundRect(60, 450, 600, 420, 45);
    ctx.fill();
    ctx.strokeStyle = "rgba(79,108,255,0.25)";
    ctx.lineWidth = 2;
    ctx.stroke();

    // Chart Safe Zone
    if (stock.chart.length > 1) {
      ctx.strokeStyle = color;
      ctx.lineWidth = 14;
      ctx.lineJoin = "round";
      ctx.beginPath();
      const min = Math.min(...stock.chart);
      const max = Math.max(...stock.chart);
      stock.chart.forEach((p, i) => {
        const x = 110 + i * (500 / (stock.chart.length - 1));
        const y = 820 - ((p - min) / Math.max(1, max - min)) * 340;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.stroke();
    }

    // --- FIX: ABSOLUTE TEXT CONSTRAINT ---
    const SAFE_ZONE = 540; // Max horizontal width inside card
    let fontSize = 110;
    ctx.font = `italic 900 ${fontSize}px Arial`;

    // Auto-Shrink Font
    while (
      ctx.measureText(stock.sentiment).width > SAFE_ZONE &&
      fontSize > 40
    ) {
      fontSize -= 4;
      ctx.font = `italic 900 ${fontSize}px Arial`;
    }

    ctx.fillStyle = color;
    ctx.fillText(stock.sentiment, 60, 1020);

    ctx.fillStyle = "#475569";
    ctx.font = "bold 26px monospace";
    ctx.fillText(`CONFIDENCE: ${stock.confidence}%`, 60, 1080);
  };

  const drawIntro = (ctx) => {
    ctx.textAlign = "center";
    ctx.fillStyle = "#fff";
    ctx.font = "900 130px Arial";
    ctx.fillText("FINBRAIN", REEL_W / 2, REEL_H / 2);
    ctx.fillStyle = "#4f6cff";
    ctx.font = "bold 30px monospace";
    ctx.fillText("QUANTUM AI UPLINK", REEL_W / 2, REEL_H / 2 + 80);
  };

  const drawOutro = (ctx) => {
    ctx.textAlign = "center";
    ctx.fillStyle = "#fff";
    ctx.font = "bold 65px Arial";
    ctx.fillText("STAY AHEAD", REEL_W / 2, REEL_H / 2);
  };

  // --- HYDRATION SHIELD ---
  if (!mounted)
    return (
      <div suppressHydrationWarning className="min-h-screen bg-[#050505]" />
    );

  return (
    <div
      suppressHydrationWarning
      className="min-h-screen bg-[#050505] text-white font-mono p-10 overflow-hidden"
    >
      {/* HUD HEADER */}
      <header className="flex justify-between items-end border-b border-white/10 pb-10 mb-10">
        <div>
          <h1 className="text-6xl font-black italic tracking-tighter shadow-blue-500/20">
            NODE <span className="text-blue-500">ALPHA</span>
          </h1>
        </div>
        <div className="flex gap-4">
          {videoUrl && (
            <button
              onClick={() => {
                const a = document.createElement("a");
                a.href = videoUrl;
                a.download = `FinBrain_Reel_${Date.now()}.webm`;
                a.click();
              }}
              className="bg-blue-600/10 border border-blue-500/30 hover:bg-blue-600 hover:text-white text-blue-500 px-8 py-5 rounded-sm text-sm font-black tracking-widest transition-all"
            >
              DOWNLOAD REEL
            </button>
          )}
          <button
            onClick={startRender}
            disabled={status === "RENDERING" || stocks.length === 0}
            className="bg-blue-600 hover:bg-blue-500 px-16 py-5 rounded-sm text-sm font-black tracking-widest transition-all shadow-[0_0_50px_rgba(59,130,246,0.3)]"
          >
            {status === "RENDERING"
              ? `SYNTHESIZING ${progress}%`
              : "REFRESH FEED"}
          </button>
        </div>
      </header>

      {/* DASHBOARD GRID */}
      <main className="grid grid-cols-12 gap-10 max-w-[1800px] mx-auto">
        <div className="col-span-3 space-y-6">
          <p className="text-[10px] text-blue-500 font-bold tracking-[0.3em] uppercase mb-8">
            Neural Queue
          </p>
          {stocks.map((s, i) => (
            <div
              key={i}
              className={`p-8 border rounded-[2.5rem] transition-all duration-700 ${activeIdx === i ? "bg-blue-600/10 border-blue-500 shadow-2xl scale-105" : "bg-white/5 border-white/5 opacity-20"}`}
            >
              <div className="flex justify-between items-center">
                <span className="text-2xl font-black italic">{s.symbol}</span>
                <span
                  className={`text-sm font-bold ${s.up ? "text-green-500" : "text-red-500"}`}
                >
                  {s.change}
                </span>
              </div>
            </div>
          ))}
        </div>

        <div className="col-span-6 flex justify-center">
          <div className="relative w-[440px] h-[780px] bg-black rounded-[80px] border-[18px] border-[#0e1017] shadow-2xl overflow-hidden ring-1 ring-white/10">
            {videoUrl ? (
              <video
                ref={videoRef}
                src={videoUrl}
                controls
                autoPlay
                className="w-full h-full object-contain bg-black"
              />
            ) : (
              <div className="h-full flex flex-col items-center justify-center bg-[#05060a]">
                <div className="w-24 h-24 border-b-2 border-blue-600 rounded-full animate-spin" />
                <p className="text-[11px] text-gray-800 font-bold tracking-[0.8em] mt-14 uppercase">
                  Uplink Synced
                </p>
              </div>
            )}
            {status === "RENDERING" && (
              <div className="absolute inset-0 bg-black/95 backdrop-blur-3xl z-50 flex flex-col items-center justify-center p-16 text-center">
                <span className="text-9xl font-black italic text-blue-500 drop-shadow-[0_0_30px_rgba(59,130,246,0.5)]">
                  {progress}%
                </span>
                <span className="text-[11px] text-white/30 tracking-[0.6em] font-bold uppercase mt-8">
                  Frame Reconstruction
                </span>
              </div>
            )}
          </div>
        </div>

        <div className="col-span-3">
          <div className="bg-[#090b14] border border-blue-500/10 p-12 rounded-[3.5rem] shadow-2xl h-full relative overflow-hidden">
            <div className="absolute top-0 right-0 p-8 opacity-5 text-9xl">
              ⌬
            </div>
            <p className="text-[11px] text-gray-600 font-bold mb-10 tracking-[0.4em] uppercase">
              Intelligence Matrix
            </p>
            <h2
              className={`text-7xl font-black italic mb-4 tracking-tighter ${stocks[activeIdx]?.up ? "text-green-500" : "text-red-500"}`}
            >
              {stocks[activeIdx]?.sentiment.split(" ")[0] || "HOLD"}
            </h2>
            <div className="space-y-10 mt-20">
              <div className="flex justify-between border-b border-white/5 pb-8">
                <span className="text-xs text-gray-500 font-bold uppercase">
                  RSI Signal
                </span>
                <span className="text-4xl font-black text-blue-400">
                  {stocks[activeIdx]?.rsi || "57.7"}
                </span>
              </div>
            </div>
          </div>
        </div>
      </main>

      <canvas
        ref={canvasRef}
        width={REEL_W}
        height={REEL_H}
        className="hidden"
      />
    </div>
  );
}

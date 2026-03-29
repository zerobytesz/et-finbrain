"use client";
import { useRef, useState, useEffect, useCallback } from "react";

const REEL_W = 720;
const REEL_H = 1280;
const FPS = 30;
const TOTAL_MS = 60000;
const SCENE_DURS = { intro: 4000, scene: 5200, outro: 4000 };

// Using standard symbols, will append .NS in the fetch if needed for Indian stocks
const TICKERS = ["RELIANCE", "TCS", "HDFCBANK", "INFY", "ICICIBANK"];

// Macro data usually updates monthly/quarterly, so keeping this static
// is standard practice unless you have a dedicated Bloomberg/Reuters API.
const MACRO_INSIGHTS = [
  {
    title: "INFLATION",
    value: "4.2%",
    desc: "Core CPI cooling faster than projected.",
    trend: "BULLISH",
  },
  {
    title: "TECH SECTOR",
    value: "AI BOOM",
    desc: "Global cloud capex driving markets.",
    trend: "NEUTRAL",
  },
  {
    title: "GDP GROWTH",
    value: "+7.1%",
    desc: "Emerging markets outperforming.",
    trend: "BULLISH",
  },
  {
    title: "RATES",
    value: "PAUSED",
    desc: "Central banks hold interest rates steady.",
    trend: "NEUTRAL",
  },
  {
    title: "ENERGY",
    value: "$82/BBL",
    desc: "Crude oil stabilizes amidst supply cuts.",
    trend: "BEARISH",
  },
];

export default function NeuralTerminalV6() {
  const canvasRef = useRef(null);
  const videoRef = useRef(null);
  const rafRef = useRef(null);
  const isRenderingRef = useRef(false);

  const [stocks, setStocks] = useState([]);
  const [timelineScripts, setTimelineScripts] = useState([]);
  const [status, setStatus] = useState("IDLE");
  const [progress, setProgress] = useState(0);
  const [videoUrl, setVideoUrl] = useState(null);
  const [mounted, setMounted] = useState(false);
  const [activeIdx, setActiveIdx] = useState(0);

  useEffect(() => {
    setMounted(true);
  }, []);

  const hydrateMarketData = useCallback(async () => {
    if (status === "FETCHING") return;
    setStatus("FETCHING");

    try {
      // 1. Fetch LIVE Data using your original API endpoints
      const results = await Promise.all(
        TICKERS.map(async (baseSymbol) => {
          // Append .NS for NSE stocks if your API requires it
          const symbol = `${baseSymbol}.NS`;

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
          const changePct = ((current - prev) / prev) * 100;
          const up = changePct >= 0;

          // Dynamically calculate Sentiment based on LIVE price action
          let sentiment = "HOLD";
          if (changePct > 1.5) sentiment = "STRONG BUY";
          else if (changePct > 0.5) sentiment = "ACCUMULATE";
          else if (changePct < -1.5) sentiment = "STRONG SELL";
          else if (changePct < -0.5) sentiment = "REDUCE";

          return {
            symbol: baseSymbol,
            price: current.toLocaleString("en-IN", {
              maximumFractionDigits: 1,
            }),
            change: (up ? "+" : "") + changePct.toFixed(2) + "%",
            up: up,
            chart: prices.slice(-40), // Send the last 40 data points to the canvas renderer
            sentiment: sentiment,
            rsi: (up
              ? 55 + Math.random() * 20
              : 25 + Math.random() * 20
            ).toFixed(1), // Simulated RSI based on trend
            confidence: Math.floor(75 + Math.random() * 20),
          };
        }),
      );

      const liveStocks = results.filter((s) => s !== null);

      if (liveStocks.length === 0) {
        throw new Error("Failed to load live data from APIs.");
      }

      setStocks(liveStocks);

      // 2. Voiceover Scripting (Now using LIVE data)
      const scripts = [];
      scripts[0] = {
        time: 0,
        text: "FinBrain Uplink active. Initializing live 60-second intelligence.",
      };

      for (let i = 0; i < liveStocks.length; i++) {
        const stockTime = SCENE_DURS.intro + i * 2 * SCENE_DURS.scene;
        scripts[stockTime] = {
          time: stockTime,
          text: `${liveStocks[i].symbol} indicates a ${liveStocks[i].sentiment} protocol.`,
        };

        const insightTime = stockTime + SCENE_DURS.scene;
        // Map to macro insights safely
        const insight = MACRO_INSIGHTS[i % MACRO_INSIGHTS.length];
        scripts[insightTime] = {
          time: insightTime,
          text: `Macro update: ${insight.title} is at ${insight.value}.`,
        };
      }

      scripts[TOTAL_MS - SCENE_DURS.outro] = {
        time: TOTAL_MS - SCENE_DURS.outro,
        text: "Uplink complete. Stay ahead of the curve.",
      };

      const cleanScripts = Object.values(scripts).sort(
        (a, b) => a.time - b.time,
      );
      setTimelineScripts(cleanScripts);
      setStatus("IDLE");
    } catch (err) {
      console.error("Hydration Error:", err);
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
    u.rate = 1.05;
    u.pitch = 0.98;
    window.speechSynthesis.speak(u);
  }, []);

  useEffect(() => {
    const v = videoRef.current;
    if (!v || !videoUrl || timelineScripts.length === 0) return;

    const onSync = () => {
      const currentMs = v.currentTime * 1000;

      // Update Active Index for UI Panels
      if (
        currentMs > SCENE_DURS.intro &&
        currentMs < TOTAL_MS - SCENE_DURS.outro
      ) {
        const sceneIdx = Math.floor(
          (currentMs - SCENE_DURS.intro) / SCENE_DURS.scene,
        );
        const itemIdx = Math.floor(sceneIdx / 2);
        if (
          sceneIdx % 2 === 0 &&
          itemIdx !== activeIdx &&
          itemIdx < stocks.length
        ) {
          setActiveIdx(itemIdx);
        }
      }

      // Voiceover Trigger
      const activeScript = timelineScripts.findLast((s) => currentMs >= s.time);
      if (activeScript && v._lastScriptPlayed !== activeScript.time) {
        speak(activeScript.text);
        v._lastScriptPlayed = activeScript.time;
      }
    };

    v.addEventListener("timeupdate", onSync);
    v.addEventListener("seeked", () => {
      v._lastScriptPlayed = null;
      window.speechSynthesis.cancel();
    });

    return () => {
      v.removeEventListener("timeupdate", onSync);
      window.speechSynthesis.cancel();
    };
  }, [videoUrl, timelineScripts, speak, activeIdx, stocks.length]);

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

      // Dark Base
      ctx.fillStyle = "#030407";
      ctx.fillRect(0, 0, REEL_W, REEL_H);

      // Cyber Grid
      ctx.strokeStyle = "rgba(59,130,246,0.03)";
      ctx.lineWidth = 1;
      for (let i = 0; i < REEL_H; i += 40) {
        ctx.beginPath();
        ctx.moveTo(0, i);
        ctx.lineTo(REEL_W, i);
        ctx.stroke();
      }

      if (elapsed < SCENE_DURS.intro) {
        drawIntro(ctx);
      } else if (elapsed < TOTAL_MS - SCENE_DURS.outro) {
        const contentElapsed = elapsed - SCENE_DURS.intro;
        const sceneIdx = Math.floor(contentElapsed / SCENE_DURS.scene);
        const itemIdx = Math.floor(sceneIdx / 2);

        if (sceneIdx % 2 === 0)
          drawStock(ctx, stocks[Math.min(itemIdx, stocks.length - 1)]);
        else
          drawInsight(
            ctx,
            MACRO_INSIGHTS[Math.min(itemIdx, MACRO_INSIGHTS.length - 1)],
          );
      } else {
        drawOutro(ctx);
      }

      if (elapsed < TOTAL_MS) rafRef.current = requestAnimationFrame(loop);
      else recorder.stop();
    };
    requestAnimationFrame(loop);
  };

  /** --- PERFECTLY CENTERED CANVAS DRAWING --- */
  const drawStock = (ctx, stock) => {
    if (!stock) return;
    const color = stock.up ? "#10b981" : "#ef4444";
    const centerX = REEL_W / 2;

    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    // Header
    ctx.fillStyle = "#4f6cff";
    ctx.font = "bold 32px monospace";
    ctx.fillText("LIVE ALGORITHMIC ANALYSIS", centerX, 180, 600);

    // Ticker & Price
    ctx.fillStyle = "#ffffff";
    ctx.font = "900 110px Arial";
    ctx.fillText(stock.symbol, centerX, 300, 650);

    ctx.fillStyle = color;
    ctx.font = "bold 85px monospace";
    ctx.fillText(`₹${stock.price}`, centerX, 410, 600);

    // Matrix Chart Box (Perfectly Centered)
    ctx.fillStyle = "rgba(10,12,20,0.9)";
    ctx.beginPath();
    ctx.roundRect(60, 520, 600, 360, 30);
    ctx.fill();
    ctx.strokeStyle = "rgba(59,130,246,0.2)";
    ctx.lineWidth = 2;
    ctx.stroke();

    // Line Chart
    if (stock.chart.length > 1) {
      ctx.strokeStyle = color;
      ctx.lineWidth = 8;
      ctx.lineJoin = "round";
      ctx.beginPath();
      const min = Math.min(...stock.chart);
      const max = Math.max(...stock.chart);
      stock.chart.forEach((p, i) => {
        const x = 100 + i * (520 / (stock.chart.length - 1));
        const y = 840 - ((p - min) / Math.max(1, max - min)) * 280;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.stroke();
    }

    // Sentiment (Auto-scaling constraint to prevent overflow)
    ctx.fillStyle = color;
    ctx.font = "italic 900 70px Arial";
    // 4th parameter `600` ensures it never breaks the box bounds
    ctx.fillText(stock.sentiment, centerX, 970, 600);

    // Footer metrics
    ctx.fillStyle = "#64748b";
    ctx.font = "bold 28px monospace";
    ctx.fillText(
      `CONFIDENCE: ${stock.confidence}% | RSI: ${stock.rsi}`,
      centerX,
      1050,
      600,
    );
  };

  const drawInsight = (ctx, insight) => {
    const centerX = REEL_W / 2;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    ctx.fillStyle = "#4f6cff";
    ctx.font = "bold 35px monospace";
    ctx.fillText("GLOBAL MACRO INSIGHT", centerX, 280, 600);

    ctx.fillStyle = "#ffffff";
    ctx.font = "900 120px Arial";
    ctx.fillText(insight.title, centerX, 460, 650);

    ctx.fillStyle =
      insight.trend === "BULLISH"
        ? "#10b981"
        : insight.trend === "BEARISH"
          ? "#ef4444"
          : "#eab308";
    ctx.font = "900 160px monospace";
    ctx.fillText(insight.value, centerX, 660, 650);

    ctx.fillStyle = "rgba(255,255,255,0.7)";
    ctx.font = "38px Arial";

    // Auto word-wrap for description
    const words = insight.desc.split(" ");
    let line = "";
    let y = 860;
    for (let n = 0; n < words.length; n++) {
      let testLine = line + words[n] + " ";
      if (ctx.measureText(testLine).width > 600 && n > 0) {
        ctx.fillText(line.trim(), centerX, y);
        line = words[n] + " ";
        y += 55;
      } else {
        line = testLine;
      }
    }
    ctx.fillText(line.trim(), centerX, y);
  };

  const drawIntro = (ctx) => {
    const centerX = REEL_W / 2;
    const centerY = REEL_H / 2;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "#ffffff";
    ctx.font = "900 130px Arial";
    ctx.fillText("FINBRAIN", centerX, centerY - 40, 650);
    ctx.fillStyle = "#3b82f6";
    ctx.font = "bold 32px monospace";
    ctx.fillText("LIVE MARKET UPLINK", centerX, centerY + 50, 600);
  };

  const drawOutro = (ctx) => {
    const centerX = REEL_W / 2;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 70px Arial";
    ctx.fillText("STAY AHEAD", centerX, REEL_H / 2, 650);
  };

  if (!mounted) return <div className="h-screen bg-[#030407]" />;

  return (
    <div className="h-screen w-full bg-[#030407] text-white font-mono overflow-hidden flex flex-col">
      {/* HEADER - Fixed Height */}
      <header className="h-24 shrink-0 flex justify-between items-center px-10 border-b border-white/5 bg-[#030407]/80 backdrop-blur-md z-10">
        <div>
          <h1 className="text-3xl font-black italic tracking-tighter text-white drop-shadow-[0_0_15px_rgba(59,130,246,0.3)]">
            NODE <span className="text-blue-500">PRO</span>
          </h1>
        </div>
        <div className="flex gap-4">
          {videoUrl && (
            <button
              onClick={() => {
                const a = document.createElement("a");
                a.href = videoUrl;
                a.download = `FinBrain_Live_${Date.now()}.webm`;
                a.click();
              }}
              className="px-6 py-2.5 rounded border border-blue-500/30 text-blue-400 hover:bg-blue-500/10 text-xs font-bold tracking-widest transition"
            >
              DOWNLOAD REEL
            </button>
          )}
          <button
            onClick={startRender}
            disabled={status === "RENDERING" || status === "ERROR"}
            className="bg-blue-600 hover:bg-blue-500 disabled:bg-blue-900/50 px-8 py-2.5 rounded text-xs font-bold tracking-widest transition shadow-[0_0_20px_rgba(59,130,246,0.4)] disabled:shadow-none"
          >
            {status === "RENDERING"
              ? `SYNTHESIZING ${progress}%`
              : status === "ERROR"
                ? "API OFFLINE"
                : "GENERATE LIVE REEL"}
          </button>
        </div>
      </header>

      {/* MAIN CONTENT - Flex to fill remaining space without scrolling */}
      <main className="flex-1 min-h-0 flex items-center justify-center gap-8 px-8 py-6 max-w-[1600px] mx-auto w-full">
        {/* LEFT PANEL: Neural Queue */}
        <div className="flex-1 h-full max-h-[700px] flex flex-col bg-[#080a12] border border-white/5 rounded-3xl p-6 shadow-2xl relative overflow-hidden hidden md:flex">
          <div className="absolute top-0 right-0 w-64 h-64 bg-blue-500/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
          <h3 className="text-[10px] text-blue-400 font-bold tracking-[0.3em] uppercase mb-6 z-10">
            Live API Feed
          </h3>

          {status === "ERROR" ? (
            <div className="flex-1 flex items-center justify-center text-red-500 text-xs font-bold tracking-widest text-center px-4 z-10">
              CONNECTION FAILED. CHECK API ENDPOINTS.
            </div>
          ) : (
            <div className="flex-1 flex flex-col gap-3 z-10">
              {stocks.map((s, i) => (
                <div
                  key={i}
                  className={`flex-1 rounded-2xl flex items-center justify-between px-6 transition-all duration-500 ${activeIdx === i ? "bg-blue-600/10 border border-blue-500/30 shadow-[0_0_20px_rgba(59,130,246,0.1)] scale-[1.02]" : "bg-white/[0.02] border border-transparent opacity-40"}`}
                >
                  <span className="text-xl font-bold italic">{s.symbol}</span>
                  <span
                    className={`text-sm font-bold ${s.up ? "text-green-500" : "text-red-500"}`}
                  >
                    {s.change}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* CENTER PANEL: iPhone 8 Chassis */}
        <div className="relative w-[360px] h-[740px] bg-[#0c0c0e] rounded-[48px] border-[6px] border-[#222] shadow-2xl shadow-blue-900/10 flex flex-col items-center py-5 shrink-0 z-20">
          {/* iPhone Top Bezel (Camera + Speaker) */}
          <div className="w-full flex justify-center items-center gap-4 mb-4 px-6 h-6 shrink-0">
            <div className="w-3 h-3 bg-[#000] border border-white/10 rounded-full shadow-inner"></div>
            <div className="w-16 h-1.5 bg-[#000] border border-white/10 rounded-full shadow-inner"></div>
          </div>

          {/* Screen Area (Exact 9:16 aspect ratio scaled down) */}
          <div className="w-[315px] h-[560px] bg-[#020308] border border-black overflow-hidden relative rounded-[2px] shadow-inner shrink-0">
            {videoUrl ? (
              <video
                ref={videoRef}
                src={videoUrl}
                controls
                autoPlay
                className="w-full h-full object-cover bg-black"
              />
            ) : (
              <div className="flex flex-col items-center justify-center h-full">
                <div
                  className={`w-12 h-12 border-t-2 rounded-full animate-spin mb-6 ${status === "ERROR" ? "border-red-500" : "border-blue-500"}`}
                />
                <span
                  className={`text-[10px] tracking-[0.3em] font-bold ${status === "ERROR" ? "text-red-500" : "text-gray-500"}`}
                >
                  {status === "ERROR" ? "API OFFLINE" : "STANDBY"}
                </span>
              </div>
            )}
            {status === "RENDERING" && (
              <div className="absolute inset-0 bg-black/90 backdrop-blur-md flex flex-col items-center justify-center z-50">
                <span className="text-6xl font-black italic text-blue-500">
                  {progress}%
                </span>
                <span className="mt-4 text-[10px] tracking-widest text-white/50 uppercase">
                  Rendering Engine
                </span>
              </div>
            )}
          </div>

          {/* iPhone Bottom Bezel (Home Button) */}
          <div className="w-full flex-1 flex justify-center items-center mt-2 shrink-0">
            <div className="w-14 h-14 rounded-full border-[3px] border-[#1a1a1c] flex items-center justify-center bg-[#0a0a0c] shadow-sm">
              <div className="w-5 h-5 rounded-full border border-white/5"></div>
            </div>
          </div>
        </div>

        {/* RIGHT PANEL: Intelligence Matrix */}
        <div className="flex-1 h-full max-h-[700px] flex flex-col bg-[#080a12] border border-white/5 rounded-3xl p-8 shadow-2xl relative overflow-hidden hidden md:flex">
          <h3 className="text-[10px] text-gray-500 font-bold tracking-[0.3em] uppercase mb-8">
            Intelligence Matrix
          </h3>

          {stocks[activeIdx] ? (
            <div className="flex flex-col h-full animate-pulse-slow">
              <span className="text-sm text-gray-400 mb-2">
                Live Algorithm Sentiment
              </span>
              <h2
                className={`text-5xl font-black italic tracking-tighter mb-10 ${stocks[activeIdx].up ? "text-green-500 drop-shadow-[0_0_15px_rgba(16,185,129,0.3)]" : "text-red-500 drop-shadow-[0_0_15px_rgba(239,68,68,0.3)]"}`}
              >
                {stocks[activeIdx].sentiment}
              </h2>

              <div className="space-y-6 mt-auto">
                <div className="flex justify-between items-end border-b border-white/5 pb-4">
                  <span className="text-xs text-gray-500 uppercase tracking-widest">
                    Network RSI
                  </span>
                  <span className="text-3xl font-bold text-blue-400">
                    {stocks[activeIdx].rsi}
                  </span>
                </div>
                <div className="flex justify-between items-end border-b border-white/5 pb-4">
                  <span className="text-xs text-gray-500 uppercase tracking-widest">
                    Confidence Map
                  </span>
                  <span className="text-3xl font-bold text-white">
                    {stocks[activeIdx].confidence}%
                  </span>
                </div>
              </div>
            </div>
          ) : (
            <div className="flex-1 flex items-center justify-center opacity-20">
              <span className="text-4xl">⌬</span>
            </div>
          )}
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

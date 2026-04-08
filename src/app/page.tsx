import Link from "next/link";

export default function MenuPage() {
  return (
    <main className="min-h-screen bg-[#0a0a0a] flex flex-col items-center justify-center font-mono text-white">
      {/* Title block */}
      <div className="mb-12 text-center">
        <div className="text-[#e10600] text-xs tracking-[0.4em] uppercase mb-2">
          Formula 1
        </div>
        <h1 className="text-5xl font-black tracking-tight uppercase mb-1">
          Race Replay
        </h1>
        <p className="text-[#555] text-sm tracking-widest uppercase">
          Strategy · Simulator
        </p>
      </div>

      {/* Mode buttons */}
      <div className="flex flex-col gap-4 w-64">
        <Link
          href="/race"
          className="block w-full py-4 text-center text-sm font-bold tracking-widest uppercase rounded border-2 border-[#e10600] text-[#e10600] hover:bg-[#e10600] hover:text-white transition-colors"
        >
          ▶ Start Replay
        </Link>

        <button
          disabled
          className="w-full py-4 text-center text-sm font-bold tracking-widest uppercase rounded border-2 border-[#333] text-[#444] cursor-not-allowed"
        >
          Strategy Mode
          <span className="block text-[10px] normal-case tracking-normal mt-0.5 text-[#333]">
            coming soon
          </span>
        </button>
      </div>

      {/* Track badge */}
      <div className="mt-16 text-center">
        <div className="text-[#333] text-xs tracking-widest uppercase">Circuit</div>
        <div className="text-[#666] text-sm mt-0.5">Bahrain International Circuit</div>
      </div>
    </main>
  );
}

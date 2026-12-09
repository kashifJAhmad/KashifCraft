import React from 'react'

export default function ProjectPreview({ type }) {
  switch (type) {
    case 'algorithm':
      return (
        <div className="relative h-24 w-full overflow-hidden rounded border border-cyan-500/30 bg-gradient-to-br from-slate-900 via-cyan-950/70 to-slate-900 p-2.5 flex items-center justify-between">
          <svg viewBox="0 0 180 70" className="w-full h-full" aria-hidden="true">
            <line x1="25" y1="35" x2="70" y2="16" stroke="#22d3ee" strokeWidth="2" strokeDasharray="3 2" />
            <line x1="25" y1="35" x2="70" y2="54" stroke="#22d3ee" strokeWidth="2" />
            <line x1="70" y1="16" x2="120" y2="28" stroke="#4ade80" strokeWidth="2.5" />
            <line x1="70" y1="54" x2="120" y2="28" stroke="#334155" strokeWidth="1.5" />
            <line x1="120" y1="28" x2="158" y2="35" stroke="#4ade80" strokeWidth="2.5" />
            <circle cx="25" cy="35" r="8" fill="#0ea5e9" />
            <circle cx="70" cy="16" r="7" fill="#22c55e" />
            <circle cx="70" cy="54" r="7" fill="#475569" />
            <circle cx="120" cy="28" r="8" fill="#22c55e" />
            <circle cx="158" cy="35" r="9" fill="#facc15" />
          </svg>
          <span className="absolute bottom-1.5 right-2 text-[9px] font-mono text-cyan-300/80">
            Search Path Visualizer
          </span>
        </div>
      )

    case 'connect4':
      return (
        <div className="relative h-24 w-full overflow-hidden rounded border border-amber-500/30 bg-gradient-to-br from-slate-900 via-blue-950/70 to-slate-900 p-2 flex items-center justify-center">
          <div className="grid grid-cols-7 gap-1 bg-blue-800/80 p-1.5 rounded border border-blue-500/60">
            {[
              0, 0, 0, 1, 0, 0, 0,
              0, 0, 2, 1, 2, 0, 0,
              0, 2, 1, 2, 1, 0, 0,
              1, 2, 1, 1, 2, 2, 0,
            ].map((cell, i) => (
              <div
                key={i}
                className={`w-3.5 h-3.5 rounded-full ${
                  cell === 1 ? 'bg-amber-400' : cell === 2 ? 'bg-rose-500' : 'bg-slate-900'
                }`}
              />
            ))}
          </div>
          <span className="absolute bottom-1.5 right-2 text-[9px] font-mono text-amber-300/80">
            Minimax + α-β Pruning
          </span>
        </div>
      )

    case 'smarthome':
      return (
        <div className="relative h-24 w-full overflow-hidden rounded border border-emerald-500/30 bg-gradient-to-br from-slate-900 via-emerald-950/60 to-slate-900 px-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded border-2 border-emerald-400 bg-slate-800 flex items-center justify-center font-mono text-[10px] text-emerald-300">
              ESP32
            </div>
            <div className="space-y-1 text-[10px] font-mono text-gray-300">
              <div className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-emerald-400" /> Relay 1: ON</div>
              <div className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-amber-400" /> Wi-Fi Telemetry</div>
            </div>
          </div>
          <span className="text-2xl opacity-80" aria-hidden="true">🏠</span>
        </div>
      )

    case 'attendance':
      return (
        <div className="relative h-24 w-full overflow-hidden rounded border border-indigo-500/30 bg-gradient-to-br from-slate-900 via-indigo-950/60 to-slate-900 p-3 flex flex-col justify-between">
          <div className="flex justify-between text-[10px] font-mono text-indigo-300">
            <span>Attendance Portal</span>
            <span>SQL Records</span>
          </div>
          <div className="space-y-1.5">
            <div className="h-2 w-5/6 rounded bg-emerald-500/70" />
            <div className="h-2 w-4/6 rounded bg-indigo-400/70" />
            <div className="h-2 w-3/4 rounded bg-cyan-400/60" />
          </div>
        </div>
      )

    case 'irrigation':
      return (
        <div className="relative h-24 w-full overflow-hidden rounded border border-teal-500/30 bg-gradient-to-br from-slate-900 via-teal-950/60 to-slate-900 px-4 flex items-center justify-between">
          <div className="space-y-1 text-[10px] font-mono text-teal-200">
            <div>💧 Soil Moisture Monitor</div>
            <div className="w-32 h-2 bg-slate-800 rounded overflow-hidden">
              <div className="h-full w-3/4 bg-teal-400" />
            </div>
            <div className="text-[9px] text-emerald-300">Auto-Valve Control Ready</div>
          </div>
          <span className="text-2xl opacity-80" aria-hidden="true">🌱</span>
        </div>
      )

    default:
      return null
  }
}

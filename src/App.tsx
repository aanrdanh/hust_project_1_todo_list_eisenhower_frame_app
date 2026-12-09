import { CheckCircle2 } from "lucide-react";

export default function App() {
  return (
    <main className="min-h-screen bg-slate-50 text-slate-900 flex items-center justify-center p-6">
      <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-6 py-4 shadow-sm">
        <CheckCircle2 className="h-6 w-6 text-emerald-600" />
        <h1 className="text-lg font-semibold">Eisenhower Frame — Pipeline Live</h1>
      </div>
    </main>
  )
}
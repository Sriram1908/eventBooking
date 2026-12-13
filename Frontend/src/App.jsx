
import { useState } from "react";

export default function App() {
  const [result, setResult] = useState("not called yet");

  async function pingApi() {
    const res = await fetch("/api/events");
    setResult(`${res.status} ${res.statusText}`);
  }

  return (
    <main className="mx-auto max-w-xl p-8">
      <p className="font-mono text-sm text-ink-soft">
        BOX-OFFICE / setup check
      </p>

      <h1 className="font-display text-4xl font-medium">
        Tickets, but make it paper
      </h1>

      <button
        onClick={pingApi}
        className="mt-6 rounded bg-ink px-4 py-2 font-mono text-sm text-paper hover:bg-ink-soft"
      >
        Ping API
      </button>

      <p className="mt-3 font-mono text-sm">
        API says: {result}
      </p>
    </main>
  );
}

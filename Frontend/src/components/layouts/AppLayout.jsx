import { Outlet } from "react-router-dom";
import Navbar from "./Navbar";

export default function AppLayout() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8">
        <Outlet />
      </main>
      <footer className="border-t-2 border-dashed border-ink/40 py-4 text-center font-mono text-xs text-ink-soft">
        Box office · event ticket booking kata
      </footer>
    </div>
  );
}
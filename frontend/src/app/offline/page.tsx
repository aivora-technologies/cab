import Link from "next/link";
import { WifiOff } from "lucide-react";

export default function OfflinePage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-slate-950 p-6 text-center text-white">
      <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-800">
        <WifiOff className="h-8 w-8 text-amber-400" />
      </div>
      <h1 className="mt-4 text-2xl font-extrabold">You&apos;re Offline</h1>
      <p className="mt-2 max-w-sm text-sm text-slate-400">
        RideCloud requires an active connection for live GPS dispatch and fare updates. Check your
        network and retry.
      </p>
      <Link
        href="/app"
        className="mt-6 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-bold text-white"
      >
        Retry Connection
      </Link>
    </div>
  );
}

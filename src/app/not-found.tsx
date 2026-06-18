import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-bone px-4 text-center">
      <span className="text-3xl text-gold-deep">✦</span>
      <h1 className="mt-4 font-display text-6xl text-graphite">404</h1>
      <p className="mt-3 font-body text-xl text-graphite/70">
        This page has drifted off like smoke.
      </p>
      <Link href="/" className="btn-gold mt-7">Back to home</Link>
    </div>
  );
}

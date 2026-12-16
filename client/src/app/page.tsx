import Link from "next/link";

export default function Home() {
  return (
    <main className="relative flex min-h-screen flex-col bg-slate-950">
      <header className="flex items-center justify-end px-6 py-5 sm:px-10">
        <Link
          href="/login"
          className="rounded-lg bg-orange-500 px-6 py-2 text-sm font-semibold text-white shadow-lg shadow-orange-500/25 transition hover:bg-orange-400 focus:outline-none focus-visible:ring-2 focus-visible:ring-orange-300 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950 active:scale-95"
        >
          Log in
        </Link>
      </header>

      <section className="flex flex-1 flex-col items-center justify-center px-4 pb-20">
        <h1 className="text-4xl font-extrabold tracking-widest text-white">
          FLUX
        </h1>
      </section>
    </main>
  );
}
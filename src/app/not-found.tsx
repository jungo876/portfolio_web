import Link from "next/link";

export default function NotFound() {
  return (
    <main className="site grid min-h-dvh content-center">
      <div className="wrap">
        <h1 className="heading">Page not found</h1>
        <p className="mt-4 text-xl"><Link href="/" className="link">Go to the homepage</Link></p>
      </div>
    </main>
  );
}

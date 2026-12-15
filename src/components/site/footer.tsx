import Link from "next/link";

const A = ({ href, children }: { href: string; children: React.ReactNode }) => (
  <a href={href} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">{children}</a>
);

export function Footer({ name }: { name: string }) {
  return (
    <footer className="bg-ink text-white/75">
      <div className="wrap flex flex-col justify-between gap-6 py-10 text-sm leading-relaxed md:flex-row">
        <p>
          {name} <Link href="/admin" className="ml-3 underline underline-offset-2">Admin</Link>
        </p>
        <p className="max-w-[70ch]">
          Photos, cut out and combined: Starship in flight by <A href="https://commons.wikimedia.org/wiki/File:SpaceX_Starship_during_IFT-5.jpg">Steve Jurvetson</A> (<A href="https://creativecommons.org/licenses/by/2.0/">CC BY 2.0</A>); sky, shore and smoke by{" "}
          <A href="https://commons.wikimedia.org/wiki/File:Starship_lifted_off_from_Starbase_during_flight_test_11.jpg">Shujianyang</A> (<A href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</A>, as are the edited versions); launch from orbit by NASA/Don Pettit. Not affiliated with SpaceX or NASA.
        </p>
      </div>
    </footer>
  );
}

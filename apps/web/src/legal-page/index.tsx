import Link from "next/link";
import type { ReactNode } from "react";

import { LEGAL_UPDATED } from "../legal-config";
import { Logo } from "../logo";
import { PUBLIC_BRAND_CLASS, PUBLIC_CANVAS_CLASS, PUBLIC_CARD_CLASS } from "../public-styles";

interface LegalPageProps {
  title: string;
  children: ReactNode;
}

export function LegalPage({ title, children }: LegalPageProps) {
  return (
    <main className={`${PUBLIC_CANVAS_CLASS} px-6 py-16`}>
      <div className="mx-auto flex max-w-3xl flex-col gap-8">
        <Link href="/" className={PUBLIC_BRAND_CLASS}>
          <Logo size={32} />
          Sitenote
        </Link>
        <article
          className={`${PUBLIC_CARD_CLASS} flex flex-col gap-6 p-8 text-sm leading-7 text-neutral-700`}
        >
          <h1 className="text-3xl font-bold tracking-tight text-neutral-900">{title}</h1>
          <p>Last updated: {LEGAL_UPDATED}</p>
          {children}
        </article>
      </div>
    </main>
  );
}

interface LegalSectionProps {
  title: string;
  children: ReactNode;
}

export function LegalSection({ title, children }: LegalSectionProps) {
  return (
    <section className="flex flex-col gap-3">
      <h2 className="text-lg font-semibold text-neutral-900">{title}</h2>
      {children}
    </section>
  );
}

interface LegalListProps {
  items: string[];
}

export function LegalList({ items }: LegalListProps) {
  return (
    <ul className="list-disc pl-5 flex flex-col gap-1">
      {items.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  );
}

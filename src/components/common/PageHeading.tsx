import { strings } from "@/i18n";

interface PageHeadingProps {
  title: string;
  intro?: string;
}

export function PageHeading({ title, intro }: PageHeadingProps) {
  return (
    <header>
      <title>{`${title} - ${strings.common.brand}`}</title>
      <h1 className="text-[1.75rem] leading-tight font-semibold tracking-tight">{title}</h1>
      {intro && <p className="mt-1.5 max-w-prose text-muted">{intro}</p>}
    </header>
  );
}

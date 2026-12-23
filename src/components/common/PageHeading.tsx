import { strings } from "@/i18n";

interface PageHeadingProps {
  title: string;
  intro?: string;
}

export function PageHeading({ title, intro }: PageHeadingProps) {
  return (
    <header>
      <title>{`${title} - ${strings.common.brand}`}</title>
      <h1 className="text-2xl font-semibold">{title}</h1>
      {intro && <p className="mt-2 max-w-prose text-muted">{intro}</p>}
    </header>
  );
}

import { useStrings } from "@/i18n";
import { Bow } from "./Decorations";

interface PageHeadingProps {
  title: string;
  intro?: string;
}

export function PageHeading({ title, intro }: PageHeadingProps) {
  const strings = useStrings();
  return (
    <header>
      <title>{`${title} - ${strings.common.brand}`}</title>
      <h1 className="flex items-center gap-2.5 text-3xl leading-tight">
        {title}
        <Bow />
      </h1>
      {intro && <p className="mt-1.5 max-w-prose text-muted">{intro}</p>}
    </header>
  );
}

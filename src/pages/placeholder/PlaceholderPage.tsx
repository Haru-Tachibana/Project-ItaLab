import { Link } from "react-router";
import { buttonStyles } from "@/components/common/buttonStyles";
import { PageHeading } from "@/components/common/PageHeading";
import { strings } from "@/i18n";

/** Stands in for a route whose feature belongs to a later milestone. */
export function PlaceholderPage({ title }: { title: string }) {
  return (
    <div className="flex flex-col items-center gap-6 py-16 text-center [&_h1]:justify-center">
      <img src="/logo.svg" alt="" className="size-32" />
      <PageHeading title={title} intro={strings.placeholder.body} />
      <Link to="/" className={buttonStyles.secondary}>
        {strings.placeholder.back}
      </Link>
    </div>
  );
}

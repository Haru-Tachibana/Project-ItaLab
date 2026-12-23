import { Link } from "react-router";
import { buttonStyles } from "@/components/common/buttonStyles";
import { PageHeading } from "@/components/common/PageHeading";
import { strings } from "@/i18n";

export function NotFoundPage() {
  return (
    <div className="space-y-6">
      <PageHeading title={strings.notFound.title} intro={strings.notFound.body} />
      <Link to="/" className={buttonStyles.primary}>
        {strings.placeholder.back}
      </Link>
    </div>
  );
}

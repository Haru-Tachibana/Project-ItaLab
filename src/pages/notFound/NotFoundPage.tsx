import { Link } from "react-router";
import { buttonStyles } from "@/components/common/buttonStyles";
import { PageHeading } from "@/components/common/PageHeading";
import { useStrings } from "@/i18n";

export function NotFoundPage() {
  const strings = useStrings();
  return (
    <div className="flex flex-col items-center gap-6 py-16 text-center [&_h1]:justify-center">
      <img src="/logo.svg" alt="" className="size-32" />
      <PageHeading title={strings.notFound.title} intro={strings.notFound.body} />
      <Link to="/" className={buttonStyles.primary}>
        {strings.notFound.back}
      </Link>
    </div>
  );
}

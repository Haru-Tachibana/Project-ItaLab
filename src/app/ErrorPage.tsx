import { useEffect } from "react";
import { useRouteError } from "react-router";
import { buttonStyles } from "@/components/common/buttonStyles";
import { PageHeading } from "@/components/common/PageHeading";
import { useStrings } from "@/i18n";

export function ErrorPage() {
  const strings = useStrings();
  const error = useRouteError();

  useEffect(() => {
    console.error("Unhandled route error", error);
  }, [error]);

  return (
    <main className="mx-auto max-w-xl space-y-6 p-8">
      <PageHeading title={strings.error.title} intro={strings.error.body} />
      <button
        type="button"
        className={buttonStyles.primary}
        onClick={() => window.location.reload()}
      >
        {strings.error.reload}
      </button>
    </main>
  );
}

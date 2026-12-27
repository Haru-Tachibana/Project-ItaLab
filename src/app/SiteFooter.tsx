import { Heart } from "@/components/common/Decorations";
import { SOURCE_CODE_URL } from "@/config/navigation";
import { useStrings } from "@/i18n";

/** Who made the site, and where its source code is. */
export function SiteFooter() {
  const strings = useStrings();
  return (
    <footer className="flex items-center justify-between border-t-2 border-dashed border-line px-1 py-3 text-accent-deep">
      <p className="flex items-center gap-2 font-logo text-lg">
        {strings.footer.copyright}
        <Heart className="size-3.5" />
      </p>
      <a
        href={SOURCE_CODE_URL}
        target="_blank"
        rel="noreferrer"
        aria-label={strings.footer.sourceCode}
        title={strings.footer.sourceCode}
        className="grid size-11 place-items-center rounded-full bg-stage transition-colors hover:bg-stage-strong"
      >
        <GitHubMark />
      </a>
    </footer>
  );
}

function GitHubMark() {
  return (
    <svg viewBox="0 0 24 24" className="size-5.5" fill="currentColor" aria-hidden="true">
      <path d="M12 .5a11.5 11.5 0 0 0-3.64 22.41c.58.1.79-.25.79-.56v-2c-3.2.7-3.88-1.36-3.88-1.36-.52-1.33-1.28-1.69-1.28-1.69-1.05-.71.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.68 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.83 1.19 3.09 0 4.41-2.69 5.38-5.25 5.67.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 12 .5Z" />
    </svg>
  );
}

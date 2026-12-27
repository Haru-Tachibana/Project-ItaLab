import { Link } from "react-router";
import type { Design } from "@/domain/design";
import { designName, nameFor, useLanguage, useStrings } from "@/i18n";
import { formatDate } from "@/i18n/formatDate";
import { DesignActions } from "./DesignActions";
import { DesignThumbnail } from "./DesignThumbnail";

export function DesignCard({ design }: { design: Design }) {
  const strings = useStrings();
  const language = useLanguage();
  const name = designName(design, strings);
  return (
    <article>
      <Link
        to={`/designs/${design.id}`}
        aria-label={strings.designs.details(name)}
        className="block rounded-[2rem] transition-transform hover:-translate-y-1 hover:-rotate-1"
      >
        <div className="bag-backdrop stitched rounded-[2rem] p-5">
          <DesignThumbnail design={design} className="h-72" />
        </div>
      </Link>
      <h2 className="mt-4 truncate text-xl">{name}</h2>
      <p className="mt-0.5 mb-3 text-sm text-muted">
        {nameFor(strings.names.bags, design.bagId).name} ·{" "}
        {formatDate(design.updatedAt, language.id)}
      </p>
      <DesignActions design={design} />
    </article>
  );
}

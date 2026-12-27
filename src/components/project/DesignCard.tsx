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
        className="group block rounded-[2rem]"
      >
        <div className="bag-backdrop stitched rounded-[2rem] p-5 transition-transform group-hover:-translate-y-1 group-hover:-rotate-1">
          <DesignThumbnail design={design} className="h-72" />
        </div>
        <h2 className="mt-4 truncate text-xl">{name}</h2>
        <p className="mt-0.5 mb-3 text-sm text-muted">
          {nameFor(strings.names.bags, design.bagId).name} ·{" "}
          {formatDate(design.updatedAt, language.id)}
        </p>
      </Link>
      <DesignActions design={design} />
    </article>
  );
}

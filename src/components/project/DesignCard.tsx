import { Link } from "react-router";
import { bagRegistry } from "@/config/bags";
import type { Design } from "@/domain/design";
import { strings } from "@/i18n";
import { formatDate } from "@/i18n/formatDate";
import { DesignActions } from "./DesignActions";
import { DesignThumbnail } from "./DesignThumbnail";

export function DesignCard({ design }: { design: Design }) {
  return (
    <article>
      <Link
        to={`/designs/${design.id}`}
        aria-label={strings.designs.details(design.name)}
        className="block rounded-[2rem] transition-transform hover:-translate-y-1 hover:-rotate-1"
      >
        <div className="bag-backdrop stitched rounded-[2rem] p-5">
          <DesignThumbnail design={design} className="h-72" />
        </div>
      </Link>
      <h2 className="mt-4 truncate text-xl">{design.name}</h2>
      <p className="mt-0.5 mb-3 text-sm text-muted">
        {bagRegistry.get(design.bagId).name} · {formatDate(design.updatedAt)}
      </p>
      <DesignActions design={design} />
    </article>
  );
}

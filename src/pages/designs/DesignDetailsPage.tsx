import { Link, useParams } from "react-router";
import { buttonStyles } from "@/components/common/buttonStyles";
import { DesignDetailsPlaceholder } from "@/components/project/DesignPlaceholders";
import { PageHeading } from "@/components/common/PageHeading";
import { WorkArea } from "@/components/common/WorkArea";
import { BackupNotice } from "@/components/project/BackupNotice";
import { DesignActions } from "@/components/project/DesignActions";
import { DesignThumbnail } from "@/components/project/DesignThumbnail";
import { StorageFailureNotice } from "@/components/project/StorageFailureNotice";
import type { Design } from "@/domain/design";
import { designName, layoutName, nameFor, type Strings, useLanguage, useStrings } from "@/i18n";
import { formatDate } from "@/i18n/formatDate";
import { layoutOf } from "@/stores/currentLayout";
import { useLibrary } from "@/stores/libraryStore";

export function DesignDetailsPage() {
  const strings = useStrings();
  const { id } = useParams();
  const { designs, failure } = useLibrary();
  if (designs === null) {
    return <DesignDetailsPlaceholder />;
  }
  const design = designs.find((candidate) => candidate.id === id);
  if (!design) {
    return (
      <div className="space-y-6">
        <PageHeading title={strings.designs.notFound} intro={strings.designs.notFoundBody} />
        <StorageFailureNotice reason={failure} />
        <BackLink />
      </div>
    );
  }

  return (
    <WorkArea
      stage={
        <div className="bag-backdrop stitched rounded-[2rem] p-6 sm:p-10">
          <DesignThumbnail design={design} className="h-[40dvh] lg:h-[calc(100dvh-14rem)]" />
        </div>
      }
    >
      <PageHeading title={designName(design, strings)} />
      <DesignFacts design={design} />
      <StorageFailureNotice reason={failure} />
      <DesignActions design={design} />
      <BackupNotice />
      <BackLink />
    </WorkArea>
  );
}

function BackLink() {
  const strings = useStrings();
  return (
    <Link to="/designs" className={buttonStyles.text}>
      {strings.designs.back}
    </Link>
  );
}

function describeLayout(design: Design, strings: Strings): string {
  const { mode, template } = layoutOf(design);
  return mode === "predefined"
    ? template
      ? layoutName(template, strings)
      : strings.designs.noLayout
    : strings.layout.modes[mode];
}

function DesignFacts({ design }: { design: Design }) {
  const strings = useStrings();
  const language = useLanguage();
  const { fields, pictureCount } = strings.designs;
  const facts = [
    [fields.bag, nameFor(strings.names.bags, design.bagId).name],
    [fields.layout, describeLayout(design, strings)],
    [fields.pictures, pictureCount(design.assetIds.length)],
    [fields.created, formatDate(design.createdAt, language.id)],
    [fields.updated, formatDate(design.updatedAt, language.id)],
  ];
  return (
    <dl className="grid grid-cols-[auto_1fr] gap-x-5 gap-y-2 text-sm">
      {facts.map(([label, value]) => (
        <div key={label} className="contents">
          <dt className="text-muted">{label}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  );
}

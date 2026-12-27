import { useNavigate } from "react-router";
import { BagCard } from "@/components/bag/BagCard";
import { PageHeading } from "@/components/common/PageHeading";
import { bagRegistry } from "@/config/bags";
import { useStrings } from "@/i18n";
import { selectDesign, useDesignStore } from "@/stores/designStore";

export function CataloguePage() {
  const strings = useStrings();
  const navigate = useNavigate();
  const currentBagId = useDesignStore((state) => selectDesign(state).bagId);
  const selectBag = useDesignStore((state) => state.selectBag);

  const chooseBag = (bagId: string) => {
    selectBag(bagId);
    void navigate("/design/configure");
  };

  return (
    <div className="space-y-6">
      <PageHeading title={strings.catalogue.title} intro={strings.catalogue.intro} />
      <ul className="grid gap-x-5 gap-y-10 sm:grid-cols-2 xl:grid-cols-4">
        {bagRegistry.all.map((bag) => (
          <li key={bag.id}>
            <BagCard
              bag={bag}
              isSelected={bag.id === currentBagId}
              onSelect={() => chooseBag(bag.id)}
            />
          </li>
        ))}
      </ul>
      <p className="text-xs text-muted">{strings.catalogue.estimatedNote}</p>
    </div>
  );
}

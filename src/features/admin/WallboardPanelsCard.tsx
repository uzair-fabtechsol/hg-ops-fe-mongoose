// IMPORTS
import { Tv } from "lucide-react";
import { useState } from "react";

import SectionCard from "@/components/common/SectionCard";
import {
  Item,
  ItemActions,
  ItemContent,
  ItemGroup,
  ItemSeparator,
  ItemTitle,
} from "@/components/ui/item";
import { Switch } from "@/components/ui/switch";
import { WALLBOARD_PANELS } from "@/dummy-data/admin/wallboard";

// TODO: save the shown panels through the API once the backend is available
// CMP CMP CMP
const WallboardPanelsCard = () => {
  // VARS
  const [panels, setPanels] = useState(WALLBOARD_PANELS);

  // FUNCTIONS
  const handleShownChange = (title: string, isShown: boolean) => {
    setPanels((current) =>
      current.map((panel) =>
        panel.title === title ? { ...panel, isShown } : panel,
      ),
    );
  };

  // JSX JSX JSX
  return (
    <SectionCard title="Panels shown" icon={Tv}>
      <ItemGroup className="gap-0">
        {panels.map(({ title, isShown }, index) => (
          <div key={title}>
            {index > 0 && <ItemSeparator />}
            <Item className="px-0 py-3">
              <ItemContent>
                <ItemTitle className="font-semibold">{title}</ItemTitle>
              </ItemContent>
              <ItemActions>
                <Switch
                  checked={isShown}
                  onCheckedChange={(checked) =>
                    handleShownChange(title, checked)
                  }
                  aria-label={`Show ${title}`}
                />
              </ItemActions>
            </Item>
          </div>
        ))}
      </ItemGroup>
    </SectionCard>
  );
};

export default WallboardPanelsCard;

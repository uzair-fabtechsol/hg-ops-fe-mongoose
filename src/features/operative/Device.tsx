// IMPORTS
import { CircleHelp, Download, Settings } from "lucide-react";
import { Fragment, useState } from "react";

import ItemsList from "@/components/common/ItemsList";
import KeyValueList from "@/components/common/KeyValueList";
import PageFlexCol from "@/components/common/PageFlexCol";
import PageHeader from "@/components/common/PageHeader";
import SectionCard from "@/components/common/SectionCard";
import { Button } from "@/components/ui/button";
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemSeparator,
  ItemTitle,
} from "@/components/ui/item";
import { Switch } from "@/components/ui/switch";
import { toast } from "@/components/ui/toast";
import {
  DEVICE_INFO,
  DEVICE_SETTINGS,
  INSTALL_STEPS,
} from "@/dummy-data/operative/device";
import type { ItemsListItem } from "@/types/ui";

// CONSTANTS
const INSTALL_ITEMS: ItemsListItem[] = INSTALL_STEPS.map((step, index) => ({
  title: step,
  description: "",
  tag: String(index + 1),
}));

// CMP CMP CMP
const Device = () => {
  // VARS
  const [settings, setSettings] = useState(DEVICE_SETTINGS);

  // FUNCTIONS
  // TODO: keep the device settings on the tablet once the app is installed
  const handleSettingChange = (id: string, isOn: boolean) => {
    setSettings((current) =>
      current.map((setting) =>
        setting.id === id ? { ...setting, isOn } : setting,
      ),
    );
  };

  // NOTE The real install prompt comes from the browser, so for now this only explains it
  const handleInstall = () => {
    toast.add({ type: "info", title: "Install prompt would appear here" });
  };

  // JSX JSX JSX
  return (
    <PageFlexCol>
      <PageHeader
        pageHeading="Install & device"
        pageDescription="Add HG-Ops to the home screen so it works offline"
        pageHeaderRightSection={
          <Button
            to="/operative/help"
            variant="outline"
            leftIcon={<CircleHelp />}
          >
            Help
          </Button>
        }
      />

      <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-2">
        <SectionCard title="Install app" icon={Download}>
          <div className="flex flex-col gap-4">
            <ItemsList items={INSTALL_ITEMS} />
            <Button fullWidth onClick={handleInstall}>
              Install HG-Ops
            </Button>
          </div>
        </SectionCard>

        <SectionCard title="Device settings" icon={Settings}>
          <div className="flex flex-col gap-4">
            <ItemGroup className="gap-0">
              {settings.map(({ id, title, description, isOn }, index) => (
                <Fragment key={id}>
                  {index > 0 && <ItemSeparator />}
                  <Item className="px-0 py-3">
                    <ItemContent className="gap-0.5">
                      <ItemTitle className="font-semibold">{title}</ItemTitle>
                      <ItemDescription>{description}</ItemDescription>
                    </ItemContent>
                    <ItemActions>
                      <Switch
                        checked={isOn}
                        onCheckedChange={(checked) =>
                          handleSettingChange(id, checked)
                        }
                        aria-label={title}
                      />
                    </ItemActions>
                  </Item>
                </Fragment>
              ))}
            </ItemGroup>

            <KeyValueList items={DEVICE_INFO} />
          </div>
        </SectionCard>
      </div>
    </PageFlexCol>
  );
};

export default Device;

import { useState } from "react";
import { Tabs } from "antd";
import MeterStatusCreationReload from "./MeterStatusCreationreload";
import MeterStatusReload from "./MeterStatusReload";
import MeterStatusUpdateReload from "./MeterStatusUpdationReload";

function MeterStatusTabs() {
  const [activeKey] = useState("1");
  const [selectedRowData, setSelectedRowData] = useState(null);
  const [isCreating, setIsCreating] = useState(false);
  const [reloadFlag, setReloadFlag] = useState(false);

  const handleMeterStatusClick = (rowData) => {
    console.log("➡️ Update Meter Status clicked:", rowData);
    setSelectedRowData(rowData);
    setIsCreating(false);
  };

  const handleNewTab = () => {
    console.log("➕ New Meter Status requested");
    setIsCreating(true);
    setSelectedRowData(null);
  };

  const handleCancel = () => {
    console.log("❌ Cancel create/update");
    setSelectedRowData(null);
    setIsCreating(false);
    setReloadFlag((prev) => !prev);
  };

  return  isCreating ? (
            <MeterStatusCreationReload onCancel={handleCancel} />
          ) : selectedRowData ? (
            <MeterStatusUpdateReload data={selectedRowData} onCancel={handleCancel} />
          ) : (
            <MeterStatusReload
              onMeterStatusClick={handleMeterStatusClick}
              onNewTab={handleNewTab}
              reloadFlag={reloadFlag}
            />
        
  );
}

export default MeterStatusTabs;

import { useState } from "react";
import MeterInterfaceUpdateReload from "./MeterInterfaceUpdationReload";
import MeterInterfaceReload from "./MeterInterfaceReload";

function MeterInterfaceTabs() {
  const [selectedRowData, setSelectedRowData] = useState(null);
  const [reloadFlag, setReloadFlag] = useState(false);

  const handleMeterInterfaceClick = (rowData) => {
    console.log("➡️ Row clicked:", rowData);
    setSelectedRowData(rowData);
  };

  const handleCancel = () => {
    console.log("❌ Cancel update");
    setSelectedRowData(null);
    setReloadFlag((prev) => !prev);
  };

  return selectedRowData ? (
    <MeterInterfaceUpdateReload
      data={selectedRowData}
      onCancel={handleCancel}
    />
  ) : (
    <MeterInterfaceReload
      onMeterInterface={handleMeterInterfaceClick}
      reloadFlag={reloadFlag}
    />
  );
}

export default MeterInterfaceTabs;

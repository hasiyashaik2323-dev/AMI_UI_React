import { useState } from "react";
import MeterProtocolUpdateReload from "./MeterProtocolUpdationReload";
import MeterProtocolReload from "./MeterProtocolReload";

function MeterProtocolTabs() {
  const [selectedRowData, setSelectedRowData] = useState(null);
  const [reloadFlag, setReloadFlag] = useState(false);

  const handleProtocolClick = (rowData) => {
    console.log("➡️ Row clicked:", rowData);
    setSelectedRowData(rowData);
  };

  const handleCancel = () => {
    console.log("❌ Cancel update");
    setSelectedRowData(null);
    setReloadFlag((prev) => !prev);
  };

  return selectedRowData ? (
    <MeterProtocolUpdateReload
      data={selectedRowData}
      onCancel={handleCancel}
    />
  ) : (
    <MeterProtocolReload
      onProtocol={handleProtocolClick}
      reloadFlag={reloadFlag}
    />
  );
}

export default MeterProtocolTabs;

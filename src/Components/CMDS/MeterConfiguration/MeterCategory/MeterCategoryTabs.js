import { useState } from "react";
import { Tabs } from "antd";
import MeterCategoryReload from "./MeterCategoryReload";
import MeterCategoryUpdateReload from "./MeterCategoryUpdateReload";
import CreateMeterCategoryReload from "./MeterCategoryCreationReload";

function MeterCategoryTabs() {
  const [activeKey, setActiveKey] = useState("1");
  const [selectedRowData, setSelectedRowData] = useState(null);
  const [newTabMode, setNewTabMode] = useState(false);

  const [reloadFlag, setReloadFlag] = useState(false);

  const handleCategoryClick = (rowData) => {
    console.log("➡️ Meter Field Device type:", rowData);
    setSelectedRowData(rowData);
    setNewTabMode(false);
  };

  const handleNewTab = () => {
    console.log("➕ New Field Device type requested");
    setSelectedRowData(null);
    setNewTabMode(true);
  };

  const handleCancel = () => {
    console.log("❌ Cancel update/new");
    setSelectedRowData(null);
    setNewTabMode(false);
    setReloadFlag((prev) => !prev);
  };

  return newTabMode ? (
    <CreateMeterCategoryReload onCancel={handleCancel} />
  ) : selectedRowData ? (
    <MeterCategoryUpdateReload data={selectedRowData} onCancel={handleCancel} />
  ) : (
    <MeterCategoryReload
      onCategoryClick={handleCategoryClick}
      onNewTab={handleNewTab}

      reloadFlag={reloadFlag}
    />
  );
}


export default MeterCategoryTabs;

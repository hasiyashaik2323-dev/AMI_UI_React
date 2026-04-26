import { useState } from "react";
import { Tabs } from "antd";
import CreateAssetTypeReload from "./AssetTypeMasterCreationReload.js";
import AssetTypeListReload from "./AssetTypeMasterReload.js";

function AssetTypeTabs() {
  const [activeKey] = useState("1");
  const [selectedRowData, setSelectedRowData] = useState(null);
  const [newTabMode, setNewTabMode] = useState(false);
  const [reloadFlag, setReloadFlag] = useState(false);

  const handleAssetTypeClick = (rowData) => {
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

  return  newTabMode ? (
              <CreateAssetTypeReload onCancel={handleCancel} />
            )  : (
              <AssetTypeListReload
                onFieldDeviceType={handleAssetTypeClick}
                onNewTab={handleNewTab}
                reloadFlag={reloadFlag}
              />
            );
}

export default AssetTypeTabs;

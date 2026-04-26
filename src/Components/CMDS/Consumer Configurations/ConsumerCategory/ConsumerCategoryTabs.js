import { useState } from "react";
import CreateConsumerCategoryReload from "./ConsumerCategoryCreationReload.js";
import ConsumerCategoryListReload from "./ConsumerCategoryListReload.js";
import ConsumerCategoryUpdateReload from "./ConsumerCategoryUpdateReload.js";

function ConsumerCategoryTabs() {
  const [activeKey] = useState("1");
  const [selectedRowData, setSelectedRowData] = useState(null);
  const [newTabMode, setNewTabMode] = useState(false);
  const [reloadFlag, setReloadFlag] = useState(false);

  const handleCategoryClick = (rowData) => {
    console.log("➡️  Consumer Category :", rowData);
    setSelectedRowData(rowData);
    setNewTabMode(false);
  };

  const handleNewTab = () => {
    console.log("➕ New Consumer category  requested");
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
              <CreateConsumerCategoryReload onCancel={handleCancel} />
            ) : selectedRowData ? (
              <ConsumerCategoryUpdateReload data={selectedRowData} onCancel={handleCancel} />
            ) : (
              <ConsumerCategoryListReload
                onCategoryClick={handleCategoryClick}
                onNewTab={handleNewTab}
                reloadFlag={reloadFlag}
              />
            );
}

export default ConsumerCategoryTabs;

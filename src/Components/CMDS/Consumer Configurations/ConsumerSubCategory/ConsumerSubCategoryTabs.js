import { useState } from "react";
import { Tabs } from "antd";
import CreateConsumerSubCategoryReload from "./ConsumerSubCategoryCreationReload.js";
import ConsumerSubCategoryReload from "./ConsumerSubCategoryListReload.js";
import UpdateConsumerSubCategoryReload from "./ConsumerSubCategoryUpdationReload.js";

function ConsumerSubCategoryTabs() {
  const [activeKey] = useState("1");
  const [selectedRowData, setSelectedRowData] = useState(null);
  const [newTabMode, setNewTabMode] = useState(false);
  const [reloadFlag, setReloadFlag] = useState(false);

  const handleSubCategoryClick = (rowData) => {
    console.log("➡️ Consumer sub category:", rowData);
    setSelectedRowData(rowData);
    setNewTabMode(false);
  };

  const handleNewTab = () => {
    console.log("➕ New Consumer Sub Category");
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
              <CreateConsumerSubCategoryReload onCancel={handleCancel} />
            ) : selectedRowData ? (
              <UpdateConsumerSubCategoryReload data={selectedRowData} onCancel={handleCancel} />
            ) : (
              <ConsumerSubCategoryReload
                onConsumerSubCategory  ={handleSubCategoryClick}
                onNewTab={handleNewTab}
                reloadFlag={reloadFlag}
              />
            );
}

export default ConsumerSubCategoryTabs;

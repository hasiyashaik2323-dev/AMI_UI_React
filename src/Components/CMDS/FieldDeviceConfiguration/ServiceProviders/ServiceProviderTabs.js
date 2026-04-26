import { useState } from "react";
import { Tabs } from "antd";
import ServiceProviderCreationReload from "./ServiceProvidersCreationReload.js";
import ServiceprovideReload from "./ServiceProvidersReload.js";
import SericeProvideUpdateReload from "./ServiceProviderUpdateReload.js";

function ServiceproviderTabs() {
    const [activeKey] = useState("1");
    const [selectedRowData, setSelectedRowData] = useState(null);
    const [newTabMode, setNewTabMode] = useState(false);
    const [reloadFlag, setReloadFlag] = useState(false);

    const handleServiceTypeClick = (rowData) => {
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
        <ServiceProviderCreationReload onCancel={handleCancel} />
    ) : selectedRowData ? (
        <SericeProvideUpdateReload data={selectedRowData} onCancel={handleCancel} />
    ) : (
        <ServiceprovideReload
            onTelecomOperator ={handleServiceTypeClick}
            onNewTab={handleNewTab}
            reloadFlag={reloadFlag}
        />
    );
}

export default ServiceproviderTabs;

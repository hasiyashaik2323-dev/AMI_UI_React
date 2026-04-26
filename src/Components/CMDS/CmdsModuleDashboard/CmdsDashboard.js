import React, { useState, useCallback, useMemo, useEffect } from "react";
import { Layout, Menu, Tabs, Button, Input, AutoComplete, Typography, notification } from "antd";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faUser } from "@fortawesome/free-solid-svg-icons";
import MeterCategoryTabs from "../MeterConfiguration/MeterCategory/MeterCategoryTabs";
import MeterStatusGroupTabs from "../MeterConfiguration/MeterStatusgroup/MeterStatusGroupTabs";
import MeterTypeTabs from "../MeterConfiguration/MeterType/MeterTypeTabs";
import MeterMakeTabs from "../MeterConfiguration/MeterMakes/MetermakeTabs";
import MeterStatusTabs from "../MeterConfiguration/MeterStatus/MeterStatusTabs";
import MeterManufacturerTabs from "../MeterConfiguration/MeterManufacturer/MeterManufacturerTabs";
import MeterMasterAttributeList from "../MeterConfiguration/MeterMasterAttributes/MetermasterAttributes";
import MeterProtocolTabs from "../ProtocolMaster/MeterProtocol/MeterProtocolTabs";
import MeterInterfaceTabs from "../ProtocolMaster/MeterInterface/MeterInterfaceTabs";
import MeterMasterTabs from "../MeterConfiguration/MeterMaster/MetermasterTabs";
import FieldDeviceTypeTabs from "../FieldDeviceConfiguration/FieldDeviceType/FieldDeviceTypeTabs";
import FieldDeviceMakeTabs from "../FieldDeviceConfiguration/FieldDeviceMake/FieldDeviceMakeTabs";
import ServiceproviderTabs from "../FieldDeviceConfiguration/ServiceProviders/ServiceProviderTabs";
import FieldDeviceAttributesTabs from "../FieldDeviceConfiguration/FieldDeviceAttributes/FieldDeviceAttributeTabs";
import FieldDeviceTabs from "../FieldDeviceConfiguration/FieldDevices/FieldDeviceTabs";
import BulkUpload from "../BulkUpload/BulkUpload"
import SimMasterTabs from "../FieldDeviceConfiguration/SimMaster/SimMasterTabs";
import AssetTypeTabs from "../NonAmiDevices/AssetTypeMaster/AssetTypeMasterTabs";
import AssetMasterTabs from "../NonAmiDevices/AssetMaster/AssetMasterTabs";
import ConsumerSubCategoryTabs from "../Consumer Configurations/ConsumerSubCategory/ConsumerSubCategoryTabs";
import ConsumerCategoryTabs from "../Consumer Configurations/ConsumerCategory/ConsumerCategoryTabs";
import ConsumerGroupTabs from "../Consumer Configurations/ConsumerGroupDetails/ConsumerGroupTabs";
import NotificationTemplateTabs from "../Consumer Configurations/NotificationTemplateConfig/NotificationTemplateConfigTabs";    
import ConsumerLevelHistoryReportReload from "../Reports/ConsumerLevelHistoryReport/ConsumerLevelHistoryReportReload";
import MeterInventoryReportReload from "../Reports/MeterInventoryReport/MeterInventoryReportReload";
import FirmwareSummaryReportReload from "../Reports/FirmwareSummaryReport/FirmwareSummaryReportReload";
import MeterLevelHistoryReportReload from "../Reports/MeterLevelHistoryReport/MeterLevelHistoryReportReload";
import PushIPSummaryReportReload from "../Reports/PushIpSummaryReport/PushIpSummaryReportReload";
import UserDetailsReportReload from "../Reports/UserDetailsReport/UserDetailsReportReload";
import MasterDataReportReload from "../Reports/MasterDataReport/MasterDataReportReload";
import MeterAttributeReportReload from "../Reports/AdditionalMasterDataReport/AdditionalMasterDataReportReload";
import AssetManagementListReload from "../AssetManagement/AssetManagementReload";
import NetworkTabs from "../NetworksConfiguration/Networks/NetworkTabs";
import NetworkTypeTabs from "../NetworksConfiguration/NetworkType/NetworkTypeTabs";
import NetworkAttributeTabs from "../NetworksConfiguration/NetworkAttributes/NetworkAttributeTabs";
import ConsumerTabs from "../Consumer Configurations/ConsumerMaster/ConsumerTabs";
import DashboardReload from "../DashBoard/DashboardsReload";
import CreateFirmware from "../GeneralConfiguration/Firmware/FirmwareCreation";
import {
  MenuFoldOutlined,
  MenuUnfoldOutlined,
  BulbOutlined,
  ReconciliationOutlined,
  DashboardOutlined,
  UploadOutlined,
  DisconnectOutlined,
  ContactsOutlined,
  FolderOpenOutlined,
  ContainerOutlined,
  ApartmentOutlined,
  HomeOutlined,
} from "@ant-design/icons";
import { Link, useNavigate } from "react-router-dom";
import '../CmdsModuleDashboard/CmdsDashboard.css';
import Logo from "../../../Assets/images/logo.png";
import Logo1 from "../../../Assets/images/img5.png";

const { Header, Sider, Content } = Layout;
const { TabPane } = Tabs;
const { SubMenu } = Menu;
const { Title } = Typography;


const componentsMap = {
  metermake: MeterMakeTabs,
  meterstatusgroup: MeterStatusGroupTabs,
  metercategory: MeterCategoryTabs,
  metertype: MeterTypeTabs,
  meterstatus: MeterStatusTabs,
  metermanufacturer: MeterManufacturerTabs,
  metermasterattributes: MeterMasterAttributeList,
  meterprotocol: MeterProtocolTabs,
  meterinterface: MeterInterfaceTabs,
  metermaster: MeterMasterTabs,
  fielddevicetype: FieldDeviceTypeTabs,
  fielddevicemake: FieldDeviceMakeTabs,
  serviceproviderslist: ServiceproviderTabs,
  fielddeviceattributelist: FieldDeviceAttributesTabs,
  fielddevicelist: FieldDeviceTabs,
  meterbulkupload:BulkUpload,
  consumerbulkupload:BulkUpload,
  networkbulkupload:BulkUpload,
  networkattributebulkupload:BulkUpload,
  consumermeterattributebulkupload:BulkUpload,
  fielddevicebulkupload:BulkUpload,
  fieldeviceattributebulkupload:BulkUpload,
  simbulkupload:BulkUpload,
  imageidentifierbulkupload:BulkUpload,
  simmaster:SimMasterTabs,
  assettypemaster:AssetTypeTabs,
  assetmaster:AssetMasterTabs,
  consumerSubCategory:ConsumerSubCategoryTabs,
  consumerCategorylist:ConsumerCategoryTabs,
  consumerGroupList:ConsumerGroupTabs,
  notificationTemplateConfig:NotificationTemplateTabs,
  consumerlevelhistoryreport:ConsumerLevelHistoryReportReload,
  FirmwareSummaryReport:FirmwareSummaryReportReload,
  MeterInventoryReport:MeterInventoryReportReload,
  MeterLevelHistoryReport:MeterLevelHistoryReportReload,
  PushIPSummaryReportReload:PushIPSummaryReportReload,
  UserDetailsReport:UserDetailsReportReload,
  MasterDataReport:MasterDataReportReload,
  AdditionalMasterDataReport:MeterAttributeReportReload,
  Assetmanagement:AssetManagementListReload,
  NetworksList:NetworkTabs,
  NetworkType:NetworkTypeTabs,
  NetworkAttributes:NetworkAttributeTabs,
  consumerMaster:ConsumerTabs,
  dashboard:DashboardReload,
  CreateFirmware:CreateFirmware,
};
const CmdsDashboard = () => {
  const [collapsed, setCollapsed] = useState(true);
  const navigate = useNavigate();
  const [activeKey, setActiveKey] = useState("metermake");
  const [tabs, setTabs] = useState([{ key: "metermake", title: "Meter Make" }]);
  const username = localStorage.getItem("username");
  const [isHovered, setIsHovered] = useState(false);
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const handleLogout = () => {
    localStorage.clear(); // Clears local storage
    navigate("/"); // Redirect to home/login page
  };

  const handleTabChange = useCallback((newActiveKey) => {
    setActiveKey(newActiveKey);
  }, []);

  const handleTabClose = useCallback(
    (targetKey) => {
      setTabs((prevTabs) => {
        if (prevTabs.length === 1) return prevTabs;
        const filteredTabs = prevTabs.filter((tab) => tab.key !== targetKey);
        if (activeKey === targetKey && filteredTabs.length > 0) {
          const newActiveKey = filteredTabs[filteredTabs.length - 1].key;
          setActiveKey(newActiveKey);
        }
        return filteredTabs;
      });
    },
    [activeKey]
  );
  const handleMenuClick = useCallback(({ key }) => {
    setTabs((prev) => {
      if (prev.some((tab) => tab.key === key)) {
        setActiveKey(key);
        return prev;
      }

      if (prev.length >= 7) {
        setIsDialogOpen(true);
        return prev;
      }

      setActiveKey(key);
      return [...prev, { key, title: key.charAt(0).toUpperCase() + key.slice(1) }];
    });
  }, []);
  return (
    <Layout className={"cmds-dashboards"} style={{ minHeight: "100vh" }}>
      {/* Sidebar */}
      <Sider
        collapsible
        collapsed={collapsed}
        onCollapse={(value) => setCollapsed(value)}
        width={200}
        collapsedWidth={60}
        style={{
          position: "fixed",
          height: "100vh",
          transition: "all 0.3s ease",
          backgroundColor: "#293846",
          overflowY: "auto",
          overflowX: "hidden",
        }}
      >
        <div
          className="logo"
          style={{
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            height: "64px",
          }}
        >
          {collapsed ? (
            <img src={Logo1} alt="Collapsed Logo" style={{ width: "40px", height: "40px" }} />
          ) : (
            <img src={Logo} alt="Expanded Logo" style={{ width: "120px", height: "40px" }} />
          )}
        </div>
        <Menu mode="inline" style={{ backgroundColor: "#293846" }} theme="dark" onClick={handleMenuClick}>
          <SubMenu key="dashboard" icon={<HomeOutlined />} title="DashBoard  " style={{ backgroundColor: "#293846", color: "black", fontSize: "14px", fontWeight: "700" }}>
            <Menu.Item key="dashboard"  style={{ paddingLeft: "30px", fontSize: "11px", fontWeight: "500" }}>Dashboard</Menu.Item>
            
            </SubMenu>
          <SubMenu key="NetworksConfiguration" icon={<ApartmentOutlined />} title="Networks Configuration" style={{ backgroundColor: "#293846", color: "black", fontSize: "14px", fontWeight: "700" }}>
            <Menu.Item key="NetworksList"  style={{ paddingLeft: "30px", fontSize: "11px", fontWeight: "500" }}>Networks List</Menu.Item>
            <Menu.Item key="NetworkType"  style={{ paddingLeft: "30px", fontSize: "11px", fontWeight: "500" }}>Network Type</Menu.Item>
            <Menu.Item key="NetworkAttributes"  style={{ paddingLeft: "30px", fontSize: "11px", fontWeight: "500" }}>Network Attributes</Menu.Item>
            <Menu.Item key="CreateFirmware"  style={{ paddingLeft: "30px", fontSize: "11px", fontWeight: "500" }}>CreateFirmware</Menu.Item>
           </SubMenu>

           <SubMenu key="ConsumerConfigurations" icon={<ContactsOutlined />} title="Consumers Configurations" style={{ backgroundColor: "#293846", color: "black", fontSize: "14px", fontWeight: "700" }}>
           <Menu.Item key="consumerSubCategory"  style={{ paddingLeft: "30px", fontSize: "11px", fontWeight: "500" }}>Consumer Sub Category</Menu.Item>
           <Menu.Item key="consumerCategorylist"  style={{ paddingLeft: "30px", fontSize: "11px", fontWeight: "500" }}>Consumer Category</Menu.Item>
            <Menu.Item key="consumerGroupList"  style={{ paddingLeft: "30px", fontSize: "11px", fontWeight: "500" }}>Consumer Group</Menu.Item>
            <Menu.Item key="notificationTemplateConfig"  style={{ paddingLeft: "30px", fontSize: "11px", fontWeight: "500" }}>Notification Template</Menu.Item>
            <Menu.Item key="consumerMaster"  style={{ paddingLeft: "30px", fontSize: "11px", fontWeight: "500" }}>Consumer Master</Menu.Item>
          </SubMenu>
          <SubMenu key="ProtocolMaster" icon={<BulbOutlined />} title="Protocol Master" style={{ backgroundColor: "#293846", color: "black", fontSize: "14px", fontWeight: "700" }}>
            <Menu.Item key="meterprotocol"  style={{ paddingLeft: "30px", fontSize: "11px", fontWeight: "500" }}>Meter Protocol</Menu.Item>
            <Menu.Item key="meterinterface" style={{ paddingLeft: "30px", fontSize: "11px", fontWeight: "500" }}>Meter Interface</Menu.Item>
          </SubMenu>
          <SubMenu key="BulkUplaod" icon={<UploadOutlined />} title="Bulk Upload" style={{ backgroundColor: "#293846", color: "black", fontSize: "14px", fontWeight: "700" }}>
            <Menu.Item key="meterbulkupload" style={{ paddingLeft: "30px", fontSize: "11px", fontWeight: "500" }}>Meter Bulk Upload</Menu.Item>
            <Menu.Item key="consumerbulkupload" style={{ paddingLeft: "30px", fontSize: "11px", fontWeight: "500" }}>Consumer Bulk Upload</Menu.Item>
            <Menu.Item key="networkbulkupload" style={{ paddingLeft: "30px", fontSize: "11px", fontWeight: "500" }}>Network Bulk Upload</Menu.Item>
            <Menu.Item key="networkattributebulkupload" style={{ paddingLeft: "30px", fontSize: "11px", fontWeight: "500" }}>Network Attribute Bulk Upload</Menu.Item>
            <Menu.Item key="consumermeterattributebulkupload" style={{ paddingLeft: "30px", fontSize: "11px", fontWeight: "500" }}>Consumer Master Attribute Bulk Upload</Menu.Item>
            <Menu.Item key="fielddevicebulkupload" style={{ paddingLeft: "30px", fontSize: "11px", fontWeight: "500" }}>Field Device Bulk Upload</Menu.Item>
            <Menu.Item key="fieldeviceattributebulkupload" style={{ paddingLeft: "30px", fontSize: "11px", fontWeight: "500" }}>Field Device Attribute Bulk Upload</Menu.Item>
            <Menu.Item key="simbulkupload" style={{ paddingLeft: "30px", fontSize: "11px", fontWeight: "500" }}>Sim Bulk Upload</Menu.Item>
            <Menu.Item key="imageidentifierbulkupload" style={{ paddingLeft: "30px", fontSize: "11px", fontWeight: "500" }}>Image Identifier Bulk Upload</Menu.Item>
          </SubMenu>

          <SubMenu key="home" icon={<DashboardOutlined />} title="Meter Configuration" style={{ backgroundColor: "#293846", color: "black", fontSize: "12px", fontWeight: "700" }}>
            <Menu.Item key="metermaster" style={{ paddingLeft: "30px", fontSize: "11px", fontWeight: "500" }}>Meter Master</Menu.Item>
            <Menu.Item key="meterstatusgroup" style={{ paddingLeft: "30px", fontSize: "11px", fontWeight: "500" }}>Meter Status Group</Menu.Item>
            <Menu.Item key="metercategory" style={{ paddingLeft: "30px", fontSize: "11px", fontWeight: "500" }}>Meter Category</Menu.Item>
            <Menu.Item key="metertype" style={{ paddingLeft: "30px", fontSize: "11px", fontWeight: "500" }}>Meter Type</Menu.Item>
            <Menu.Item key="meterstatus" style={{ paddingLeft: "30px", fontSize: "11px", fontWeight: "500" }}>Meter Status</Menu.Item>
            <Menu.Item key="metermanufacturer" style={{ paddingLeft: "30px", fontSize: "11px", fontWeight: "500" }}>Meter Manufacturer</Menu.Item>
            <Menu.Item key="metermake" style={{ paddingLeft: "30px", fontSize: "11px", fontWeight: "500" }}>Meter Make</Menu.Item>
            <Menu.Item key="metermasterattributes" style={{ paddingLeft: "30px", fontSize: "11px", fontWeight: "500" }}>Meter Master Attributes</Menu.Item>
          </SubMenu>
         
          <SubMenu key="FieldDeviceCOnfiguration" icon={<ReconciliationOutlined />} title="Field Device Configuration" style={{ backgroundColor: "#293846", color: "black", fontSize: "14px", fontWeight: "700" }}>
            <Menu.Item key="fielddevicetype" style={{ paddingLeft: "30px", fontSize: "11px", fontWeight: "500" }}>Field Device Type</Menu.Item>
            <Menu.Item key="fielddevicemake" style={{ paddingLeft: "30px", fontSize: "11px", fontWeight: "500" }}>Field Device Make</Menu.Item>
            <Menu.Item key="serviceproviderslist" style={{ paddingLeft: "30px", fontSize: "11px", fontWeight: "500" }}>Service Providers</Menu.Item>
            <Menu.Item key="fielddeviceattributelist" style={{ paddingLeft: "30px", fontSize: "11px", fontWeight: "500" }}>Field Device Attributes</Menu.Item>
            <Menu.Item key="fielddevicelist" style={{ paddingLeft: "30px", fontSize: "11px", fontWeight: "500" }}>Field Device </Menu.Item>
            <Menu.Item key="simmaster" style={{ paddingLeft: "30px", fontSize: "11px", fontWeight: "500" }}>Sim Master</Menu.Item>
          </SubMenu>

          {/* New Menu Item for Asset Management */}
          <SubMenu key="AssetManagement" icon={<ContainerOutlined />} title="Asset Management" style={{ backgroundColor: "#293846", color: "black", fontSize: "14px", fontWeight: "700" }}>
          <Menu.Item key="Assetmanagement" icon={<ReconciliationOutlined />} style={{ backgroundColor: "#293846", color: "black", fontSize: "14px", fontWeight: "700" }}>Asset Management</Menu.Item>
          </SubMenu>  
         { /* End of New Menu Item for Asset Management */}

          <SubMenu key="NonAMIDevices" icon={<DisconnectOutlined />} title="Non AMI Devices" style={{ backgroundColor: "#293846", color: "black", fontSize: "14px", fontWeight: "700" }}>
          <Menu.Item key="assettypemaster" style={{ paddingLeft: "30px", fontSize: "11px", fontWeight: "500" }}>Asset Type Master</Menu.Item>
          <Menu.Item key="assetmaster" style={{ paddingLeft: "30px", fontSize: "11px", fontWeight: "500" }}>Asset Master</Menu.Item>
          
         </SubMenu>
          <SubMenu key="Reports" icon={<FolderOpenOutlined />} title="Reports" style={{ backgroundColor: "#293846", color: "black", fontSize: "14px", fontWeight: "700" }}>
          <Menu.Item key="consumerlevelhistoryreport" style={{ paddingLeft: "30px", fontSize: "11px", fontWeight: "500" }}>Consumer Level History Report</Menu.Item>
          <Menu.Item key="FirmwareSummaryReport" style={{ paddingLeft: "30px", fontSize: "11px", fontWeight: "500" }}>Firmware Summary Report</Menu.Item>
          <Menu.Item key="MeterInventoryReport" style={{ paddingLeft: "30px", fontSize: "11px", fontWeight: "500" }}>Meter Inventory Report</Menu.Item>
          <Menu.Item key="MeterLevelHistoryReport" style={{ paddingLeft: "30px", fontSize: "11px", fontWeight: "500" }}>Meter Level History Report</Menu.Item>
          <Menu.Item key="PushIPSummaryReportReload" style={{ paddingLeft: "30px", fontSize: "11px", fontWeight: "500" }}>Push IP Summary Report</Menu.Item>
          <Menu.Item key="UserDetailsReport" style={{ paddingLeft: "30px", fontSize: "11px", fontWeight: "500" }}>User Details Report</Menu.Item>
          <Menu.Item key="MasterDataReport" style={{ paddingLeft: "30px", fontSize: "11px", fontWeight: "500" }}>Master Data Report</Menu.Item>
          <Menu.Item key="AdditionalMasterDataReport" style={{ paddingLeft: "30px", fontSize: "11px", fontWeight: "500" }}>Meter Attribute Report</Menu.Item>
          </SubMenu>
          </Menu>
      </Sider> 

      {/* Main Layout */}
      <Layout style={{ marginLeft: collapsed ? 60 : 200, transition: "all 0.3s ease" }}>
        {/* Header */}
        <Header
          style={{
            position: "fixed",
            top: 0,
            zIndex: 1000,
            width: `calc(100% - ${collapsed ? 60 : 200}px)`,
            padding: "0 16px",
            background: "#3e5c76",
            color: "#fff",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            height: "50px",
          }} 
        >
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            
            <h4 style={{ margin: 0, color: "#eef1f3ff", cursor: "pointer" }} onClick={() => navigate('/modules')}>CMDS</h4>
            <Button
              type="text"
              onClick={() => setCollapsed(!collapsed)}
              style={{ marginLeft: "10px", border: "2px solid #3e5c76", borderRadius: "5px", backgroundColor: "#3e5c76", color: "white", width: "30px", height: "26px" }}
            >
              {collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
            </Button>
          </div>
          <div
            onClick={() => setIsHovered((prev) => !prev)}
            style={{ position: "relative", cursor: "pointer" }}
          >
            <FontAwesomeIcon icon={faUser} color="#1890ff" />
            <span style={{ marginLeft: "8px", fontWeight: "bolder", color: "#1890ff" }}>{username}</span>
            {isHovered && (
              <div
                style={{
                  position: "absolute",
                  top: "100%",
                  right: "0",
                  backgroundColor: "#fff",
                  boxShadow: "0px 4px 8px rgba(0, 0, 0, 0.1)",
                  borderRadius: "5px",
                  zIndex: 1000,
                  width: "150px",
                  padding: "10px",
                }}
              >
                <span style={{ cursor: "pointer", fontWeight: "bold", color: "black" }} onClick={() => alert("Profile Clicked")}>Profile</span><br />
                <span style={{ cursor: "pointer", fontWeight: "bold", color: "black" }} onClick={handleLogout}>Logout</span>
              </div>
            )}
          </div>
        </Header>

        {/* Content */}
        <Content style={{ marginTop: "50px", padding: "6px", backgroundColor:'#fff' }}>
          <Tabs
            hideAdd
            onChange={handleTabChange}
            activeKey={activeKey}
            type="editable-card"
            onEdit={(targetKey, action) => {
              if (action === 'remove') {
                handleTabClose(targetKey);
              }
            }}
          >
            {tabs.map((tab) => {
              const Component = componentsMap[tab.key];
              return (
                <TabPane tab={tab.title} key={tab.key}>
                  {Component ? <Component type={tab.key} /> : null}
                </TabPane>
              );
            })}
          </Tabs>

        </Content>
      </Layout>
    </Layout>
  );
};
export default CmdsDashboard;

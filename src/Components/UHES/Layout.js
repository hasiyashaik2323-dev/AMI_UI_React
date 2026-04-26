import React, { useState, useCallback, useMemo, useEffect } from "react";
import { Layout, Menu, Tabs, Button, Input, AutoComplete, Typography  } from "antd";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faUser } from "@fortawesome/free-solid-svg-icons";
import { sidebarItems } from "./Sidebar/HesSidebar";
import {
  HomeOutlined,
  UserOutlined,
  SearchOutlined,
  SettingOutlined,
  MenuOutlined,
  AppstoreOutlined,
  MenuFoldOutlined,
  MenuUnfoldOutlined,
  ScheduleOutlined
} from "@ant-design/icons";
import * as Icons from "@ant-design/icons";
import { Link, useNavigate } from "react-router-dom";
import Dashboard from './Dashboard/Dashboard_main/Dashboard'
import DLMSCommandsListTabs from "./Configurations/DLMSCommandsList/DLMSCommandsListTabs";
import DataAvailabilitys from "./charts/DataAvailabilitys";
import MeterTabs from "./Meter_Details/MeterDetails/Metertabs";
import Logo from "../../Assets/images/logo.png";
import Logo1 from "../../Assets/images/img5.png";
import Reconnectreload from "./Meter_Details/ReconnectScreen/ReconnectReload";
import GroupOnDemandControlreload from "./Meter_Details/GroupOnDemandControl/GroupOnDemandControlReload";
import CommunicationStatistics from "./Dashboard/Communication Statistics/CommunicationStatisticsreload";
import "./Layout.css";
import TransactionLogcontrol from "./Others/TransactionLogcontrol";
import AlarmMasterTabs from "./Configurations/AlarmMaster/AlarmMasterTabs";
import MeterPing from "./Others/MeterPing/MeterPing";
import EventMappingTabs from "./Configurations/EventMapping/EventMappingTabs";
import EventMasterTabs from "./Configurations/EventMaster/EventMasterTabs";
import TaskManager from "./Configurations/TaskManager/TaskManager";
//import ProfileHeaderTabs from "./Components/Configurations/ProfileHeaderTabs";
import { GridFill } from "react-bootstrap-icons";
import CommFailureReport from "./Reports/CommFailureReport";
import CMRITransactionReport from "./Reports/CMRITransactionReport";
import SimChangeReport from "./Reports/SimChangeReport";
import AutoMappedMetersReport from "./Reports/AutoMappedMetersReport/AutoMappedMetersReport";
import ConfigurationReport from "./Reports/ConfigurationReport/ConfigurationReport";
import DataAvailabilityReport from "./Reports/DataAvailabilityReport/DataAvailabilityReport";
import DetailedSLAReport from "./Reports/DetailedSLAReport/DetailedSLAReport";
import RTCDriftReport from "./Reports/RTCDriftReport";
import SLAReport from "./Reports/SLAReport";
import Communicationreportreload from "./Reports/CommunicationReportreload";
import NonCommunicationreportreload from "./Reports/NonCommunicationReportreload";
import DeviceMasterreload from "./Reports/DeviceMasterreload";
import TimeSynchronizationreload from "./Reports/TimeSynchronizationreload";
import Exceptionreportreload from './Reports/ExceptionReportreload'
import Connectdisconnectreportreload from "./Reports/Connectdisconnetreportreload";
import { MaxTabsDialog } from "./Meter_Details/MeterDetails/MeterTabslimit";
import ActivityCalendarreload from "./Configurations/ActivityCalendar/ActivityCalendarreload";
import DisplayConfigurationTabs from "./Configurations/Display Configuration/DisplayConfigurationTabs";
import DisplaymasterTabs from "./Configurations/Display Master/DisplaymasterTabs";
 import Scheduler from "./Schedulers/Scheduler";
const { Header, Sider, Content } = Layout;
const { TabPane } = Tabs;
const { SubMenu } = Menu;
const { Title } = Typography;
const componentsMap = {
  dashboard: Dashboard,
  DataAvailability: DataAvailabilitys,
  meterdetails: MeterTabs,
  GrouponDemand: GroupOnDemandControlreload,
  Reconnect: Reconnectreload,
  Communicationstatistics: CommunicationStatistics,
  transactionlog: TransactionLogcontrol,
  alarms: AlarmMasterTabs,
  meterping: MeterPing,
  eventmapping: EventMappingTabs,
  eventmaster:EventMasterTabs,
  dlmscommandlist:DLMSCommandsListTabs,
  taskmanager: TaskManager,
  // profileheader:ProfileHeaderTabs,
  configurationreport: ConfigurationReport,
  slareport: SLAReport,
  detailedslareport: DetailedSLAReport,
  dataavailabilityreport: DataAvailabilityReport,
  automappedmetersreport: AutoMappedMetersReport,
  rtcdriftreport: RTCDriftReport,
  commfailurereport: CommFailureReport ,
  cmritransreport: CMRITransactionReport,
  simchangereport: SimChangeReport ,
  communicationreport: Communicationreportreload,
  noncommunicationreport: NonCommunicationreportreload,
  devicemaster: DeviceMasterreload,
  timesynchronization: TimeSynchronizationreload,
  exceptionreport: Exceptionreportreload,
  connectdisconnectreport: Connectdisconnectreportreload,
  activitycalendar: ActivityCalendarreload,
  displayconfiguration: DisplayConfigurationTabs,
  displaymaster: DisplaymasterTabs,
  schedulers:Scheduler
 
};
 
const menuItems = [
  { key: "dashboard", title: "Dashboard" },
  { key: "Communicationstatistics", title: "Communication Statistics" },
  { key: "DataAvailability", title: "Data Availability 30 days" },
  { key: "meterdetails", title: "Meter Details" },
  { key: "GrouponDemand", title: "Group OnDemand Control" },
  { key: "Reconnect", title: "Reconnect Screen" },
  { key: "transactionlog", title: "Transaction Log" },
  { key: "alarms", title: "Alarms" },
  { key: "meterping", title: "Meter Ping" },
  { key: "eventmapping", title: "Event Mapping" },
  { key: "eventmaster", title: "Event Master" },
  { key: "dlmscommandlist", title: "DLMS Commands List" },
  { key: "taskmanager", title: "Task Manager"},
  // { key:"profileheader",title:"Profile Headers"},
  { key: "configurationreport", title: "Configuration Report"},
  { key: "slareport", title: "SLA Report"},
  { key: "detailedslareport", title: "Detailed SLA Report"},
  { key: "dataavailabilityreport", title: "Data Availability Report"},
  { key: "automappedmetersreport", title: "Auto Mapped Meters Report"},
  { key: "rtcdriftreport", title: "RTC Drift Report"},
  { key: "commfailurereport", title: "Comm Failure Report"},
  { key: "cmritransreport", title: "CMRI Transaction Report"},
  { key: "simchangereport", title: "Sim Change Report"},
  { key: "communicationreport", title: "Communication Report"},
  { key: "noncommunicationreport", title: "Non Communication Report"},
  { key: "devicemaster", title: "Device Master"},
  { key: "timesynchronization", title: "Time Synchronization"},
  { key: "exceptionreport", title: "Exception Report"},
  { key: "connectdisconnectreport", title: "Connect Disconnect Report"},
  { key: "activitycalendar", title: "Activity Calendar"},
  { key: "displayconfiguration", title: "Display Configuration"},
  { key: "displaymaster", title: "Display Master"}
  
 
];

const Hello = () => {
  const [collapsed, setCollapsed] = useState(true);
  const navigate = useNavigate();
  const [activeKey, setActiveKey] = useState("dashboard");
  const [tabs, setTabs] = useState([{ key: "dashboard", title: "Dashboard" }]);
  const username = localStorage.getItem("username");
  const [isHovered, setIsHovered] = useState(false);
  const [searchTerm, setSearchTerm] = useState(""); // State for search term
  const [filteredItems, setFilteredItems] = useState(menuItems); // State for filtered items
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

  const handleSearch = useCallback((value) => {
    setSearchTerm(value);
    setFilteredItems(
      menuItems.filter((item) =>
        item.title.toLowerCase().includes(value.toLowerCase())
      )
    );
  }, []);
 
  const handleSearchSelect = useCallback(
    (value) => {
      const selectedItem = menuItems.find((item) => item.key === value);
      if (selectedItem) {
        setActiveKey(selectedItem.key);
        setTabs((prev) => {
          if (prev.some((tab) => tab.key === selectedItem.key)) {
            return prev;
          }
          return [...prev, { key: selectedItem.key, title: selectedItem.title }];
        });
      }
    },
    []
  );

  const getEditPermission = (key) => {
    for (const section of sidebarItems) {
      for (const item of section.items) {
        if (item.key === key) {
          console.log(item.Editpermissions);
          return item.Editpermissions || false;
        }
      }
    }
    return false;
  };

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
    <Layout style={{ minHeight: "100vh" }}>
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

        <Menu
  mode="inline"
  style={{ backgroundColor: "#293846" }}
  theme="dark"
  onClick={handleMenuClick}
>
  {sidebarItems
    .filter(menu => menu.permissions) // Only show permitted groups
    .map(menu => {
      const IconComponent = Icons[menu.icon];
      const filteredItems = menu.items.filter(item => item.Userpermissions);

      // If no permitted subitems, skip rendering the group
      if (filteredItems.length === 0) return null;

      return (
        <Menu.SubMenu
          key={menu.title}
          icon={IconComponent ? <IconComponent /> : null}
          title={menu.title}
          style={{
            backgroundColor: "#293846",
            fontSize: "14px",
            fontWeight: "700"
          }}
        >
          {filteredItems.map(item => (
            <Menu.Item
              key={item.key}
              style={{
                paddingLeft: "30px",
                fontSize: "11px",
                fontWeight: "500"
              }}
            >
              {item.title}
            </Menu.Item>
          ))}
        </Menu.SubMenu>
      );
    })}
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
            background: "#f3f3f4",
            color: "#fff",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            height: "50px",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
          <h4 style={{ margin: 0 , color:"#293846", cursor:"pointer"}} onClick={() => navigate('/modules')}>UHES</h4>
          <Button
            type="text"
            onClick={() => setCollapsed(!collapsed)}
            style={{ marginLeft: "10px", border:"2px solid #0081c2", borderRadius:"5px" , backgroundColor:"#0081c2", color:"white", width:"30px", height:"26px"}}
          >
            {collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
          </Button>
            <AutoComplete
              style={{ width: 250, marginLeft:'35px' }}
              options={filteredItems.map((item) => ({ value: item.key, label: item.title }))}
              onSearch={handleSearch}
              onSelect={handleSearchSelect}
            >
              <Input
                prefix={<SearchOutlined />}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && searchTerm.length >= 4) {
                    const matchedItem = menuItems.find((item) =>
                      item.title.toLowerCase().includes(searchTerm.toLowerCase())
                    );
 
                    if (matchedItem) {
                      setActiveKey(matchedItem.key);
                      setTabs((prev) => {
                        if (prev.some((tab) => tab.key === matchedItem.key)) {
                          return prev;
                        }
                        return [...prev, { key: matchedItem.key, title: matchedItem.title }];
                      });
                    }
                  }
                }}
              />
            </AutoComplete>
          </div>
          <div
            onClick={() => setIsHovered((prev)=>!prev)}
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
                <span style={{ cursor: "pointer", fontWeight: "bold", color: "black" }} onClick={() => alert("Profile Clicked")}>Profile</span><br/>
                <span style={{ cursor: "pointer", fontWeight: "bold", color: "black" }} onClick={handleLogout}>Logout</span>
              </div>
            )}
          </div>
        </Header>

        {/* Content */}
        <Content style={{ marginTop: "52px", padding: "6px" }}>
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
              const editPerm = getEditPermission(tab.key);
              return (
                <TabPane tab={tab.title} key={tab.key}>
                  {Component ? <Component Editpermissions={editPerm} /> : null}
                </TabPane>
              );
            })}
          </Tabs>
          <MaxTabsDialog
            open={isDialogOpen}
            onClose={() => {
              setIsDialogOpen(false);

              // Ensure an active tab is set after closing the dialog
              setActiveKey((prevActiveKey) => {
                return tabs.length > 0 ? prevActiveKey || tabs[tabs.length - 1].key : null;
              });
            }}
          />
          
        </Content>
      </Layout>
    </Layout>
  );
};
export default Hello;

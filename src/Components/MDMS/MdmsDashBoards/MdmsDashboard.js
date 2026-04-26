import React, { useState, useCallback, useEffect } from "react";
import {
  Layout,
  Menu,
  Tabs, // ✅ Added this
  Button,
  Typography
} from "antd";
import { NetworkProvider } from "../Context/NetworkContext";
import {
  HomeOutlined,
  MenuFoldOutlined,
  UserOutlined,
  MenuUnfoldOutlined,
  AppstoreOutlined,
 
} from "@ant-design/icons";
import './MdmsDashBoards.css'
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faUser } from "@fortawesome/free-solid-svg-icons";
import { useNavigate } from "react-router-dom";
import Logo from "../../../Assets/images/logo.png";
import Logo1 from "../../../Assets/images/img5.png";
import TodMasterTabs from "../Configurations/TodMaster/TodMasterTabs";
import NetworkHeirarichy from "../NetworkHeirarichy/NetworkHeirarichy";
import ByMetersreload from "../Others/ByMetersreload";
import ByEventreload from "../ByEvents/ByEventreload";
import Alarmmaster from "../Configurations/AlarmMaster/AlarmMasterTabs";
import DataAvailabilityReport from "../Configurations/DataAvailabilityReport/DataAvailabilityReport";
import MainDashboardreload from "../Dashboard/MainDashboardreload";
import AlarmDetailsReload from "../Configurations/AlarmDetails/AlarmDetailsReload";
import ConsumerAnalysisReload from "../Configurations/ConsumerAnalysis/ConsumerAnalysisReload";
import BillingNoRead from "../Configurations/BillingNoRead/BillingNoRead";
import BillingEstimation from "../Configurations/BillingEstimation/BillingEstimation";
import TouValidationReport from "../Configurations/TouValidationReport/TouValidationReport";
import SuspectedMeterReport from "../Configurations/SuspectedMeterReport/SuspectedMeterReport";
import HighUsageReport from "../Configurations/HighUsageReport/HighUsageReport";
import TheftSuspectReport from "../Exceptions Reports/TheftSuspectReport";
import DailyBillingEstimation from "../Exceptions Reports/DailyBillingEstimation";
import PanoramicViewReload from '../Dashboard/PanaromicView/PanoramicViewReload'
import UnidentifiedMetersReport from "../Exceptions Reports/UnidentifiedMetersReport";
import BillingExceptionReport from "../Exceptions Reports/BillingExceptionReport";
import MeterCommunicationStatusReport from "../Exceptions Reports/MeterCommunicationStatusReport";
import DefectiveMetersReport from "../Exceptions Reports/DefectiveMetersReport";
import BelowAverageConsumptionReport from "../Exceptions Reports/BelowAverageConsumptionReport";
import ABTMetersLoadProfile from "../MeterParametersReport/ABTMetersLoadProfile";
import SignalStrengthReport from "../MeterParametersReport/SignalStrengthReport";
import DailyNetmeteringReport from "../MeterParametersReport/DailyNetmeteringReport";
import NetmeteringBillingReport from "../MeterParametersReport/Netmetering Billing";
import MonthlyNetmeteringReport from "../MeterParametersReport/MonthlyNetmetering";
import ApiCallComponent from '../MeterParametersReport/ApiCall';
import SaifiandSaidiReport from "../EnergyAuditReports/SaifiandSaidiReport";
//import MeterChangeReport from "../Exceptions Reports/MeterChangeReport";
import DataMediator from "../Dashboard/PanaromicView/DataMediator";
import ManagementSummary from "../Dashboard/ManagementSummaryDashboard/ManagementSummary";
import ConnectionStatus from "../Dashboard/ConnectionStatus/ConnectionStatus";
import EnergyComparisionReport from "../NetMetering/EnergyComparisionReport";
import SignalStrength from "../Dashboard/SignalStrength/SignalStrength";
import SubMetering from "../Dashboard/SubMetering/SubMetering";
import DailyGraph from "../Dashboard/PeakvsOffPeakGroupWise/DailyGraph";
import AreawiseAggregation from "../Category-Wise-Report/AreawiseAggregation";
import MdResetFailures from "../VEE-Reports/MdResetFailures";
import DtrDashboard from "../Dashboard/DTR_Dashboard/DtrDashboard";
import BulkOnDemand from "../BulkOnDemand/BulkOnDemand";
import EventSnapShot from "../EventReports/EventSnapShot";
import RCDCReports from "../EventReports/RC-DCReports";
import AlarmReport from "../EventReports/AlarmReport";
import PowerFailureReport from "../EventReports/PowerFailureReport";
import LoadViolation from "../Violation-Report/LoadViolation";
import DemandViolation from "../Violation-Report/DemandViolation";
import ConsumerViolation from "../Violation-Report/ConsumerViolation";
import LoadNetworkWise from "../Violation-Report/LoadNetworkWise";
import MultipleResetReport from "../VEE-Reports/MultipleResetReport";
import RevenueProtection from "../VEE-Reports/RevenueProtection";
import EnergySumCheck from "../VEE-Reports/EnergySumCheck";
import HighandLowConsumption from "../VEE-Reports/HighandLowConsumption";
import MissingLoadSurvey from "../VEE-Reports/MissingLoadSurvey";
import VeeTransLog from "../VEE-Reports/VeeTransLog";
import EventDataMissingReport from "../VEE-Reports/EventDataMissingReport";
import AreaWiseConsumption from "../Consumer_Analysis/AreaWiseConsumption";
import NetworkwiseConsumption from "../Consumer_Analysis/NetworkwiseConsumption";
import FeederAreawiseAggregation from "../Aggregation/FeederAreawiseAggregation";
import NetworkwiseAggregation from "../Aggregation/NetworkwiseAggregation";
import DtrEnergyBalance from "../Aggregation/DtrEnergyBalance";
import MonthlyBillingReport from "../Category-Wise-Report/MonthlyBillingReport";
import CommandGroup from "../Configurations/CommandGroupConfiguration/CommandGroup";
import ActivityCalendar from "../Configurations/ActivityCalendar/ActivityCalendar";
import ValidationStatusreload from "../Configurations/ValidationStatus/ValidationstatusReload";
import Notification from "../General Reports/Notification";
import SmsTransactionReport from "../General Reports/SMSTransactionReport";
import PowerFactorReport from "../PerformanceFactorReport/PowerFactorReport";
import OutageCorrelationReport from "../General Reports/OutageCorrelationReport";
import CheckMeterComparisionReport from "../General Reports/CheckMeterComparisionReport";
import UtilizationFactorReport from "../PerformanceFactorReport/UtilizationFactorReport";
import LoadFactorReport from "../PerformanceFactorReport/LoadFactorReport";
import LoadSurveyReport from "../PerformanceReport/LoadSurveyReport";
import CurrentVoltageUnbalancingReport from "../PerformanceFactorReport/CurrentVoltageUnbalancingReport";
import ProbableFaultyMeters from "../Dashboard/ProbableFaultyMeters";
import CurrentUnbalanceIndexReport from "../Others/CurrentUnbalanceIndexReport";
import VoltageUnbalanceIndexReport from "../Others/VoltageUnbalanceIndexReport";
import FrequencyIndexReport from "../Others/FrequencyIndexReport";
import MonthlyBillingReadingsReport from "../Others/MonthlyBillingReadingsReport";
import MonthlyBillingsCount from "../Others/MonthlyBillingsCount";
import TransactionLogReport from "../IntegrationReports/TransactionLogReport";
import ProbableFaultyMetersSummary from "../Dashboard/ProbableFaultyMetersSummary";
import DataAvailabilityMonthlyReport from "../Others/DataAvailabilityMonthlyReport";
import StopMetersReport from "../Others/StopMetersReport";
import ManualReading from "../Configurations/ManualEntryReading/ManualReading";


const { Header, Sider, Content } = Layout;
const { TabPane } = Tabs;
const { SubMenu } = Menu;
const { Title } = Typography;
 
const formatTitle = (key) => {
  return key
    .replace(/([A-Z])/g, " $1")   // insert space before capital letters
    .replace(/^./, (str) => str.toUpperCase()); // capitalize first letter
};
 
const componentsMap = {
  todmaster: TodMasterTabs,
  network : NetworkHeirarichy,
  bymeters: ByMetersreload,
  byevent: ByEventreload,
  dashboard: MainDashboardreload,
  dataAvailability: DataAvailabilityReport,
  alarmMaster : Alarmmaster,
  alarmDetails : AlarmDetailsReload,
  consumerAnalysis: ConsumerAnalysisReload,
  billingnoRead:BillingNoRead,
  billingEstimation:BillingEstimation,
  touValidationReport:TouValidationReport,
  suspectedMeterReport:SuspectedMeterReport,
  highUsageReport:HighUsageReport,
  theftSuspectReport:TheftSuspectReport,
  dailyBillingEstimation:DailyBillingEstimation,
  unidentifiedMetersReport:UnidentifiedMetersReport,
  billingExceptionReport:BillingExceptionReport,
  meterCommunicationStatusReport:MeterCommunicationStatusReport,
  belowAverageConsumptionReport:BelowAverageConsumptionReport,
  aBTMetersLoadProfile:ABTMetersLoadProfile,
  signalStrengthReport:SignalStrengthReport,
  dailyNetmeteringReport:DailyNetmeteringReport,
  netmeteringBillingReport:NetmeteringBillingReport,
  monthlyNetmeteringReport:MonthlyNetmeteringReport,
  defectiveMetersReport:DefectiveMetersReport,
  saifiandSaidiReport:SaifiandSaidiReport,
  //meterChangeReport:MeterChangeReport,
  panoramicView: PanoramicViewReload,
  managementSummary: ManagementSummary,
  connectionStatus: ConnectionStatus,
  energyComparision: EnergyComparisionReport,
  signalStrength: SignalStrength,
  subMetering: SubMetering,
  peakVsOffPeakGroupWise: DailyGraph,
  areaWiseAggregation: AreawiseAggregation,
  mdResetFailures: MdResetFailures,
  dtrDashboard : DtrDashboard,
  bulkOnDemand: BulkOnDemand,
  eventSnapShot: EventSnapShot,
  rcDcReports: RCDCReports,
  alarmReport: AlarmReport,
  powerFailureReport: PowerFailureReport,
  loadViolation: LoadViolation,
  demandViolation: DemandViolation,
  consumerViolation: ConsumerViolation,
  loadViolationNetworkwise: LoadNetworkWise,
  multipleResetReport:MultipleResetReport,
  revenueProtection: RevenueProtection,
  energySumCheck: EnergySumCheck,
  highandLowConsumption: HighandLowConsumption,
  missingLoadSurvey: MissingLoadSurvey,
  veeTransLog : VeeTransLog,
  eventDataMissingReport:EventDataMissingReport,
  areawiseConsumption: AreaWiseConsumption,
  networkwiseConsumption:NetworkwiseConsumption,
  feederAreawiseAggregation:FeederAreawiseAggregation,
  networkwiseAggregation: NetworkwiseAggregation,
  dtrEnergyBalanceReport: DtrEnergyBalance,
  monthlyBillingReport:MonthlyBillingReport,
  commandGroup:CommandGroup,
  activityCalendar:ActivityCalendar,
  validationStatus: ValidationStatusreload,
  smsTransactionReport: SmsTransactionReport,
  notifications: Notification,
  PowerFactorReport: PowerFactorReport,
  outageCorrelationReport: OutageCorrelationReport,
  checkMeterComparisionReport:CheckMeterComparisionReport,
  utilizationFactorReport:UtilizationFactorReport,
  loadFactorReport:LoadFactorReport,
  loadSurveyReport: LoadSurveyReport,
  currentVoltageUnbalancingReport:CurrentVoltageUnbalancingReport,  
  probableFaultyMeters:ProbableFaultyMeters,
  currentUnbalanceIndexReport:CurrentUnbalanceIndexReport,
  voltageUnbalanceIndexReport:VoltageUnbalanceIndexReport,
  frequencyIndexReport:FrequencyIndexReport,
  monthlyBillingReadingsReport:MonthlyBillingReadingsReport,
  monthlyBillingsCount:MonthlyBillingsCount,
  transactionLogReport:TransactionLogReport,
  probableFaultyMetersSummary:ProbableFaultyMetersSummary,
  dataAvailabilityMonthlyReport:DataAvailabilityMonthlyReport,
  stopMetersReport:StopMetersReport,
  manualReading: ManualReading,

};
 
const MdmsDashboard = () => {
  const [collapsed, setCollapsed] = useState(true);
  const navigate = useNavigate();
  const [activeKey, setActiveKey] = useState("dashboard");
  const [tabs, setTabs] = useState([{ key: "dashboard", title: "Dashboard" } ]);
  const username = localStorage.getItem("username");
  const [isHovered, setIsHovered] = useState(false);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
 
  const handleLogout = () => {
    localStorage.clear();
    navigate("/");
  };
 
  const handleOpenTab = useCallback((key, title, data = null) => {
    setTabs((prev) => {
      if (prev.some((tab) => tab.key === key)) {
        setActiveKey(key);
        return prev;
      }
      return [...prev, { key, title, data }];
    });
    setActiveKey(key);
  }, []);
 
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
      return [...prev, { key, title: formatTitle(key) }];
    });
  }, []);
 
  return (
    <div className="mdms-dashboard-app">
    <Layout style={{ minHeight: "100vh" }}>
      {/* Sidebar */}
      <Sider
        collapsible
        collapsed={collapsed}
        onCollapse={(value) => setCollapsed(value)}
        width={230}
        collapsedWidth={45}
        style={{
          position: "fixed",
          height: "100vh",
          transition: "all 0.3s ease",
          backgroundColor: "#293846",
          overflowY: "auto",
          overflowX: "hidden"
        }}
      >
        <div
          className="logo"
          style={{
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            height: "64px"
          }}
        >
          {collapsed ? (
            <img src={Logo1} alt="Collapsed Logo" style={{ width: "45px", height: "45px" }} />
          ) : (
            <img src={Logo} alt="Expanded Logo" style={{ width: "120px", height: "45px" }} />
          )}
        </div>
        <Menu
          mode="inline"
          style={{ backgroundColor: "#293846" }}
          theme="dark"
          onClick={handleMenuClick}
        >
          <SubMenu
            key="dashboard"
            icon={<HomeOutlined />}
            title="Dashboard"
            style={{
              backgroundColor: "#293846",
              color: "black",
              fontSize: "12px",
              fontWeight: "700"
            }}
          >  
            <Menu.Item
              key="dashboard"
              style={{ paddingLeft: "30px", fontSize: "11px", fontWeight: "500" }}
            >
              Dashboard
            </Menu.Item>
            <Menu.Item
              key="panoramicView"
              style={{ paddingLeft: "30px", fontSize: "11px", fontWeight: "500" }}
            >
              Panoramic View
            </Menu.Item>
            <Menu.Item
              key="managementSummary"
              style={{ paddingLeft: "30px", fontSize: "11px", fontWeight: "500" }}
            >
              Management Summary Dashboard
            </Menu.Item>
            <Menu.Item
              key="connectionStatus"
              style={{ paddingLeft: "30px", fontSize: "11px", fontWeight: "500" }}
            >
              Connection Status
            </Menu.Item>
            <Menu.Item
              key="signalStrength"
              style={{ paddingLeft: "30px", fontSize: "11px", fontWeight: "500" }}
            >
              Signal Strength
            </Menu.Item>
            <Menu.Item
              key="subMetering"
              style={{ paddingLeft: "30px", fontSize: "11px", fontWeight: "500" }}
            >
              Sub Metering
            </Menu.Item>
            <Menu.Item
              key="peakVsOffPeakGroupWise"
              style={{ paddingLeft: "30px", fontSize: "11px", fontWeight: "500" }}
            >
              Peak Vs Off Peak GroupWise
            </Menu.Item>
            <Menu.Item
              key="dtrDashboard"
              style={{ paddingLeft: "30px", fontSize: "11px", fontWeight: "500" }}
            >
              Dtr Dashboard
            </Menu.Item>
            <Menu.Item
                key="probableFaultyMeters"
                style={{ paddingLeft: "30px", fontSize: "11px", fontWeight: "500" }}
              >
                Probable Faulty Meters
              </Menu.Item>
              <Menu.Item
                key="probableFaultyMetersSummary"
                style={{ paddingLeft: "30px", fontSize: "11px", fontWeight: "500" }}
              >
                Probable Faulty Meters Summary
              </Menu.Item>
          </SubMenu>
          <SubMenu
              key="GeneralReports"
              icon={<UserOutlined />}
              title="GeneralReports"
              style={{
                backgroundColor: "#293846",
                color: "black",
                fontSize: "12px",
                fontWeight: "700"
              }}
            >
              <Menu.Item
                key="smsTransactionReport"
                style={{ paddingLeft: "30px", fontSize: "11px", fontWeight: "500" }}
              >
                SMS Transaction Report
              </Menu.Item>

              <Menu.Item
                key="notifications"
                style={{ paddingLeft: "30px", fontSize: "11px", fontWeight: "500" }}
              >
                Notifications
              </Menu.Item>

              <Menu.Item
                key="outageCorrelationReport"
                style={{ paddingLeft: "30px", fontSize: "11px", fontWeight: "500" }}
              >
                Outage Correlation Report
              </Menu.Item>
              
                <Menu.Item
                key="checkMeterComparisionReport"
                style={{ paddingLeft: "30px", fontSize: "11px", fontWeight: "500" }}
              >
                Check Meter Comparision Report
              </Menu.Item>
            </SubMenu>
          <SubMenu 
            key="netMetering"
            icon={<AppstoreOutlined />}
            title="netMetering"
            style={{
              backgroundColor: "#293846",
              color: "black",
              fontSize: "12px",
              fontWeight: "700"
            }}
          >
            <Menu.Item
              key="energyComparision"
              style={{ paddingLeft: "30px", fontSize: "11px", fontWeight: "500" }}
            >
              Energy Comparision Report
            </Menu.Item>
          </SubMenu>
          <SubMenu  //
            key="bulkondemand"
            icon={<AppstoreOutlined />}
            title="bulkondemand"
            style={{
              backgroundColor: "#293846",
              color: "black",
              fontSize: "12px",
              fontWeight: "700"
            }}
          >
            <Menu.Item
              key="bulkOnDemand"
              style={{ paddingLeft: "30px", fontSize: "11px", fontWeight: "500" }}
            >
              Bulk On Demand
            </Menu.Item>
          </SubMenu>
          <SubMenu
            key="home"
            icon={<UserOutlined />}
            title="Configuration"
            style={{
              backgroundColor: "#293846",
              color: "black",
              fontSize: "12px",
              fontWeight: "700"
            }}
          >
            <Menu.Item
              key="todmaster"
              style={{ paddingLeft: "30px", fontSize: "11px", fontWeight: "500" }}
            >
              TOD Master
            </Menu.Item>
            <Menu.Item
                key="validationStatus"
                style={{ paddingLeft: "30px", fontSize: "11px", fontWeight: "500" }}
              >
                Validation Status
              </Menu.Item>
	     <Menu.Item
              key="commandGroup"
              style={{ paddingLeft: "30px", fontSize: "11px", fontWeight: "500" }}
            >
              Command Group Configuration
            </Menu.Item> 
            <Menu.Item
              key="activityCalendar"
              style={{ paddingLeft: "30px", fontSize: "11px", fontWeight: "500" }}
            >
              Activity Calendar
            </Menu.Item>
            <Menu.Item
              key="alarmMaster"
              style={{ paddingLeft: "30px", fontSize: "11px", fontWeight: "500" }}
            >
              Alarm Master
            </Menu.Item> 
            <Menu.Item
              key="alarmDetails"
              style={{ paddingLeft: "30px", fontSize: "11px", fontWeight: "500" }}
            >
              Alarm Details
            </Menu.Item>
            <Menu.Item
              key="manualReading"
              style={{ paddingLeft: "30px", fontSize: "11px", fontWeight: "500" }}
            >
              Manual Reading
            </Menu.Item>
            <Menu.Item
              key="consumerAnalysis"
              style={{ paddingLeft: "30px", fontSize: "11px", fontWeight: "500" }}
            >
            Consumer Analysis
            </Menu.Item>
          </SubMenu>
          <SubMenu
            key="Others"
            icon={<AppstoreOutlined />}
            title="Others"
            style={{
              backgroundColor: "#293846",
              color: "black",
              fontSize: "12px",
              fontWeight: "700"
            }}
          >
            <Menu.Item
              key="bymeters"
              style={{ paddingLeft: "30px", fontSize: "11px", fontWeight: "500" }}
            >
              By Meters
            </Menu.Item>
            <Menu.Item
              key="byevent"
              style={{ paddingLeft: "30px", fontSize: "11px", fontWeight: "500" }}
            >
              By Event
            </Menu.Item>
            <Menu.Item
              key="rcDcReports"
              style={{ paddingLeft: "30px", fontSize: "11px", fontWeight: "500" }}
            >
              RC-DC Alarm Reports
            </Menu.Item>
            <Menu.Item
              key="eventSnapShot"
              style={{ paddingLeft: "30px", fontSize: "11px", fontWeight: "500" }}
            >
              Event Snap Shot
            </Menu.Item>  
            <Menu.Item
              key="alarmReport"
              style={{ paddingLeft: "30px", fontSize: "11px", fontWeight: "500" }}
            >
              Alarm Report
            </Menu.Item>
            <Menu.Item
              key="powerFailureReport"
              style={{ paddingLeft: "30px", fontSize: "11px", fontWeight: "500" }}
            >
              Power Failure Report
            </Menu.Item>
            <Menu.Item
                key="currentUnbalanceIndexReport"
                style={{ paddingLeft: "30px", fontSize: "11px", fontWeight: "500" }}
              >
               Current Unbalance Index Report
              </Menu.Item>

              <Menu.Item
                key="voltageUnbalanceIndexReport"
                style={{ paddingLeft: "30px", fontSize: "11px", fontWeight: "500" }}
              >
               Voltage Unbalance Index Report
              </Menu.Item>
               <Menu.Item
                key="frequencyIndexReport"
                style={{ paddingLeft: "30px", fontSize: "11px", fontWeight: "500" }}
              >
               Frequency Index Report
              </Menu.Item>
               <Menu.Item
                key="monthlyBillingReadingsReport"
                style={{ paddingLeft: "30px", fontSize: "11px", fontWeight: "500" }}
              >
               Monthly Billing Readings Report
              </Menu.Item>
              <Menu.Item
                key="monthlyBillingsCount"
                style={{ paddingLeft: "30px", fontSize: "11px", fontWeight: "500" }}
              >
              Monthly Billings Count 
              </Menu.Item>
            <Menu.Item
                key="dataAvailabilityMonthlyReport"
                style={{ paddingLeft: "30px", fontSize: "11px", fontWeight: "500" }}
              >
              Data Availability Monthly Report
              </Menu.Item>
              <Menu.Item
                key="stopMetersReport"
                style={{ paddingLeft: "30px", fontSize: "11px", fontWeight: "500" }}
              >
              Stop Meters Report
              </Menu.Item>
          </SubMenu>
          <SubMenu 
            key="consumptionAnalysis"
            icon={<AppstoreOutlined />}
            title="ConsumptionAnalysis"
            style={{
              backgroundColor: "#293846",
              color: "black",
              fontSize: "12px",
              fontWeight: "700"
            }}
          >
            <Menu.Item
              key="areawiseConsumption"
              style={{ paddingLeft: "30px", fontSize: "11px", fontWeight: "500" }}
            >
              Areawise Consumption
            </Menu.Item>
            <Menu.Item
              key="networkwiseConsumption"
              style={{ paddingLeft: "30px", fontSize: "11px", fontWeight: "500" }}
            >
              Networkwise Consumption
            </Menu.Item>
          </SubMenu>
          <SubMenu
              key="IntegrationReports"
              icon={<AppstoreOutlined />}
              title="IntegrationReports"
              style={{
                backgroundColor: "#293846",
                color: "black",
                fontSize: "12px",
                fontWeight: "700"
              }}
            >
              <Menu.Item
                key="transactionLogReport"
                style={{ paddingLeft: "30px", fontSize: "11px", fontWeight: "500" }}
              >
                Transaction Log Report
              </Menu.Item>
            </SubMenu>
          <SubMenu
            key="Exception Reports"
            icon={<AppstoreOutlined />}
            title="Exception Reports"
            style={{
              backgroundColor: "#293846",
              color: "black",
              fontSize: "12px",
              fontWeight: "700"
            }}
          >
            <Menu.Item
              key="theftSuspectReport"
              style={{ paddingLeft: "30px", fontSize: "11px", fontWeight: "500" }}
            >
            Theft Suspect Report
            </Menu.Item>
            <Menu.Item
              key="dailyBillingEstimation"
              style={{ paddingLeft: "30px", fontSize: "11px", fontWeight: "500" }}
            >
            Daily Billing Estimation
            </Menu.Item>
            <Menu.Item
              key="unidentifiedMetersReport"
              style={{ paddingLeft: "30px", fontSize: "11px", fontWeight: "500" }}
            >
            Unidentified Meters Report
            </Menu.Item>
            <Menu.Item
              key="billingExceptionReport"
              style={{ paddingLeft: "30px", fontSize: "11px", fontWeight: "500" }}
            >
            Billing Exception Report
            </Menu.Item>
            <Menu.Item
              key="meterCommunicationStatusReport"
              style={{ paddingLeft: "30px", fontSize: "11px", fontWeight: "500" }}
            >
            Meter Communication Status Report
            </Menu.Item>
            <Menu.Item
              key="belowAverageConsumptionReport"
              style={{ paddingLeft: "30px", fontSize: "11px", fontWeight: "500" }}
            >
            Below Average Consumption Report
            </Menu.Item>
            {/* <Menu.Item
              key="meterChangeReport"
              style={{ paddingLeft: "30px", fontSize: "11px", fontWeight: "500" }}
            >
            Meter Change Report
            </Menu.Item> */}
            <Menu.Item
              key="defectiveMetersReport"
              style={{ paddingLeft: "30px", fontSize: "11px", fontWeight: "500" }}
            >
            Defective Meters Report
            </Menu.Item>
          </SubMenu>
 
          <SubMenu
            key="Energy Audit Reports"
            icon={<AppstoreOutlined />}
            title="Energy Audit Reports"
            style={{
              backgroundColor: "#293846",
              color: "black",
              fontSize: "12px",
              fontWeight: "700"
            }}
          >
          <Menu.Item
              key="saifiandSaidiReport"
              style={{ paddingLeft: "30px", fontSize: "11px", fontWeight: "500" }}
            >
            Saifi and Saidi Report
            </Menu.Item>
            </SubMenu>
 
          <SubMenu
            key="Meter Parameters Report"
            icon={<AppstoreOutlined />}
            title="Meter Parameters Report"
            style={{
              backgroundColor: "#293846",
              color: "black",
              fontSize: "12px",
              fontWeight: "700"
            }}
          >
          <Menu.Item
              key="aBTMetersLoadProfile"
              style={{ paddingLeft: "30px", fontSize: "11px", fontWeight: "500" }}
            >
            ABT Meters Load Profile Report
            </Menu.Item>
            <Menu.Item
              key="signalStrengthReport"
              style={{ paddingLeft: "30px", fontSize: "11px", fontWeight: "500" }}
            >
            signal Strength Report
            </Menu.Item>
            <Menu.Item
              key="dailyNetmeteringReport"
              style={{ paddingLeft: "30px", fontSize: "11px", fontWeight: "500" }}
            >
            Daily Netmetering Report
            </Menu.Item>
            <Menu.Item
              key="netmeteringBillingReport"
              style={{ paddingLeft: "30px", fontSize: "11px", fontWeight: "500" }}
            >
            Netmetering Billing Report
            </Menu.Item>
            <Menu.Item
              key="monthlyNetmeteringReport"
              style={{ paddingLeft: "30px", fontSize: "11px", fontWeight: "500" }}
            >
          Monthly Netmetering Report
            </Menu.Item>
            </SubMenu>
          <SubMenu
            key="Reports"
            icon={<AppstoreOutlined />}
            title="Reports"
            style={{
              backgroundColor: "#293846",
              color: "black",
              fontSize: "12px",
              fontWeight: "700"
            }}
          >
            <Menu.Item
              key="dataAvailability"
              style={{ paddingLeft: "30px", fontSize: "11px", fontWeight: "500" }}
            >
              Data Availability Report
            </Menu.Item>
            <Menu.Item
              key="billingnoRead"
              style={{ paddingLeft: "30px", fontSize: "11px", fontWeight: "500" }}
            >
            Billing No Read
            </Menu.Item>
            <Menu.Item
              key="billingEstimation"
              style={{ paddingLeft: "30px", fontSize: "11px", fontWeight: "500" }}
            >
            Billing Estimation
            </Menu.Item>
            <Menu.Item
              key="touValidationReport"
              style={{ paddingLeft: "30px", fontSize: "11px", fontWeight: "500" }}
            >
            Tou Validation Report
            </Menu.Item>
            <Menu.Item
              key="suspectedMeterReport"
              style={{ paddingLeft: "30px", fontSize: "11px", fontWeight: "500" }}
            >
            Suspected Meter Report
            </Menu.Item>
            <Menu.Item
              key="highUsageReport"
              style={{ paddingLeft: "30px", fontSize: "11px", fontWeight: "500" }}
            >
            High Usage Report
            </Menu.Item>
          </SubMenu>
          <SubMenu
            key="Violation"
            icon={<AppstoreOutlined />}
            title="Violation Reports"
            style={{
              backgroundColor: "#293846",
              color: "black",
              fontSize: "12px",
              fontWeight: "700"
            }}
          >
            <Menu.Item
              key="loadViolationNetworkwise"
              style={{ paddingLeft: "30px", fontSize: "11px", fontWeight: "500" }}
            >
              Load Violation NetworkWise
            </Menu.Item>
            <Menu.Item
              key="consumerViolation"
              style={{ paddingLeft: "30px", fontSize: "11px", fontWeight: "500" }}
            >
              Consumer Violation
            </Menu.Item>
            <Menu.Item
              key="demandViolation"
              style={{ paddingLeft: "30px", fontSize: "11px", fontWeight: "500" }}
            >
              Demand Violation
            </Menu.Item>
            <Menu.Item
              key="loadViolation"
              style={{ paddingLeft: "30px", fontSize: "11px", fontWeight: "500" }}
            >
              Load Violation
            </Menu.Item>
 
          </SubMenu>
          <SubMenu
            key="aggregation"
            icon={<AppstoreOutlined />}
            title="Aggregation"
            style={{
              backgroundColor: "#293846",
              color: "black",
              fontSize: "12px",
              fontWeight: "700"
            }}
          >
            <Menu.Item
              key="networkwiseAggregation"
              style={{ paddingLeft: "30px", fontSize: "11px", fontWeight: "500" }}
            >
              Networkwise Aggregation
            </Menu.Item>
            <Menu.Item
              key="feederAreawiseAggregation"
              style={{ paddingLeft: "30px", fontSize: "11px", fontWeight: "500" }}
            >
              Feeder Areawise Aggregation
            </Menu.Item> 
            <Menu.Item
              key="dtrEnergyBalanceReport"
              style={{ paddingLeft: "30px", fontSize: "11px", fontWeight: "500" }}
            >
              Dtr Energy Balance Report
            </Menu.Item>
          </SubMenu>
          <SubMenu  
            key="VeeReports"
            icon={<AppstoreOutlined />}
            title="VeeReports"
            style={{
              backgroundColor: "#293846",
              color: "black",
              fontSize: "12px",
              fontWeight: "700"
            }}
          >
            <Menu.Item
              key="mdResetFailures"
              style={{ paddingLeft: "30px", fontSize: "11px", fontWeight: "500" }}
            >
              Md Reset Failures
            </Menu.Item>
            <Menu.Item
              key="missingLoadSurvey"
              style={{ paddingLeft: "30px", fontSize: "11px", fontWeight: "500" }}
            >
              Missing Load Survey
            </Menu.Item>
            <Menu.Item
              key="eventDataMissingReport"
              style={{ paddingLeft: "30px", fontSize: "11px", fontWeight: "500" }}
            >
              Event Data Missing Report
            </Menu.Item>
            <Menu.Item
              key="energySumCheck"
              style={{ paddingLeft: "30px", fontSize: "11px", fontWeight: "500" }}
            >
              Energy Sum Check
            </Menu.Item>
            <Menu.Item
              key="veeTransLog"
              style={{ paddingLeft: "30px", fontSize: "11px", fontWeight: "500" }}
            >
              Vee Trans Log
            </Menu.Item>
            <Menu.Item
              key="highandLowConsumption"
              style={{ paddingLeft: "30px", fontSize: "11px", fontWeight: "500" }}
            >
              High and Low Consumption
            </Menu.Item>
            <Menu.Item
              key="revenueProtection"
              style={{ paddingLeft: "30px", fontSize: "11px", fontWeight: "500" }}
            >
              Revenue Protection
            </Menu.Item>
            <Menu.Item
              key="multipleResetReport"
              style={{ paddingLeft: "30px", fontSize: "11px", fontWeight: "500" }}
            >
              Multiple Reset Report
            </Menu.Item>
          </SubMenu>
          <SubMenu
            key="CategoryWiseReport"
            icon={<AppstoreOutlined />}
            title="CategoryWiseReport"
            style={{
              backgroundColor: "#293846",
              color: "black",
              fontSize: "12px",
              fontWeight: "700"
            }}
          >
            <Menu.Item
              key="areaWiseAggregation"
              style={{ paddingLeft: "30px", fontSize: "11px", fontWeight: "500" }}
            >
              Area Wise Aggregation Report
            </Menu.Item>
	     <Menu.Item
              key="monthlyBillingReport"
              style={{ paddingLeft: "30px", fontSize: "11px", fontWeight: "500" }}
            >
              Monthly Billing Report
            </Menu.Item>
          </SubMenu>
           <SubMenu
              key="PerformanceFactorReport"
              icon={<UserOutlined />}
              title="Performance Factor Report"
              style={{
                backgroundColor: "#293846",
                color: "black",
                fontSize: "12px",
                fontWeight: "700"
              }}
            >
              <Menu.Item
                key="PowerFactorReport"
                style={{ paddingLeft: "30px", fontSize: "11px", fontWeight: "500" }}
              >
                Power Factor Report
              </Menu.Item>

               <Menu.Item
                key="utilizationFactorReport"
                style={{ paddingLeft: "30px", fontSize: "11px", fontWeight: "500" }}
              >
                Utilization Factor Report
              </Menu.Item>

               <Menu.Item
                key="loadFactorReport"
                style={{ paddingLeft: "30px", fontSize: "11px", fontWeight: "500" }}
              >
                Load Factor Report 
              </Menu.Item>

               <Menu.Item
                key="currentVoltageUnbalancingReport"
                style={{ paddingLeft: "30px", fontSize: "11px", fontWeight: "500" }}
              >
                Current Voltage Unbalancing Report
              </Menu.Item>

                </SubMenu>



                 <SubMenu
              key="PerformanceReport"
              icon={<UserOutlined />}
              title="Performance Report"
              style={{
                backgroundColor: "#293846",
                color: "black",
                fontSize: "12px",
                fontWeight: "700"
              }}
            >
              <Menu.Item
                key="loadSurveyReport"
                style={{ paddingLeft: "30px", fontSize: "11px", fontWeight: "500" }}
              >
               Load Survey Report
              </Menu.Item>
              </SubMenu>
        </Menu>
      </Sider>
 
      {/* Main Layout */}
      <Layout style={{ marginLeft: collapsed ? 45 : 230, transition: "all 0.3s ease" }}>
        {/* Header */}
        <Header
          style={{
            position: "fixed",
            top: 0,
            zIndex: 1000,
            width: `calc(100% - ${collapsed ? 45 : 230}px)`,
            padding: "0 16px",
            background: "#4b5c6b",
            color: "#fff",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            height: "45px"
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <h4
              style={{ margin: 0, color: "white", cursor: "pointer", fontSize:'18px'}}
              onClick={() => navigate("/modules")}
            >
              MDMS
            </h4>
            <Button
              type="text"
              onClick={() => setCollapsed(!collapsed)}
              style={{
                marginLeft: "10px",
                borderRadius: "5px",
                color: "white",
                width: "25px",
                height: "22px"
              }}
            >
              {collapsed ? <MenuUnfoldOutlined style={{fontWeight:'bolder'}}/> : <MenuFoldOutlined />}
            </Button>
          </div>
          <div
            onClick={() => setIsHovered((prev) => !prev)}
            style={{ position: "relative", cursor: "pointer" }}
          >
            <FontAwesomeIcon icon={faUser} color="white" />
            <span
              style={{ marginLeft: "8px", fontWeight: "bolder", color: "white" }}
            >
              {username}
            </span>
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
                  padding: "10px"
                }}
              >
                <span
                  style={{ cursor: "pointer", fontWeight: "bold", color: "black" }}
                  onClick={() => alert("Profile Clicked")}
                >
                  Profile
                </span>
                <br />
                <span
                  style={{ cursor: "pointer", fontWeight: "bold", color: "black" }}
                  onClick={handleLogout}
                >
                  Logout
                </span>
              </div>
            )}
          </div>
        </Header>
 
        {/* Content */}
        <Content style={{ marginTop: "47px", padding: "16px", backgroundColor: "#fff", minHeight: "calc(100vh - 47px)"}}>
          <Tabs
            hideAdd
            onChange={handleTabChange}
            className="my-tabs"
            activeKey={activeKey}
            type="editable-card"
            onEdit={(targetKey, action) => {
              if (action === "remove") {
                handleTabClose(targetKey);
              }
            }}
          >
          {tabs.map((tab) => {
            // If tab is a dynamic meter tab (key starts with "meter-")
            if (tab.key.startsWith("meter-")) {
              return (
                <TabPane tab={tab.title} key={tab.key} className="my-tabs-content">
                  <DataMediator meterId={tab.key.replace("meter-", "")} data={tab.data} />
                 
                </TabPane>
              );
            }
 
            // Otherwise render normal component from componentsMap
            const Component = componentsMap[tab.key];
            return (
              <TabPane tab={tab.title} key={tab.key} className="my-tabs-content">
                {Component ? <Component openTab={handleOpenTab} /> : null}
              </TabPane>
            );
          })}
          </Tabs>
        </Content>
      </Layout>
    </Layout>
    </div>
  );
};
 
export default MdmsDashboard;
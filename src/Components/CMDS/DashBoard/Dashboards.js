import React, { useState, useEffect } from 'react';
import {  Select, Spin, Row, Col } from 'antd';
import MetersCountByACI from './DashboardWidgets/MetersCountByACI';
import ConsumersByOffice from './DashboardWidgets/ConsumersByOffice';
import SimDetailsByStatus from './DashboardWidgets/SimDetailsByStatus';
import PhaseWiseMeterCount from './DashboardWidgets/PhasewiseMeterCount';
import MeterDataByType from './DashboardWidgets/MeterDataByType';
import MeterDataByCategoryType from './DashboardWidgets/MeterDataByCategoryType';
import FieldDevicesDataChart from './DashboardWidgets/FieldDeviceData';
import MeterDataAvailableAndIssuedLine  from './DashboardWidgets/MeterDataByAvailableAndIssued';
const { Option } = Select;

const Dashboard = () => {

  const tokenUrl = '/api/server5/MDMS-0.0.1/oauth/token';
 
  // Map IDs to actual components
  const widgetMap = [
    { id: 'meterCount', component: <MetersCountByACI /> },
    { id: 'consumersByOffice', component: <ConsumersByOffice /> },
    { id: 'simDetails', component: <SimDetailsByStatus /> },
    { id: 'phaseWiseMeter', component: <PhaseWiseMeterCount /> },
    { id: 'meterDataByType', component: <MeterDataByType /> },
    { id: 'meterDataByCategory', component: <MeterDataByCategoryType /> },
    { id: 'fieldDevicesData', component: <FieldDevicesDataChart /> },
    { id: 'meterDataAvailableAndIssued', component: <MeterDataAvailableAndIssuedLine /> },
      ];
 
 
  const [loadingDependent, setLoadingDependent] = useState(false);
  const [accessToken, setAccessToken] = useState('');
  
 
  return (
  <div className="container">
    {/* Always show these widgets/cards */}
    <Row gutter={[16, 16]}>
      {widgetMap.map((widget) => (
        <Col xs={24} md={12} key={widget.id}>
          <div className="dashboard-card">
            {React.cloneElement(widget.component)}
          </div>
        </Col>
      ))}
    </Row>
  </div>
);
 
 
};
 
export default Dashboard;
 
 
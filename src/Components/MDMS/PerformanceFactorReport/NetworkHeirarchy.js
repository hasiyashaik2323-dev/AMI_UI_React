// src/components/NetworkHeirarchy.js
import React, { useState, useEffect } from 'react';
import {
  TreeSelect, Select, Spin, Row, Col, Modal,
  Table, Typography, message
} from 'antd';
import FloatingFormItem from '../Others/FloatingFormItem';
import AdvanceSearch from '../Others/AdvanceSearch';
import { useDispatch, useSelector } from 'react-redux';
import {
  setOfficeid, setSubstation, setFeeder, setDtr,
  setConsumerNetwork, setMeterNumber, resetNetwork
} from '../redux/networkSlice';
import './NetworkHeirarichy.css';

const { Option } = Select;

const NetworkHeirarchy = () => {
  const dispatch = useDispatch();
  const { officeid, substation, feeder, dtr } = useSelector(state => state.network);

  const [officeids, setOfficeids] = useState([]);
  const [substationData, setSubstationData] = useState([]);
  const [feederList, setFeederList] = useState([]);
  const [dtrListData, setDtrListData] = useState([]);
  const [loadingOffice, setLoadingOffice] = useState(true);
  const [loadingDependent, setLoadingDependent] = useState(false);
  const [accessToken, setAccessToken] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalType, setModalType] = useState('');
  const [tableData, setTableData] = useState([]);
  const [viewType, setViewType] = useState('network');

  const tokenUrl = '/api/server2/MDMS-0.0.1/oauth/token';
  const officeHierarchyUrl = '/api/server5/fgweb/web/json/plugin/com.flg.jcu.plugin.GetOfficeHierarchyPlugin/service?userId=karthik';
  const urlSubstation = '/api/server5/MDMS-0.0.1/WS/getSubstationList';
  const urlFeeder = '/api/server5/MDMS-0.0.1/WS/getFeederList';
  const urlDtr = '/api/server5/MDMS-0.0.1/WS/getDtrList';

  const keyMap = { title: 'title', children: 'children', value: 'value', code: 'code' };

  const renameKeys = (data, keyMap) => data.map(item => {
    const newItem = {
      [keyMap.title]: item.text,
      [keyMap.value]: item.id,
      [keyMap.code]: item.code,
    };
    if (item.inc) newItem[keyMap.children] = renameKeys(item.inc, keyMap);
    return newItem;
  });

  const fetchToken = async () => {
    const res = await fetch(tokenUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        grant_type: 'password',
        username: 'Admin',
        password: 'Admin@123',
        client_id: 'fooClientId',
        client_secret: 'secret',
      }),
    });
    if (!res.ok) throw new Error('Auth failed');
    const data = await res.json();
    return data.access_token;
  };

  useEffect(() => {
    const fetchTokenAndOffice = async () => {
      try {
        const token = await fetchToken();
        setAccessToken(token);
        const headers = { Authorization: `Bearer ${token}` };
        const officeRes = await fetch(officeHierarchyUrl, { headers });
        const officeData = await officeRes.json();
        const transformed = renameKeys([officeData.officetree], keyMap);
        setOfficeids(transformed);
        if (transformed[0]?.value && !officeid) {
          dispatch(setOfficeid(transformed[0].value));
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoadingOffice(false);
      }
    };
    fetchTokenAndOffice();
  }, []);

  useEffect(() => {
    if (!officeid || !accessToken) return;

    const fetchAll = async () => {
      setLoadingDependent(true);
      try {
        const headers = { Authorization: `Bearer ${accessToken}` };
        const [subRes, feedRes, dtrRes] = await Promise.all([
          fetch(`${urlSubstation}?OfficeId=${officeid}`, { headers }),
          fetch(`${urlFeeder}?OfficeId=${officeid}`, { headers }),
          fetch(`${urlDtr}?OfficeId=${officeid}`, { headers }),
        ]);
        setSubstationData((await subRes.json()).data || []);
        setFeederList((await feedRes.json()).data || []);
        setDtrListData((await dtrRes.json()).data || []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoadingDependent(false);
      }
    };

    fetchAll();
  }, [officeid, accessToken]);

  useEffect(() => {
    if (!substation || !accessToken || !officeid) return;

    const fetchDependent = async () => {
      setLoadingDependent(true);
      try {
        const headers = { Authorization: `Bearer ${accessToken}` };
        const feedRes = await fetch(`${urlFeeder}?OfficeId=${officeid}&networkid=${substation}`, { headers });
        setFeederList((await feedRes.json()).data || []);

        if (feeder) {
          const dtrRes = await fetch(`${urlDtr}?OfficeId=${officeid}&networkid=${feeder}`, { headers });
          setDtrListData((await dtrRes.json()).data || []);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoadingDependent(false);
      }
    };

    fetchDependent();
  }, [substation, feeder, accessToken]);

  const columns = [
    { title: 'Meter Number', dataIndex: 'MeterNumber', key: 'MeterNumber' },
    { title: 'Substation', dataIndex: 'Substation', key: 'Substation' },
    { title: 'Feeder', dataIndex: 'Feeder', key: 'Feeder' },
    { title: 'DTR', dataIndex: 'DTR', key: 'DTR' },
    { title: 'Office Name', dataIndex: 'OfficeName', key: 'OfficeName' },
    { title: 'Customer Name', dataIndex: 'CustomerName', key: 'CustomerName' },
  ];

  return (
    <div className="containers" style={{marginTop:'5px'}}>
      {loadingOffice ? (
        <Spin tip="Loading Network Hierarchy..." />
      ) : (
        <>
         <Row gutter={[16, 16]} align="middle" style={{ marginBottom: 20 }}>
  {/* Office */}
  <Col xs={24} sm={12} md={6}>
    <FloatingFormItem label="Office" value={officeid}>
      <TreeSelect
        className="network-treeselect"
        value={officeid}
        dropdownStyle={{ maxHeight: 400, overflow: 'auto' }}
        treeData={officeids}
        placeholder=""
        treeDefaultExpandAll
        showSearch
        onChange={(value) => {
          dispatch(resetNetwork());
          dispatch(setOfficeid(value));
        }}
      />
    </FloatingFormItem>
  </Col>

  {/* Substation */}
  <Col xs={24} sm={12} md={6}>
    <FloatingFormItem label="Substation" value={substation}>
      <Select
        className="network-select"
        value={substation}
        placeholder=""
        showSearch
        loading={loadingDependent}
        onChange={(val) => {
          dispatch(setSubstation(val));
          dispatch(setFeeder(''));
          dispatch(setDtr(''));
        }}
      >
        {substationData.map(item => (
          <Option key={item.ID} value={item.ID}>{item.NetworkName}</Option>
        ))}
      </Select>
    </FloatingFormItem>
  </Col>

  {/* Feeder */}
  <Col xs={24} sm={12} md={6}>
    <FloatingFormItem label="Feeder" value={feeder}>
      <Select
        className="network-select"
        value={feeder}
        placeholder=""
        showSearch
        loading={loadingDependent}
        onChange={(val) => {
          dispatch(setFeeder(val));
          dispatch(setDtr(''));
        }}
      >
        {feederList.map(item => (
          <Option key={item.ID} value={item.ID}>{item.NetworkName}</Option>
        ))}
      </Select>
    </FloatingFormItem>
  </Col>

  {/* DTR */}
  <Col xs={24} sm={12} md={6}>
    <FloatingFormItem label="DTR" value={dtr}>
      <Select
        className="network-select"
        value={dtr}
        placeholder=""
        showSearch
        loading={loadingDependent}
        onChange={(val) => {
          dispatch(setDtr(val));
        }}
      >
        {dtrListData.map(item => (
          <Option key={item.ID} value={item.ID}>{item.NetworkName}</Option>
        ))}
      </Select>
    </FloatingFormItem>
  </Col>
</Row>

         
          
        </>
      )}
    </div>
  );
};

export default NetworkHeirarchy;

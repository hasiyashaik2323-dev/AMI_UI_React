import { color } from 'echarts';
import React from 'react';

const modules = [
  { title: 'R-BAC', permission: true },
  // { title: 'UHES', permission: true },
  // { title: 'CMDS', permission: true },
  // { title: 'MDMS', permission: true },
];

// Map each module title to its path
const pathMap = {
  'R-BAC': '/rbacDashboard',
  // 'UHES': '/dashboard',
  // 'CMDS': '/cmdsDashboard',
  // 'MDMS': '/mdmsDashboard',
};

const Modulecontent = () => {
  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: '1fr 1fr 1fr',
        gridTemplateRows: 'repeat(2, auto)',
        gap: '20px',
        padding: '20px',
        marginTop: '40px',
      }}
    >
      {modules
        .filter(module => module.permission && pathMap[module.title])
        .map((module, index) => (
          <div
            key={index}
            style={clickableBoxStyle}
            onClick={() => window.open(pathMap[module.title], '_blank')}
          >
            {module.title}
          </div>
        ))}
    </div>
  );
};

const boxStyle = {
  backgroundColor: '#ffe0b2',
  padding: '20px',
  borderRadius: '8px',
};

const clickableBoxStyle = {
  ...boxStyle,
  cursor: 'pointer',
  color: '#3e5c76',
  transition: 'transform 0.2s',
  boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
};

export default Modulecontent;

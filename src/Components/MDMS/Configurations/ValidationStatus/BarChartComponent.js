import React from 'react';
import ReactECharts from 'echarts-for-react';

const BarChartComponent = ({ labels, series }) => {
  const colors = [
    '#36A2EB', // DailyBilling
    '#4BC0C0', // Events
    '#FFCE56', // MonthlyBilling
    '#FF9F40', // LoadProfile
    '#E573C0', // Instant
    '#FF6384', // Demand
    '#00BFFF', // Alarm
  ];

  const option = {
    title: {
      text: 'Validation Status',
      left: 'center',
    },
    tooltip: {
      trigger: 'axis',
      axisPointer: { type: 'shadow' }
    },
    legend: {
      type: 'scroll',
      orient: 'vertical',
      right: 10,
      top: 20,
    },
    grid: {
      left: '5%',
      right: '20%',
      bottom: '10%',
      containLabel: true,
    },
    xAxis: {
      type: 'category',
      data: labels,
      name: 'Date',
    },
    yAxis: {
      type: 'value',
      name: 'Fail Count',
    },
    series: series.map((item, index) => ({
      name: item.name,
      type: 'bar',
      data: item.data,
      barWidth: '50%',
      itemStyle: {
        color: colors[index % colors.length],
        borderRadius: [4, 4, 0, 0],
      },
    })),
  };

  return <ReactECharts option={option} style={{ height: 400 }} />;
};

export default BarChartComponent;

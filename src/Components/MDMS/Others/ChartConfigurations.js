// chartConfig.js

// 🎨 Common color palette for consistency
const colors = ["#5470C6", "#91CC75", "#EE6666", "#FAC858", "#73C0DE", "#3BA272"];

const baseConfig = {
  color: colors,
  tooltip: {
    trigger: "item",
    formatter: "{b}: {c} ({d}%)",
  },
  legend: {
    show: true,
    orient: "horizontal",
    bottom: 0,
    left: "center",
  },
};

// ✅ Pie Chart
export const pieChartConfig = (title, data) => ({
  ...baseConfig,
  title: { text: title, left: "center" },
  series: [
    {
      name: title,
      type: "pie",
      radius: "60%",
      data,
      label: {
        show: true,
        position: "inside",
        formatter: "{c}", // value only
        color: "#fff",
        fontSize: 12,
      },
      emphasis: {
        itemStyle: {
          shadowBlur: 10,
          shadowOffsetX: 0,
          shadowColor: "rgba(0, 0, 0, 0.5)",
        },
      },
    },
  ],
});

// ✅ Donut Chart
export const donutChartConfig = (title, data) => ({
  ...baseConfig,
  title: { text: title, left: "center" },
  series: [
    {
      name: title,
      type: "pie",
      radius: ["40%", "70%"], // donut effect
      data,
      label: {
        show: true,
        position: "inside",
        formatter: "{d}%",
        color: "#fff",
        fontSize: 12,
      },
    },
  ],
});

// ✅ Bar Chart
export const barChartConfig = (title, categories, values) => ({
  ...baseConfig,
  title: { text: title , left:"center"},
  tooltip: { trigger: "axis" },
  xAxis: {
    type: "category",
    data: categories,
    axisLabel: {
      interval: 0, // show all labels
      rotate: 20, // tilt for readability
      fontSize: 12,
    },
  },
  yAxis: {
    type: "value",
  },
  series: [
    {
      type: "bar",
      data: values,
      barWidth: "50%",
      itemStyle: {
        borderRadius: [5, 5, 0, 0], // rounded top
      },
    },
  ],
});
    
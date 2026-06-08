import React from 'react';
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';
import { Doughnut } from 'react-chartjs-2';

ChartJS.register(ArcElement, Tooltip, Legend);

const DoughnutChart = ({ summary, title }) => {
  const hasData = summary && summary.length > 0 && summary.some(s => s.amount > 0);

  if (!hasData) {
    return (
      <div className="chart-card" style={{ width: '100%' }}>
        <h3 style={{ fontSize: '1rem', fontWeight: 600, color: 'var(--text-secondary)' }}>{title}</h3>
        <div className="chart-empty-state">No data available</div>
      </div>
    );
  }

  const labels = summary.map((item) => item.category?.name || 'Category');
  const values = summary.map((item) => item.amount);
  const colors = summary.map((item) => item.category?.color || '#cbd5e1');

  const chartData = {
    labels: labels,
    datasets: [
      {
        data: values,
        backgroundColor: colors,
        borderColor: '#ffffff',
        borderWidth: 2,
      },
    ],
  };

  const options = {
    plugins: {
      legend: {
        position: 'bottom',
        labels: {
          boxWidth: 12,
          padding: 12,
          font: {
            family: "'Inter', sans-serif",
            size: 11,
          },
        },
      },
      tooltip: {
        callbacks: {
          label: (context) => {
            const label = context.label || '';
            const val = context.parsed || 0;
            return ` ${label}: ${val.toLocaleString('id-ID')}`;
          }
        }
      }
    },
    maintainAspectRatio: false,
  };

  return (
    <div className="chart-card" style={{ width: '100%' }}>
      <h3 style={{ fontSize: '1rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '8px' }}>
        {title}
      </h3>
      <div className="chart-wrapper" style={{ height: '220px', position: 'relative' }}>
        <Doughnut data={chartData} options={options} />
      </div>
    </div>
  );
};

export default DoughnutChart;

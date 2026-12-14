import { useState } from 'react';
import { Alert, Card, Segmented, Spin, Table, theme as antdTheme } from 'antd';

import { API_BASE } from '../api';

// 一張圖表卡片：標題、說明、「圖表／表格」切換。每張圖都有表格版，不必靠 tooltip 才讀得到數值。
const ChartCard = ({ title, subtitle, isDark, loading, error, chart, columns, rows, rowKey, height = 360 }) => {
  const [view, setView] = useState('chart');
  const {
    token: { colorBorder, colorTextSecondary },
  } = antdTheme.useToken();

  const cardStyle = {
    border: isDark ? '1px solid rgba(0,212,255,0.25)' : `1px solid ${colorBorder}`,
    boxShadow: isDark ? '0 0 24px rgba(0,212,255,0.08)' : 'none',
  };

  let body;
  if (error) {
    body = (
      <Alert
        type="error"
        showIcon
        message="讀取資料失敗"
        description={`無法連到後端 API（${API_BASE}）：${error.message}。請確認後端已在 backend/ 啟動。`}
      />
    );
  } else if (!rows) {
    body = (
      <div style={{ height, display: 'grid', placeItems: 'center' }}>
        <Spin />
      </div>
    );
  } else if (view === 'table') {
    body = (
      <Table
        size="small"
        columns={columns}
        dataSource={rows}
        rowKey={rowKey}
        pagination={rows.length > 10 ? { pageSize: 10 } : false}
      />
    );
  } else {
    // 重抓時保留上一份圖，只降低不透明度
    body = <div style={{ height, opacity: loading ? 0.5 : 1, transition: 'opacity .2s' }}>{chart}</div>;
  }

  return (
    <Card
      style={cardStyle}
      title={
        <div style={{ padding: '12px 0' }}>
          <div>{title}</div>
          {subtitle && (
            <div style={{ fontSize: 14, fontWeight: 400, color: colorTextSecondary, whiteSpace: 'normal' }}>
              {subtitle}
            </div>
          )}
        </div>
      }
      extra={
        <Segmented
          size="small"
          value={view}
          onChange={setView}
          options={[
            { label: '圖表', value: 'chart' },
            { label: '表格', value: 'table' },
          ]}
        />
      }
    >
      {body}
    </Card>
  );
};

export default ChartCard;

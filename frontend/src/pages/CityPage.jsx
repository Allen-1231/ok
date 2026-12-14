import { Bar, BarChart, CartesianGrid, LabelList, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';

import { useApi } from '../api';
import ChartCard from '../components/ChartCard';
import { SKILLS, chartTheme, formatNumber } from '../charts/chartTheme';

// 地區分布：各縣市職缺數（/api/job/city）與縣市 × 技能（/api/job/skills/city）
const CityPage = ({ isDark }) => {
  const t = chartTheme(isDark);
  const city = useApi('/api/job/city');
  const skillCity = useApi('/api/job/skills/city');

  // API 只回傳有出現的技能，缺的補 0；依技能總數排序
  const skillCityRows = skillCity.data
    ?.map((r) => {
      const row = { city: r.city };
      SKILLS.forEach((s) => {
        row[s] = r[s] ?? 0;
      });
      row.total = SKILLS.reduce((sum, s) => sum + row[s], 0);
      return row;
    })
    .sort((a, b) => b.total - a.total);

  return (
    <div style={{ display: 'grid', gap: 24, gridTemplateColumns: 'repeat(auto-fit, minmax(480px, 1fr))' }}>
      <ChartCard
        title="各縣市職缺數"
        subtitle="排除未標地點與海外職缺"
        isDark={isDark}
        loading={city.loading}
        error={city.error}
        rows={city.data}
        rowKey="city"
        height={480}
        columns={[
          { title: '縣市', dataIndex: 'city' },
          { title: '職缺數', dataIndex: 'amount', align: 'right', render: formatNumber },
        ]}
        chart={
          <ResponsiveContainer>
            <BarChart data={city.data} layout="vertical" margin={{ left: 8, right: 56 }} barCategoryGap={6}>
              <CartesianGrid horizontal={false} stroke={t.grid} />
              <XAxis type="number" tick={t.axisTick} axisLine={t.axisLine} tickLine={false} />
              <YAxis type="category" dataKey="city" width={64} interval={0} tick={t.axisTick} axisLine={t.axisLine} tickLine={false} />
              <Tooltip {...t.tooltip} formatter={(v) => [`${formatNumber(v)} 筆`, '職缺數']} />
              {/* 台北遠大於其他縣市，小縣市的長條很短，所以每條都標數值 */}
              <Bar dataKey="amount" fill={t.series[0]} radius={[0, 4, 4, 0]} maxBarSize={24}>
                <LabelList dataKey="amount" position="right" fill={t.textSecondary} fontSize={13} formatter={(v) => formatNumber(v)} />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        }
      />

      <ChartCard
        title="各縣市的技能需求"
        subtitle="同一職缺可能要求多項技能，因此總數會大於職缺數"
        isDark={isDark}
        loading={skillCity.loading}
        error={skillCity.error}
        rows={skillCityRows}
        rowKey="city"
        height={480}
        columns={[
          { title: '縣市', dataIndex: 'city' },
          ...SKILLS.map((s) => ({ title: s, dataIndex: s, align: 'right' })),
          { title: '合計', dataIndex: 'total', align: 'right' },
        ]}
        chart={
          <ResponsiveContainer>
            <BarChart data={skillCityRows} layout="vertical" margin={{ left: 8, right: 32 }} barCategoryGap={6}>
              <CartesianGrid horizontal={false} stroke={t.grid} />
              <XAxis type="number" allowDecimals={false} tick={t.axisTick} axisLine={t.axisLine} tickLine={false} />
              <YAxis type="category" dataKey="city" width={64} interval={0} tick={t.axisTick} axisLine={t.axisLine} tickLine={false} />
              {/* 圖例與 tooltip 都依技能的固定順序排列，不按字母 */}
              <Tooltip {...t.tooltip} itemSorter={(item) => SKILLS.indexOf(item.dataKey)} />
              <Legend
                {...t.legend}
                verticalAlign="top"
                height={36}
                iconType="square"
                itemSorter={(item) => SKILLS.indexOf(item.value)}
              />
              {SKILLS.map((s, i) => (
                <Bar
                  key={s}
                  dataKey={s}
                  stackId="skills"
                  fill={t.skillColor(s)}
                  stroke={t.surface}
                  strokeWidth={1}
                  maxBarSize={24}
                  radius={i === SKILLS.length - 1 ? [0, 4, 4, 0] : 0}
                />
              ))}
            </BarChart>
          </ResponsiveContainer>
        }
      />
    </div>
  );
};

export default CityPage;

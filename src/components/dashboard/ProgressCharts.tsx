import { useId } from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { Progress } from "../../lib/progress.ts";

const shortDate = new Intl.DateTimeFormat("en", {
  month: "short",
  day: "numeric",
  timeZone: "UTC",
});

export default function ProgressCharts({
  history,
  platformTotals,
  platformLabels,
}: Pick<Progress, "history" | "platformTotals"> & {
  platformLabels: Record<string, string>;
}) {
  const fillId = useId();
  const plot = history.map((point) => ({ ...point, time: Date.parse(point.date) }));
  const ticks = plot.filter((_, index) => {
    const last = plot.length - 1;
    return index === last || index % Math.max(1, Math.ceil(last / 3)) === 0;
  }).map(({ time }) => time);
  const maxPlatformSolves = platformTotals.reduce(
    (max, point) => Math.max(max, point.solved),
    1,
  );

  return (
    <div className="chart-grid">
      <section className="card">
        <h2>Solves over time</h2>
        {history.length ? (
          <div
            className="chart line-chart"
            role="img"
            aria-label="Cumulative solves line chart"
          >
            <ResponsiveContainer width="100%" height={180}>
              <AreaChart data={plot} margin={{ top: 12, right: 12, bottom: 0, left: 0 }}>
                <defs>
                  <linearGradient id={fillId} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="var(--wb-accent)" stopOpacity={0.30} />
                    <stop offset="100%" stopColor="var(--wb-accent)" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid vertical={false} stroke="var(--wb-border)" strokeDasharray="3 4" />
                <XAxis
                  dataKey="time"
                  type="number"
                  domain={["dataMin", "dataMax"]}
                  ticks={ticks}
                  tickFormatter={(value: number) => shortDate.format(value)}
                  tickLine={false}
                  axisLine={false}
                  tick={{ fill: "var(--wb-muted)", fontSize: 12 }}
                  minTickGap={14}
                />
                <YAxis
                  allowDecimals={false}
                  domain={[0, "dataMax"]}
                  tickLine={false}
                  axisLine={false}
                  tick={{ fill: "var(--wb-muted)", fontSize: 12 }}
                  width={36}
                />
                <Tooltip
                  labelFormatter={(value) => typeof value === "number"
                    ? new Date(value).toISOString().slice(0, 10)
                    : value}
                  contentStyle={{
                    background: "var(--wb-surface)",
                    borderColor: "var(--wb-outline)",
                  }}
                />
                <Area
                  type="stepAfter"
                  dataKey="solved"
                  name="Solved"
                  stroke="var(--wb-accent)"
                  strokeWidth={2}
                  fill={`url(#${fillId})`}
                  dot={history.length === 1}
                  isAnimationActive={false}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <p>No solves yet.</p>
        )}
        <details className="chart-disclosure">
          <summary>Solves over time data</summary>
          <table>
            <thead>
              <tr>
                <th>Date</th>
                <th>Solved</th>
              </tr>
            </thead>
            <tbody>
              {history.map((point) => (
                <tr key={point.date}>
                  <td>{point.date}</td>
                  <td>{point.solved}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </details>
      </section>
      <section className="card">
        <h2>Solves by platform</h2>
        {platformTotals.length ? (
          <div className="platform-bars">
            {platformTotals.map(({ source, solved }) => (
              <div className="platform-bar" key={source}>
                <span className="platform-bar-label">
                  {platformLabels[source] ?? source} / {solved}
                </span>
                <span
                  className="platform-bar-fill"
                  aria-hidden="true"
                  style={{ width: `${(solved / maxPlatformSolves) * 100}%` }}
                />
              </div>
            ))}
          </div>
        ) : (
          <p>No platform solves yet.</p>
        )}
        <details className="chart-disclosure">
          <summary>Solves by platform data</summary>
          <table>
            <thead>
              <tr>
                <th>Platform</th>
                <th>Solved</th>
              </tr>
            </thead>
            <tbody>
              {platformTotals.map((point) => (
                <tr key={point.source}>
                  <td>{point.source}</td>
                  <td>{point.solved}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </details>
      </section>
    </div>
  );
}

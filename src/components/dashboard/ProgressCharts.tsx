import {
  Bar,
  BarChart,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { Progress } from "../../lib/progress.ts";
export default function ProgressCharts({
  history,
  platformTotals,
}: Pick<Progress, "history" | "platformTotals">) {
  return (
    <div className="chart-grid">
      <section className="card">
        <h2>Solves over time</h2>
        {history.length ? (
          <div
            className="chart"
            role="img"
            aria-label="Cumulative solves line chart"
          >
            <ResponsiveContainer width="100%" height={220}>
              <LineChart data={history}>
                <XAxis dataKey="date" stroke="var(--wb-muted)" />
                <YAxis stroke="var(--wb-muted)" allowDecimals={false} />
                <Tooltip />
                <Line
                  type="monotone"
                  dataKey="solved"
                  stroke="var(--wb-accent)"
                  isAnimationActive={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <p>No solves yet.</p>
        )}
        <details>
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
          <div
            className="chart"
            role="img"
            aria-label="Solves by platform bar chart"
          >
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={platformTotals} layout="vertical">
                <XAxis
                  type="number"
                  stroke="var(--wb-muted)"
                  allowDecimals={false}
                />
                <YAxis
                  type="category"
                  dataKey="source"
                  stroke="var(--wb-muted)"
                  width={100}
                />
                <Tooltip />
                <Bar
                  dataKey="solved"
                  fill="var(--wb-accent)"
                  isAnimationActive={false}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <p>No platform solves yet.</p>
        )}
        <details>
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

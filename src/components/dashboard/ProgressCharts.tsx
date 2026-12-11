import {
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
  platformLabels,
}: Pick<Progress, "history" | "platformTotals"> & {
  platformLabels: Record<string, string>;
}) {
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
            <ResponsiveContainer width="100%" height={128}>
              <LineChart data={history}>
                <XAxis dataKey="date" hide />
                <YAxis hide allowDecimals={false} />
                <Tooltip
                  contentStyle={{
                    background: "var(--wb-surface)",
                    borderColor: "var(--wb-outline)",
                  }}
                />
                <Line
                  type="linear"
                  dataKey="solved"
                  name="Solved"
                  stroke="var(--wb-accent)"
                  strokeWidth={2}
                  dot={history.length === 1}
                  isAnimationActive={false}
                />
              </LineChart>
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

import { useState } from "react";
import { filterProblems, type CatalogRow } from "../../lib/catalog.ts";

interface Props {
  rows: CatalogRow[];
  topics: Record<string, { label: string }>;
  showFilters?: boolean;
}
const initial = { query: "", source: "", difficulty: "", topic: "" };
export default function ProblemCatalog({
  rows,
  topics,
  showFilters = true,
}: Props) {
  const [filters, setFilters] = useState(initial);
  const filtered = filterProblems(rows, filters);
  const sources = [
    ...new Map(rows.map((row) => [row.source, row.platform])).entries(),
  ].sort((a, b) => a[1].localeCompare(b[1]));
  const topicKeys = [...new Set(rows.flatMap((row) => row.topics))].sort();
  const filterControls = (
    <>
      <label>
        <span className="sr-only">Platform</span>
        <select
          value={filters.source}
          onChange={(e) => setFilters({ ...filters, source: e.target.value })}
        >
          <option value="">All platforms</option>
          {sources.map(([key, label]) => (
            <option key={key} value={key}>
              {label}
            </option>
          ))}
        </select>
      </label>
      <label>
        <span className="sr-only">Difficulty</span>
        <select
          value={filters.difficulty}
          onChange={(e) =>
            setFilters({ ...filters, difficulty: e.target.value })
          }
        >
          <option value="">All difficulties</option>
          {["easy", "medium", "hard"].map((key) => (
            <option key={key} value={key}>
              {key}
            </option>
          ))}
        </select>
      </label>
      <label>
        <span className="sr-only">Topic</span>
        <select
          value={filters.topic}
          onChange={(e) => setFilters({ ...filters, topic: e.target.value })}
        >
          <option value="">All topics</option>
          {topicKeys.map((key) => (
            <option key={key} value={key}>
              {topics[key]?.label ?? key}
            </option>
          ))}
        </select>
      </label>
      <button type="button" onClick={() => setFilters(initial)}>
        Clear
      </button>
    </>
  );
  return (
    <div className="catalog">
      {showFilters && rows.length > 0 && (
        <div className="filters">
          <label>
            <span className="sr-only">Search problems</span>
            <input
              value={filters.query}
              onChange={(e) =>
                setFilters({ ...filters, query: e.target.value })
              }
              placeholder="Search problems"
            />
          </label>
          <div className="desktop-filters">{filterControls}</div>
          <details className="mobile-filters">
            <summary>Filters</summary>
            <div className="mobile-filter-controls">{filterControls}</div>
          </details>
        </div>
      )}
      <p aria-live="polite">
        {filtered.length} of {rows.length} problems
      </p>
      {rows.length === 0 ? (
        <div className="empty">
          <h2>No problems yet</h2>
          <p>Add a solved problem to start your workbook.</p>
          <a href="/WorkbookV2/authoring/overview/">Read the authoring guide</a>
        </div>
      ) : filtered.length === 0 ? (
        <div className="empty">
          <h2>No problems match</h2>
          <p>Try a different search or clear the filters.</p>
          <button type="button" onClick={() => setFilters(initial)}>
            Clear filters
          </button>
        </div>
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Problem</th>
                <th>Platform</th>
                <th>Difficulty</th>
                <th>Solutions</th>
                <th>Solved</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((row) => (
                <tr key={row.id}>
                  <td>
                    <a href={row.href}>{row.title}</a>
                    <small>
                      {row.source} / {row.sourceId}
                    </small>
                  </td>
                  <td>{row.platform}</td>
                  <td>
                    <span className={`badge ${row.difficulty}`}>
                      {row.difficulty}
                    </span>
                  </td>
                  <td>{row.solutions}</td>
                  <td>{row.solvedAt}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

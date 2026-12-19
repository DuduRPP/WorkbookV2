import {
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type KeyboardEvent,
} from "react";

const subscribe = () => () => {};

export default function SolutionTabs({ labels }: { labels: string[] }) {
  const [active, setActive] = useState(0);
  const ready = useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
  const buttons = useRef<Array<HTMLButtonElement | null>>([]);
  useEffect(() => {
    if (!ready) return;
    labels.forEach((_, index) => {
      const panel = document.getElementById(`solution-panel-${index}`);
      if (panel) {
        panel.hidden = index !== active;
        panel.setAttribute("role", "tabpanel");
        panel.setAttribute("aria-labelledby", `solution-tab-${index}`);
      }
    });
  }, [active, labels, ready]);
  function onKey(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    let next = index;
    if (event.key === "ArrowRight") next = (index + 1) % labels.length;
    else if (event.key === "ArrowLeft")
      next = (index - 1 + labels.length) % labels.length;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = labels.length - 1;
    else return;
    event.preventDefault();
    setActive(next);
    buttons.current[next]?.focus();
  }
  if (!ready) return null;
  return (
    <div role="tablist" aria-label="Solutions" className="solution-tabs">
      {labels.map((label, index) => (
        <button
          key={index}
          ref={(node) => {
            buttons.current[index] = node;
          }}
          id={`solution-tab-${index}`}
          type="button"
          role="tab"
          aria-controls={`solution-panel-${index}`}
          aria-selected={active === index}
          tabIndex={active === index ? 0 : -1}
          onClick={() => setActive(index)}
          onKeyDown={(event) => onKey(event, index)}
        >
          {label}
        </button>
      ))}
    </div>
  );
}

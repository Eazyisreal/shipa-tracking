import { BURST_COPIES_PER_SCAN } from "../constants.ts";
import type { NewServerLogEntry, StressResults, StressTest } from "../types.ts";

type StressPanelProps = {
  isBusy: boolean;
  results: StressResults;
  onParallelBurst: () => void;
  onMalformedScan: () => void;
  onVerify: () => void;
};

type StressCard = {
  test: StressTest;
  title: string;
  body: string;
  proves: string;
  action: string;
  onClick: () => void;
};

export function StressPanel({ isBusy, results, onParallelBurst, onMalformedScan, onVerify }: StressPanelProps) {
  const cards: StressCard[] = [
    {
      test: "burst",
      title: "Parallel burst",
      body: `${BURST_COPIES_PER_SCAN * 3} requests for one new shipment at the same moment, every scan repeated ${BURST_COPIES_PER_SCAN} times, in random order.`,
      proves: "No race: it always ends at Delivered, each scan stored once.",
      action: "Fire burst",
      onClick: onParallelBurst,
    },
    {
      test: "malformed",
      title: "Malformed scan",
      body: "An empty event ID, a status that does not exist, and a time nobody can read.",
      proves: "Rejected with a 400 at the edge. Nothing reaches the database.",
      action: "Send bad scan",
      onClick: onMalformedScan,
    },
    {
      test: "consistency",
      title: "Consistency check",
      body: "Fetch every stored scan and replay it through the B1 function, right here in the browser.",
      proves: "The database and the pure function agree on every shipment.",
      action: "Run check",
      onClick: onVerify,
    },
  ];

  return (
    <div className="stress-grid">
      {cards.map((card) => (
        <article key={card.test} className="stress-card">
          <h3>{card.title}</h3>
          <p>{card.body}</p>
          <p className="stress-proves">{card.proves}</p>
          <button disabled={isBusy} onClick={card.onClick}>
            {card.action}
          </button>
          {results[card.test] && <StressResult result={results[card.test]!} />}
        </article>
      ))}
    </div>
  );
}

function StressResult({ result }: { result: NewServerLogEntry }) {
  const icon = result.tone === "mismatch" ? "!" : result.tone === "rejected" ? "✕" : "✓";

  return (
    <div className={`stress-result tone-${result.tone}`} role="status">
      <span className="stress-result-title">
        {icon} {result.title}
      </span>
      <span className="stress-result-detail">{result.detail}</span>
    </div>
  );
}

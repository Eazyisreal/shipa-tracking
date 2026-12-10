import { CustomerTracking } from "./components/CustomerTracking.tsx";
import { DriverPhone } from "./components/DriverPhone.tsx";
import { ServerLog } from "./components/ServerLog.tsx";
import { StatsStrip } from "./components/StatsStrip.tsx";
import { StressPanel } from "./components/StressPanel.tsx";
import { useTrackingDemo } from "./hooks/useTrackingDemo.ts";

export function App() {
  const demo = useTrackingDemo();

  return (
    <main className="page">
      <header className="hero">
        <div>
          <p className="eyebrow">Shipa screening · B1 · Isreal Aluko</p>
          <h1>
            Late. Twice. Out of order.
            <br />
            <span className="hero-muted">The customer still sees the truth.</span>
          </h1>
        </div>
        <div className="hero-actions">
          <button className="ghost" disabled={demo.isBusy} onClick={demo.replayBriefExample}>
            Replay the brief's example
          </button>
          <button className="ghost" disabled={demo.isBusy} onClick={demo.resetAll}>
            Reset
          </button>
        </div>
      </header>

      <StatsStrip stats={demo.stats} />

      {demo.error && <p className="error">{demo.error}</p>}

      <div className="flow">
        <section className="flow-column" aria-labelledby="phone-heading">
          <h2 id="phone-heading">
            <span className="step">01</span> Driver's phone
          </h2>
          <DriverPhone
            isOnline={demo.isOnline}
            isBusy={demo.isBusy}
            networkConditions={demo.networkConditions}
            queuedScans={demo.queuedScans}
            onScan={demo.scanParcel}
            onGoOffline={demo.goOffline}
            onGoOnline={demo.goOnline}
            onChangeConditions={demo.setNetworkConditions}
          />
        </section>

        <section className="flow-column server" aria-labelledby="server-heading">
          <h2 id="server-heading">
            <span className="step">02</span> Server decisions
          </h2>
          <ServerLog entries={demo.serverLog} />
        </section>

        <section className="flow-column" aria-labelledby="customer-heading">
          <h2 id="customer-heading">
            <span className="step">03</span> Customer tracking page
          </h2>
          <CustomerTracking shipments={demo.shipments} />
        </section>
      </div>

      <section className="stress" aria-labelledby="stress-heading">
        <h2 id="stress-heading">
          <span className="step">04</span> Push the backend
        </h2>
        <StressPanel
          isBusy={demo.isBusy}
          results={demo.stressResults}
          onParallelBurst={demo.fireParallelBurst}
          onMalformedScan={demo.sendMalformedScan}
          onVerify={demo.verifyConsistency}
        />
      </section>
    </main>
  );
}

// CathGuard AI+ - Clinical & Hardware Analytics React Component
(function() {
  const { useState, useEffect, useRef } = React;

  // Helper component for Lucide Icons
  const Icon = ({ name, className = "", size = 18 }) => {
    const elRef = useRef(null);
    useEffect(() => {
      if (elRef.current && window.lucide) {
        elRef.current.innerHTML = "";
        const iconEl = document.createElement("i");
        iconEl.setAttribute("data-lucide", name);
        iconEl.style.width = `${size}px`;
        iconEl.style.height = `${size}px`;
        iconEl.style.display = "inline-block";
        if (className) {
          className.split(" ").forEach(c => iconEl.classList.add(c));
        }
        elRef.current.appendChild(iconEl);
        window.lucide.createIcons({
          nodeList: [iconEl]
        });
      }
    }, [name, className, size]);
    return <span ref={elRef} className="flex items-center justify-center inline-flex" style={{ display: "inline-flex", verticalAlign: "middle" }} />;
  };

  function AnalyticsTab({ showToast }) {
    const [timeframe, setTimeframe] = useState("Last 7 Days");
    const [wardFilter, setWardFilter] = useState("All");

    // Dynamic coordinates generator for various analytic trends
    const getChartCoordinates = (type) => {
      let data = [];
      if (type === "flow") {
        data = [35, 42, 38, 45, 28, 32, 40, 37, 44, 48, 30, 34, 38, 42];
      } else if (type === "temp") {
        data = [36.8, 36.9, 36.7, 36.8, 37.2, 37.0, 36.9, 36.8, 36.9, 36.8, 36.7, 36.8, 36.9, 36.8];
      } else if (type === "pressure") {
        data = [14, 15, 12, 16, 28, 34, 18, 14, 15, 13, 12, 11, 14, 12];
      } else if (type === "turbidity") {
        data = [8, 9, 12, 45, 15, 10, 9, 8, 9, 11, 24, 12, 9, 8];
      } else {
        // Sawtooth wave showing urine bag filling up and getting drained
        data = [10, 30, 50, 70, 90, 5, 25, 45, 65, 85, 10, 30, 55, 75];
      }

      const step = 100 / (data.length - 1);
      const maxVal = Math.max(...data);
      const minVal = Math.min(...data);
      const range = maxVal - minVal || 1;

      return data.map((val, idx) => {
        const x = idx * step;
        const y = 45 - ((val - minVal) / range) * 38;
        return `${x.toFixed(1)},${y.toFixed(1)}`;
      }).join(" L ");
    };

    return (
      <div style={{ display: "flex", flexDirection: "column", gap: "2rem" }} className="fade-in">
        
        {/* Header */}
        <div className="page-header">
          <div className="page-title-area">
            <h1>Analytics Dashboard</h1>
            <p>Continuous Clinical IoT Data Intelligence & Hospital ERP Statistics</p>
          </div>

          <div className="header-actions">
            <select className="hospital-switch" style={{ padding: "0.6rem", border: "1px solid var(--border-color)" }} value={wardFilter} onChange={(e) => setWardFilter(e.target.value)}>
              <option value="All">All Wards / ICUs</option>
              <option value="ICU">Ward A - Intensive Care</option>
              <option value="Geriatrics">Ward B - Geriatrics</option>
              <option value="Surgery">Ward C - Surgical Care</option>
            </select>

            <select className="hospital-switch" style={{ padding: "0.6rem", border: "1px solid var(--border-color)" }} value={timeframe} onChange={(e) => setTimeframe(e.target.value)}>
              <option value="Today">Today (24 Hours)</option>
              <option value="Yesterday">Yesterday</option>
              <option value="Last 7 Days">Last 7 Days</option>
              <option value="Last 30 Days">Last 30 Days</option>
              <option value="Custom">Custom Date Range</option>
            </select>

            <button className="btn-secondary" onClick={() => {
              showToast("Exporting analytical data report as Excel sheet...");
            }}>
              <Icon name="download" />
              <span>Export Analytics</span>
            </button>
            
            <button className="btn-primary" style={{ padding: "0.5rem 1rem", fontSize: "0.85rem" }} onClick={() => window.print()}>
              <Icon name="printer" />
              <span>Print Board</span>
            </button>
          </div>
        </div>

        {/* SUMMARY CARDS (8 Cards) */}
        <section className="summary-cards-grid" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))" }}>
          <div className="summary-card clinical">
            <div className="card-info">
              <span className="card-label">Total Active Patients</span>
              <span className="card-value">186</span>
              <span className="card-change change-up"><Icon name="trending-up" size={12} /> +4% vs yesterday</span>
            </div>
            <div className="card-icon-container"><Icon name="users" /></div>
          </div>
          <div className="summary-card vital">
            <div className="card-info">
              <span className="card-label">Connected IoT Devices</span>
              <span className="card-value">186</span>
              <span className="card-change change-neutral">99.2% Sync rate</span>
            </div>
            <div className="card-icon-container"><Icon name="hard-drive" /></div>
          </div>
          <div className="summary-card alert">
            <div className="card-info">
              <span className="card-label">Total Alerts Today</span>
              <span className="card-value" style={{ color: "var(--danger)" }}>14</span>
              <span className="card-change change-down"><Icon name="trending-down" size={12} /> -8% vs yesterday</span>
            </div>
            <div className="card-icon-container"><Icon name="bell" /></div>
          </div>
          <div className="summary-card vital">
            <div className="card-info">
              <span className="card-label">Avg Urine Flow</span>
              <span className="card-value">32.4 mL/h</span>
              <span className="card-change change-neutral">Nominal State</span>
            </div>
            <div className="card-icon-container"><Icon name="droplet" /></div>
          </div>
          <div className="summary-card vital">
            <div className="card-info">
              <span className="card-label">Avg Urine Temp</span>
              <span className="card-value">36.8 °C</span>
              <span className="card-change change-neutral">Stable Core</span>
            </div>
            <div className="card-icon-container"><Icon name="thermometer" /></div>
          </div>
          <div className="summary-card neutral">
            <div className="card-info">
              <span className="card-label">Avg Bag Utilization</span>
              <span className="card-value">62%</span>
              <span className="card-change change-up"><Icon name="trending-up" size={12} /> Normal drainage rate</span>
            </div>
            <div className="card-icon-container"><Icon name="archive" /></div>
          </div>
          <div className="summary-card vital">
            <div className="card-info">
              <span className="card-label">Avg Battery Health</span>
              <span className="card-value">96.4%</span>
              <span className="card-change change-neutral">System-wide Capacity</span>
            </div>
            <div className="card-icon-container"><Icon name="battery" /></div>
          </div>
          <div className="summary-card warning">
            <div className="card-info">
              <span className="card-label">Need Maintenance</span>
              <span className="card-value">12</span>
              <span className="card-change change-down"><Icon name="alert-triangle" size={12} /> Calibration Due</span>
            </div>
            <div className="card-icon-container"><Icon name="wrench" /></div>
          </div>
        </section>

        {/* CLINICAL ANALYTICS CHARTS GRID */}
        <div className="card-container">
          <h3 className="card-title"><Icon name="activity" /> Patient Clinical Telemetry Analytics</h3>
          
          <div className="charts-grid-wrapper" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))" }}>
            
            {/* 1. Daily Urine Flow Trend */}
            <div className="chart-box">
              <span className="chart-header">Daily Urine Flow Trend (mL/min)</span>
              <div className="chart-placeholder">
                <svg className="chart-svg-container" viewBox="0 0 100 50" preserveAspectRatio="none">
                  <path d={`M ${getChartCoordinates("flow")}`} fill="none" stroke="var(--primary)" strokeWidth="2.5" />
                  <path d={`M ${getChartCoordinates("flow")} L 100,50 L 0,50 Z`} fill="rgba(12,90,147,0.05)" />
                </svg>
              </div>
            </div>

            {/* 2. Temperature Trend */}
            <div className="chart-box">
              <span className="chart-header">Urinary Temperature Trend (°C)</span>
              <div className="chart-placeholder">
                <svg className="chart-svg-container" viewBox="0 0 100 50" preserveAspectRatio="none">
                  <line x1="0" y1="20" x2="100" y2="20" stroke="var(--danger)" strokeWidth="1" strokeDasharray="3 3" />
                  <path d={`M ${getChartCoordinates("temp")}`} fill="none" stroke="var(--accent)" strokeWidth="2.5" />
                </svg>
                <span style={{ position: "absolute", top: "10px", right: "5px", fontSize: "0.6rem", color: "var(--danger)", fontWeight: 700 }}>Fever Limit (37.5°C)</span>
              </div>
            </div>

            {/* 3. Pressure Trend */}
            <div className="chart-box">
              <span className="chart-header">Intra-catheter Pressure (mmHg)</span>
              <div className="chart-placeholder">
                <svg className="chart-svg-container" viewBox="0 0 100 50" preserveAspectRatio="none">
                  <line x1="0" y1="15" x2="100" y2="15" stroke="var(--danger)" strokeWidth="1" strokeDasharray="2 2" />
                  <path d={`M ${getChartCoordinates("pressure")}`} fill="none" stroke="var(--primary)" strokeWidth="2.5" />
                </svg>
                <span style={{ position: "absolute", top: "5px", right: "5px", fontSize: "0.6rem", color: "var(--danger)", fontWeight: 700 }}>Blockage Limit (25 mmHg)</span>
              </div>
            </div>

            {/* 4. Turbidity Trend */}
            <div className="chart-box">
              <span className="chart-header">Urine Output Turbidity (NTU)</span>
              <div className="chart-placeholder">
                <svg className="chart-svg-container" viewBox="0 0 100 50" preserveAspectRatio="none">
                  <path d={`M ${getChartCoordinates("turbidity")}`} fill="none" stroke="var(--warning)" strokeWidth="2.5" />
                </svg>
              </div>
            </div>

            {/* 5. Collection Bag Level Trend */}
            <div className="chart-box" style={{ gridColumn: "span 2" }}>
              <span className="chart-header">Collection Bag Level Accumulation & Drainage Cycles (mL)</span>
              <div className="chart-placeholder">
                <svg className="chart-svg-container" viewBox="0 0 100 50" preserveAspectRatio="none">
                  <path d={`M ${getChartCoordinates("bag")}`} fill="none" stroke="var(--primary)" strokeWidth="2.5" />
                  <path d={`M ${getChartCoordinates("bag")} L 100,50 L 0,50 Z`} fill="rgba(12,90,147,0.05)" />
                </svg>
              </div>
            </div>

          </div>
        </div>

        {/* ALERTS & DEVICE ANALYTICS SECTION */}
        <div className="dashboard-middle-grid" style={{ gap: "1.5rem" }}>
          
          {/* Alerts Analytics */}
          <div className="card-container">
            <h3 className="card-title" style={{ color: "var(--danger)" }}><Icon name="alert-triangle" /> Incident & Alert Analytics</h3>
            <div className="widgets-list">
              <div className="widget-item">
                <div className="widget-details">
                  <div className="widget-avatar-ico" style={{ backgroundColor: "var(--danger-light)", color: "var(--danger)" }}><Icon name="bell-ring" /></div>
                  <div>
                    <div className="widget-title">Alert Frequency by Ward</div>
                    <div className="widget-desc">Critical blockage alarms</div>
                  </div>
                </div>
                <div className="widget-value" style={{ width: "120px" }}>
                  <div className="spark-bar-track" style={{ height: "8px" }}><div className="spark-bar-fill" style={{ width: "70%", backgroundColor: "var(--danger)" }}></div></div>
                  <span style={{ fontSize: "0.75rem", fontWeight: "600" }}>Ward A (ICU) - 70%</span>
                </div>
              </div>

              <div className="widget-item">
                <div className="widget-details">
                  <div className="widget-avatar-ico" style={{ backgroundColor: "var(--warning-light)", color: "var(--warning)" }}><Icon name="alert-circle" /></div>
                  <div>
                    <div className="widget-title">Alerts by Device Model</div>
                    <div className="widget-desc">Battery low warning threshold</div>
                  </div>
                </div>
                <div className="widget-value" style={{ width: "120px" }}>
                  <div className="spark-bar-track" style={{ height: "8px" }}><div className="spark-bar-fill" style={{ width: "25%", backgroundColor: "var(--warning)" }}></div></div>
                  <span style={{ fontSize: "0.75rem", fontWeight: "600" }}>CG-Core v2 - 25%</span>
                </div>
              </div>

              <div className="widget-item">
                <div className="widget-details">
                  <div className="widget-avatar-ico" style={{ backgroundColor: "var(--primary-light)", color: "var(--primary)" }}><Icon name="clock" /></div>
                  <div>
                    <div className="widget-title">Avg Alarm Resolution Time</div>
                    <div className="widget-desc">Acknowledge response timeline</div>
                  </div>
                </div>
                <div className="widget-value">
                  4.8 Minutes
                  <div className="widget-badge" style={{ backgroundColor: "var(--accent-light)", color: "var(--accent)" }}>Optimal</div>
                </div>
              </div>
            </div>
          </div>

          {/* Device & Hardware Performance */}
          <div className="card-container">
            <h3 className="card-title"><Icon name="cpu" /> Device Analytics & Performance</h3>
            <div className="widgets-list">
              <div className="widget-item">
                <div className="widget-details">
                  <div className="widget-avatar-ico"><Icon name="hard-drive" /></div>
                  <div>
                    <div className="widget-title">Firmware Versions Distribution</div>
                    <div className="widget-desc">OTA package coverage</div>
                  </div>
                </div>
                <div className="widget-value">
                  v1.4.2 (85%) / v1.4.0 (15%)
                </div>
              </div>

              <div className="widget-item">
                <div className="widget-details">
                  <div className="widget-avatar-ico"><Icon name="activity" /></div>
                  <div>
                    <div className="widget-title">Device Health Index Score</div>
                    <div className="widget-desc">Diagnostic self test summaries</div>
                  </div>
                </div>
                <div className="widget-value">
                  98.2 / 100
                  <div className="widget-badge" style={{ backgroundColor: "var(--accent-light)", color: "var(--accent)" }}>Excellent</div>
                </div>
              </div>

              <div className="widget-item">
                <div className="widget-details">
                  <div className="widget-avatar-ico"><Icon name="wifi" /></div>
                  <div>
                    <div className="widget-title">Network Telemetry Reliability</div>
                    <div className="widget-desc">Packet transmission success rate</div>
                  </div>
                </div>
                <div className="widget-value">
                  99.98%
                  <div className="widget-badge" style={{ backgroundColor: "var(--accent-light)", color: "var(--accent)" }}>99.98% OK</div>
                </div>
              </div>
            </div>
          </div>

        </div>

        {/* HOSPITAL ERP STATISTICS GRID */}
        <div className="card-container">
          <h3 className="card-title"><Icon name="hospital" /> Hospital ERP & Ward Occupancy Stats</h3>
          <div className="table-responsive">
            <table className="hospital-table">
              <thead>
                <tr>
                  <th>Ward Name</th>
                  <th>Total Beds</th>
                  <th>Occupied Beds</th>
                  <th>Active Monitors Linked</th>
                  <th>Staff Activity Index</th>
                  <th>Daily Urine Output Drained</th>
                  <th>Average Alarm Frequency</th>
                  <th>Performance Index</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td><strong>Ward A - Intensive Care Unit (ICU)</strong></td>
                  <td>50</td>
                  <td>42</td>
                  <td>42</td>
                  <td>94% Active</td>
                  <td>85.4 Liters</td>
                  <td>0.4 / Patient / Day</td>
                  <td><span className="status-pill stable">Optimal</span></td>
                </tr>
                <tr>
                  <td><strong>Ward B - Geriatrics Specialty</strong></td>
                  <td>80</td>
                  <td>74</td>
                  <td>62</td>
                  <td>88% Active</td>
                  <td>120.2 Liters</td>
                  <td>0.8 / Patient / Day</td>
                  <td><span className="status-pill stable">Optimal</span></td>
                </tr>
                <tr>
                  <td><strong>Ward C - Surgical recovery Care</strong></td>
                  <td>60</td>
                  <td>48</td>
                  <td>35</td>
                  <td>90% Active</td>
                  <td>58.1 Liters</td>
                  <td>0.2 / Patient / Day</td>
                  <td><span className="status-pill stable">Optimal</span></td>
                </tr>
                <tr>
                  <td><strong>Ward D - General Medicine</strong></td>
                  <td>160</td>
                  <td>134</td>
                  <td>47</td>
                  <td>78% Active</td>
                  <td>92.4 Liters</td>
                  <td>0.1 / Patient / Day</td>
                  <td><span className="status-pill stable">Optimal</span></td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

      </div>
    );
  }

  window.AnalyticsTab = AnalyticsTab;
})();

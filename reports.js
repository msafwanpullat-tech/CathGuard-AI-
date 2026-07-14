// CathGuard AI+ - Biomedical & Clinical Reports Generator React Component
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

  function ReportsTab({ patients, devices, showToast }) {
    const [reportType, setReportType] = useState("Patient");
    const [selectedPatientId, setSelectedPatientId] = useState(patients[0]?.id || "");
    const [selectedDeviceId, setSelectedDeviceId] = useState(devices[0]?.id || "");
    const [reportDate, setReportDate] = useState("2026-07-14");
    
    // Preview values synchronized based on filters
    const activePatient = patients.find(p => p.id === selectedPatientId) || patients[0];
    const activeDevice = devices.find(d => d.id === selectedDeviceId) || devices[0];

    const triggerAction = (action) => {
      showToast(`${action} action triggered successfully for ${reportType} Report.`);
    };

    return (
      <div style={{ display: "flex", flexDirection: "column", gap: "2rem" }} className="fade-in">
        
        {/* Header */}
        <div className="page-header">
          <div className="page-title-area">
            <h1>Reports Generator</h1>
            <p>Generate clinical summaries and device diagnostics audits</p>
          </div>
        </div>

        {/* Layout: Filters Sidebar (Left) & Preview Console (Right) */}
        <div className="device-details-layout" style={{ gridTemplateColumns: "360px 1fr" }}>
          
          {/* FILTERS PANEL */}
          <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
            <div className="card-container">
              <h3 className="card-title" style={{ fontSize: "0.95rem" }}><Icon name="filter" /> Report Parameters</h3>
              
              <div style={{ display: "flex", flexDirection: "column", gap: "1rem", marginTop: "0.5rem" }}>
                <div className="form-group">
                  <label className="form-label">Report Class Template</label>
                  <select className="form-input" style={{ paddingLeft: "1rem" }} value={reportType} onChange={(e) => setReportType(e.target.value)}>
                    <option value="Patient">Patient Clinical Report</option>
                    <option value="Device">Device Diagnostic Audit</option>
                    <option value="Daily">Daily Ward Summary</option>
                    <option value="Weekly">Weekly Facility Report</option>
                    <option value="Monthly">Monthly Analytics Summary</option>
                    <option value="Alert">Clinical Alerts Audit</option>
                    <option value="Maintenance">Maintenance Logs Report</option>
                    <option value="Biomedical">Biomedical Engineering Log</option>
                  </select>
                </div>

                {reportType === "Patient" && (
                  <div className="form-group">
                    <label className="form-label">Select Patient</label>
                    <select className="form-input" style={{ paddingLeft: "1rem" }} value={selectedPatientId} onChange={(e) => setSelectedPatientId(e.target.value)}>
                      {patients.map(p => (
                        <option key={p.id} value={p.id}>{p.name} ({p.id})</option>
                      ))}
                    </select>
                  </div>
                )}

                {(reportType === "Device" || reportType === "Biomedical") && (
                  <div className="form-group">
                    <label className="form-label">Select IoT Device</label>
                    <select className="form-input" style={{ paddingLeft: "1rem" }} value={selectedDeviceId} onChange={(e) => setSelectedDeviceId(e.target.value)}>
                      {devices.map(d => (
                        <option key={d.id} value={d.id}>{d.id} - {d.patient}</option>
                      ))}
                    </select>
                  </div>
                )}

                <div className="form-group">
                  <label className="form-label">Attending Ward</label>
                  <select className="form-input" style={{ paddingLeft: "1rem" }}>
                    <option value="All">All Wards / ICUs</option>
                    <option value="ICU">ICU Ward A</option>
                    <option value="Geriatrics">Geriatrics Ward B</option>
                    <option value="Surgery">Surgery Ward C</option>
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">Select Date</label>
                  <input type="date" className="form-input" style={{ paddingLeft: "1rem" }} value={reportDate} onChange={(e) => setReportDate(e.target.value)} />
                </div>

                <div className="form-group">
                  <label className="form-label">Attending Supervisor</label>
                  <select className="form-input" style={{ paddingLeft: "1rem" }}>
                    <option value="Nancy">Nancy (Nursing Admin)</option>
                    <option value="Vance">Dr. Vance (Chief Medical Officer)</option>
                    <option value="Mark">Mark Taylor (Biomedical Lead)</option>
                  </select>
                </div>
              </div>
            </div>

            {/* QUICK EXPORT ACTIONS */}
            <div className="card-container">
              <h3 className="card-title" style={{ fontSize: "0.95rem" }}><Icon name="download" /> Export Channels</h3>
              <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem", marginTop: "0.5rem" }}>
                <button className="btn-secondary" style={{ width: "100%", justifyContent: "center" }} onClick={() => triggerAction("Download PDF")}>
                  <Icon name="file-text" style={{ color: "var(--danger)" }} />
                  <span style={{ marginLeft: "0.5rem" }}>Download PDF Document</span>
                </button>
                <button className="btn-secondary" style={{ width: "100%", justifyContent: "center" }} onClick={() => triggerAction("Download Excel")}>
                  <Icon name="file-spreadsheet" style={{ color: "var(--accent)" }} />
                  <span style={{ marginLeft: "0.5rem" }}>Download Excel Sheet</span>
                </button>
                <button className="btn-secondary" style={{ width: "100%", justifyContent: "center" }} onClick={() => triggerAction("Download CSV")}>
                  <Icon name="file" />
                  <span style={{ marginLeft: "0.5rem" }}>Download CSV Registry</span>
                </button>
                <button className="btn-secondary" style={{ width: "100%", justifyContent: "center" }} onClick={() => triggerAction("Email Report")}>
                  <Icon name="mail" />
                  <span style={{ marginLeft: "0.5rem" }}>Send Report via Email</span>
                </button>
                <button className="btn-secondary" style={{ width: "100%", justifyContent: "center" }} onClick={() => triggerAction("Schedule Recurring Report")}>
                  <Icon name="clock" />
                  <span style={{ marginLeft: "0.5rem" }}>Schedule Weekly Autopilot</span>
                </button>
              </div>
            </div>
          </div>

          {/* REPORT PREVIEW CONSOLE (Right) */}
          <div className="card-container" style={{ padding: "2.5rem", backgroundColor: "white", boxShadow: "var(--shadow-md)", minHeight: "680px" }}>
            
            {/* Header branding */}
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", borderBottom: "2px solid var(--primary)", paddingBottom: "1.5rem", marginBottom: "2rem" }}>
              <div>
                <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "0.25rem" }}>
                  <Icon name="shield-check" className="text-sky-700" size={24} />
                  <span style={{ fontFamily: "Outfit, sans-serif", fontWeight: 700, fontSize: "1.5rem", color: "var(--text-dark)" }}>CathGuard <span className="brand-accent" style={{ color: "var(--accent)" }}>AI+</span></span>
                </div>
                <span style={{ fontSize: "0.75rem", color: "var(--text-muted)", letterSpacing: "0.05em", textTransform: "uppercase" }}>St. Mary's General Hospital — Medical IoT Registry</span>
              </div>
              
              <div style={{ textAlign: "right" }}>
                <h2 style={{ fontFamily: "Outfit, sans-serif", fontSize: "1.25rem", color: "var(--primary)" }}>{reportType.toUpperCase()} REPORT SUMMARY</h2>
                <span style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>Doc ID: CG-REP-{reportDate}-098A</span>
              </div>
            </div>

            {/* REPORT SPECIFIC CONTENT PREVIEWS */}
            {reportType === "Patient" && activePatient && (
              <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
                
                {/* Demographics table */}
                <h4 style={{ borderBottom: "1px solid var(--border-color)", paddingBottom: "0.25rem" }}>Patient Identification & Clinical Parameters</h4>
                <div className="table-responsive">
                  <table className="hospital-table" style={{ border: "1px solid var(--border-color)" }}>
                    <tbody>
                      <tr>
                        <td><strong>Patient Name:</strong></td>
                        <td><strong>{activePatient.name}</strong></td>
                        <td><strong>Patient ID:</strong></td>
                        <td>{activePatient.id}</td>
                      </tr>
                      <tr>
                        <td><strong>Age / Gender:</strong></td>
                        <td>{activePatient.age} Yrs / {activePatient.gender}</td>
                        <td><strong>Blood Group:</strong></td>
                        <td>{activePatient.bloodGroup}</td>
                      </tr>
                      <tr>
                        <td><strong>Attending Bed:</strong></td>
                        <td><strong>{activePatient.bed}</strong></td>
                        <td><strong>Linked Smart Device:</strong></td>
                        <td><code style={{ color: "var(--primary)", fontWeight: 700 }}>{activePatient.device}</code></td>
                      </tr>
                      <tr>
                        <td><strong>Allergies recorded:</strong></td>
                        <td style={{ color: "var(--danger)", fontWeight: 650 }}>{activePatient.allergies}</td>
                        <td><strong>Emergency Contact:</strong></td>
                        <td>{activePatient.emergencyContact}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                {/* Telemetry metrics snapshot */}
                <h4 style={{ borderBottom: "1px solid var(--border-color)", paddingBottom: "0.25rem" }}>Continuous Telemetry Vital Summary (Average Readings)</h4>
                <div className="table-responsive">
                  <table className="hospital-table" style={{ border: "1px solid var(--border-color)" }}>
                    <thead>
                      <tr>
                        <th>Telemetry Sensor</th>
                        <th>Average Drained Value</th>
                        <th>Status Evaluation</th>
                        <th>Biomedical Health</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <td>Urine Flow Rate</td>
                        <td>{activePatient.vitals.flow} mL/h</td>
                        <td><span className="status-pill stable">Nominal</span></td>
                        <td>99% Sensor Health</td>
                      </tr>
                      <tr>
                        <td>Intra-Catheter Pressure</td>
                        <td>{activePatient.vitals.pressure} mmHg</td>
                        <td><span className="status-pill stable">Nominal</span></td>
                        <td>98% Sensor Health</td>
                      </tr>
                      <tr>
                        <td>Urea Temperature Monitoring</td>
                        <td>{activePatient.vitals.temp} °C</td>
                        <td><span className="status-pill stable">Nominal</span></td>
                        <td>100% Sensor Health</td>
                      </tr>
                      <tr>
                        <td>Optical Turbidity Index</td>
                        <td>{activePatient.vitals.turbidity} NTU</td>
                        <td><span className="status-pill stable">Nominal</span></td>
                        <td>96% Sensor Health</td>
                      </tr>
                      <tr>
                        <td>Collection Volume Level</td>
                        <td>{activePatient.vitals.bag} mL (Accumulated)</td>
                        <td><span className="status-pill stable">Nominal</span></td>
                        <td>99% Capacity</td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                {/* Doctor Note block */}
                <h4 style={{ borderBottom: "1px solid var(--border-color)", paddingBottom: "0.25rem" }}>Clinician Diagnosis & Observation Checklist</h4>
                <p style={{ fontSize: "0.85rem", color: "var(--text-main)", fontStyle: "italic", backgroundColor: "var(--bg-main)", padding: "1rem", borderRadius: "8px", borderLeft: "4px solid var(--primary)" }}>
                  "Patient displays nominal urine recovery cycle post surgery. Intra-catheter pressure remains below warning limits. Continue monitoring flow rates every 4 hours. Release catheter line upon further diagnostic checks on review date."
                </p>

              </div>
            )}

            {reportType !== "Patient" && (
              <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
                
                {/* General template layout */}
                <h4 style={{ borderBottom: "1px solid var(--border-color)", paddingBottom: "0.25rem" }}>Hardware Device Specifications Summary</h4>
                <div className="table-responsive">
                  <table className="hospital-table" style={{ border: "1px solid var(--border-color)" }}>
                    <tbody>
                      <tr>
                        <td><strong>Unit Serial ID:</strong></td>
                        <td><strong>{activeDevice.id}</strong></td>
                        <td><strong>Linked Patient:</strong></td>
                        <td>{activeDevice.patient}</td>
                      </tr>
                      <tr>
                        <td><strong>Firmware Package:</strong></td>
                        <td>{activeDevice.firmware}</td>
                        <td><strong>Battery health:</strong></td>
                        <td>{activeDevice.battery}% (Normal capacity)</td>
                      </tr>
                      <tr>
                        <td><strong>MQTT Client State:</strong></td>
                        <td><span style={{ color: "var(--accent)", fontWeight: 700 }}>Connected</span></td>
                        <td><strong>WiFi signal link:</strong></td>
                        <td>{activeDevice.wifi} Signal</td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                <h4 style={{ borderBottom: "1px solid var(--border-color)", paddingBottom: "0.25rem" }}>Biomedical System Verification & Calibration Logs</h4>
                <div className="table-responsive">
                  <table className="hospital-table" style={{ border: "1px solid var(--border-color)" }}>
                    <thead>
                      <tr>
                        <th>Audit Step</th>
                        <th>Engineer Assigned</th>
                        <th>Calibration Status</th>
                        <th>Evaluation Results</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <td>Flow Sensor Auto-calibration</td>
                        <td>Eng. Mark Taylor</td>
                        <td><span className="status-pill stable">Passed</span></td>
                        <td>Zero reference offset OK</td>
                      </tr>
                      <tr>
                        <td>Pressure Release valve check</td>
                        <td>Eng. Mark Taylor</td>
                        <td><span className="status-pill stable">Passed</span></td>
                        <td>Valve leakage 0%</td>
                      </tr>
                      <tr>
                        <td>Sterilization cycle run</td>
                        <td>Eng. Alice Cooper</td>
                        <td><span className="status-pill stable">Passed</span></td>
                        <td>Bio-indicator cleared</td>
                      </tr>
                    </tbody>
                  </table>
                </div>

              </div>
            )}

            {/* Signature Area */}
            <div style={{ display: "flex", justifyContent: "space-between", marginTop: "4rem", paddingTop: "2rem", borderTop: "1px solid var(--border-color)" }}>
              <div>
                <div style={{ fontSize: "0.85rem", fontWeight: 700, color: "var(--text-dark)", textDecoration: "underline" }}>Nurse Nancy Admin</div>
                <div style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>Attending Supervisor Nursing</div>
              </div>
              <div style={{ textAlign: "right" }}>
                <div style={{ fontSize: "0.85rem", fontWeight: 700, color: "var(--text-dark)", textDecoration: "underline" }}>Dr. Andrew Vance, CMO</div>
                <div style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>Chief Medical Officer Signature</div>
              </div>
            </div>

          </div>

        </div>

      </div>
    );
  }

  window.ReportsTab = ReportsTab;
})();

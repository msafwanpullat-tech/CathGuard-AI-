// CathGuard AI+ - Biomedical Device Management React Component
(function() {
  const { useState, useEffect, useRef } = React;

  // Global helper for Lucide Icons
  const Icon = ({ name, className = "", size = 20 }) => {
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

  // Prefilled mock boot logs for devices
  const INITIAL_LOGS = [
    "[INFO] 2026-07-14 20:12:01 - ESP32 Chip Booting (Revision v3.0, Dual Core 240MHz)",
    "[INFO] 2026-07-14 20:12:02 - Initializing Flash memory: 4MB partitioned partition scheme OK",
    "[INFO] 2026-07-14 20:12:02 - Loading system calibration offsets from EEPROM...",
    "[INFO] 2026-07-14 20:12:03 - Calibration baseline loaded: Flow offset 0.04mL, Press offset 0.12mmHg",
    "[INFO] 2026-07-14 20:12:03 - Initializing BioFlow sensor telemetry module...",
    "[SUCCESS] 2026-07-14 20:12:04 - BioFlow sensor validation success. All 5 hardware channels active.",
    "[INFO] 2026-07-14 20:12:04 - Starting Wi-Fi core stack (SSID: SMGH-IoT-Secure)...",
    "[INFO] 2026-07-14 20:12:07 - Wi-Fi linked successfully. Signal RSSI: -48 dBm.",
    "[INFO] 2026-07-14 20:12:07 - Network parameters: IP=192.168.12.82, GW=192.168.12.1, MAC=24:0A:C4:B8:58:A2",
    "[INFO] 2026-07-14 20:12:08 - Establishing connection to MQTT Cloud Broker (emqx.stmarys.org:1883)...",
    "[SUCCESS] 2026-07-14 20:12:09 - MQTT connected. Subscribing to topic: cathguard/CG-9021/commands",
    "[INFO] 2026-07-14 20:12:09 - First telemetry payload broadcast: Flow: 12.5, Press: 24, Temp: 37.8",
    "[INFO] 2026-07-14 23:28:40 - OTA check requested. Firmware version: v1.4.2 (Latest)"
  ];

  const INITIAL_MAINTENANCE_HISTORY = [
    { date: "2026-07-11", engineer: "Eng. Mark Taylor", cleaning: "Completed", sterilization: "Completed", calibration: "Passed", bioflow: "Nominal", battery: "100% Cap", remarks: "Scheduled disinfection cycle. Calibrated pressure sensor." },
    { date: "2026-06-08", engineer: "Eng. Mark Taylor", cleaning: "Completed", sterilization: "Completed", calibration: "Passed", bioflow: "Nominal", battery: "98% Cap", remarks: "Inspected tube fittings, firmware package updated to v1.4.2." },
    { date: "2026-05-12", engineer: "Eng. Alice Cooper", cleaning: "Completed", sterilization: "Completed", calibration: "Passed", bioflow: "Nominal", battery: "98% Cap", remarks: "Replaced collection valve assembly. Self test verified." }
  ];

  function DevicesTab({ devices, setDevices, patients, setPatients, alerts, setAlerts, showToast, searchQuery }) {
    const [selectedDevice, setSelectedDevice] = useState(null);
    const [deviceFilter, setDeviceFilter] = useState("All");
    
    // Simulations
    const [otaUpdating, setOtaUpdating] = useState(false);
    const [otaProgress, setOtaProgress] = useState(0);
    const [restartingDevice, setRestartingDevice] = useState(false);
    const [calibratingSensor, setCalibratingSensor] = useState(null);
    const [logs, setLogs] = useState(INITIAL_LOGS);
    const [maintenanceHistory, setMaintenanceHistory] = useState(INITIAL_MAINTENANCE_HISTORY);
    
    // Assignment states
    const [showAssignModal, setShowAssignModal] = useState(false);
    const [selectedPatientId, setSelectedPatientId] = useState("None");
    
    const consoleRef = useRef(null);

    // Auto-scroll console logs
    useEffect(() => {
      if (consoleRef.current) {
        consoleRef.current.scrollTop = consoleRef.current.scrollHeight;
      }
    }, [logs, restartingDevice, otaUpdating, calibratingSensor]);

    // Keep selected device state synchronized when devices array changes
    useEffect(() => {
      if (selectedDevice) {
        const updated = devices.find(d => d.id === selectedDevice.id);
        if (updated) {
          setSelectedDevice(updated);
        }
      }
    }, [devices]);

    const addLog = (message, type = "info") => {
      const ts = new Date().toLocaleTimeString();
      const prefix = type === "error" ? "[ERROR]" : type === "success" ? "[SUCCESS]" : type === "warn" ? "[WARN]" : "[INFO]";
      setLogs(prev => [...prev, `${prefix} ${ts} - ${message}`]);
    };

    const handleRestart = () => {
      if (restartingDevice) return;
      setRestartingDevice(true);
      addLog("Restart command received from biomedical dashboard. Closing connections...", "warn");
      
      // Update device state as offline
      setDevices(prev => prev.map(d => d.id === selectedDevice.id ? { ...d, online: false, mqtt: "Disconnected", status: "Offline" } : d));
      
      setTimeout(() => {
        addLog("ESP32 Booting (SDK v4.4.2)...", "info");
      }, 1000);
      setTimeout(() => {
        addLog("Validating internal sensors baseline...", "info");
        addLog("Connecting to Wi-Fi hospital SSID 'SMGH-IoT-Secure'...", "info");
      }, 2000);
      setTimeout(() => {
        addLog("Wi-Fi connected. IP address: 192.168.12.82. MQTT client establishing session...", "success");
      }, 3000);
      
      setTimeout(() => {
        setDevices(prev => prev.map(d => d.id === selectedDevice.id ? { ...d, online: true, mqtt: "Connected", status: "Online" } : d));
        setRestartingDevice(false);
        addLog("System online. Telemetry transmission nominal.", "success");
        showToast(`Device ${selectedDevice.id} restarted successfully.`);
      }, 4000);
    };

    const handleCalibration = (sensorName) => {
      if (calibratingSensor) return;
      setCalibratingSensor(sensorName);
      addLog(`Auto-calibration sequence started for ${sensorName} Sensor. Do not disconnect...`, "warn");
      
      setTimeout(() => {
        addLog(`[Calibration] Zero reference value set. Health set to 100%.`, "info");
        addLog(`[Calibration] EEPROM register update completed.`, "success");
        setCalibratingSensor(null);
        showToast(`${sensorName} Sensor calibrated successfully.`);
      }, 2500);
    };

    const handleOTAUpdate = () => {
      if (otaUpdating) return;
      setOtaUpdating(true);
      setOtaProgress(0);
      addLog("OTA Firmware Update initiated. Downloading binary image...", "warn");

      const interval = setInterval(() => {
        setOtaProgress(prev => {
          if (prev >= 100) {
            clearInterval(interval);
            setTimeout(() => {
              setOtaUpdating(false);
              setDevices(prevDevs => prevDevs.map(d => d.id === selectedDevice.id ? { ...d, firmware: "v1.4.3" } : d));
              addLog("Firmware binary flashed successfully. System rebooting with version v1.4.3.", "success");
              showToast("OTA update completed. Device upgraded to v1.4.3.");
            }, 500);
            return 100;
          }
          const next = prev + 20;
          addLog(`Downloading: ${next}% completed...`, "info");
          return next;
        });
      }, 1000);
    };

    const handleAssignPatient = (e) => {
      e.preventDefault();
      const devId = selectedDevice.id;
      
      if (selectedPatientId === "None") {
        // Unassigning current patient
        const currentPatientName = selectedDevice.patient;
        
        setDevices(prev => prev.map(d => d.id === devId ? { ...d, patient: "None (Unassigned)", online: false, status: "Offline" } : d));
        setPatients(prev => prev.map(p => p.device === devId ? { ...p, device: "None", deviceStatus: "Offline", status: "Stable" } : p));
        showToast(`Released device ${devId} from patient ${currentPatientName}.`);
      } else {
        // Assigning to a patient
        const targetPat = patients.find(p => p.id === selectedPatientId);
        
        // Remove device from previous patient if they had one
        setPatients(prev => prev.map(p => {
          if (p.id === selectedPatientId) {
            return { ...p, device: devId, deviceStatus: "Online", status: "Stable" };
          }
          if (p.device === devId) {
            return { ...p, device: "None", deviceStatus: "Offline" };
          }
          return p;
        }));

        setDevices(prev => prev.map(d => d.id === devId ? { ...d, patient: targetPat.name, online: true, status: "Online" } : d));
        showToast(`Device ${devId} assigned to patient ${targetPat.name} (Bed: ${targetPat.bed}).`);
      }
      
      setShowAssignModal(false);
    };

    // Filter Devices
    const filteredDevices = devices.filter(d => {
      const matchesSearch = d.id.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          d.patient.toLowerCase().includes(searchQuery.toLowerCase());
      
      if (deviceFilter === "All") return matchesSearch;
      if (deviceFilter === "Active") return matchesSearch && d.online && d.patient !== "None (Unassigned)";
      if (deviceFilter === "Available") return matchesSearch && d.patient === "None (Unassigned)";
      if (deviceFilter === "Offline") return matchesSearch && !d.online;
      if (deviceFilter === "Low Battery") return matchesSearch && d.battery <= 20;
      if (deviceFilter === "Maintenance") return matchesSearch && d.bioflow === "Infection Risk";
      return matchesSearch;
    });

    return (
      <div style={{ width: "100%" }}>
        {!selectedDevice ? (
          /* ==========================================
             DEVICE DIRECTORY BOARD
             ========================================== */
          <div style={{ display: "flex", flexDirection: "column", gap: "2rem" }} className="fade-in">
            
            {/* Header */}
            <div className="page-header">
              <div className="page-title-area">
                <h1>Device Management</h1>
                <p>Biomedical IoT Device Console — Continuous Urinary Catheter Hardware Logs</p>
              </div>

              <div className="header-actions">
                <select className="hospital-switch" style={{ padding: "0.6rem", border: "1px solid var(--border-color)" }} value={deviceFilter} onChange={(e) => setDeviceFilter(e.target.value)}>
                  <option value="All">Filter: All Devices</option>
                  <option value="Active">Filter: Active / Linked</option>
                  <option value="Available">Filter: Available / Standby</option>
                  <option value="Offline">Filter: Offline / Unreachable</option>
                  <option value="Low Battery">Filter: Low Battery (&lt;20%)</option>
                  <option value="Maintenance">Filter: Requires Maintenance</option>
                </select>
                
                <button className="btn-secondary" onClick={() => alert("Exporting full biomedical hardware inventory list to CSV...")}>
                  <Icon name="download" size={15} />
                  <span>Export CSV</span>
                </button>
                
                <button className="btn-primary" style={{ display: "flex", alignItems: "center", gap: "0.5rem" }} onClick={() => setShowRegisterDeviceModal(true)}>
                  <Icon name="plus-circle" size={15} />
                  <span>Register Device</span>
                </button>
              </div>
            </div>

            {/* DASHBOARD SUMMARY CARDS (8 Cards) */}
            <section className="summary-cards-grid" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))" }}>
              <div className="summary-card clinical">
                <div className="card-info">
                  <span className="card-label">Total Devices</span>
                  <span className="card-value">{devices.length}</span>
                </div>
                <div className="card-icon-container"><Icon name="cpu" /></div>
              </div>
              <div className="summary-card vital">
                <div className="card-info">
                  <span className="card-label">Active / Transmitting</span>
                  <span className="card-value">{devices.filter(d => d.online && d.patient !== "None (Unassigned)").length}</span>
                </div>
                <div className="card-icon-container"><Icon name="activity" /></div>
              </div>
              <div className="summary-card neutral">
                <div className="card-info">
                  <span className="card-label">Available / Standby</span>
                  <span className="card-value">{devices.filter(d => d.patient === "None (Unassigned)").length}</span>
                </div>
                <div className="card-icon-container"><Icon name="check-circle" /></div>
              </div>
              <div className="summary-card alert">
                <div className="card-info">
                  <span className="card-label">Offline / Lost Signal</span>
                  <span className="card-value" style={{ color: "var(--danger)" }}>{devices.filter(d => !d.online).length}</span>
                </div>
                <div className="card-icon-container"><Icon name="wifi-off" /></div>
              </div>
              <div className="summary-card warning">
                <div className="card-info">
                  <span className="card-label">Under Maintenance</span>
                  <span className="card-value">{devices.filter(d => d.bioflow === "Infection Risk").length}</span>
                </div>
                <div className="card-icon-container"><Icon name="wrench" /></div>
              </div>
              <div className="summary-card alert">
                <div className="card-info">
                  <span className="card-label">Low Battery Alerts</span>
                  <span className="card-value" style={{ color: "var(--danger)" }}>{devices.filter(d => d.battery <= 20).length}</span>
                </div>
                <div className="card-icon-container"><Icon name="battery-warning" /></div>
              </div>
              <div className="summary-card warning">
                <div className="card-info">
                  <span className="card-label">Calibration Due</span>
                  <span className="card-value">1</span>
                </div>
                <div className="card-icon-container"><Icon name="gauge" /></div>
              </div>
              <div className="summary-card vital">
                <div className="card-info">
                  <span className="card-label">MQTT Connection Status</span>
                  <span className="card-value" style={{ fontSize: "1.25rem", color: "var(--accent)" }}>Broker Connected</span>
                </div>
                <div className="card-icon-container"><Icon name="cloud-lightning" /></div>
              </div>
            </section>

            {/* DEVICE DIRECTORY TABLE */}
            <div className="card-container">
              <div className="table-responsive">
                <table className="hospital-table">
                  <thead>
                    <tr>
                      <th>Device ID</th>
                      <th>Model/Type</th>
                      <th>Firmware</th>
                      <th>Linked Patient</th>
                      <th>Ward / Bed</th>
                      <th>Battery</th>
                      <th>Wi-Fi Signal</th>
                      <th>MQTT Status</th>
                      <th>BioFlow Health</th>
                      <th>Device Status</th>
                      <th>Last Maintenance</th>
                      <th style={{ textAlign: "right" }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredDevices.map((d) => (
                      <tr key={d.id}>
                        <td>
                          <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                            <Icon name="cpu" className="text-sky-700" size={16} />
                            <strong style={{ fontFamily: "monospace", fontSize: "0.9rem", color: "var(--text-dark)" }}>{d.id}</strong>
                          </div>
                        </td>
                        <td>Smart Catheter Module</td>
                        <td><code style={{ fontSize: "0.8rem" }}>{d.firmware}</code></td>
                        <td>{d.patient}</td>
                        <td>
                          {d.patient !== "None (Unassigned)" ? (
                            patients.find(p => p.name === d.patient)?.bed || "N/A"
                          ) : (
                            <span style={{ color: "var(--text-light)" }}>Standby</span>
                          )}
                        </td>
                        <td>
                          <div style={{ display: "flex", alignItems: "center", gap: "0.25rem", fontWeight: 600 }}>
                            <Icon name={d.battery < 20 ? "battery-warning" : "battery"} size={14} className={d.battery < 20 ? "text-red-500" : "text-emerald-500"} />
                            <span className={d.battery < 20 ? "text-red-500" : ""}>{d.battery}%</span>
                          </div>
                        </td>
                        <td>{d.wifi}</td>
                        <td>
                          <span className={`status-pill ${d.mqtt === "Connected" ? "stable" : d.mqtt === "Connecting" ? "warning" : "critical"}`} style={{ padding: "0.2rem 0.4rem", fontSize: "0.7rem" }}>
                            {d.mqtt}
                          </span>
                        </td>
                        <td>
                          <span style={{ fontWeight: 600, color: d.bioflow === "Infection Risk" ? "var(--danger)" : "var(--accent)" }}>{d.bioflow}</span>
                        </td>
                        <td>
                          <span className={`status-pill ${d.online ? "stable" : "critical"}`}>
                            {d.online ? "Online" : "Offline"}
                          </span>
                        </td>
                        <td>{d.maintenance}</td>
                        <td style={{ textAlign: "right" }}>
                          <div style={{ display: "flex", gap: "0.35rem", justifyContent: "flex-end" }}>
                            <button className="action-link" onClick={() => setSelectedDevice(d)}>View</button>
                            <button className="action-link" style={{ borderColor: "#CBD5E1" }} onClick={() => {
                              setSelectedDevice(d);
                              setSelectedPatientId(patients.find(p => p.name === d.patient)?.id || "None");
                              setShowAssignModal(true);
                            }}>Link</button>
                            <button className="action-link" style={{ borderColor: "var(--primary-light)", color: "var(--primary)" }} onClick={() => {
                              setSelectedDevice(d);
                              handleRestart();
                            }}>Restart</button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

          </div>
        ) : (
          /* ==========================================
             DEVICE DETAILS PAGE (Biomedical Console)
             ========================================== */
          <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }} className="fade-in">
            
            {/* Navigation / Actions Bar */}
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", borderBottom: "1px solid var(--border-color)", paddingBottom: "1rem" }}>
              <button className="btn-secondary" onClick={() => setSelectedDevice(null)} style={{ border: "none", padding: "0.5rem 1rem" }}>
                <Icon name="arrow-left" size={16} />
                <span>Back to Device Directory</span>
              </button>
              
              <div style={{ display: "flex", gap: "0.5rem" }}>
                <button className="btn-secondary" onClick={() => alert(`Generating technical QR Barcode for device ${selectedDevice.id}... PDF file created.`)}>
                  <Icon name="qr-code" size={14} />
                  <span>Generate / Print QR</span>
                </button>
                <button className="btn-secondary" onClick={() => {
                  setSelectedPatientId(patients.find(p => p.name === selectedDevice.patient)?.id || "None");
                  setShowAssignModal(true);
                }}>
                  <Icon name="link" size={14} />
                  <span>Map Patient bed</span>
                </button>
                <button className="btn-primary" style={{ padding: "0.5rem 1.25rem", fontSize: "0.85rem" }} onClick={handleRestart} disabled={restartingDevice}>
                  <Icon name="rotate-ccw" size={14} style={{ marginRight: "4px" }} />
                  <span>{restartingDevice ? "Rebooting..." : "Restart Device"}</span>
                </button>
              </div>
            </div>

            {/* Split layout: Biomedical Sidebar (Left) & Diagnostics main boards (Right) */}
            <div className="device-details-layout">
              
              {/* LEFT COLUMN: DEVICE SPECS & SYSTEM STATUS LEDs */}
              <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
                
                {/* Technical Information Card */}
                <div className="card-container">
                  <h3 className="card-title" style={{ fontSize: "0.95rem" }}><Icon name="info" /> Hardware Specification</h3>
                  
                  <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem", marginTop: "0.5rem" }}>
                    <div className="patient-info-item">
                      <span className="patient-info-label">Device ID</span>
                      <span className="patient-info-value" style={{ fontFamily: "monospace" }}>{selectedDevice.id}</span>
                    </div>
                    <div className="patient-info-item">
                      <span className="patient-info-label">Serial Number</span>
                      <span className="patient-info-value" style={{ fontFamily: "monospace", fontSize: "0.75rem" }}>SN-CG-{selectedDevice.id}-2026</span>
                    </div>
                    <div className="patient-info-item">
                      <span className="patient-info-label">Manufacturing Date</span>
                      <span className="patient-info-value">{selectedDevice.mfgDate || "2025-03-15"}</span>
                    </div>
                    <div className="patient-info-item">
                      <span className="patient-info-label">Hardware Core</span>
                      <span className="patient-info-value">CathGuard Module v2.1</span>
                    </div>
                    <div className="patient-info-item">
                      <span className="patient-info-label">Microchip MCU</span>
                      <span className="patient-info-value" style={{ fontSize: "0.75rem" }}>ESP32-WROOM-32E (Dual 240MHz)</span>
                    </div>
                    <div className="patient-info-item">
                      <span className="patient-info-label">BioFlow Module ID</span>
                      <span className="patient-info-value" style={{ fontFamily: "monospace" }}>BF-{selectedDevice.id}</span>
                    </div>
                    <div className="patient-info-item">
                      <span className="patient-info-label">Firmware Release</span>
                      <span className="patient-info-value"><code style={{ fontSize: "0.80rem" }}>{selectedDevice.firmware}</code></span>
                    </div>
                    <div className="patient-info-item" style={{ border: "none" }}>
                      <span className="patient-info-label">Last OTA Patch</span>
                      <span className="patient-info-value">2026-06-01</span>
                    </div>

                    <div className="qr-container" style={{ margin: "0.5rem 0" }}>
                      <svg className="qr-placeholder-svg" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                        <rect width="24" height="24" fill="white"/>
                        <path d="M1 1h6v6H1V1zm1 1v4h4V2H2zm12-1h6v6h-6V1zm1 1v4h4V2h-4zM1 14h6v6H1v-6zm1 1v4h4v-4H2zm8-13h2v2h-2V2zm0 4h2v2h-2V6zm2-2h2v2h-2V4zm-2 6h2v2h-2v-2zm4-4h2v2h-2V6zm2 2h2v2h-2V8zm-6 6h2v2h-2v-2zm2 2h2v2h-2v-2zm-2 2h2v2h-2v-2zm4-4h2v2h-2v-2zm2 2h2v2h-2v-2zm0-4h2v2h-2v-2zm2-2h2v2h-2V8zm-2 6h2v2h-2v-2zm4 4h2v2h-2v-2z" fill="black"/>
                      </svg>
                    </div>
                  </div>
                </div>

                {/* System Metrics & Live LED States */}
                <div className="card-container">
                  <h3 className="card-title" style={{ fontSize: "0.95rem" }}><Icon name="activity" /> System Status & Live LEDs</h3>
                  
                  <div style={{ display: "flex", flexDirection: "column", gap: "1rem", marginTop: "0.5rem" }}>
                    
                    {/* Visual LED indications */}
                    <div>
                      <span className="form-label" style={{ fontSize: "0.75rem", marginBottom: "0.5rem" }}>ESP32 Physical Indicator LEDs</span>
                      <div className="led-indicator-group">
                        <div className="led-item">
                          <span className={`led-light ${selectedDevice.online ? "green" : "off"}`}></span>
                          <span>POWER</span>
                        </div>
                        <div className="led-item">
                          <span className={`led-light ${selectedDevice.online ? "green" : "off"}`}></span>
                          <span>WI-FI</span>
                        </div>
                        <div className="led-item">
                          <span className={`led-light ${selectedDevice.mqtt === "Connected" ? "blue" : selectedDevice.mqtt === "Connecting" ? "amber" : "off"}`}></span>
                          <span>MQTT</span>
                        </div>
                        <div className="led-item">
                          <span className={`led-light ${selectedDevice.battery <= 20 ? "red" : "off"}`}></span>
                          <span>ALERT</span>
                        </div>
                        <div className="led-item">
                          <span className="led-light off"></span>
                          <span>BUZZER</span>
                        </div>
                      </div>
                    </div>

                    {/* Resources */}
                    <div className="patient-info-list" style={{ marginTop: 0 }}>
                      <div className="patient-info-item">
                        <span className="patient-info-label">CPU Temperature</span>
                        <span className="patient-info-value">{selectedDevice.online ? "38.4 °C" : "0.0 °C"}</span>
                      </div>
                      <div className="patient-info-item">
                        <span className="patient-info-label">CPU Core Usage</span>
                        <span className="patient-info-value">{selectedDevice.online ? `${selectedDevice.cpu || 14}%` : "0%"}</span>
                      </div>
                      <div className="patient-info-item">
                        <span className="patient-info-label">RAM Free Memory</span>
                        <span className="patient-info-value">{selectedDevice.online ? "184 KB / 320 KB" : "0 KB"}</span>
                      </div>
                      <div className="patient-info-item" style={{ border: "none" }}>
                        <span className="patient-info-label">SPI Flash Free</span>
                        <span className="patient-info-value">1.4 MB / 4.0 MB</span>
                      </div>
                    </div>

                  </div>
                </div>

              </div>

              {/* RIGHT COLUMN: DIAGNOSTICS BOARDS */}
              <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
                
                {/* 5 Hardware Sensor Cards */}
                <div className="card-container">
                  <h3 className="card-title"><Icon name="gauge" /> Biomedical Sensor Diagnostics</h3>
                  
                  <div className="sensors-detailed-grid">
                    {/* 1. Flow Sensor */}
                    <div className="sensor-details-card">
                      <div className="sensor-details-label-row">
                        <span>Flow Sensor</span>
                        <span style={{ color: "var(--accent)", fontWeight: 700 }}>Nominal</span>
                      </div>
                      <span className="sensor-details-val">12.5 mL/min</span>
                      <div className="sensor-details-meta">
                        <span>Health: 99%</span>
                        <span>Calibrated</span>
                      </div>
                      <button className="action-link" style={{ fontSize: "0.7rem", padding: "0.2rem", marginTop: "0.25rem", textAlign: "center" }} onClick={() => handleCalibration("Flow")}>Calibrate</button>
                    </div>

                    {/* 2. Pressure Sensor */}
                    <div className="sensor-details-card">
                      <div className="sensor-details-label-row">
                        <span>Pressure Sensor</span>
                        <span style={{ color: "var(--accent)", fontWeight: 700 }}>Nominal</span>
                      </div>
                      <span className="sensor-details-val">14.0 mmHg</span>
                      <div className="sensor-details-meta">
                        <span>Health: 98%</span>
                        <span>Calibrated</span>
                      </div>
                      <button className="action-link" style={{ fontSize: "0.7rem", padding: "0.2rem", marginTop: "0.25rem", textAlign: "center" }} onClick={() => handleCalibration("Pressure")}>Calibrate</button>
                    </div>

                    {/* 3. Temperature Sensor */}
                    <div className="sensor-details-card">
                      <div className="sensor-details-label-row">
                        <span>Temperature Sensor</span>
                        <span style={{ color: "var(--accent)", fontWeight: 700 }}>Nominal</span>
                      </div>
                      <span className="sensor-details-val">36.8 °C</span>
                      <div className="sensor-details-meta">
                        <span>Health: 100%</span>
                        <span>Calibrated</span>
                      </div>
                      <button className="action-link" style={{ fontSize: "0.7rem", padding: "0.2rem", marginTop: "0.25rem", textAlign: "center" }} onClick={() => handleCalibration("Temperature")}>Calibrate</button>
                    </div>

                    {/* 4. Turbidity Sensor */}
                    <div className="sensor-details-card">
                      <div className="sensor-details-label-row">
                        <span>Turbidity (Optical)</span>
                        <span style={{ color: "var(--accent)", fontWeight: 700 }}>Nominal</span>
                      </div>
                      <span className="sensor-details-val">12 NTU</span>
                      <div className="sensor-details-meta">
                        <span>Health: 96%</span>
                        <span>Calibrated</span>
                      </div>
                      <button className="action-link" style={{ fontSize: "0.7rem", padding: "0.2rem", marginTop: "0.25rem", textAlign: "center" }} onClick={() => handleCalibration("Turbidity")}>Calibrate</button>
                    </div>

                    {/* 5. Capacitive Level Sensor */}
                    <div className="sensor-details-card">
                      <div className="sensor-details-label-row">
                        <span>Capacitive Level</span>
                        <span style={{ color: "var(--accent)", fontWeight: 700 }}>Nominal</span>
                      </div>
                      <span className="sensor-details-val">450 mL (60%)</span>
                      <div className="sensor-details-meta">
                        <span>Health: 99%</span>
                        <span>Calibrated</span>
                      </div>
                      <button className="action-link" style={{ fontSize: "0.7rem", padding: "0.2rem", marginTop: "0.25rem", textAlign: "center" }} onClick={() => handleCalibration("Capacitive Level")}>Calibrate</button>
                    </div>
                  </div>
                </div>

                {/* IoT Network status & Diagnostics */}
                <div className="dashboard-middle-grid" style={{ gap: "1.5rem" }}>
                  <div className="card-container">
                    <h3 className="card-title"><Icon name="globe" /> Network Diagnostics</h3>
                    <div className="table-responsive">
                      <table className="hospital-table">
                        <tbody>
                          <tr>
                            <td><strong>Wi-Fi Link SSID</strong></td>
                            <td>SMGH-IoT-Secure (WPA3-Enterprise)</td>
                          </tr>
                          <tr>
                            <td><strong>Cloud API Connected</strong></td>
                            <td><span style={{ color: "var(--accent)", fontWeight: 700 }}>Online</span> (12ms Latency)</td>
                          </tr>
                          <tr>
                            <td><strong>Database Write Status</strong></td>
                            <td><span style={{ color: "var(--accent)", fontWeight: 700 }}>Connected</span> (TimescaleDB)</td>
                          </tr>
                          <tr>
                            <td><strong>Hardware MAC Address</strong></td>
                            <td><code style={{ fontSize: "0.8rem" }}>24:0A:C4:B8:58:A2</code></td>
                          </tr>
                          <tr>
                            <td><strong>Static IP Assigned</strong></td>
                            <td><code style={{ fontSize: "0.8rem" }}>192.168.12.82</code></td>
                          </tr>
                          <tr>
                            <td><strong>System Uptime Counter</strong></td>
                            <td>{selectedDevice.online ? "4d 18h 32m 10s" : "0s"}</td>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                  </div>

                  {/* Power Management */}
                  <div className="card-container">
                    <h3 className="card-title"><Icon name="battery-charging" /> Power & Battery Management</h3>
                    <div className="table-responsive">
                      <table className="hospital-table">
                        <tbody>
                          <tr>
                            <td><strong>Estimated Backup Time</strong></td>
                            <td><strong>18 Hours</strong> (Low Power Mode Ready)</td>
                          </tr>
                          <tr>
                            <td><strong>Charging status</strong></td>
                            <td>USB-C Connected — <span style={{ color: "var(--accent)" }}>Float Charge</span></td>
                          </tr>
                          <tr>
                            <td><strong>Battery Internal Health</strong></td>
                            <td>98% capacity (Normal degradation rate)</td>
                          </tr>
                          <tr>
                            <td><strong>Telemetry Power Output</strong></td>
                            <td>3.3V stable output — 42mA draw</td>
                          </tr>
                          <tr>
                            <td><strong>Deep Sleep config</strong></td>
                            <td>Disabled (Active telemetry stream loop)</td>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>

                {/* Maintenance visual Workflow & History Logs */}
                <div className="card-container">
                  <h3 className="card-title"><Icon name="wrench" /> Preventive Maintenance (PM) Lifecycle</h3>
                  
                  <div className="workflow-workflow-container">
                    <div className="workflow-step-item completed">
                      <div className="workflow-step-bubble"><Icon name="check" size={14} /></div>
                      <span className="workflow-step-label">Cleaning</span>
                    </div>
                    <div className="workflow-step-arrow"><Icon name="chevron-right" size={14} /></div>
                    <div className="workflow-step-item completed">
                      <div className="workflow-step-bubble"><Icon name="check" size={14} /></div>
                      <span className="workflow-step-label">Sterilize</span>
                    </div>
                    <div className="workflow-step-arrow"><Icon name="chevron-right" size={14} /></div>
                    <div className="workflow-step-item completed">
                      <div className="workflow-step-bubble"><Icon name="check" size={14} /></div>
                      <span className="workflow-step-label">Inspect</span>
                    </div>
                    <div className="workflow-step-arrow"><Icon name="chevron-right" size={14} /></div>
                    <div className="workflow-step-item completed">
                      <div className="workflow-step-bubble"><Icon name="check" size={14} /></div>
                      <span className="workflow-step-label">Self Test</span>
                    </div>
                    <div className="workflow-step-arrow"><Icon name="chevron-right" size={14} /></div>
                    <div className="workflow-step-item active">
                      <div className="workflow-step-bubble">5</div>
                      <span className="workflow-step-label">Calibrate</span>
                    </div>
                    <div className="workflow-step-arrow"><Icon name="chevron-right" size={14} /></div>
                    <div className="workflow-step-item">
                      <div className="workflow-step-bubble">6</div>
                      <span className="workflow-step-label">Unlock</span>
                    </div>
                  </div>

                  <h4 style={{ fontSize: "0.85rem", fontWeight: 700, marginTop: "1rem", color: "var(--text-dark)" }}>Maintenance Logs & History</h4>
                  <div className="table-responsive">
                    <table className="hospital-table">
                      <thead>
                        <tr>
                          <th>Date</th>
                          <th>Engineer</th>
                          <th>Cleaning</th>
                          <th>Sterilization</th>
                          <th>Calibration</th>
                          <th>BioFlow Module</th>
                          <th>Battery</th>
                          <th>Remarks</th>
                        </tr>
                      </thead>
                      <tbody>
                        {maintenanceHistory.map((h, i) => (
                          <tr key={i}>
                            <td>{h.date}</td>
                            <td>{h.engineer}</td>
                            <td><span className="status-pill stable" style={{ fontSize: "0.7rem", padding: "0.15rem 0.35rem" }}>{h.cleaning}</span></td>
                            <td><span className="status-pill stable" style={{ fontSize: "0.7rem", padding: "0.15rem 0.35rem" }}>{h.sterilization}</span></td>
                            <td><span className="status-pill stable" style={{ fontSize: "0.7rem", padding: "0.15rem 0.35rem" }}>{h.calibration}</span></td>
                            <td>{h.bioflow}</td>
                            <td>{h.battery}</td>
                            <td>{h.remarks}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* OTA Firmware Update & Logs */}
                <div className="dashboard-middle-grid" style={{ gap: "1.5rem" }}>
                  
                  {/* OTA Panel */}
                  <div className="card-container">
                    <h3 className="card-title"><Icon name="download-cloud" /> OTA Firmware Update</h3>
                    
                    <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem", fontSize: "0.85rem" }}>
                      <div className="patient-info-item">
                        <span className="patient-info-label">Current Firmware</span>
                        <span className="patient-info-value">{selectedDevice.firmware}</span>
                      </div>
                      <div className="patient-info-item">
                        <span className="patient-info-label">Latest Firmware Available</span>
                        <span className="patient-info-value">v1.4.3 (Security Patch)</span>
                      </div>
                      <div className="patient-info-item" style={{ border: "none" }}>
                        <span className="patient-info-label">Update Available</span>
                        <span className="patient-info-value" style={{ color: selectedDevice.firmware !== "v1.4.3" ? "var(--warning)" : "var(--accent)" }}>
                          {selectedDevice.firmware !== "v1.4.3" ? "Yes (v1.4.3 Ready)" : "System Up-to-Date"}
                        </span>
                      </div>

                      {otaUpdating && (
                        <div>
                          <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.75rem", marginBottom: "0.25rem" }}>
                            <span>Downloading Firmware update...</span>
                            <span>{otaProgress}%</span>
                          </div>
                          <div className="spark-bar-track" style={{ height: "6px" }}>
                            <div className="spark-bar-fill" style={{ width: `${otaProgress}%`, backgroundColor: "var(--primary)", transition: "width 0.5s ease" }}></div>
                          </div>
                        </div>
                      )}

                      <button 
                        className="btn-primary" 
                        style={{ display: "flex", alignItems: "center", gap: "0.5rem", width: "100%", justifyContent: "center", marginTop: "0.5rem" }}
                        onClick={handleOTAUpdate}
                        disabled={otaUpdating || selectedDevice.firmware === "v1.4.3"}
                      >
                        <Icon name="refresh-cw" size={14} className={otaUpdating ? "animate-spin" : ""} />
                        <span>{otaUpdating ? "Updating Firmware..." : selectedDevice.firmware === "v1.4.3" ? "Firmware Current" : "Trigger OTA Update"}</span>
                      </button>
                    </div>
                  </div>

                  {/* Device Alerts tracking */}
                  <div className="card-container">
                    <h3 className="card-title" style={{ color: "var(--danger)" }}><Icon name="alert-triangle" /> Active Device Alerts</h3>
                    <div className="timeline-vertical-wrapper" style={{ paddingLeft: "1.2rem", marginTop: 0 }}>
                      <div className="timeline-vertical-line" style={{ left: "4px" }}></div>
                      
                      {alerts.filter(a => a.device === selectedDevice.id).map(al => (
                        <div className="timeline-vertical-item" key={al.id} style={{ marginBottom: "0.75rem" }}>
                          <div className="timeline-vertical-node alert" style={{ left: "-17px", top: "2px" }}></div>
                          <div className="timeline-vertical-content">
                            <div className="timeline-vertical-time">{al.time} — Alert ID: {al.id}</div>
                            <div className="timeline-vertical-title" style={{ fontSize: "0.8rem", color: "var(--danger)" }}>{al.type}</div>
                          </div>
                        </div>
                      ))}

                      {alerts.filter(a => a.device === selectedDevice.id).length === 0 && (
                        <div style={{ textAlign: "center", padding: "1.5rem 0", color: "var(--text-light)", fontSize: "0.8rem" }}>
                          <Icon name="check-circle" size={24} className="text-emerald-500" style={{ marginBottom: "0.5rem" }} />
                          <p>No active alerts recorded for this unit.</p>
                        </div>
                      )}
                    </div>
                  </div>

                </div>

                {/* Monospaced Log Console */}
                <div className="card-container">
                  <div className="card-header-row" style={{ border: "none", padding: 0 }}>
                    <h3 className="card-title"><Icon name="terminal" /> ESP32 Real-Time Diagnostic Console</h3>
                    <button className="btn-secondary" style={{ padding: "0.3rem 0.6rem", fontSize: "0.75rem" }} onClick={() => {
                      alert("Exporting debug logs payload as TXT... Log download success.");
                    }}>Export Log File</button>
                  </div>
                  
                  <div className="console-container" ref={consoleRef}>
                    {logs.map((l, idx) => {
                      let typeClass = "info";
                      if (l.includes("[SUCCESS]")) typeClass = "success";
                      else if (l.includes("[ERROR]")) typeClass = "error";
                      else if (l.includes("[WARN]")) typeClass = "warn";
                      
                      return (
                        <div className={`console-line ${typeClass}`} key={idx}>
                          {l}
                        </div>
                      );
                    })}
                    {(restartingDevice || calibratingSensor || otaUpdating) && (
                      <div className="console-line success" style={{ animation: "ledPulse 1s infinite" }}>
                        &gt; System performing hardware loop operations...
                      </div>
                    )}
                  </div>
                </div>

              </div>

            </div>

            {/* MOCK ASSIGNMENT PATIENT DIALOG MODAL */}
            {showAssignModal && (
              <div style={{
                position: "fixed",
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                backgroundColor: "rgba(15,23,42,0.6)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                zIndex: 99999
              }}>
                <div className="glass" style={{
                  width: "440px",
                  backgroundColor: "white",
                  borderRadius: "14px",
                  boxShadow: "var(--shadow-lg)",
                  padding: "2rem",
                  animation: "fadeIn 0.3s ease-out"
                }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.5rem" }}>
                    <h3 style={{ fontFamily: "Outfit, sans-serif", fontSize: "1.25rem", color: "var(--text-dark)" }}>Assign Patient to Device {selectedDevice.id}</h3>
                    <button onClick={() => setShowAssignModal(false)} style={{ border: "none", background: "none", cursor: "pointer", color: "var(--text-muted)" }}>
                      <Icon name="x" />
                    </button>
                  </div>

                  <form onSubmit={handleAssignPatient}>
                    <div className="form-group">
                      <label className="form-label">Attending Bed / Patient</label>
                      <select className="form-input" style={{ paddingLeft: "1rem" }} value={selectedPatientId} onChange={(e) => setSelectedPatientId(e.target.value)}>
                        <option value="None">None (Release/Unassign Unit)</option>
                        {patients.map(p => (
                          <option key={p.id} value={p.id}>{p.name} (Bed: {p.bed} — Currently {p.device !== "None" ? `Linked to ${p.device}` : "Free"})</option>
                        ))}
                      </select>
                    </div>

                    <div style={{ display: "flex", gap: "1rem", marginTop: "2rem" }}>
                      <button type="button" className="btn-secondary" style={{ flex: 1 }} onClick={() => setShowAssignModal(false)}>Cancel</button>
                      <button type="submit" className="btn-primary" style={{ flex: 1 }}>Apply Mapping</button>
                    </div>
                  </form>
                </div>
              </div>
            )}

          </div>
        )}
      </div>
    );
  }

  // Bind to global context for Babel loading
  window.DevicesTab = DevicesTab;
})();

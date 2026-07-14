// CathGuard AI+ - Cloud File Management & Storage Audit logs React Component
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

  const INITIAL_FILES = [
    { name: "Patient_James_Miller_Chart.pdf", category: "Patient Reports", uploadedBy: "Nancy (Nurse Admin)", date: "2026-07-14", size: "1.4 MB", version: "v1.0", status: "Archived" },
    { name: "CathGuard_ESP32_Firmware_v1.4.3.bin", category: "Firmware Files", uploadedBy: "Mark Taylor (Biomed)", date: "2026-07-11", size: "842 KB", version: "v1.4.3", status: "Active" },
    { name: "Calibration_Certificate_CG-9021.pdf", category: "Calibration Certificates", uploadedBy: "Mark Taylor (Biomed)", date: "2026-05-12", size: "245 KB", version: "v1.0", status: "Signed" },
    { name: "Device_Operating_Manual_v2.pdf", category: "Device Manuals", uploadedBy: "Mark Taylor (Biomed)", date: "2025-10-15", size: "8.5 MB", version: "v2.0", status: "Released" },
    { name: "Sterilization_Validation_Log_Jun26.pdf", category: "Sterilization Records", uploadedBy: "Alice Cooper (Biomed)", date: "2026-06-30", size: "4.2 MB", version: "v1.0", status: "Verified" }
  ];

  const INITIAL_AUDIT_LOGS = [
    { user: "nurse.nancy@stmarys.org", action: "File Uploaded (Patient_James_Miller_Chart.pdf)", date: "2026-07-14", time: "11:42 PM", ip: "192.168.1.14", status: "Success" },
    { user: "biomed.mark@stmarys.org", action: "Device Registration (CG-9099)", date: "2026-07-14", time: "11:05 PM", ip: "192.168.1.88", status: "Success" },
    { user: "nurse.nancy@stmarys.org", action: "Patient Assignment (John Miller -> ICU-06)", date: "2026-07-14", time: "10:48 PM", ip: "192.168.1.14", status: "Success" },
    { user: "biomed.mark@stmarys.org", action: "Firmware Update Triggered (CG-9021 -> v1.4.3)", date: "2026-07-14", time: "09:12 PM", ip: "192.168.1.88", status: "Success" },
    { user: "biomed.mark@stmarys.org", action: "Maintenance Completed (CG-7411)", date: "2026-07-14", time: "08:15 PM", ip: "192.168.1.88", status: "Success" }
  ];

  /* ==========================================
     FILES & DOCUMENTS MODULE COMPONENT
     ========================================== */
  function FilesTab({ showToast }) {
    const [files, setFiles] = useState(INITIAL_FILES);
    const [searchFileQuery, setSearchFileQuery] = useState("");
    const [selectedCategory, setSelectedCategory] = useState("All");

    const folders = [
      { name: "Patient Reports", count: 48, icon: "folder-heart" },
      { name: "Medical Records", count: 120, icon: "folder-user" },
      { name: "Maintenance Reports", count: 32, icon: "folder-cog" },
      { name: "Calibration Certificates", count: 14, icon: "folder-check" },
      { name: "Sterilization Records", count: 8, icon: "folder" },
      { name: "Firmware Files", count: 5, icon: "folder-git" },
      { name: "Device Manuals", count: 12, icon: "folder-open" },
      { name: "Training Documents", count: 9, icon: "folder-user" }
    ];

    const handleFileAction = (filename, action) => {
      showToast(`${action} action triggered for file ${filename}.`);
    };

    const filteredFiles = files.filter(f => {
      const matchesSearch = f.name.toLowerCase().includes(searchFileQuery.toLowerCase());
      if (selectedCategory === "All") return matchesSearch;
      return matchesSearch && f.category === selectedCategory;
    });

    return (
      <div style={{ display: "flex", flexDirection: "column", gap: "2rem" }} className="fade-in">
        
        {/* Header */}
        <div className="page-header">
          <div className="page-title-area">
            <h1>Files & Documents</h1>
            <p>Clinical charts repository and hardware manual database</p>
          </div>

          <div className="header-actions">
            <div className="search-bar-wrapper" style={{ width: "260px" }}>
              <Icon name="search" className="search-bar-input-icon" style={{ position: "absolute", left: "0.75rem", top: "50%", transform: "translateY(-50%)", color: "var(--text-light)" }} size={16} />
              <input type="text" placeholder="Search file registry..." className="search-bar-input" value={searchFileQuery} onChange={(e) => setSearchFileQuery(e.target.value)} />
            </div>

            <button className="btn-primary" onClick={() => alert("Upload dialog initialized. Drag & Drop clinical PDF reports...")}>
              <Icon name="upload-cloud" />
              <span>Upload Document</span>
            </button>
          </div>
        </div>

        {/* FOLDERS GRID */}
        <div className="card-container">
          <h3 className="card-title" style={{ fontSize: "0.95rem" }}><Icon name="folder-open" /> File Directory</h3>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))", gap: "1rem", marginTop: "0.5rem" }}>
            {folders.map((f, i) => (
              <div 
                key={i} 
                className="summary-card neutral" 
                style={{ cursor: "pointer", border: selectedCategory === f.name ? "1px solid var(--primary)" : "" }}
                onClick={() => setSelectedCategory(selectedCategory === f.name ? "All" : f.name)}
              >
                <div className="card-info">
                  <span className="card-label" style={{ fontSize: "0.85rem", textTransform: "none", color: "var(--text-dark)" }}>{f.name}</span>
                  <span className="card-value" style={{ fontSize: "1.1rem", marginTop: "0.25rem" }}>{f.count} Files</span>
                </div>
                <div className="card-icon-container" style={{ width: "36px", height: "36px", color: "var(--primary)", backgroundColor: "var(--primary-light)" }}>
                  <Icon name={f.icon} size={16} />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* FILE TABLE LIST */}
        <div className="card-container">
          <h3 className="card-title" style={{ fontSize: "0.95rem" }}><Icon name="file-text" /> Document Registry {selectedCategory !== "All" && `(${selectedCategory})`}</h3>
          <div className="table-responsive">
            <table className="hospital-table">
              <thead>
                <tr>
                  <th>File Name</th>
                  <th>Category</th>
                  <th>Uploaded By</th>
                  <th>Upload Date</th>
                  <th>Size</th>
                  <th>Version</th>
                  <th>Status</th>
                  <th style={{ textAlign: "right" }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredFiles.map((file, idx) => (
                  <tr key={idx}>
                    <td>
                      <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                        <Icon name="file-text" className="text-sky-700" size={16} />
                        <strong style={{ color: "var(--text-dark)", fontSize: "0.85rem" }}>{file.name}</strong>
                      </div>
                    </td>
                    <td>{file.category}</td>
                    <td>{file.uploadedBy}</td>
                    <td>{file.date}</td>
                    <td>{file.size}</td>
                    <td><code style={{ fontSize: "0.75rem" }}>{file.version}</code></td>
                    <td><span className="status-pill stable" style={{ fontSize: "0.7rem", padding: "0.15rem 0.4rem" }}>{file.status}</span></td>
                    <td style={{ textAlign: "right" }}>
                      <div style={{ display: "flex", gap: "0.35rem", justifyContent: "flex-end" }}>
                        <button className="action-link" onClick={() => handleFileAction(file.name, "View")}>View</button>
                        <button className="action-link" style={{ borderColor: "#CBD5E1" }} onClick={() => handleFileAction(file.name, "Download")}>Download</button>
                        <button className="action-link" style={{ borderColor: "#CBD5E1" }} onClick={() => handleFileAction(file.name, "Share")}>Share</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

      </div>
    );
  }

  /* ==========================================
     CLOUD STORAGE COMPONENT (WITH AUDIT LOGS)
     ========================================== */
  function CloudStorageTab({ showToast }) {
    const [auditLogs, setAuditLogs] = useState(INITIAL_AUDIT_LOGS);

    const triggerBackup = (type) => {
      showToast(`Initiating manual cloud backup for ${type}...`);
      setTimeout(() => {
        const newLog = {
          user: "nurse.nancy@stmarys.org",
          action: `Manual Backup Created (${type})`,
          date: new Date().toISOString().split('T')[0],
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          ip: "192.168.1.14",
          status: "Success"
        };
        setAuditLogs(prev => [newLog, ...prev]);
        showToast(`Backup successfully synchronized with Secure S3 storage bucket.`);
      }, 2000);
    };

    return (
      <div style={{ display: "flex", flexDirection: "column", gap: "2rem" }} className="fade-in">
        
        {/* Header */}
        <div className="page-header">
          <div className="page-title-area">
            <h1>Cloud Storage Console</h1>
            <p>Hospital ERP cloud capacity, DB replication and secure backup logs</p>
          </div>
        </div>

        {/* CLOUD METRICS SUMMARY */}
        <section className="summary-cards-grid" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))" }}>
          <div className="summary-card vital">
            <div className="card-info">
              <span className="card-label">S3 Cloud Storage Used</span>
              <span className="card-value">1.2 TB / 5 TB</span>
              <div className="spark-bar-track" style={{ height: "6px", marginTop: "0.5rem" }}><div className="spark-bar-fill" style={{ width: "24%", backgroundColor: "var(--primary)" }}></div></div>
            </div>
            <div className="card-icon-container"><Icon name="cloud" /></div>
          </div>
          <div className="summary-card vital">
            <div className="card-info">
              <span className="card-label">TimescaleDB Hypertable Size</span>
              <span className="card-value">342 GB</span>
              <span className="card-change change-up"><Icon name="database" size={12} /> 12 Million records</span>
            </div>
            <div className="card-icon-container"><Icon name="database" /></div>
          </div>
          <div className="summary-card vital">
            <div className="card-info">
              <span className="card-label">Cloud Node Health</span>
              <span className="card-value" style={{ color: "var(--accent)" }}>Optimal (100%)</span>
              <span className="card-change change-neutral">US-East Region OK</span>
            </div>
            <div className="card-icon-container"><Icon name="server" /></div>
          </div>
          <div className="summary-card neutral">
            <div className="card-info">
              <span className="card-label">Last Database Backup</span>
              <span className="card-value">Today 03:00 AM</span>
              <span className="card-change change-neutral">Next: Tomorrow 03:00 AM</span>
            </div>
            <div className="card-icon-container"><Icon name="clock" /></div>
          </div>
        </section>

        {/* BACKUP MANAGEMENT CARDS */}
        <div className="card-container">
          <h3 className="card-title"><Icon name="shield-check" /> Disaster Recovery & Backup Management</h3>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: "1rem", marginTop: "0.5rem" }}>
            
            <div className="device-card-detail" style={{ padding: "1.25rem" }}>
              <div style={{ fontWeight: 700, fontSize: "0.95rem", color: "var(--text-dark)", marginBottom: "0.5rem" }}>Automatic Backup</div>
              <p style={{ fontSize: "0.8rem", color: "var(--text-muted)", marginBottom: "1rem" }}>Hourly differential backups of clinical and vital records database hyper-tables.</p>
              <div style={{ display: "flex", gap: "0.5rem" }}>
                <button className="btn-secondary" style={{ flex: 1, padding: "0.4rem", fontSize: "0.75rem" }} onClick={() => alert("Re-configuring autopilot timer schedule...")}>Schedule</button>
                <button className="btn-primary" style={{ flex: 1, padding: "0.4rem", fontSize: "0.75rem" }} onClick={() => triggerBackup("AutoDB")}>Backup Now</button>
              </div>
            </div>

            <div className="device-card-detail" style={{ padding: "1.25rem" }}>
              <div style={{ fontWeight: 700, fontSize: "0.95rem", color: "var(--text-dark)", marginBottom: "0.5rem" }}>Manual Backup</div>
              <p style={{ fontSize: "0.8rem", color: "var(--text-muted)", marginBottom: "1rem" }}>Download direct file structure snapshot and clinical report repositories.</p>
              <div style={{ display: "flex", gap: "0.5rem" }}>
                <button className="btn-secondary" style={{ flex: 1, padding: "0.4rem", fontSize: "0.75rem" }} onClick={() => alert("Restoring cloud backups requires biomedical authentication.")}>Restore</button>
                <button className="btn-primary" style={{ flex: 1, padding: "0.4rem", fontSize: "0.75rem" }} onClick={() => triggerBackup("Manual Snapshot")}>Backup Now</button>
              </div>
            </div>

            <div className="device-card-detail" style={{ padding: "1.25rem" }}>
              <div style={{ fontWeight: 700, fontSize: "0.95rem", color: "var(--text-dark)", marginBottom: "0.5rem" }}>Firmware Binary Archive</div>
              <p style={{ fontSize: "0.8rem", color: "var(--text-muted)", marginBottom: "1rem" }}>Backup target firmware binary versions used for device OTA operations.</p>
              <div style={{ display: "flex", gap: "0.5rem" }}>
                <button className="btn-secondary" style={{ flex: 1, padding: "0.4rem", fontSize: "0.75rem" }} onClick={() => alert("Firmware version archive directory...")}>Archive List</button>
                <button className="btn-primary" style={{ flex: 1, padding: "0.4rem", fontSize: "0.75rem" }} onClick={() => triggerBackup("Firmware Binaries")}>Backup Now</button>
              </div>
            </div>

          </div>
        </div>

        {/* AUDIT LOGS TABLE */}
        <div className="card-container">
          <h3 className="card-title"><Icon name="terminal" /> Hospital Security Audit Logs</h3>
          <div className="table-responsive">
            <table className="hospital-table">
              <thead>
                <tr>
                  <th>User Address</th>
                  <th>Clinical / System Action</th>
                  <th>Date Logged</th>
                  <th>Timestamp</th>
                  <th>Client IP Address</th>
                  <th>Execution State</th>
                </tr>
              </thead>
              <tbody>
                {auditLogs.map((log, i) => (
                  <tr key={i}>
                    <td><strong style={{ color: "var(--text-dark)" }}>{log.user}</strong></td>
                    <td>{log.action}</td>
                    <td>{log.date}</td>
                    <td>{log.time}</td>
                    <td><code style={{ fontSize: "0.8rem" }}>{log.ip}</code></td>
                    <td><span className="status-pill stable" style={{ fontSize: "0.7rem", padding: "0.15rem 0.4rem" }}>{log.status}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

      </div>
    );
  }

  // Attach components to global window
  window.FilesTab = FilesTab;
  window.CloudStorageTab = CloudStorageTab;
})();

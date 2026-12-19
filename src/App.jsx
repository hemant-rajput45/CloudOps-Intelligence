import { useEffect, useMemo, useState } from "react";

const navigation = [
  { id: "overview", label: "Overview", icon: "grid" },
  { id: "incidents", label: "Incidents", icon: "pulse" },
  { id: "costs", label: "Cost management", icon: "coins" },
  { id: "observability", label: "Observability", icon: "chart" },
  { id: "security", label: "Security insights", icon: "shield" },
  { id: "notifications", label: "Notifications", icon: "bell" },
];

const pageTitles = {
  overview: "Overview",
  incidents: "Incidents",
  costs: "Cost management",
  observability: "Observability",
  security: "Security insights",
  notifications: "Notifications",
};

function Icon({ name, size = 18 }) {
  const paths = {
    grid: <><rect x="3" y="3" width="7" height="7" rx="1.5" /><rect x="14" y="3" width="7" height="7" rx="1.5" /><rect x="3" y="14" width="7" height="7" rx="1.5" /><rect x="14" y="14" width="7" height="7" rx="1.5" /></>,
    pulse: <><path d="M3 12h4l3-8 4 16 3-8h4" /><circle cx="12" cy="12" r="9" /></>,
    coins: <><ellipse cx="12" cy="6" rx="8" ry="3" /><path d="M4 6v5c0 1.7 3.6 3 8 3 .7 0 1.3 0 2-.1M4 11v5c0 1.7 3.6 3 8 3 1.5 0 2.8-.2 4-.5M20 11v5M16 8v9M20 11c0-1.1-1.7-2.1-4-2.7" /></>,
    chart: <><path d="M3 3v18h18" /><path d="m7 14 4-4 3 3 6-7" /></>,
    shield: <><path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Z" /><path d="m9 12 2 2 4-4" /></>,
    bell: <><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" /><path d="M10 21h4" /></>,
    search: <><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></>,
    refresh: <><path d="M20 7v5h-5M4 17v-5h5" /><path d="M5.5 9A7 7 0 0 1 18 6l2 2M4 16l2 2a7 7 0 0 0 12.5-3" /></>,
    arrow: <><path d="M7 17 17 7M7 7h10v10" /></>,
    more: <><circle cx="5" cy="12" r="1" /><circle cx="12" cy="12" r="1" /><circle cx="19" cy="12" r="1" /></>,
    check: <path d="m5 12 4 4L19 6" />,
  };

  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      {paths[name] ?? paths.grid}
    </svg>
  );
}

function formatCurrency(value) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(value);
}

function TrendChart({ values, color = "#777cf7", height = 116 }) {
  const width = 560;
  const min = Math.min(...values);
  const max = Math.max(...values);
  const points = values.map((value, index) => {
    const x = (index / (values.length - 1)) * width;
    const y = height - 8 - ((value - min) / (max - min || 1)) * (height - 20);
    return `${x},${y}`;
  }).join(" ");
  const firstPoint = points.split(" ")[0];
  const lastPoint = points.split(" ").at(-1);

  return (
    <svg className="trend-chart" viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none" role="img" aria-label="Recent trend chart">
      <defs>
        <linearGradient id={`fill-${color.replace("#", "")}`} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity=".2" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      {[0.25, 0.5, 0.75].map((line) => <line key={line} x1="0" x2={width} y1={height * line} y2={height * line} className="chart-gridline" />)}
      <polygon points={`${firstPoint} ${points} ${lastPoint.split(",")[0]},${height} 0,${height}`} fill={`url(#fill-${color.replace("#", "")})`} />
      <polyline points={points} fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

function StatusBadge({ status }) {
  const labels = { healthy: "Healthy", degraded: "Degraded", open: "Open", investigating: "Investigating", resolved: "Resolved" };
  return <span className={`status-badge status-${status}`}>{labels[status] ?? status}</span>;
}

function SeverityBadge({ severity }) {
  return <span className={`severity-badge severity-${severity}`}>{severity}</span>;
}

function PanelHeading({ title, subtitle, action }) {
  return (
    <div className="panel-heading">
      <div>
        <h2>{title}</h2>
        {subtitle && <p>{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

function ServicePanel({ services }) {
  return (
    <section className="panel service-panel">
      <PanelHeading title="Service health" subtitle="Status across your environments" action={<span className="count-pill">{services.length} monitored</span>} />
      <div className="service-list">
        {services.map((service) => (
          <div className="service-row" key={service.id}>
            <span className={`service-indicator indicator-${service.status}`} />
            <div className="service-name"><strong>{service.name}</strong><span>{service.group} · {service.region}</span></div>
            <span className="service-uptime">{service.uptime}</span>
            <StatusBadge status={service.status} />
          </div>
        ))}
      </div>
    </section>
  );
}

function IncidentPanel({ incidents, onStatusChange }) {
  return (
    <section className="panel incident-panel">
      <PanelHeading title="Recent incidents" subtitle="Triage and track service disruptions" action={<span className="count-pill">{incidents.filter((item) => item.status !== "resolved").length} active</span>} />
      {incidents.length === 0 ? <p className="empty-state">No incidents match your search.</p> : (
        <div className="incident-list">
          {incidents.map((incident) => (
            <article className="incident-row" key={incident.id}>
              <span className={`incident-severity severity-dot-${incident.severity}`} />
              <div className="incident-main">
                <div className="incident-title-line"><strong>{incident.title}</strong><span>{incident.id}</span></div>
                <div className="incident-meta"><span>{incident.service}</span><span className="meta-divider">·</span><span>{new Date(incident.openedAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</span></div>
              </div>
              <SeverityBadge severity={incident.severity} />
              <select aria-label={`Update status for ${incident.title}`} value={incident.status} onChange={(event) => onStatusChange(incident.id, event.target.value)}>
                <option value="open">Open</option>
                <option value="investigating">Investigating</option>
                <option value="resolved">Resolved</option>
              </select>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}

function CostPanel({ costs, full = false }) {
  const maxAmount = Math.max(...costs.categories.map((category) => category.amount));
  return (
    <section className={`panel cost-panel ${full ? "panel-full" : ""}`}>
      <PanelHeading title="Cloud spend" subtitle="Monthly spend across all accounts" action={<button className="period-button">This month <span>⌄</span></button>} />
      <div className="cost-total"><strong>{formatCurrency(costs.monthlySpend)}</strong><span className="trend-down">↘ {Math.abs(costs.changePercent)}%</span><span className="muted">vs. last month</span></div>
      <div className="cost-chart-wrap"><TrendChart values={costs.trend} color="#7c83ff" height={full ? 170 : 115} /><div className="chart-axis"><span>Dec 1</span><span>Dec 8</span><span>Dec 15</span><span>Dec 22</span><span>Dec 31</span></div></div>
      <div className="cost-category-list">
        {costs.categories.map((category) => (
          <div className="cost-category" key={category.name}>
            <div className="category-label"><span className="category-dot" style={{ backgroundColor: category.color }} />{category.name}<strong>{formatCurrency(category.amount)}</strong></div>
            <div className="bar-track"><span style={{ width: `${(category.amount / maxAmount) * 100}%`, backgroundColor: category.color }} /></div>
          </div>
        ))}
      </div>
      <div className="forecast-note"><span className="forecast-spark">✦</span><span>Forecasted month-end spend</span><strong>{formatCurrency(costs.forecast)}</strong></div>
    </section>
  );
}

function ObservabilityPanel({ metrics, full = false }) {
  return (
    <section className={`panel observability-panel ${full ? "panel-full" : ""}`}>
      <PanelHeading title="Observability" subtitle="Application performance · Last 24 hours" action={<span className="live-indicator"><i /> Sample</span>} />
      <div className="metric-grid">
        <div className="metric"><span>Request rate</span><strong>{metrics.requestRate.toLocaleString()} <small>req/min</small></strong><span className="metric-change positive">↑ 8.2%</span></div>
        <div className="metric"><span>Error rate</span><strong>{metrics.errorRate}<small>%</small></strong><span className="metric-change positive">↓ 0.12%</span></div>
        <div className="metric"><span>p95 latency</span><strong>{metrics.latency}<small>ms</small></strong><span className="metric-change negative">↑ 12ms</span></div>
        <div className="metric"><span>Availability</span><strong>{metrics.availability}<small>%</small></strong><span className="metric-change positive">SLO 99.9%</span></div>
      </div>
      <div className="observability-chart"><div className="chart-legend"><span><i className="legend-green" />Request volume</span></div><TrendChart values={metrics.trend} color="#49c6a9" height={full ? 190 : 114} /></div>
    </section>
  );
}

function SecurityPanel({ findings, onNavigate }) {
  return (
    <section className="panel security-panel">
      <PanelHeading title="Security findings" subtitle="Prioritized risks that need attention" action={<span className="risk-score"><span>Risk score</span><strong>86</strong><small>/ 100</small></span>} />
      <div className="finding-list">
        {findings.map((finding) => (
          <article className="finding-row" key={finding.id}>
            <span className={`finding-shield finding-${finding.severity}`}><Icon name="shield" size={16} /></span>
            <div className="finding-content"><strong>{finding.title}</strong><span>{finding.resource} · {finding.age}</span></div>
            <SeverityBadge severity={finding.severity} />
          </article>
        ))}
      </div>
      <div className="security-footer"><span><strong>{findings.length}</strong> findings need review</span><button className="text-button" onClick={onNavigate}>Review findings <span>→</span></button></div>
    </section>
  );
}

function NotificationsPanel({ notifications, onMarkRead }) {
  return (
    <section className="panel notifications-panel panel-full">
      <PanelHeading title="Notifications" subtitle="Important updates from across your cloud environment" action={<span className="count-pill">{notifications.filter((item) => item.unread).length} unread</span>} />
      {notifications.length === 0 ? <p className="empty-state">You're all caught up.</p> : notifications.map((notification) => (
        <article className={`notification-row ${notification.unread ? "notification-unread" : ""}`} key={notification.id}>
          <span className="notification-icon"><Icon name="bell" size={17} /></span>
          <div className="notification-copy"><strong>{notification.title}</strong><span>{notification.detail}</span></div>
          <span className="notification-time">{notification.time}</span>
          {notification.unread && <button className="icon-button" aria-label={`Mark ${notification.title} as read`} onClick={() => onMarkRead(notification.id)}><Icon name="check" size={17} /></button>}
        </article>
      ))}
    </section>
  );
}

function App() {
  const [page, setPage] = useState("overview");
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [refreshing, setRefreshing] = useState(false);

  async function loadData(isRefresh = false) {
    if (isRefresh) setRefreshing(true);
    try {
      const response = await fetch("/api/overview");
      if (!response.ok) throw new Error("The dashboard API is unavailable.");
      setData(await response.json());
      setError("");
    } catch {
      setError("Could not reach the CloudOps API. Start the server with npm run server and try again.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }

  useEffect(() => { loadData(); }, []);

  const filteredIncidents = useMemo(() => (data?.incidents ?? []).filter((incident) => (
    `${incident.title} ${incident.service} ${incident.id}`.toLowerCase().includes(search.toLowerCase())
  )), [data, search]);
  const attentionCount = data?.services.filter((service) => service.status !== "healthy").length ?? 0;
  const attentionLabel = attentionCount
    ? `${attentionCount} service${attentionCount === 1 ? "" : "s"} ${attentionCount === 1 ? "needs" : "need"} attention`
    : "All systems operational";

  async function updateIncident(id, status) {
    try {
      const response = await fetch(`/api/incidents/${encodeURIComponent(id)}`, {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ status }),
      });
      if (!response.ok) throw new Error("Incident update failed.");
      await loadData();
    } catch {
      setError("Unable to update the incident. Please try again.");
    }
  }

  async function markNotificationRead(id) {
    try {
      const response = await fetch(`/api/notifications/${encodeURIComponent(id)}/read`, { method: "PATCH" });
      if (!response.ok) throw new Error("Notification update failed.");
      await loadData();
    } catch {
      setError("Unable to update the notification. Please try again.");
    }
  }

  const pageContent = () => {
    if (!data) return null;
    if (page === "incidents") return <IncidentPanel incidents={filteredIncidents} onStatusChange={updateIncident} />;
    if (page === "costs") return <CostPanel costs={data.costs} full />;
    if (page === "observability") return <ObservabilityPanel metrics={data.observability} full />;
    if (page === "security") return <SecurityPanel findings={data.security} />;
    if (page === "notifications") return <NotificationsPanel notifications={data.notifications} onMarkRead={markNotificationRead} />;

    return (
      <>
        <section className="summary-grid" aria-label="Cloud environment summary">
          <article className="summary-card"><div className="summary-top"><span>Healthy services</span><span className="summary-icon icon-green"><Icon name="pulse" /></span></div><strong>{data.summary.servicesHealthy}<small> / {data.summary.servicesTotal}</small></strong><div className="summary-foot"><span className={`tiny-dot ${attentionCount ? "dot-orange" : "dot-green"}`} />{attentionLabel}</div></article>
          <article className="summary-card"><div className="summary-top"><span>Active incidents</span><span className="summary-icon icon-orange"><Icon name="bell" /></span></div><strong>{String(data.summary.activeIncidents).padStart(2, "0")}</strong><div className="summary-foot"><span className="tiny-dot dot-orange" />Needs your attention</div></article>
          <article className="summary-card"><div className="summary-top"><span>Monthly cloud spend</span><span className="summary-icon icon-purple"><Icon name="coins" /></span></div><strong>{formatCurrency(data.summary.monthlySpend)}</strong><div className="summary-foot"><span className="trend-down">↘ {Math.abs(data.summary.spendChangePercent)}%</span><span> vs last month</span></div></article>
          <article className="summary-card"><div className="summary-top"><span>Critical findings</span><span className="summary-icon icon-red"><Icon name="shield" /></span></div><strong>{String(data.summary.criticalFindings).padStart(2, "0")}</strong><div className="summary-foot"><span className="tiny-dot dot-red" />Review recommended</div></article>
        </section>
        <div className="dashboard-grid">
          <ObservabilityPanel metrics={data.observability} />
          <CostPanel costs={data.costs} />
          <IncidentPanel incidents={filteredIncidents.slice(0, 3)} onStatusChange={updateIncident} />
          <ServicePanel services={data.services} />
          <SecurityPanel findings={data.security} onNavigate={() => setPage("security")} />
          <NotificationsPanel notifications={data.notifications.slice(0, 2)} onMarkRead={markNotificationRead} />
        </div>
      </>
    );
  };

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <a className="brand" href="#" onClick={(event) => { event.preventDefault(); setPage("overview"); }}>
          <span className="brand-mark"><span /><span /><span /></span>
          <span className="brand-name">cloudops<span>intelligence</span></span>
        </a>
        <div className="workspace-label">WORKSPACE</div>
        <button className="workspace-switch"><span className="workspace-avatar">A</span><span><strong>Acme Corporation</strong><small>Production org</small></span><span className="switch-chevron">⌄</span></button>
        <div className="nav-label">PLATFORM</div>
        <nav className="primary-nav" aria-label="Main navigation">
          {navigation.map((item) => (
            <button key={item.id} className={`nav-item ${page === item.id ? "nav-active" : ""}`} onClick={() => setPage(item.id)}>
              <Icon name={item.icon} /><span>{item.label}</span>
              {item.id === "notifications" && data?.summary.unreadNotifications > 0 && <span className="nav-count">{data.summary.unreadNotifications}</span>}
              {item.id === "incidents" && data?.summary.activeIncidents > 0 && <span className="nav-count">{data.summary.activeIncidents}</span>}
            </button>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="plan-card"><div className="plan-top"><span>OBSERVABILITY PLAN</span><span className="plan-badge">PRO</span></div><strong>78% of monthly events used</strong><div className="plan-track"><span /></div><button>Manage plan <span>→</span></button></div>
          <button className="profile-button"><span className="profile-avatar">HR</span><span><strong>Hemant Rajput</strong><small>Cloud administrator</small></span><Icon name="more" size={19} /></button>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div className="breadcrumbs"><span>Workspace</span><span>/</span><strong>{pageTitles[page]}</strong></div>
          <div className="topbar-actions">
            <label className="search-box"><Icon name="search" size={17} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search incidents..." aria-label="Search incidents" /><kbd>⌘ K</kbd></label>
            <span className="environment-pill"><i />Demo data</span>
            <button className="top-icon-button" onClick={() => loadData(true)} aria-label="Refresh dashboard" disabled={refreshing}><Icon name="refresh" size={18} /></button>
            <button className="top-icon-button top-bell" onClick={() => setPage("notifications")} aria-label="View notifications"><Icon name="bell" size={18} />{data?.summary.unreadNotifications > 0 && <i />}</button>
          </div>
        </header>
        <div className="page-body">
          <div className="page-title-row">
            <div><p className="eyebrow">{page === "overview" ? "FRIDAY, DECEMBER 19, 2026" : "CLOUD OPERATIONS"}</p><h1>{page === "overview" ? "Good morning, Hemant" : pageTitles[page]}{page === "overview" && <span className="wave">✦</span>}</h1><p className="page-subtitle">{page === "overview" ? "Here’s what’s happening across your cloud environment." : `Monitor and manage ${pageTitles[page].toLowerCase()} across your cloud environment.`}</p></div>
            <button className="date-button"><span className="calendar-icon">▦</span> Last 30 days <span>⌄</span></button>
          </div>
          {error && <div className="error-banner" role="alert">{error}<button onClick={() => loadData()}>Retry</button></div>}
          {loading ? <div className="loading-state"><span className="loading-spinner" />Loading your cloud environment…</div> : pageContent()}
          <footer className="page-footer"><span><i />{attentionLabel}</span><span>Sample data <b>·</b> Refresh manually</span></footer>
        </div>
      </main>
    </div>
  );
}

export default App;

const seed = {
  services: [
    { id: "svc-api", name: "API Gateway", group: "Production", region: "us-east-1", status: "healthy", uptime: "99.99%" },
    { id: "svc-db", name: "Customer Database", group: "Production", region: "us-east-1", status: "degraded", uptime: "98.72%" },
    { id: "svc-worker", name: "Job Processor", group: "Production", region: "eu-west-1", status: "healthy", uptime: "99.96%" },
    { id: "svc-web", name: "Web Application", group: "Staging", region: "us-west-2", status: "healthy", uptime: "99.98%" },
  ],
  incidents: [
    { id: "INC-2408", title: "Elevated database connection latency", severity: "high", status: "investigating", service: "Customer Database", openedAt: "2026-12-19T12:42:00.000Z", description: "Connection pool saturation is affecting a subset of production requests." },
    { id: "INC-2407", title: "Worker queue backlog increasing", severity: "medium", status: "open", service: "Job Processor", openedAt: "2026-12-19T11:18:00.000Z", description: "Queue depth exceeded the expected threshold in eu-west-1." },
    { id: "INC-2406", title: "Intermittent 5xx responses", severity: "low", status: "resolved", service: "API Gateway", openedAt: "2026-12-19T08:03:00.000Z", description: "A transient upstream timeout has cleared." },
  ],
  costs: {
    monthlySpend: 48290,
    changePercent: -4.8,
    forecast: 51740,
    categories: [
      { name: "Compute", amount: 19240, color: "#7c83ff" },
      { name: "Database", amount: 12480, color: "#47c8ad" },
      { name: "Storage", amount: 8360, color: "#f4b65f" },
      { name: "Networking", amount: 5210, color: "#e879a9" },
      { name: "Other", amount: 3000, color: "#8491a8" },
    ],
    trend: [34, 39, 36, 44, 41, 48, 46, 55, 52, 58, 54, 62],
  },
  observability: {
    requestRate: 2840,
    errorRate: 0.42,
    latency: 184,
    availability: 99.96,
    trend: [18, 24, 21, 33, 27, 38, 31, 45, 37, 49, 42, 56, 47, 62, 54, 68],
  },
  security: [
    { id: "SEC-091", title: "Public storage bucket detected", severity: "critical", resource: "assets-prod-us-east-1", age: "12 min ago" },
    { id: "SEC-088", title: "Unpatched container image", severity: "high", resource: "payments-worker:2.4.1", age: "1 hr ago" },
    { id: "SEC-082", title: "IAM policy allows wildcard actions", severity: "medium", resource: "role/legacy-deploy", age: "Yesterday" },
  ],
  notifications: [
    { id: "NTF-701", title: "Database latency is above threshold", detail: "Customer Database · Production", time: "8 min ago", unread: true },
    { id: "NTF-700", title: "New critical security finding", detail: "assets-prod-us-east-1", time: "12 min ago", unread: true },
    { id: "NTF-699", title: "Monthly cost forecast updated", detail: "Projected spend is down 4.8%", time: "36 min ago", unread: false },
  ],
};

const clone = (value) => structuredClone(value);

function buildOverview(data) {
  const activeIncidents = data.incidents.filter((incident) => incident.status !== "resolved");
  return {
    summary: {
      servicesHealthy: data.services.filter((service) => service.status === "healthy").length,
      servicesTotal: data.services.length,
      activeIncidents: activeIncidents.length,
      monthlySpend: data.costs.monthlySpend,
      spendChangePercent: data.costs.changePercent,
      criticalFindings: data.security.filter((finding) => finding.severity === "critical").length,
      unreadNotifications: data.notifications.filter((notification) => notification.unread).length,
    },
    ...data,
  };
}

export function createDemoStore() {
  const data = clone(seed);

  return {
    getOverview: async () => buildOverview(clone(data)),
    listIncidents: async () => clone(data.incidents),
    updateIncident: async (id, status) => {
      const incident = data.incidents.find((item) => item.id === id);
      if (!incident) return null;
      incident.status = status;
      return clone(incident);
    },
    markNotificationRead: async (id) => {
      const notification = data.notifications.find((item) => item.id === id);
      if (!notification) return null;
      notification.unread = false;
      return clone(notification);
    },
  };
}

export function createMongoStore(incidentModel) {
  const data = clone(seed);
  const withPublicId = (incident) => incident && ({ ...incident, id: String(incident._id) });

  return {
    initialize: async () => {
      if ((await incidentModel.countDocuments()) === 0) {
        await incidentModel.insertMany(seed.incidents.map(({ id, ...incident }) => incident));
      }
    },
    getOverview: async () => {
      const incidents = (await incidentModel.find().sort({ openedAt: -1 }).lean()).map(withPublicId);
      return buildOverview({ ...clone(data), incidents });
    },
    listIncidents: async () => (await incidentModel.find().sort({ openedAt: -1 }).lean()).map(withPublicId),
    updateIncident: async (id, status) => {
      if (!incidentModel.base.Types.ObjectId.isValid(id)) return null;
      const incident = await incidentModel.findByIdAndUpdate(id, { status }, { new: true, runValidators: true }).lean();
      return withPublicId(incident);
    },
    markNotificationRead: async (id) => {
      const notification = data.notifications.find((item) => item.id === id);
      if (!notification) return null;
      notification.unread = false;
      return clone(notification);
    },
  };
}

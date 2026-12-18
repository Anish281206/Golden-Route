import type { EmergencyType, PatientRequest, RequestStatus } from "./types";

const STORAGE_KEY = "carebridge.requests.v1";
const CHANGE_EVENT = "carebridge:requests-changed";

const seedRequests: PatientRequest[] = [
  {
    id: "req-1001",
    age: 64,
    emergencyType: "Heart attack",
    severity: "critical",
    receivedAt: new Date(Date.now() - 3 * 60_000).toISOString(),
    status: "pending",
  },
  {
    id: "req-1002",
    age: 31,
    emergencyType: "Road accident",
    severity: "high",
    receivedAt: new Date(Date.now() - 12 * 60_000).toISOString(),
    status: "pending",
  },
  {
    id: "req-1003",
    age: 52,
    emergencyType: "Stroke",
    severity: "critical",
    receivedAt: new Date(Date.now() - 2 * 60 * 60_000).toISOString(),
    status: "accepted",
  },
];

function readRequests(): PatientRequest[] {
  if (typeof window === "undefined") return seedRequests;
  const stored = window.localStorage.getItem(STORAGE_KEY);
  if (!stored) {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(seedRequests));
    return seedRequests;
  }
  try {
    return JSON.parse(stored) as PatientRequest[];
  } catch {
    throw new Error("Saved requests could not be read. Clear this app's local storage and try again.");
  }
}

function writeRequests(requests: PatientRequest[]) {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(requests));
  window.dispatchEvent(new CustomEvent(CHANGE_EVENT));
}

export const requestService = {
  async list(): Promise<PatientRequest[]> {
    return readRequests().sort(
      (left, right) => new Date(right.receivedAt).getTime() - new Date(left.receivedAt).getTime(),
    );
  },

  async respond(id: string, status: Exclude<RequestStatus, "pending">): Promise<void> {
    const requests = readRequests();
    const target = requests.find((request) => request.id === id);
    if (!target || target.status !== "pending") {
      throw new Error("This request is no longer pending. Refresh to see the latest status.");
    }
    writeRequests(requests.map((request) => (request.id === id ? { ...request, status } : request)));
  },

  async simulateIncoming(): Promise<PatientRequest> {
    const types: EmergencyType[] = ["Heart attack", "Stroke", "Road accident", "Trauma", "Burns", "Other"];
    const severity = ["critical", "high", "moderate"] as const;
    const request: PatientRequest = {
      id: `req-${Date.now()}`,
      age: 18 + Math.floor(Math.random() * 75),
      emergencyType: types[Math.floor(Math.random() * types.length)],
      severity: severity[Math.floor(Math.random() * severity.length)],
      receivedAt: new Date().toISOString(),
      status: "pending",
    };
    writeRequests([request, ...readRequests()]);
    return request;
  },

  subscribe(listener: () => void): () => void {
    const handleChange = () => listener();
    window.addEventListener(CHANGE_EVENT, handleChange);
    window.addEventListener("storage", handleChange);
    return () => {
      window.removeEventListener(CHANGE_EVENT, handleChange);
      window.removeEventListener("storage", handleChange);
    };
  },
};

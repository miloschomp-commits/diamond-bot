import { readJson, writeJson } from "./store";

const FILE = "applications.json";

export interface Application {
  id: string;
  guildId: string;
  name: string;
  description: string;
  questions: string[];
  reviewChannelId: string;
  createdAt: number;
}

export interface AppSubmission {
  id: string;
  appId: string;
  guildId: string;
  userId: string;
  username: string;
  answers: string[];
  submittedAt: number;
  status: "pending" | "accepted" | "denied";
}

interface Store {
  applications: Application[];
  submissions: AppSubmission[];
}

function load(): Store {
  return readJson<Store>(FILE, { applications: [], submissions: [] });
}

function save(store: Store): void {
  writeJson(FILE, store);
}

// Used by /viewaccepted
export function loadAll(): Store {
  return load();
}

export function getApplications(guildId: string): Application[] {
  return load().applications.filter((a) => a.guildId === guildId);
}

export function getApplication(id: string): Application | undefined {
  return load().applications.find((a) => a.id === id);
}

export function createApplication(app: Omit<Application, "id" | "createdAt">): Application {
  const store = load();
  const newApp: Application = {
    ...app,
    id: `app_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    createdAt: Date.now(),
  };
  store.applications.push(newApp);
  save(store);
  return newApp;
}

export function deleteApplication(id: string): boolean {
  const store = load();
  const before = store.applications.length;
  store.applications = store.applications.filter((a) => a.id !== id);
  save(store);
  return store.applications.length < before;
}

export function addSubmission(sub: Omit<AppSubmission, "id" | "submittedAt" | "status">): AppSubmission {
  const store = load();
  const newSub: AppSubmission = {
    ...sub,
    id: `sub_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    submittedAt: Date.now(),
    status: "pending",
  };
  store.submissions.push(newSub);
  save(store);
  return newSub;
}

export function updateSubmissionStatus(id: string, status: "accepted" | "denied"): AppSubmission | undefined {
  const store = load();
  const sub = store.submissions.find((s) => s.id === id);
  if (!sub) return undefined;
  sub.status = status;
  save(store);
  return sub;
}

export function getSubmission(id: string): AppSubmission | undefined {
  return load().submissions.find((s) => s.id === id);
}

// Only published Registry records: fixed source, fixed collections, GET only. No database credential.
type RecordValue = Record<string, unknown>;
type PublicValue = string | number | null;

const REGISTRY_ORIGIN = "https://www.ssintregistry.com";
const APPWRITE_IMAGE_HOSTS = new Set(["cloud.appwrite.io", "fra.cloud.appwrite.io"]);
const LOOKUP_TIMEOUT_MS = 5000;
const CERTIFICATE_FIELDS = [
  "ssintId", "cardName", "cardNumber", "cardSet", "cardYear", "cardPublisher",
  "grade", "population", "popHigher", "frontImageUrl", "backImageUrl",
];
const REPORT_FIELDS = ["ssint_id", "grading_data_front", "grading_data_back", "frontImageUrl", "backImageUrl"];

export type PublicCertificate = {
  ssintId: string;
  cardName: string;
  cardNumber: PublicValue;
  cardSet: string | null;
  cardYear: PublicValue;
  cardPublisher: string | null;
  grade: PublicValue;
  population: number | null;
  popHigher: number | null;
  frontImageUrl: string | null;
  backImageUrl: string | null;
};

export type RegistryLookup = {
  ssintId: string;
  certificate: PublicCertificate | null;
  report: { status: "available" | "unavailable" | "unknown"; url: string | null };
};

export function normalizeRegistryId(value: string): string | null {
  const normalized = value.trim().toUpperCase();
  return /^[A-Z0-9]+(?:-[A-Z0-9]+)*$/.test(normalized) && normalized.length <= 40
    ? normalized
    : null;
}

function asRecord(value: unknown): RecordValue | null {
  return value && typeof value === "object" && !Array.isArray(value)
    ? (value as RecordValue)
    : null;
}

function text(value: unknown, limit = 220): string | null {
  if (typeof value !== "string") return null;
  const normalized = value.trim();
  return normalized ? normalized.slice(0, limit) : null;
}

function scalar(value: unknown): PublicValue {
  return typeof value === "number" && Number.isFinite(value) ? value : text(value, 80);
}

function count(value: unknown): number | null {
  return typeof value === "number" && Number.isSafeInteger(value) && value >= 0 ? value : null;
}

function image(value: unknown): string | null {
  if (typeof value !== "string" || value.length > 2048) return null;
  try {
    const url = new URL(value);
    if (url.protocol !== "https:" || !APPWRITE_IMAGE_HOSTS.has(url.hostname) ||
        url.username || url.password || url.port ||
        !/^\/v1\/storage\/buckets\/[^/]+\/files\/[^/]+\/(?:view|preview)$/.test(url.pathname)) return null;
    // Do not forward any private storage tokens, arbitrary query parameters, or fragments.
    const project = url.searchParams.get("project");
    url.search = "";
    url.hash = "";
    if (project && /^[A-Za-z0-9._-]{1,64}$/.test(project)) url.searchParams.set("project", project);
    return url.href;
  } catch {
    return null;
  }
}

function getConfig(kind: "certificate" | "report") {
  // Project and collection identifiers are public identifiers, not credentials.
  const project = "67756cb000335c15693f";
  const collection = kind === "certificate" ? "677577cd0007e80962f5" : "686834aa003949c2f821";
  const url = new URL("https://fra.cloud.appwrite.io/v1/databases/6775774700121906304d/collections/" + collection + "/documents");
  return { url, project };
}

async function getDocument(kind: "certificate" | "report", id: string): Promise<RecordValue | null> {
  const config = getConfig(kind);
  const attribute = kind === "certificate" ? "ssintId" : "ssint_id";
  const attributes = kind === "certificate" ? CERTIFICATE_FIELDS : REPORT_FIELDS;
  const candidates = id.toLowerCase() === id ? [id] : [id, id.toLowerCase()];
  const queries = [
    { method: "equal", attribute, values: candidates },
    { method: "limit", values: [3] },
    { method: "select", values: attributes },
  ];
  for (const query of queries) config.url.searchParams.append("queries[]", JSON.stringify(query));

  const headers = new Headers({ "X-Appwrite-Project": config.project, Accept: "application/json" });
  const response = await fetch(config.url, {
    headers,
    redirect: "error",
    cache: "no-store",
    signal: AbortSignal.timeout(LOOKUP_TIMEOUT_MS),
  });
  if (!response.ok) throw new Error("Registry data source returned an error");
  const payload = asRecord(await response.json());
  if (!payload || !Array.isArray(payload.documents)) throw new Error("Invalid Registry data source response");
  if (payload.documents.length === 0) return null;
  const docs = payload.documents.map(asRecord).filter((doc): doc is RecordValue => doc !== null);
  if (docs.length !== 1 || (typeof payload.total === "number" && payload.total > 1)) {
    throw new Error("Certificate ID is not unique");
  }
  const doc = docs[0];
  if (typeof doc[attribute] !== "string" || normalizeRegistryId(doc[attribute]) !== id) {
    throw new Error("Registry data source returned an unexpected ID");
  }
  return doc;
}

function publicCertificate(doc: RecordValue, id: string): PublicCertificate {
  const name = text(doc.cardName);
  if (!name) throw new Error("Registry certificate data is incomplete");
  return {
    ssintId: id,
    cardName: name,
    cardNumber: scalar(doc.cardNumber),
    cardSet: text(doc.cardSet),
    cardYear: scalar(doc.cardYear),
    cardPublisher: text(doc.cardPublisher),
    grade: scalar(doc.grade),
    population: count(doc.population),
    popHigher: count(doc.popHigher),
    frontImageUrl: image(doc.frontImageUrl),
    backImageUrl: image(doc.backImageUrl),
  };
}

function hasReportSide(value: unknown): boolean {
  if (typeof value !== "string") return false;
  try {
    const side = asRecord(JSON.parse(value));
    return !!(side && asRecord(side.card_details) && asRecord(side.damage_details) && asRecord(side.grading_result));
  } catch {
    return false;
  }
}

export async function lookupRegistry(id: string): Promise<RegistryLookup> {
  const normalized = normalizeRegistryId(id);
  if (!normalized) throw new Error("Invalid SSINT ID");
  const [certificate, report] = await Promise.allSettled([
    getDocument("certificate", normalized),
    getDocument("report", normalized),
  ]);
  if (certificate.status === "rejected") throw new Error("Registry certificate source is unavailable");
  if (report.status === "rejected" && !certificate.value) throw new Error("Registry report source is unavailable");
  const reportDoc = report.status === "fulfilled" ? report.value : null;
  const hasReport = reportDoc && hasReportSide(reportDoc.grading_data_front) && hasReportSide(reportDoc.grading_data_back);
  const reportId = typeof reportDoc?.ssint_id === "string" ? reportDoc.ssint_id : normalized;
  return {
    ssintId: normalized,
    certificate: certificate.value ? publicCertificate(certificate.value, normalized) : null,
    report: {
      status: hasReport ? "available" : report.status === "rejected" || reportDoc ? "unknown" : "unavailable",
      url: hasReport ? `${REGISTRY_ORIGIN}/final-report/${encodeURIComponent(reportId)}` : null,
    },
  };
}

export async function getCertificateForPage(id: string) {
  const doc = await getDocument("certificate", id);
  if (!doc) return null;
  const createdAt = typeof doc.$createdAt === "string" && Number.isFinite(Date.parse(doc.$createdAt)) ? doc.$createdAt : null;
  if (!createdAt) throw new Error("Registry certificate date is incomplete");
  return { ...publicCertificate(doc, id), $createdAt: createdAt };
}

export async function getReportForPage(id: string) {
  const doc = await getDocument("report", id);
  if (!doc || !hasReportSide(doc.grading_data_front) || !hasReportSide(doc.grading_data_back)) return null;
  return {
    ssint_id: id,
    grading_data_front: doc.grading_data_front,
    grading_data_back: doc.grading_data_back,
    frontImageUrl: image(doc.frontImageUrl),
    backImageUrl: image(doc.backImageUrl),
  };
}

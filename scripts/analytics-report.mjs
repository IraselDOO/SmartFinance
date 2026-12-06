#!/usr/bin/env node

import { createSign } from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const WORKSPACE_ROOT = path.resolve(__dirname, "..");

const DEFAULT_GA4_PROPERTY_ID = "497364929";
const PROPERTY_TIMEZONE = "Europe/Podgorica";
const GA4_SCOPE = "https://www.googleapis.com/auth/analytics.readonly";
const GSC_SCOPE = "https://www.googleapis.com/auth/webmasters.readonly";
const DEFAULT_TOKEN_URI = "https://oauth2.googleapis.com/token";
const TELEGRAM_MAX_LENGTH = 4096;

/** Parse .env file content into key/value pairs, handling CRLF and quotes. */
export function parseEnvContent(content) {
  const result = {};
  const lines = content.split(/\r?\n/);
  for (const rawLine of lines) {
    const trimmed = rawLine.trim();
    if (!trimmed || trimmed.startsWith("#")) {
      continue;
    }
    const line = trimmed.startsWith("export ")
      ? trimmed.slice(7).trim()
      : trimmed;
    const eqIndex = line.indexOf("=");
    if (eqIndex <= 0) {
      continue;
    }
    const key = line.slice(0, eqIndex).trim();
    if (!/^[A-Za-z_][A-Za-z0-9_]*$/.test(key)) {
      continue;
    }
    let value = line.slice(eqIndex + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"') && value.length >= 2) ||
      (value.startsWith("'") && value.endsWith("'") && value.length >= 2)
    ) {
      const quote = value[0];
      value = value.slice(1, -1);
      if (quote === '"') {
        value = value.replace(/\\n/g, "\n").replace(/\\r/g, "\r");
      }
    }
    result[key] = value;
  }
  return result;
}

/** Load .env and .env.local from rootDir without overwriting pre-existing process.env keys. */
export function loadEnvFiles(rootDir = WORKSPACE_ROOT) {
  const initialKeys = new Set(Object.keys(process.env));
  for (const filename of [".env", ".env.local"]) {
    const filePath = path.join(rootDir, filename);
    if (!fs.existsSync(filePath)) {
      continue;
    }
    const parsed = parseEnvContent(fs.readFileSync(filePath, "utf8"));
    for (const [key, value] of Object.entries(parsed)) {
      if (!initialKeys.has(key)) {
        process.env[key] = value;
      }
    }
  }
}

/** Expand leading ~ in a file path and resolve relative paths against rootDir. */
export function resolveCredentialsPath(rawPath, rootDir = WORKSPACE_ROOT) {
  const trimmed = String(rawPath || "").trim();
  if (!trimmed) {
    return "";
  }
  if (trimmed === "~") {
    return os.homedir();
  }
  if (trimmed.startsWith("~/") || trimmed.startsWith("~\\")) {
    return path.join(os.homedir(), trimmed.slice(2));
  }
  return path.isAbsolute(trimmed) ? trimmed : path.resolve(rootDir, trimmed);
}

/** Validate YYYY-MM-DD calendar date format and real calendar validity. */
export function isValidIsoDate(dateStr) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
    return false;
  }
  const [y, m, d] = dateStr.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return (
    dt.getUTCFullYear() === y &&
    dt.getUTCMonth() === m - 1 &&
    dt.getUTCDate() === d
  );
}

/** Format a UTC Date as YYYY-MM-DD. */
function formatUtcDate(date) {
  const y = date.getUTCFullYear();
  const m = String(date.getUTCMonth() + 1).padStart(2, "0");
  const d = String(date.getUTCDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

/** Get today's YYYY-MM-DD date in the target timezone. */
export function getTodayInTimezone(timeZone = PROPERTY_TIMEZONE, now = new Date()) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(now);
  const map = Object.fromEntries(parts.map((p) => [p.type, p.value]));
  return `${map.year}-${map.month}-${map.day}`;
}

/** Compute inclusive startDate/endDate from either --from/--to or --days ending yesterday. */
export function computeDateRange(options = {}, now = new Date()) {
  const { days = 7, from, to, timeZone = PROPERTY_TIMEZONE } = options;

  if (from !== undefined || to !== undefined) {
    if (!from || !to) {
      throw new Error("Укажите оба параметра: --from YYYY-MM-DD и --to YYYY-MM-DD.");
    }
    if (!isValidIsoDate(from) || !isValidIsoDate(to)) {
      throw new Error("Неверный формат даты. Используйте YYYY-MM-DD.");
    }
    if (from > to) {
      throw new Error(`Дата начала (${from}) не может быть позже даты окончания (${to}).`);
    }
    const fromUtc = Date.parse(`${from}T00:00:00Z`);
    const toUtc = Date.parse(`${to}T00:00:00Z`);
    const dayCount = Math.round((toUtc - fromUtc) / 86400000) + 1;
    return { startDate: from, endDate: to, days: dayCount };
  }

  if (!Number.isInteger(days) || days < 1) {
    throw new Error("Параметр --days должен быть целым положительным числом.");
  }

  const todayStr = getTodayInTimezone(timeZone, now);
  const [y, m, d] = todayStr.split("-").map(Number);
  const endUtc = new Date(Date.UTC(y, m - 1, d - 1));
  const startUtc = new Date(Date.UTC(y, m - 1, d - days));
  return {
    startDate: formatUtcDate(startUtc),
    endDate: formatUtcDate(endUtc),
    days,
  };
}

/** Parse CLI arguments. */
export function parseArgs(argv) {
  const args = {
    days: 7,
    from: undefined,
    to: undefined,
    json: false,
    noRealtime: false,
    noGsc: false,
    telegram: false,
    check: false,
    help: false,
  };

  for (let i = 0; i < argv.length; i += 1) {
    const token = argv[i];
    if (token === "--help" || token === "-h") {
      args.help = true;
    } else if (token === "--json") {
      args.json = true;
    } else if (token === "--no-realtime") {
      args.noRealtime = true;
    } else if (token === "--no-gsc") {
      args.noGsc = true;
    } else if (token === "--telegram") {
      args.telegram = true;
    } else if (token === "--check") {
      args.check = true;
    } else if (token === "--days") {
      const val = argv[++i];
      if (!val || !/^\d+$/.test(val)) {
        throw new Error("Параметр --days требует целое положительное число, например: --days 28");
      }
      args.days = Number.parseInt(val, 10);
    } else if (token.startsWith("--days=")) {
      const val = token.slice(7);
      if (!/^\d+$/.test(val)) {
        throw new Error("Параметр --days требует целое положительное число.");
      }
      args.days = Number.parseInt(val, 10);
    } else if (token === "--from") {
      args.from = argv[++i];
      if (!args.from) {
        throw new Error("Параметр --from требует дату в формате YYYY-MM-DD.");
      }
    } else if (token.startsWith("--from=")) {
      args.from = token.slice(7);
    } else if (token === "--to") {
      args.to = argv[++i];
      if (!args.to) {
        throw new Error("Параметр --to требует дату в формате YYYY-MM-DD.");
      }
    } else if (token.startsWith("--to=")) {
      args.to = token.slice(5);
    } else {
      throw new Error(`Неизвестный параметр: ${token}. Используйте --help для справки.`);
    }
  }

  return args;
}

function base64UrlEncode(input) {
  const buf = Buffer.isBuffer(input) ? input : Buffer.from(input, "utf8");
  return buf
    .toString("base64")
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/g, "");
}

/** Sign an RS256 Google OAuth2 Service Account JWT assertion. */
export function createSignedJwt(creds, scopes, nowSeconds = Math.floor(Date.now() / 1000)) {
  const header = { alg: "RS256", typ: "JWT" };
  const payload = {
    iss: creds.client_email,
    scope: scopes.join(" "),
    aud: creds.token_uri || DEFAULT_TOKEN_URI,
    iat: nowSeconds,
    exp: nowSeconds + 3600,
  };
  const signingInput = `${base64UrlEncode(JSON.stringify(header))}.${base64UrlEncode(
    JSON.stringify(payload)
  )}`;
  const signer = createSign("RSA-SHA256");
  signer.update(signingInput);
  signer.end();
  const signature = signer.sign(creds.private_key);
  return `${signingInput}.${base64UrlEncode(signature)}`;
}

/** Validate GA4 Property ID and Service Account JSON file without printing secrets. */
export function validateCredentialsFile(env = process.env, rootDir = WORKSPACE_ROOT) {
  const rawPropertyId = env.GA4_PROPERTY_ID?.trim();
  const propertyId = rawPropertyId || DEFAULT_GA4_PROPERTY_ID;
  const propertySource = rawPropertyId ? "env" : "default";
  const rawCredPath = env.GOOGLE_APPLICATION_CREDENTIALS?.trim() || "";
  const resolvedCredPath = resolveCredentialsPath(rawCredPath, rootDir);
  const gscSiteUrl = env.GSC_SITE_URL?.trim() || "";

  const errors = [];
  if (!/^\d+$/.test(propertyId)) {
    errors.push(`GA4_PROPERTY_ID должен содержать только цифры (получено: "${propertyId}").`);
  }

  let clientEmail = "";
  let projectId = "";
  let tokenUri = DEFAULT_TOKEN_URI;
  let creds = null;

  if (!rawCredPath) {
    errors.push("Не задана переменная GOOGLE_APPLICATION_CREDENTIALS (путь к JSON-ключу сервисного аккаунта).");
  } else if (!fs.existsSync(resolvedCredPath)) {
    errors.push(`Файл ключа не найден по пути: ${resolvedCredPath}`);
  } else {
    try {
      const parsed = JSON.parse(fs.readFileSync(resolvedCredPath, "utf8"));
      if (parsed.type && parsed.type !== "service_account") {
        errors.push(`Ожидается ключ типа "service_account", получен: "${parsed.type}".`);
      }
      if (!parsed.client_email || typeof parsed.client_email !== "string") {
        errors.push("В JSON-ключе отсутствует поле client_email.");
      } else {
        clientEmail = parsed.client_email;
      }
      if (
        !parsed.private_key ||
        typeof parsed.private_key !== "string" ||
        !parsed.private_key.includes("BEGIN")
      ) {
        errors.push("В JSON-ключе отсутствует корректный private_key.");
      }
      projectId = parsed.project_id || "";
      tokenUri = parsed.token_uri || DEFAULT_TOKEN_URI;
      if (errors.length === 0) {
        creds = parsed;
      }
    } catch (err) {
      errors.push(`Не удалось разобрать JSON-ключ (${resolvedCredPath}): ${err.message}`);
    }
  }

  return {
    ok: errors.length === 0,
    propertyId,
    propertySource,
    resolvedCredPath,
    gscSiteUrl,
    clientEmail,
    projectId,
    tokenUri,
    creds,
    errors,
  };
}

/** Exchange signed JWT for a short-lived Google OAuth2 access token. */
async function getAccessToken(creds, scopes) {
  const tokenUri = creds.token_uri || DEFAULT_TOKEN_URI;
  const assertion = createSignedJwt(creds, scopes);
  const body = new URLSearchParams({
    grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
    assertion,
  });

  const response = await fetch(tokenUri, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: body.toString(),
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok || !data.access_token) {
    const desc = data.error_description || data.error || `HTTP ${response.status}`;
    throw new Error(`Ошибка авторизации Google OAuth2: ${desc}`);
  }
  return data.access_token;
}

async function runGa4Report(propertyId, accessToken, payload) {
  const url = `https://analyticsdata.googleapis.com/v1beta/properties/${propertyId}:runReport`;
  const response = await fetch(url, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const message = data?.error?.message || `HTTP ${response.status}`;
    throw new Error(`GA4 Data API ошибка (${response.status}): ${message}`);
  }
  return data;
}

async function runGa4Realtime(propertyId, accessToken, payload) {
  const url = `https://analyticsdata.googleapis.com/v1beta/properties/${propertyId}:runRealtimeReport`;
  const response = await fetch(url, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const message = data?.error?.message || `HTTP ${response.status}`;
    throw new Error(`GA4 Realtime API ошибка (${response.status}): ${message}`);
  }
  return data;
}

async function queryGsc(siteUrl, accessToken, body) {
  const encodedSite = encodeURIComponent(siteUrl);
  const url = `https://www.googleapis.com/webmasters/v3/sites/${encodedSite}/searchAnalytics/query`;
  const response = await fetch(url, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const message = data?.error?.message || `HTTP ${response.status}`;
    throw new Error(`Search Console API (${response.status}): ${message}`);
  }
  return data;
}

function numVal(metricValues, idx) {
  const raw = metricValues?.[idx]?.value;
  if (raw === undefined || raw === null || raw === "") {
    return 0;
  }
  const n = Number(raw);
  return Number.isFinite(n) ? n : 0;
}

function intVal(metricValues, idx) {
  return Math.round(numVal(metricValues, idx));
}

function dimVal(dimensionValues, idx) {
  return dimensionValues?.[idx]?.value ?? "(not set)";
}

/** Collect all GA4 + optional Realtime and Search Console reports. */
async function collectAnalyticsData({ propertyId, gscSiteUrl, creds, range, includeRealtime, includeGsc }) {
  const scopes = [GA4_SCOPE];
  const gscEnabled = Boolean(includeGsc && gscSiteUrl);
  if (gscEnabled) {
    scopes.push(GSC_SCOPE);
  }

  const accessToken = await getAccessToken(creds, scopes);
  const dateRanges = [{ startDate: range.startDate, endDate: range.endDate }];

  const [
    summaryRaw,
    channelsRaw,
    sourceMediumRaw,
    pagesRaw,
    eventsRaw,
    countriesRaw,
    devicesRaw,
    realtimeTotalsResult,
    realtimePagesResult,
    gscQueriesResult,
    gscPagesResult,
  ] = await Promise.all([
    runGa4Report(propertyId, accessToken, {
      dateRanges,
      metrics: [
        { name: "activeUsers" },
        { name: "newUsers" },
        { name: "sessions" },
        { name: "engagedSessions" },
        { name: "engagementRate" },
        { name: "userEngagementDuration" },
        { name: "screenPageViews" },
        { name: "eventCount" },
        { name: "keyEvents" },
      ],
    }),
    runGa4Report(propertyId, accessToken, {
      dateRanges,
      dimensions: [{ name: "sessionDefaultChannelGroup" }],
      metrics: [
        { name: "sessions" },
        { name: "engagedSessions" },
        { name: "engagementRate" },
        { name: "activeUsers" },
        { name: "keyEvents" },
      ],
      orderBys: [{ metric: { metricName: "sessions" }, desc: true }],
      limit: 10,
    }),
    runGa4Report(propertyId, accessToken, {
      dateRanges,
      dimensions: [{ name: "sessionSourceMedium" }],
      metrics: [
        { name: "sessions" },
        { name: "engagedSessions" },
        { name: "activeUsers" },
        { name: "keyEvents" },
      ],
      orderBys: [{ metric: { metricName: "sessions" }, desc: true }],
      limit: 10,
    }),
    runGa4Report(propertyId, accessToken, {
      dateRanges,
      dimensions: [{ name: "hostName" }, { name: "pagePath" }],
      metrics: [
        { name: "screenPageViews" },
        { name: "activeUsers" },
        { name: "engagedSessions" },
        { name: "bounceRate" },
      ],
      orderBys: [{ metric: { metricName: "screenPageViews" }, desc: true }],
      limit: 15,
    }),
    runGa4Report(propertyId, accessToken, {
      dateRanges,
      dimensions: [{ name: "eventName" }],
      metrics: [{ name: "eventCount" }, { name: "totalUsers" }],
      orderBys: [{ metric: { metricName: "eventCount" }, desc: true }],
      limit: 20,
    }),
    runGa4Report(propertyId, accessToken, {
      dateRanges,
      dimensions: [{ name: "country" }],
      metrics: [{ name: "activeUsers" }, { name: "sessions" }],
      orderBys: [{ metric: { metricName: "activeUsers" }, desc: true }],
      limit: 10,
    }),
    runGa4Report(propertyId, accessToken, {
      dateRanges,
      dimensions: [{ name: "deviceCategory" }],
      metrics: [{ name: "activeUsers" }, { name: "sessions" }],
      orderBys: [{ metric: { metricName: "activeUsers" }, desc: true }],
      limit: 5,
    }),
    includeRealtime
      ? runGa4Realtime(propertyId, accessToken, {
          metrics: [{ name: "activeUsers" }, { name: "screenPageViews" }],
        }).then(
          (data) => ({ ok: true, data }),
          (err) => ({ ok: false, reason: err.message })
        )
      : Promise.resolve(null),
    includeRealtime
      ? runGa4Realtime(propertyId, accessToken, {
          dimensions: [{ name: "unifiedScreenName" }],
          metrics: [{ name: "activeUsers" }, { name: "screenPageViews" }],
          orderBys: [{ metric: { metricName: "screenPageViews" }, desc: true }],
          limit: 5,
        }).then(
          (data) => ({ ok: true, data }),
          (err) => ({ ok: false, reason: err.message })
        )
      : Promise.resolve(null),
    gscEnabled
      ? queryGsc(gscSiteUrl, accessToken, {
          startDate: range.startDate,
          endDate: range.endDate,
          dimensions: ["query"],
          rowLimit: 10,
        }).then(
          (data) => ({ ok: true, data }),
          (err) => ({ ok: false, reason: err.message })
        )
      : Promise.resolve(null),
    gscEnabled
      ? queryGsc(gscSiteUrl, accessToken, {
          startDate: range.startDate,
          endDate: range.endDate,
          dimensions: ["page"],
          rowLimit: 10,
        }).then(
          (data) => ({ ok: true, data }),
          (err) => ({ ok: false, reason: err.message })
        )
      : Promise.resolve(null),
  ]);

  const sumMetrics = summaryRaw.rows?.[0]?.metricValues || summaryRaw.totals?.[0]?.metricValues || [];
  const activeUsers = intVal(sumMetrics, 0);
  const newUsers = intVal(sumMetrics, 1);
  const sessions = intVal(sumMetrics, 2);
  const engagedSessions = intVal(sumMetrics, 3);
  const engagementRate = numVal(sumMetrics, 4);
  const userEngagementDuration = numVal(sumMetrics, 5);
  const screenPageViews = intVal(sumMetrics, 6);
  const eventCount = intVal(sumMetrics, 7);
  const keyEvents = intVal(sumMetrics, 8);

  const summary = {
    activeUsers,
    newUsers,
    sessions,
    engagedSessions,
    engagementRate,
    userEngagementDurationSec: Math.round(userEngagementDuration),
    avgEngagementPerUserSec: activeUsers > 0 ? Math.round(userEngagementDuration / activeUsers) : 0,
    avgEngagementPerSessionSec: sessions > 0 ? Math.round(userEngagementDuration / sessions) : 0,
    screenPageViews,
    eventCount,
    keyEvents,
  };

  const channels = (channelsRaw.rows || []).map((row) => ({
    channel: dimVal(row.dimensionValues, 0),
    sessions: intVal(row.metricValues, 0),
    engagedSessions: intVal(row.metricValues, 1),
    engagementRate: numVal(row.metricValues, 2),
    activeUsers: intVal(row.metricValues, 3),
    keyEvents: intVal(row.metricValues, 4),
  }));

  const sourceMedium = (sourceMediumRaw.rows || []).map((row) => ({
    sourceMedium: dimVal(row.dimensionValues, 0),
    sessions: intVal(row.metricValues, 0),
    engagedSessions: intVal(row.metricValues, 1),
    activeUsers: intVal(row.metricValues, 2),
    keyEvents: intVal(row.metricValues, 3),
  }));

  const pages = (pagesRaw.rows || []).map((row) => ({
    hostName: dimVal(row.dimensionValues, 0),
    pagePath: dimVal(row.dimensionValues, 1),
    views: intVal(row.metricValues, 0),
    activeUsers: intVal(row.metricValues, 1),
    engagedSessions: intVal(row.metricValues, 2),
    bounceRate: numVal(row.metricValues, 3),
  }));

  const events = (eventsRaw.rows || []).map((row) => ({
    eventName: dimVal(row.dimensionValues, 0),
    eventCount: intVal(row.metricValues, 0),
    totalUsers: intVal(row.metricValues, 1),
  }));

  const findEventCount = (name) =>
    events.find((item) => item.eventName === name)?.eventCount ?? 0;

  const keyConversions = {
    generate_lead: findEventCount("generate_lead"),
    contact_click: findEventCount("contact_click"),
  };

  const countries = (countriesRaw.rows || []).map((row) => ({
    country: dimVal(row.dimensionValues, 0),
    activeUsers: intVal(row.metricValues, 0),
    sessions: intVal(row.metricValues, 1),
  }));

  const devices = (devicesRaw.rows || []).map((row) => ({
    device: dimVal(row.dimensionValues, 0),
    activeUsers: intVal(row.metricValues, 0),
    sessions: intVal(row.metricValues, 1),
  }));

  let realtime = { enabled: includeRealtime, available: false };
  if (includeRealtime) {
    if (realtimeTotalsResult?.ok) {
      const rtMetrics = realtimeTotalsResult.data.rows?.[0]?.metricValues || [];
      realtime = {
        enabled: true,
        available: true,
        activeUsers: intVal(rtMetrics, 0),
        screenPageViews: intVal(rtMetrics, 1),
        topPages: realtimePagesResult?.ok
          ? (realtimePagesResult.data.rows || []).map((row) => ({
              screen: dimVal(row.dimensionValues, 0),
              activeUsers: intVal(row.metricValues, 0),
              screenPageViews: intVal(row.metricValues, 1),
            }))
          : [],
      };
    } else {
      realtime = {
        enabled: true,
        available: false,
        reason: realtimeTotalsResult?.reason || "Не удалось получить Realtime-отчёт",
      };
    }
  }

  let gsc = { enabled: gscEnabled, available: false };
  if (gscEnabled) {
    if (gscQueriesResult?.ok && gscPagesResult?.ok) {
      gsc = {
        enabled: true,
        available: true,
        siteUrl: gscSiteUrl,
        topQueries: (gscQueriesResult.data.rows || []).map((row) => ({
          query: row.keys?.[0] ?? "",
          clicks: Math.round(row.clicks || 0),
          impressions: Math.round(row.impressions || 0),
          ctr: row.ctr || 0,
          position: Number((row.position || 0).toFixed(1)),
        })),
        topPages: (gscPagesResult.data.rows || []).map((row) => ({
          page: row.keys?.[0] ?? "",
          clicks: Math.round(row.clicks || 0),
          impressions: Math.round(row.impressions || 0),
          ctr: row.ctr || 0,
          position: Number((row.position || 0).toFixed(1)),
        })),
      };
    } else {
      gsc = {
        enabled: true,
        available: false,
        siteUrl: gscSiteUrl,
        reason:
          gscQueriesResult?.reason ||
          gscPagesResult?.reason ||
          "Search Console недоступен",
      };
    }
  }

  return {
    generatedAt: new Date().toISOString(),
    propertyId,
    timeZone: summaryRaw.metadata?.timeZone || PROPERTY_TIMEZONE,
    currencyCode: summaryRaw.metadata?.currencyCode || "EUR",
    period: range,
    summary,
    keyConversions,
    channels,
    sourceMedium,
    pages,
    events,
    countries,
    devices,
    realtime,
    gsc,
  };
}

function formatPct(rate) {
  return `${(rate * 100).toFixed(1)}%`;
}

function formatSec(sec) {
  if (sec < 60) {
    return `${sec} сек.`;
  }
  const mins = Math.floor(sec / 60);
  const rem = sec % 60;
  return `${mins} м ${rem} с`;
}

function formatTable(headers, rows, rightAlignCols = new Set()) {
  if (rows.length === 0) {
    return "  (нет данных за период)";
  }
  const widths = headers.map((h, i) =>
    Math.max(h.length, ...rows.map((r) => String(r[i] ?? "").length))
  );
  const renderRow = (cells) =>
    "  " +
    cells
      .map((cell, i) => {
        const text = String(cell ?? "");
        return rightAlignCols.has(i)
          ? text.padStart(widths[i], " ")
          : text.padEnd(widths[i], " ");
      })
      .join(" | ");
  const separator = "  " + widths.map((w) => "-".repeat(w)).join("-+-");
  return [renderRow(headers), separator, ...rows.map(renderRow)].join("\n");
}

/** Format human-readable Russian terminal report. */
export function formatConsoleReport(report) {
  const { period, summary, keyConversions } = report;
  const lines = [];
  lines.push(`=== SmartFinance — Google Analytics 4 (Property ${report.propertyId}) ===`);
  lines.push(`Период: ${period.startDate} .. ${period.endDate} (${period.days} дн., ${report.timeZone})`);
  lines.push("");

  if (report.realtime.enabled) {
    if (report.realtime.available) {
      lines.push(
        `Реальное время (30 мин): ${report.realtime.activeUsers} акт. польз., ${report.realtime.screenPageViews} просм.`
      );
    } else {
      lines.push(`Реальное время: недоступно (${report.realtime.reason})`);
    }
    lines.push("");
  }

  lines.push("Сводка:");
  lines.push(
    formatTable(
      ["Метрика", "Значение"],
      [
        ["Активные пользователи", summary.activeUsers],
        ["Новые пользователи", summary.newUsers],
        ["Сеансы", summary.sessions],
        ["Сеансы с взаимодействием", `${summary.engagedSessions} (${formatPct(summary.engagementRate)})`],
        ["Ср. время (польз. / сеанс)", `${formatSec(summary.avgEngagementPerUserSec)} / ${formatSec(summary.avgEngagementPerSessionSec)}`],
        ["Просмотры страниц", summary.screenPageViews],
        ["Всего событий", summary.eventCount],
        ["Ключевые события (GA4)", summary.keyEvents],
        ["Заявки (generate_lead)", keyConversions.generate_lead],
        ["Клики по контактам (contact_click)", keyConversions.contact_click],
      ],
      new Set([1])
    )
  );
  lines.push("");

  lines.push("Каналы трафика (Default Channel Group):");
  lines.push(
    formatTable(
      ["Канал", "Сеансы", "Вовлеч.", "Доля вовл.", "Польз.", "Ключ. соб."],
      report.channels.map((c) => [
        c.channel,
        c.sessions,
        c.engagedSessions,
        formatPct(c.engagementRate),
        c.activeUsers,
        c.keyEvents,
      ]),
      new Set([1, 2, 3, 4, 5])
    )
  );
  lines.push("");

  lines.push("Источник / Канал (Source / Medium):");
  lines.push(
    formatTable(
      ["Источник / канал", "Сеансы", "Вовлеч.", "Польз.", "Ключ. соб."],
      report.sourceMedium.map((s) => [
        s.sourceMedium,
        s.sessions,
        s.engagedSessions,
        s.activeUsers,
        s.keyEvents,
      ]),
      new Set([1, 2, 3, 4])
    )
  );
  lines.push("");

  lines.push("Популярные страницы (хост + путь):");
  lines.push(
    formatTable(
      ["Страница", "Просм.", "Польз.", "Вовлеч.", "Отказы"],
      report.pages.map((p) => [
        `${p.hostName}${p.pagePath}`,
        p.views,
        p.activeUsers,
        p.engagedSessions,
        formatPct(p.bounceRate),
      ]),
      new Set([1, 2, 3, 4])
    )
  );
  lines.push("");

  lines.push("События:");
  lines.push(
    formatTable(
      ["Событие", "Кол-во", "Пользователи"],
      report.events.map((e) => [e.eventName, e.eventCount, e.totalUsers]),
      new Set([1, 2])
    )
  );
  lines.push("");

  lines.push("Страны / Устройства:");
  lines.push(
    formatTable(
      ["Страна", "Польз.", "Сеансы"],
      report.countries.map((c) => [c.country, c.activeUsers, c.sessions]),
      new Set([1, 2])
    )
  );
  lines.push("");
  lines.push(
    formatTable(
      ["Устройство", "Польз.", "Сеансы"],
      report.devices.map((d) => [d.device, d.activeUsers, d.sessions]),
      new Set([1, 2])
    )
  );

  if (report.gsc.enabled) {
    lines.push("");
    if (report.gsc.available) {
      lines.push(`Google Search Console (${report.gsc.siteUrl}):`);
      lines.push(
        formatTable(
          ["Запрос", "Клики", "Показы", "CTR", "Позиция"],
          report.gsc.topQueries.map((q) => [
            q.query,
            q.clicks,
            q.impressions,
            formatPct(q.ctr),
            q.position,
          ]),
          new Set([1, 2, 3, 4])
        )
      );
    } else {
      lines.push(`Google Search Console (${report.gsc.siteUrl}): недоступно (${report.gsc.reason})`);
    }
  }

  return lines.join("\n");
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

/** Format concise HTML digest for Telegram (<= 4096 chars). */
export function formatTelegramHtml(report) {
  const { period, summary, keyConversions } = report;
  const topChannels = report.channels
    .slice(0, 5)
    .map((c) => `• ${escapeHtml(c.channel)}: ${c.sessions} сеанс. (${formatPct(c.engagementRate)} вовл.)`)
    .join("\n");
  const topPages = report.pages
    .slice(0, 5)
    .map((p) => `• ${escapeHtml(`${p.hostName}${p.pagePath}`)}: ${p.views} просм.`)
    .join("\n");
  const topCountries = report.countries
    .slice(0, 5)
    .map((c) => `${escapeHtml(c.country)} (${c.activeUsers})`)
    .join(", ");

  const parts = [
    `📊 <b>Аналитика Smart Finance (GA4)</b>`,
    `📅 <b>Период:</b> ${escapeHtml(period.startDate)} – ${escapeHtml(period.endDate)} (${period.days} дн.)`,
    ``,
    `👥 <b>Пользователи:</b> ${summary.activeUsers} (новых: ${summary.newUsers})`,
    `🧭 <b>Сеансы:</b> ${summary.sessions} (вовл.: ${summary.engagedSessions}, ${formatPct(summary.engagementRate)})`,
    `📄 <b>Просмотры:</b> ${summary.screenPageViews} | ⏱ <b>Ср. время:</b> ${escapeHtml(formatSec(summary.avgEngagementPerSessionSec))}`,
    `🎯 <b>Заявки (generate_lead):</b> ${keyConversions.generate_lead} | 📞 <b>Контакты (contact_click):</b> ${keyConversions.contact_click}`,
  ];

  if (topChannels) {
    parts.push("", `<b>Каналы:</b>`, topChannels);
  }
  if (topPages) {
    parts.push("", `<b>Топ страниц:</b>`, topPages);
  }
  if (topCountries) {
    parts.push("", `🌍 <b>Страны:</b> ${topCountries}`);
  }
  if (report.gsc.enabled && report.gsc.available && report.gsc.topQueries.length > 0) {
    const topQueries = report.gsc.topQueries
      .slice(0, 5)
      .map((q) => `• ${escapeHtml(q.query)}: ${q.clicks} кл. / ${q.impressions} пок. (поз. ${q.position})`)
      .join("\n");
    parts.push("", `🔎 <b>Поиск (GSC):</b>`, topQueries);
  }

  let message = parts.join("\n");
  if (message.length > TELEGRAM_MAX_LENGTH) {
    message = `${message.slice(0, TELEGRAM_MAX_LENGTH - 4)}...`;
  }
  return message;
}

async function sendTelegramDigest(report, env = process.env) {
  const token = env.TELEGRAM_BOT_TOKEN?.trim();
  const chatId = env.TELEGRAM_CHAT_ID?.trim();
  if (!token || !chatId) {
    throw new Error(
      "Для отправки в Telegram задайте TELEGRAM_BOT_TOKEN и TELEGRAM_CHAT_ID в .env.local или окружении."
    );
  }
  const text = formatTelegramHtml(report);
  const response = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      chat_id: chatId,
      text,
      parse_mode: "HTML",
      disable_web_page_preview: true,
    }),
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok || !data.ok) {
    const reason = data.description || `HTTP ${response.status}`;
    throw new Error(`Ошибка отправки в Telegram: ${reason}`);
  }
}

function printHelp() {
  console.log(`Использование: node scripts/analytics-report.mjs [опции]

Сбор агрегированной статистики Google Analytics 4 (и опционально Google Search Console) без входа в веб-интерфейс.

Опции:
  --days <N>            Количество полных дней до вчерашнего дня включительно (по умолчанию: 7)
  --from YYYY-MM-DD     Начало периода (вместе с --to)
  --to YYYY-MM-DD       Конец периода (вместе с --from)
  --json                Вывести результат в формате JSON
  --no-realtime         Не запрашивать блок в реальном времени (последние 30 минут)
  --no-gsc              Не запрашивать данные Google Search Console
  --telegram            Отправить краткую сводку в Telegram (TELEGRAM_BOT_TOKEN + TELEGRAM_CHAT_ID)
  --check               Проверить конфигурацию, GA4_PROPERTY_ID и JSON-ключ без запросов к API
  -h, --help            Показать эту справку

Переменные окружения (.env / .env.local):
  GA4_PROPERTY_ID               ID ресурса GA4 (по умолчанию: 497364929)
  GOOGLE_APPLICATION_CREDENTIALS Путь к JSON-ключу сервисного аккаунта Google
  GSC_SITE_URL                  URL ресурса в Search Console (например: https://s-fin.me/)`);
}

function printCheckResult(check) {
  console.log("Проверка конфигурации аналитики SmartFinance:");
  console.log(`- GA4_PROPERTY_ID: ${check.propertyId} (${check.propertySource === "env" ? "из окружения" : "по умолчанию"})`);
  console.log(
    `- GOOGLE_APPLICATION_CREDENTIALS: ${check.resolvedCredPath || "не задана"}`
  );
  if (check.clientEmail) {
    console.log(`- Service Account (добавить в GA4 как Читатель / Viewer): ${check.clientEmail}`);
  }
  if (check.projectId) {
    console.log(`- Google Cloud Project ID: ${check.projectId}`);
  }
  console.log(`- GSC_SITE_URL: ${check.gscSiteUrl || "не задана (GSC пропущен)"}`);
  console.log(`- Telegram: ${process.env.TELEGRAM_BOT_TOKEN && process.env.TELEGRAM_CHAT_ID ? "настроен" : "не настроен"}`);

  if (!check.ok) {
    console.error("\nНайдены проблемы:");
    for (const err of check.errors) {
      console.error(`  • ${err}`);
    }
    console.error(
      "\nПодсказка: скачайте JSON-ключ Service Account из Google Cloud, сохраните вне Git и укажите путь в GOOGLE_APPLICATION_CREDENTIALS в .env.local."
    );
    return false;
  }

  console.log("\nКонфигурация корректна. Можно запускать `npm run analytics`.");
  return true;
}

export async function main(argv = process.argv.slice(2)) {
  loadEnvFiles(WORKSPACE_ROOT);
  const args = parseArgs(argv);

  if (args.help) {
    printHelp();
    return 0;
  }

  const check = validateCredentialsFile(process.env, WORKSPACE_ROOT);
  if (args.check) {
    const ok = printCheckResult(check);
    return ok ? 0 : 1;
  }

  if (!check.ok) {
    printCheckResult(check);
    return 1;
  }

  const range = computeDateRange({
    days: args.days,
    from: args.from,
    to: args.to,
    timeZone: PROPERTY_TIMEZONE,
  });

  const report = await collectAnalyticsData({
    propertyId: check.propertyId,
    gscSiteUrl: check.gscSiteUrl,
    creds: check.creds,
    range,
    includeRealtime: !args.noRealtime,
    includeGsc: !args.noGsc,
  });

  if (args.telegram) {
    await sendTelegramDigest(report, process.env);
  }

  if (args.json) {
    console.log(JSON.stringify(report, null, 2));
  } else {
    console.log(formatConsoleReport(report));
    if (args.telegram) {
      console.log("\nСводка отправлена в Telegram.");
    }
  }

  return 0;
}

const isMainModule =
  Boolean(process.argv[1]) &&
  import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href;

if (isMainModule) {
  main()
    .then((code) => {
      process.exitCode = code;
    })
    .catch((err) => {
      console.error(`Ошибка: ${err.message}`);
      process.exitCode = 1;
    });
}

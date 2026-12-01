import crypto from 'crypto';
import * as webpush from 'web-push';
import { prisma } from '../lib/prisma.js';
import { env } from '../config/env.js';
import { BadRequestError } from '../utils/errors.js';

let configuredSignature = null;

/**
 * Resolves VAPID configuration from validated env (with process.env fallback for tests).
 */
export function getVapidConfig() {
  const publicKey = (process.env.VAPID_PUBLIC_KEY ?? env.VAPID_PUBLIC_KEY ?? '').trim();
  const privateKey = (process.env.VAPID_PRIVATE_KEY ?? env.VAPID_PRIVATE_KEY ?? '').trim();
  const rawSubject = (process.env.VAPID_SUBJECT ?? env.VAPID_SUBJECT ?? 'mailto:support@madrasanexa.lk').trim();
  const subject =
    rawSubject.startsWith('mailto:') || rawSubject.startsWith('https://')
      ? rawSubject
      : 'mailto:support@madrasanexa.lk';

  return { publicKey, privateKey, subject };
}

/**
 * Returns true if both VAPID public and private keys are configured.
 */
export function isWebPushConfigured() {
  const { publicKey, privateKey } = getVapidConfig();
  return Boolean(publicKey && privateKey);
}

/**
 * Ensures web-push has VAPID details applied for the current key pair.
 * @returns {boolean}
 */
function ensureVapidConfigured() {
  const { publicKey, privateKey, subject } = getVapidConfig();
  if (!publicKey || !privateKey) {
    return false;
  }

  const sig = `${subject}|${publicKey}|${privateKey.slice(0, 8)}`;
  if (configuredSignature !== sig) {
    webpush.setVapidDetails(subject, publicKey, privateKey);
    configuredSignature = sig;
  }
  return true;
}

/**
 * Computes deterministic SHA-256 hex digest of a push endpoint URL
 * for safe MySQL utf8mb4 composite unique indexing.
 *
 * @param {string} endpoint
 * @returns {string}
 */
export function hashPushEndpoint(endpoint) {
  return crypto.createHash('sha256').update(String(endpoint).trim()).digest('hex');
}

/**
 * Validates that a push endpoint URL uses HTTPS (allowing localhost HTTP only in dev/test).
 *
 * @param {string} endpoint
 */
function assertValidPushEndpointProtocol(endpoint) {
  let parsed;
  try {
    parsed = new URL(endpoint);
  } catch {
    throw new BadRequestError('Invalid push subscription endpoint URL.');
  }

  const isHttps = parsed.protocol === 'https:';
  const isDevLocalHttp =
    env.NODE_ENV !== 'production' &&
    parsed.protocol === 'http:' &&
    (parsed.hostname === 'localhost' || parsed.hostname === '127.0.0.1');

  if (!isHttps && !isDevLocalHttp) {
    throw new BadRequestError('Push subscription endpoint must use HTTPS.');
  }
}

/**
 * Formats minutes from midnight (0..1439) into 12-hour or 24-hour display string.
 *
 * @param {number} minutes
 * @param {string} [timeFormat='12_HOUR']
 * @returns {string}
 */
export function formatScheduleMinutes(minutes, timeFormat = '12_HOUR') {
  const clamped = Math.max(0, Math.min(1439, Math.floor(Number(minutes) || 0)));
  const h = Math.floor(clamped / 60);
  const m = clamped % 60;
  if (timeFormat === '24_HOUR') {
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
  }
  const period = h >= 12 ? 'PM' : 'AM';
  const displayH = h % 12 === 0 ? 12 : h % 12;
  return `${String(displayH).padStart(2, '0')}:${String(m).padStart(2, '0')} ${period}`;
}

/**
 * Returns VAPID public key metadata for authenticated teachers.
 */
export function getTeacherVapidPublicKey() {
  const { publicKey } = getVapidConfig();
  const configured = isWebPushConfigured();
  return {
    configured,
    publicKey: configured ? publicKey : null,
  };
}

/**
 * Returns Web Push subscription status strictly scoped to the authenticated teacher & tenant.
 */
export async function getTeacherPushStatus({ madrasaId, ustadhId, userId, endpoint }) {
  const configured = isWebPushConfigured();

  const activeDeviceCount = await prisma.teacherPushSubscription.count({
    where: {
      madrasaId,
      ustadhId,
      userId,
      isActive: true,
    },
  });

  let currentDeviceSubscribed = false;
  if (endpoint) {
    const endpointHash = hashPushEndpoint(endpoint);
    const existing = await prisma.teacherPushSubscription.findFirst({
      where: {
        madrasaId,
        ustadhId,
        userId,
        endpointHash,
        isActive: true,
      },
      select: { id: true },
    });
    currentDeviceSubscribed = Boolean(existing);
  }

  return {
    configured,
    subscribed: activeDeviceCount > 0,
    activeDeviceCount,
    currentDeviceSubscribed,
  };
}

/**
 * Subscribes (or reactivates/updates) a teacher's device for 15-minute prior lecture reminders.
 * Strictly scoped to verified (madrasaId, ustadhId, userId).
 */
export async function subscribeTeacherPush({
  madrasaId,
  ustadhId,
  userId,
  endpoint,
  keys,
  userAgent,
}) {
  assertValidPushEndpointProtocol(endpoint);

  const normalizedEndpoint = endpoint.trim();
  const endpointHash = hashPushEndpoint(normalizedEndpoint);
  const cleanUserAgent = userAgent ? String(userAgent).trim().slice(0, 512) : null;

  const record = await prisma.$transaction(async (tx) => {
    const saved = await tx.teacherPushSubscription.upsert({
      where: {
        madrasaId_ustadhId_endpointHash: {
          madrasaId,
          ustadhId,
          endpointHash,
        },
      },
      create: {
        madrasaId,
        ustadhId,
        userId,
        endpoint: normalizedEndpoint,
        endpointHash,
        p256dh: keys.p256dh.trim(),
        auth: keys.auth.trim(),
        userAgent: cleanUserAgent,
        isActive: true,
        lastUsedAt: new Date(),
      },
      update: {
        userId,
        endpoint: normalizedEndpoint,
        p256dh: keys.p256dh.trim(),
        auth: keys.auth.trim(),
        userAgent: cleanUserAgent,
        isActive: true,
        lastUsedAt: new Date(),
      },
      select: {
        id: true,
        isActive: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    // Strict shared-device isolation: bind this physical browser push endpoint exclusively
    // to the currently authenticated (madrasaId, ustadhId, userId) by deactivating any
    // stale active rows for the exact same endpoint belonging to another teacher/tenant.
    await tx.teacherPushSubscription.updateMany({
      where: {
        endpointHash,
        isActive: true,
        id: { not: saved.id },
      },
      data: {
        isActive: false,
      },
    });

    return saved;
  });

  const activeDeviceCount = await prisma.teacherPushSubscription.count({
    where: {
      madrasaId,
      ustadhId,
      userId,
      isActive: true,
    },
  });

  return {
    id: record.id,
    subscribed: true,
    currentDeviceSubscribed: true,
    activeDeviceCount,
  };
}

/**
 * Deactivates a teacher's push subscription for the specified browser endpoint.
 * Strictly scoped to verified (madrasaId, ustadhId, userId).
 */
export async function unsubscribeTeacherPush({ madrasaId, ustadhId, userId, endpoint }) {
  const endpointHash = hashPushEndpoint(endpoint);

  const result = await prisma.teacherPushSubscription.updateMany({
    where: {
      madrasaId,
      ustadhId,
      userId,
      endpointHash,
    },
    data: {
      isActive: false,
    },
  });

  const activeDeviceCount = await prisma.teacherPushSubscription.count({
    where: {
      madrasaId,
      ustadhId,
      userId,
      isActive: true,
    },
  });

  return {
    subscribed: activeDeviceCount > 0,
    currentDeviceSubscribed: false,
    deactivatedCount: result.count,
    activeDeviceCount,
  };
}

/**
 * Builds the standardized Web Push payload for a 15-minute prior lecture reminder.
 *
 * @param {object} params
 * @param {object} params.schedule - UstadhSchedule with subject, class, classroom relations
 * @param {string} params.reminderDate - Tenant local YYYY-MM-DD
 * @param {string} [params.timeFormat='12_HOUR']
 * @param {string} [params.madrasaName]
 */
export function buildLectureReminderPayload({
  schedule,
  reminderDate,
  timeFormat = '12_HOUR',
  madrasaName,
}) {
  const startTimeStr = formatScheduleMinutes(schedule.startMinutes, timeFormat);
  const subjectName = schedule.subject?.name || 'Scheduled Lecture';
  const className = schedule.class?.name || null;
  const roomLabel = schedule.classroom
    ? schedule.classroom.roomNumber
      ? `${schedule.classroom.name} (Room ${schedule.classroom.roomNumber})`
      : schedule.classroom.name
    : null;

  const details = [subjectName];
  if (className) details.push(className);
  if (roomLabel) details.push(roomLabel);

  const body = `${details.join(' • ')} starts at ${startTimeStr}`;

  return {
    title: 'Lecture starts in 15 minutes',
    body,
    icon: '/icons/icon-192x192.png',
    badge: '/icons/icon-192x192.png',
    tag: `lecture-reminder-${schedule.madrasaId}-${schedule.id}-${reminderDate}`,
    renotify: false,
    requireInteraction: true,
    url: '/timetable',
    data: {
      type: 'LECTURE_REMINDER_15M',
      scheduleId: schedule.id,
      reminderDate,
      startTime: startTimeStr,
      subject: subjectName,
      className,
      room: roomLabel,
      madrasaName: madrasaName || null,
      url: '/timetable',
    },
  };
}

/**
 * Sends a Web Push notification to a single TeacherPushSubscription.
 * Automatically deactivates expired/invalid endpoints (HTTP 404 or 410)
 * strictly scoped to (id, madrasaId, ustadhId).
 *
 * @param {object} subscription
 * @param {object} payload
 * @param {object} [options]
 * @param {typeof webpush} [options.webpushClient]
 * @returns {Promise<{ ok: boolean, expired?: boolean, statusCode?: number|null, error?: string }>}
 */
export async function sendPushToTeacherSubscription(
  subscription,
  payload,
  { webpushClient = webpush } = {}
) {
  if (webpushClient === webpush && !ensureVapidConfigured()) {
    return {
      ok: false,
      expired: false,
      statusCode: null,
      error: 'Web Push VAPID keys are not configured.',
    };
  }

  try {
    await webpushClient.sendNotification(
      {
        endpoint: subscription.endpoint,
        keys: {
          p256dh: subscription.p256dh,
          auth: subscription.auth,
        },
      },
      JSON.stringify(payload),
      {
        TTL: 900, // 15 minutes
        urgency: 'high',
      }
    );

    // Update lastUsedAt non-blockingly, strictly scoped to tenant & teacher
    await prisma.teacherPushSubscription
      .updateMany({
        where: {
          id: subscription.id,
          madrasaId: subscription.madrasaId,
          ustadhId: subscription.ustadhId,
        },
        data: {
          lastUsedAt: new Date(),
        },
      })
      .catch(() => {});

    return { ok: true };
  } catch (err) {
    const statusCode = err?.statusCode ?? null;
    const isExpired = statusCode === 404 || statusCode === 410;

    if (isExpired) {
      await prisma.teacherPushSubscription
        .updateMany({
          where: {
            id: subscription.id,
            madrasaId: subscription.madrasaId,
            ustadhId: subscription.ustadhId,
          },
          data: {
            isActive: false,
          },
        })
        .catch(() => {});
    }

    return {
      ok: false,
      expired: isExpired,
      statusCode,
      error: err?.message || 'Push delivery failed',
    };
  }
}

import cron from 'node-cron';
import { prisma } from '../lib/prisma.js';
import { DEFAULT_TIMEZONE, isValidTimezone } from '../utils/dateTime.js';
import {
  isWebPushConfigured,
  buildLectureReminderPayload,
  sendPushToTeacherSubscription,
} from '../services/teacher-push.service.js';

let cronTask = null;
let isRunning = false;

/**
 * Resolves the local calendar date, weekday enum, and current minutes from midnight
 * for a given IANA timezone.
 *
 * @param {string} [timezone='Asia/Colombo']
 * @param {Date} [referenceDate=new Date()]
 * @returns {{ timezone: string, localDateStr: string, localDateUtc: Date, weekday: string, currentMinutes: number }}
 */
export function getTenantLocalTimeContext(timezone = DEFAULT_TIMEZONE, referenceDate = new Date()) {
  const safeTz = isValidTimezone(timezone) ? timezone.trim() : DEFAULT_TIMEZONE;

  const formatter = new Intl.DateTimeFormat('en-US', {
    timeZone: safeTz,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    weekday: 'long',
    hour: 'numeric',
    minute: 'numeric',
    hour12: false,
  });

  const parts = Object.fromEntries(
    formatter.formatToParts(referenceDate).map((p) => [p.type, p.value])
  );

  const year = parts.year;
  const month = parts.month;
  const day = parts.day;
  const weekday = (parts.weekday || '').toUpperCase();
  const rawHour = parseInt(parts.hour, 10);
  const hours = rawHour === 24 ? 0 : rawHour;
  const minutes = parseInt(parts.minute, 10);

  const localDateStr = `${year}-${month}-${day}`;
  const localDateUtc = new Date(`${localDateStr}T00:00:00.000Z`);
  const currentMinutes = hours * 60 + minutes;

  return {
    timezone: safeTz,
    localDateStr,
    localDateUtc,
    weekday,
    currentMinutes,
  };
}

/**
 * Evaluates every ACTIVE madrasa in its configured timezone and dispatches
 * 15-minute prior Web Push lecture reminders to each teacher's active subscriptions.
 *
 * Matching window:
 *   currentMinutes in [startMinutes - 15, startMinutes - 14]
 *   (equivalently startMinutes in [currentMinutes + 14, currentMinutes + 15])
 *   so a 1-minute cron tick never misses a slot even with slight timer drift.
 *
 * Deduplication:
 *   Strictly atomic per (madrasaId, scheduleId, reminderDate) via LectureReminderLog unique index.
 *
 * Tenant & Teacher Isolation:
 *   Every query filters explicitly by madrasa.id and schedule.ustadhId, and verifies active status.
 *
 * @param {Date} [referenceDate=new Date()]
 * @param {object} [options]
 * @param {Function} [options.sendPushFn]
 * @returns {Promise<{ evaluatedTenants: number, matchedSchedules: number, sentSchedules: number, skippedDuplicate: number, skippedNoSub: number, failedDeliveries: number, expiredCleaned: number }>}
 */
export async function processUpcomingLectureReminders(
  referenceDate = new Date(),
  { sendPushFn = sendPushToTeacherSubscription } = {}
) {
  const summary = {
    evaluatedTenants: 0,
    matchedSchedules: 0,
    sentSchedules: 0,
    skippedDuplicate: 0,
    skippedNoSub: 0,
    failedDeliveries: 0,
    expiredCleaned: 0,
  };

  if (sendPushFn === sendPushToTeacherSubscription && !isWebPushConfigured()) {
    return summary;
  }

  if (!prisma.teacherPushSubscription || !prisma.lectureReminderLog) {
    return summary;
  }

  const activeMadrasas = await prisma.madrasa.findMany({
    where: { status: 'ACTIVE' },
    select: {
      id: true,
      name: true,
      settings: {
        select: {
          timezone: true,
          timeFormat: true,
        },
      },
    },
  });

  for (const madrasa of activeMadrasas) {
    summary.evaluatedTenants++;

    const tenantNow = getTenantLocalTimeContext(
      madrasa.settings?.timezone || DEFAULT_TIMEZONE,
      referenceDate
    );

    // Window: currentMinutes in [startMinutes - 15, startMinutes - 14]
    // => startMinutes in [currentMinutes + 14, currentMinutes + 15]
    const minStart = tenantNow.currentMinutes + 14;
    const maxStart = tenantNow.currentMinutes + 15;

    if (minStart > 1439) {
      continue;
    }

    const dueSchedules = await prisma.ustadhSchedule.findMany({
      where: {
        madrasaId: madrasa.id,
        dayOfWeek: tenantNow.weekday,
        isActive: true,
        startMinutes: {
          gte: minStart,
          lte: Math.min(1439, maxStart),
        },
        effectiveFrom: {
          lte: tenantNow.localDateUtc,
        },
        OR: [
          { effectiveTo: null },
          { effectiveTo: { gte: tenantNow.localDateUtc } },
        ],
        ustadh: {
          madrasaId: madrasa.id,
          isActive: true,
        },
      },
      include: {
        class: { select: { id: true, name: true, code: true } },
        subject: { select: { id: true, name: true } },
        classroom: { select: { id: true, name: true, roomNumber: true } },
        ustadh: {
          select: {
            id: true,
            madrasaId: true,
            fullName: true,
            userId: true,
            isActive: true,
          },
        },
      },
    });

    for (const schedule of dueSchedules) {
      summary.matchedSchedules++;

      // Defense-in-depth strict tenant ownership assertion
      if (
        schedule.madrasaId !== madrasa.id ||
        !schedule.ustadh ||
        schedule.ustadh.madrasaId !== madrasa.id ||
        !schedule.ustadh.isActive
      ) {
        continue;
      }

      // Fetch ONLY this teacher's active subscriptions within THIS madrasa
      const subscriptions = await prisma.teacherPushSubscription.findMany({
        where: {
          madrasaId: madrasa.id,
          ustadhId: schedule.ustadhId,
          ...(schedule.ustadh.userId ? { userId: schedule.ustadh.userId } : {}),
          isActive: true,
          user: {
            madrasaId: madrasa.id,
            isActive: true,
            role: 'TEACHER',
          },
        },
      });

      if (subscriptions.length === 0) {
        summary.skippedNoSub++;
        continue;
      }

      // Atomic deduplication claim per (madrasaId, scheduleId, reminderDate)
      let reminderLog;
      try {
        reminderLog = await prisma.lectureReminderLog.create({
          data: {
            madrasaId: madrasa.id,
            ustadhId: schedule.ustadhId,
            scheduleId: schedule.id,
            reminderDate: tenantNow.localDateStr,
            startMinutes: schedule.startMinutes,
            status: 'SENDING',
          },
        });
      } catch (err) {
        // Unique constraint violation (P2002) means this reminder was already sent today
        if (err?.code === 'P2002') {
          summary.skippedDuplicate++;
          continue;
        }
        console.error(
          `[LectureReminderJob] Failed creating dedupe log for madrasa=${madrasa.id} schedule=${schedule.id}:`,
          err.message
        );
        continue;
      }

      const payload = buildLectureReminderPayload({
        schedule,
        reminderDate: tenantNow.localDateStr,
        timeFormat: madrasa.settings?.timeFormat || '12_HOUR',
        madrasaName: madrasa.name,
      });

      const results = await Promise.all(
        subscriptions.map((sub) => sendPushFn(sub, payload))
      );

      let deliveredCount = 0;
      let failedCount = 0;
      const errors = [];

      for (const r of results) {
        if (r.ok) {
          deliveredCount++;
        } else {
          failedCount++;
          summary.failedDeliveries++;
          if (r.expired) {
            summary.expiredCleaned++;
          }
          if (r.error) {
            errors.push(`${r.statusCode || 'ERR'}: ${r.error}`);
          }
        }
      }

      if (deliveredCount > 0) {
        summary.sentSchedules++;
      }

      await prisma.lectureReminderLog
        .updateMany({
          where: {
            id: reminderLog.id,
            madrasaId: madrasa.id,
            ustadhId: schedule.ustadhId,
          },
          data: {
            deliveredCount,
            failedCount,
            status: deliveredCount > 0 ? 'SENT' : 'FAILED',
            errorSummary: errors.length > 0 ? errors.slice(0, 5).join(' | ').slice(0, 1000) : null,
            sentAt: new Date(),
          },
        })
        .catch(() => {});
    }
  }

  return summary;
}

/**
 * Starts the 1-minute cron scheduler for 15-minute prior teacher lecture Web Push reminders.
 * Safe against duplicate starts and concurrent tick overlap.
 */
export function startLectureReminderJob() {
  if (cronTask) {
    cronTask.stop();
    cronTask = null;
  }

  if (!isWebPushConfigured()) {
    console.log(
      'ℹ️  [LectureReminderJob] VAPID keys not set; scheduler registered in standby (configure VAPID_PUBLIC_KEY & VAPID_PRIVATE_KEY to enable Web Push).'
    );
  }

  cronTask = cron.schedule('* * * * *', async () => {
    if (isRunning) return;
    isRunning = true;
    try {
      const result = await processUpcomingLectureReminders(new Date());
      if (result.sentSchedules > 0 || result.expiredCleaned > 0) {
        console.log(
          `[LectureReminderJob] Tick complete: sent=${result.sentSchedules}, skippedDup=${result.skippedDuplicate}, expiredCleaned=${result.expiredCleaned}, failed=${result.failedDeliveries}`
        );
      }
    } catch (error) {
      console.error('[LectureReminderJob] Error processing lecture reminders:', error.message);
    } finally {
      isRunning = false;
    }
  });

  return cronTask;
}

/**
 * Stops the active lecture reminder cron task gracefully.
 */
export function stopLectureReminderJob() {
  if (cronTask) {
    cronTask.stop();
    cronTask = null;
  }
  isRunning = false;
}

/**
 * Returns active cron task reference for testing and status inspection.
 */
export function getLectureReminderJobTask() {
  return cronTask;
}

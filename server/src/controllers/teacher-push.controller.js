import * as teacherPushService from '../services/teacher-push.service.js';
import {
  teacherPushSubscribeSchema,
  teacherPushUnsubscribeSchema,
  teacherPushStatusQuerySchema,
} from '../validations/teacher.validation.js';

/**
 * GET /api/teacher/push/vapid-public-key
 * Returns the server's public VAPID key so the Teacher Portal PWA can subscribe via PushManager.
 */
export async function getVapidPublicKey(_req, res, next) {
  try {
    const data = teacherPushService.getTeacherVapidPublicKey();
    return res.status(200).json({ success: true, data });
  } catch (error) {
    next(error);
  }
}

/**
 * GET /api/teacher/push/status
 * Returns whether Web Push is configured and whether this teacher (and optionally current endpoint) is subscribed.
 */
export async function getPushStatus(req, res, next) {
  try {
    const madrasaId = req.tenant.madrasaId;
    const ustadhId = req.teacher.ustadhId;
    const userId = req.auth.userId;
    const validated = teacherPushStatusQuerySchema.parse(req.query);

    const data = await teacherPushService.getTeacherPushStatus({
      madrasaId,
      ustadhId,
      userId,
      endpoint: validated.endpoint,
    });

    return res.status(200).json({ success: true, data });
  } catch (error) {
    next(error);
  }
}

/**
 * POST /api/teacher/push/subscribe
 * Saves or reactivates a browser PushSubscription strictly under the authenticated teacher & tenant.
 */
export async function subscribePush(req, res, next) {
  try {
    const madrasaId = req.tenant.madrasaId;
    const ustadhId = req.teacher.ustadhId;
    const userId = req.auth.userId;
    const validated = teacherPushSubscribeSchema.parse(req.body);

    const data = await teacherPushService.subscribeTeacherPush({
      madrasaId,
      ustadhId,
      userId,
      endpoint: validated.endpoint,
      keys: validated.keys,
      userAgent: validated.userAgent || req.headers['user-agent'] || null,
    });

    return res.status(200).json({
      success: true,
      message: 'Lecture reminder push notifications enabled for this device.',
      data,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * POST /api/teacher/push/unsubscribe
 * Deactivates the browser PushSubscription strictly under the authenticated teacher & tenant.
 */
export async function unsubscribePush(req, res, next) {
  try {
    const madrasaId = req.tenant.madrasaId;
    const ustadhId = req.teacher.ustadhId;
    const userId = req.auth.userId;
    const validated = teacherPushUnsubscribeSchema.parse(req.body);

    const data = await teacherPushService.unsubscribeTeacherPush({
      madrasaId,
      ustadhId,
      userId,
      endpoint: validated.endpoint,
    });

    return res.status(200).json({
      success: true,
      message: 'Lecture reminder push notifications disabled for this device.',
      data,
    });
  } catch (error) {
    next(error);
  }
}

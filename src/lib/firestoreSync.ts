import {
  OAuthProvider,
  RecaptchaVerifier,
  createUserWithEmailAndPassword,
  reload,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPhoneNumber,
  signInWithPopup,
  signOut,
  type ConfirmationResult,
  type User,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
  type Timestamp,
} from 'firebase/firestore';
import {
  OperationType,
  auth,
  db,
  googleProvider,
  handleFirestoreError,
} from '../firebase.ts';
import type { ChatMessage, Conversation, PlanTier, SiteSourceRef } from '../types/chat.ts';
import {
  buildConversationPayload,
  buildDosyaKaydiPayload,
  buildHataBildirimiPayload,
  buildKullaniciProfilePayload,
  buildMesajKaydiPayload,
  buildMessagePayload,
  buildProjectPayload,
  buildSystemLogPayload,
  buildUserProfilePayload,
  sanitizeFirestoreId,
  sanitizeHataKategori,
  sanitizeMesajMod,
  sanitizePlanTier,
  sanitizePreferencesForCloud,
  type CloudAttachmentMeta,
  type CloudDosyaKaydiDoc,
  type CloudHataBildirimiDoc,
  type CloudMesajKaydiDoc,
  type CloudPreferencesBundle,
  type DosyaKind,
  type HataKategori,
  type MesajMod,
  type SystemLogLevel,
  type SystemLogSource,
} from './cloudPayload.ts';

export interface CloudMesajRecord extends CloudMesajKaydiDoc {
  createdAt: number;
}

export interface CloudHataBildirimiRecord extends CloudHataBildirimiDoc {
  createdAt: number;
}

export interface CloudDosyaRecord extends CloudDosyaKaydiDoc {
  createdAt: number;
  updatedAt: number;
}

export interface CloudWorkspaceSnapshot {
  planTier?: PlanTier;
  preferences?: CloudPreferencesBundle;
  conversations: Conversation[];
  projects: Array<{ id: string; name: string; createdAt: number }>;
  mesajlar?: CloudMesajRecord[];
  dosyalar?: CloudDosyaRecord[];
}

function timestampToMs(val: unknown, fallback = Date.now()): number {
  if (val && typeof val === 'object' && 'toMillis' in val && typeof (val as Timestamp).toMillis === 'function') {
    return (val as Timestamp).toMillis();
  }
  if (typeof val === 'number' && Number.isFinite(val)) {
    return val;
  }
  return fallback;
}

export function isFirebaseProviderUnavailableError(err: unknown): boolean {
  const code =
    err && typeof err === 'object' && 'code' in err
      ? String((err as { code?: unknown }).code ?? '')
      : '';
  return (
    code === 'auth/operation-not-allowed' ||
    code === 'auth/billing-not-enabled' ||
    code === 'auth/configuration-not-found' ||
    code === 'auth/recaptcha-not-enabled' ||
    code === 'auth/missing-client-identifier'
  );
}

export function mapFirebaseAuthErrorToTurkish(err: unknown): string {
  const code =
    err && typeof err === 'object' && 'code' in err
      ? String((err as { code?: unknown }).code ?? '')
      : '';
  const msg = err instanceof Error ? err.message : String(err ?? '');

  if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
    return '';
  }
  if (code === 'auth/popup-blocked') {
    return 'Açılır oturum penceresi tarayıcı tarafından engellendi. Lütfen pencere izni verip tekrar deneyin.';
  }
  if (isFirebaseProviderUnavailableError(err)) {
    return 'Bu yöntemle devam edebilmek için standart hesap doğrulamasına yönlendirildiniz.';
  }
  if (code === 'auth/invalid-email') {
    return 'Lütfen geçerli bir e-posta adresi girin.';
  }
  if (code === 'auth/user-not-found' || code === 'auth/wrong-password' || code === 'auth/invalid-credential') {
    return 'E-posta adresi veya şifre hatalı.';
  }
  if (code === 'auth/email-already-in-use') {
    return 'Bu e-posta adresiyle kayıtlı bir hesap zaten var. Oturum açmayı deneyin.';
  }
  if (code === 'auth/weak-password') {
    return 'Şifreniz en az 6 karakter olmalıdır.';
  }
  if (code === 'auth/too-many-requests') {
    return 'Çok fazla deneme yapıldı. Lütfen kısa bir süre bekleyip tekrar deneyin.';
  }
  if (code === 'auth/invalid-phone-number') {
    return 'Lütfen ülke koduyla geçerli bir telefon numarası girin (ör. +90 555 123 45 67).';
  }
  if (code === 'auth/invalid-verification-code' || code === 'auth/code-expired') {
    return 'Doğrulama kodu geçersiz veya süresi dolmuş. Lütfen tekrar kontrol edin.';
  }
  if (code === 'auth/missing-phone-number') {
    return 'Lütfen telefon numaranızı girin.';
  }
  if (code === 'auth/account-exists-with-different-credential') {
    return 'Bu e-posta adresi farklı bir giriş yöntemiyle kayıtlı. Lütfen daha önce kullandığınız yöntemle oturum açın.';
  }
  if (msg.includes('popup-closed-by-user') || msg.includes('cancelled-popup-request')) {
    return '';
  }
  return 'Oturum açma işlemi tamamlanamadı. Lütfen bilgilerinizi kontrol edip tekrar deneyin.';
}

export async function signInWithGoogleCloud(): Promise<User> {
  return (await signInWithPopup(auth, googleProvider)).user;
}

export async function signInWithAppleCloud(): Promise<User> {
  const appleProvider = new OAuthProvider('apple.com');
  appleProvider.addScope('email');
  appleProvider.addScope('name');
  return (await signInWithPopup(auth, appleProvider)).user;
}

export async function signInWithEmailCloud(email: string, password: string): Promise<User> {
  return (await signInWithEmailAndPassword(auth, email.trim(), password)).user;
}

export async function signUpWithEmailCloud(email: string, password: string): Promise<User> {
  const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
  try {
    await sendEmailVerification(cred.user);
  } catch {
    // Verification can be retried from the portal
  }
  return cred.user;
}

export async function sendPasswordResetCloud(email: string): Promise<void> {
  await sendPasswordResetEmail(auth, email.trim());
}

export async function resendEmailVerificationCloud(): Promise<void> {
  if (!auth.currentUser) {
    throw new Error('Aktif kullanıcı bulunamadı.');
  }
  await sendEmailVerification(auth.currentUser);
}

export async function reloadCurrentUserCloud(): Promise<User | null> {
  if (!auth.currentUser) return null;
  await reload(auth.currentUser);
  return auth.currentUser;
}

export async function sendPhoneOtpCloud(
  phoneNumber: string,
  containerId: string
): Promise<ConfirmationResult> {
  const normalized = phoneNumber.replace(/[\s()-]/g, '');
  const e164 = normalized.startsWith('+')
    ? normalized
    : normalized.startsWith('0')
      ? `+90${normalized.slice(1)}`
      : `+90${normalized}`;

  const verifier = new RecaptchaVerifier(auth, containerId, {
    size: 'invisible',
  });
  try {
    return await signInWithPhoneNumber(auth, e164, verifier);
  } catch (err) {
    verifier.clear();
    throw err;
  }
}

export async function signOutCloud(): Promise<void> {
  await signOut(auth);
}

export async function ensureCloudUserProfile(
  user: User,
  localPlan: PlanTier
): Promise<PlanTier> {
  const uid = sanitizeFirestoreId(user.uid, 'user');
  const userPath = `users/${uid}`;
  const kullaniciPath = `kullanicilar/${uid}`;
  const ref = doc(db, 'users', uid);
  const kullaniciRef = doc(db, 'kullanicilar', uid);

  let resolvedPlan: PlanTier = sanitizePlanTier(localPlan);
  const email = user.email || `${uid}@vexa.local`;
  const displayName = user.displayName || user.email?.split('@')[0] || 'Vexa';
  const providerId = user.providerData?.[0]?.providerId || 'google.com';

  try {
    const snap = await getDoc(ref);
    const payload = buildUserProfilePayload({
      uid,
      email,
      displayName,
      photoURL: user.photoURL ?? undefined,
      planTier: resolvedPlan,
    });

    if (!snap.exists()) {
      await setDoc(ref, {
        ...payload,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      resolvedPlan = payload.planTier;
    } else {
      const existing = snap.data() as Record<string, unknown>;
      resolvedPlan = sanitizePlanTier(existing.planTier ?? localPlan);
      const needsIdentitySync =
        existing.displayName !== payload.displayName ||
        existing.email !== payload.email ||
        (payload.photoURL && existing.photoURL !== payload.photoURL);

      if (needsIdentitySync) {
        const updateBody: Record<string, unknown> = {
          displayName: payload.displayName,
          email: payload.email,
          updatedAt: serverTimestamp(),
        };
        if (payload.photoURL) {
          updateBody.photoURL = payload.photoURL;
        }
        await updateDoc(ref, updateBody);
      }
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, userPath);
  }

  try {
    const kSnap = await getDoc(kullaniciRef);
    const kPayload = buildKullaniciProfilePayload({
      uid,
      email,
      displayName,
      photoUrl: user.photoURL ?? undefined,
      planTier: resolvedPlan,
      providerId,
    });

    if (!kSnap.exists()) {
      await setDoc(kullaniciRef, {
        ...kPayload,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        lastLoginAt: serverTimestamp(),
      });
    } else {
      const existingK = kSnap.data() as Record<string, unknown>;
      if (existingK.planTier) {
        resolvedPlan = sanitizePlanTier(existingK.planTier);
      }
      const updateBody: Record<string, unknown> = {
        updatedAt: serverTimestamp(),
        lastLoginAt: serverTimestamp(),
      };
      if (existingK.displayName !== kPayload.displayName) {
        updateBody.displayName = kPayload.displayName;
      }
      if (existingK.email !== kPayload.email) {
        updateBody.email = kPayload.email;
      }
      if (existingK.providerId !== kPayload.providerId) {
        updateBody.providerId = kPayload.providerId;
      }
      if (kPayload.photoUrl && existingK.photoUrl !== kPayload.photoUrl) {
        updateBody.photoUrl = kPayload.photoUrl;
      }
      await updateDoc(kullaniciRef, updateBody);
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, kullaniciPath);
  }

  return resolvedPlan;
}

export async function saveCloudPlanTier(uid: string, planTier: PlanTier): Promise<void> {
  const safeUid = sanitizeFirestoreId(uid, 'user');
  const nextTier = sanitizePlanTier(planTier);
  const path = `users/${safeUid}`;
  const kullaniciPath = `kullanicilar/${safeUid}`;

  try {
    await updateDoc(doc(db, 'users', safeUid), {
      planTier: nextTier,
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }

  try {
    const kRef = doc(db, 'kullanicilar', safeUid);
    const kSnap = await getDoc(kRef);
    if (kSnap.exists()) {
      await updateDoc(kRef, {
        planTier: nextTier,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, kullaniciPath);
  }
}

export async function saveMesajKaydi(
  uid: string,
  input: {
    id: string;
    conversationId: string;
    soru: string;
    cevap: string;
    mod: MesajMod | string;
  }
): Promise<void> {
  const payload = buildMesajKaydiPayload({
    id: input.id,
    uid,
    conversationId: input.conversationId,
    soru: input.soru,
    cevap: input.cevap,
    mod: input.mod,
  });
  const path = `mesajlar/${payload.id}`;
  try {
    await setDoc(doc(db, 'mesajlar', payload.id), {
      ...payload,
      createdAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export async function loadMesajKayitlari(uid: string): Promise<CloudMesajRecord[]> {
  const safeUid = sanitizeFirestoreId(uid, 'user');
  const path = 'mesajlar';
  try {
    const q = query(collection(db, 'mesajlar'), where('uid', '==', safeUid), limit(50));
    const snap = await getDocs(q);
    return snap.docs
      .map((docSnap) => {
        const d = docSnap.data();
        return {
          id: String(d.id || docSnap.id),
          uid: String(d.uid || safeUid),
          conversationId: String(d.conversationId || 'default'),
          soru: String(d.soru ?? ''),
          cevap: String(d.cevap ?? ''),
          mod: sanitizeMesajMod(d.mod),
          createdAt: timestampToMs(d.createdAt),
        };
      })
      .sort((a, b) => a.createdAt - b.createdAt);
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function logSystemErrorToCloud(
  uid: string,
  input: {
    id?: string;
    source: SystemLogSource;
    level?: SystemLogLevel;
    message: string;
    context?: string;
  }
): Promise<void> {
  const logId = input.id || `log-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
  const payload = buildSystemLogPayload({
    id: logId,
    uid,
    source: input.source,
    level: input.level,
    message: input.message,
    context: input.context,
  });
  const path = `system_logs/${payload.id}`;
  try {
    await setDoc(doc(db, 'system_logs', payload.id), {
      ...payload,
      createdAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export async function saveHataBildirimi(
  uid: string,
  input: {
    id: string;
    category: HataKategori | string;
    summary: string;
    details: string;
    environmentNote?: string;
  }
): Promise<CloudHataBildirimiRecord> {
  const payload = buildHataBildirimiPayload({
    id: input.id,
    uid,
    category: input.category,
    summary: input.summary,
    details: input.details,
    environmentNote: input.environmentNote,
  });
  const path = `hata_bildirimleri/${payload.id}`;
  try {
    await setDoc(doc(db, 'hata_bildirimleri', payload.id), {
      ...payload,
      createdAt: serverTimestamp(),
    });
    return {
      ...payload,
      createdAt: Date.now(),
    };
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export async function loadHataBildirimleri(uid: string): Promise<CloudHataBildirimiRecord[]> {
  const safeUid = sanitizeFirestoreId(uid, 'user');
  const path = 'hata_bildirimleri';
  try {
    const q = query(
      collection(db, 'hata_bildirimleri'),
      where('uid', '==', safeUid),
      limit(25)
    );
    const snap = await getDocs(q);
    return snap.docs
      .map((docSnap) => {
        const d = docSnap.data();
        return {
          id: String(d.id || docSnap.id),
          uid: String(d.uid || safeUid),
          category: sanitizeHataKategori(d.category),
          summary: String(d.summary ?? ''),
          details: String(d.details ?? ''),
          environmentNote: typeof d.environmentNote === 'string' ? d.environmentNote : undefined,
          status: 'open' as const,
          createdAt: timestampToMs(d.createdAt),
        };
      })
      .sort((a, b) => b.createdAt - a.createdAt);
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function saveCloudDosya(
  uid: string,
  input: {
    id: string;
    kind: DosyaKind;
    fileName: string;
    mimeType: string;
    sizeBytes: number;
    artifactId?: string;
    versionNumber?: number;
    versionSummary?: string;
    contentPreview?: string;
  }
): Promise<CloudDosyaRecord | null> {
  const payload = buildDosyaKaydiPayload({
    ...input,
    uid,
  });
  if (!payload) return null;

  const path = `dosyalar/${payload.id}`;
  const ref = doc(db, 'dosyalar', payload.id);

  try {
    const snap = await getDoc(ref);
    if (!snap.exists()) {
      await setDoc(ref, {
        ...payload,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      const updateBody: Record<string, unknown> = {
        fileName: payload.fileName,
        sizeBytes: payload.sizeBytes,
        updatedAt: serverTimestamp(),
      };
      if (payload.versionNumber !== undefined) updateBody.versionNumber = payload.versionNumber;
      if (payload.versionSummary !== undefined) updateBody.versionSummary = payload.versionSummary;
      if (payload.contentPreview !== undefined) updateBody.contentPreview = payload.contentPreview;
      await updateDoc(ref, updateBody);
    }

    const now = Date.now();
    return {
      ...payload,
      createdAt: now,
      updatedAt: now,
    };
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function loadCloudDosyalar(uid: string): Promise<CloudDosyaRecord[]> {
  const safeUid = sanitizeFirestoreId(uid, 'user');
  const path = 'dosyalar';
  try {
    const q = query(collection(db, 'dosyalar'), where('uid', '==', safeUid), limit(50));
    const snap = await getDocs(q);
    const items: CloudDosyaRecord[] = [];
    for (const docSnap of snap.docs) {
      const d = docSnap.data();
      const validated = buildDosyaKaydiPayload({
        id: String(d.id || docSnap.id),
        uid: String(d.uid || safeUid),
        kind: d.kind === 'image' || d.kind === 'artifact_html' ? d.kind : 'file',
        fileName: String(d.fileName || 'dosya.txt'),
        mimeType: String(d.mimeType || 'application/octet-stream'),
        sizeBytes: Number(d.sizeBytes || 0),
        artifactId: typeof d.artifactId === 'string' ? d.artifactId : undefined,
        versionNumber: typeof d.versionNumber === 'number' ? d.versionNumber : undefined,
        versionSummary: typeof d.versionSummary === 'string' ? d.versionSummary : undefined,
        contentPreview: typeof d.contentPreview === 'string' ? d.contentPreview : undefined,
      });
      if (validated) {
        items.push({
          ...validated,
          createdAt: timestampToMs(d.createdAt),
          updatedAt: timestampToMs(d.updatedAt),
        });
      }
    }
    return items.sort((a, b) => b.updatedAt - a.updatedAt);
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function deleteCloudDosya(uid: string, dosyaId: string): Promise<void> {
  const safeId = sanitizeFirestoreId(dosyaId, 'dosya');
  const path = `dosyalar/${safeId}`;
  if (!uid) return;
  try {
    await deleteDoc(doc(db, 'dosyalar', safeId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

export async function saveCloudPreferences(
  uid: string,
  bundle: CloudPreferencesBundle
): Promise<void> {
  const safeUid = sanitizeFirestoreId(uid, 'user');
  const prefPath = `users/${safeUid}/preferences/workspace`;
  const ref = doc(db, 'users', safeUid, 'preferences', 'workspace');
  const sanitized = sanitizePreferencesForCloud(bundle);

  try {
    const snap = await getDoc(ref);
    if (!snap.exists()) {
      await setDoc(ref, {
        id: 'workspace',
        ownerId: safeUid,
        ...sanitized,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      return;
    }
    await updateDoc(ref, {
      ...sanitized,
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, prefPath);
  }
}

export async function saveCloudConversationWithMessages(
  uid: string,
  conv: Conversation
): Promise<void> {
  const safeUid = sanitizeFirestoreId(uid, 'user');
  const convPayload = buildConversationPayload(safeUid, conv);
  const userRef = doc(db, 'users', safeUid);
  const convRef = doc(db, 'users', safeUid, 'conversations', convPayload.id);
  const convPath = `users/${safeUid}/conversations/${convPayload.id}`;

  try {
    const [existingSnap, userSnap] = await Promise.all([getDoc(convRef), getDoc(userRef)]);

    if (!userSnap.exists() && auth.currentUser && auth.currentUser.uid === safeUid) {
      await ensureCloudUserProfile(auth.currentUser, 'free');
    }

    const existingMsgMap = new Map<
      string,
      { content: string; isError: boolean; sourcesJson: string }
    >();

    if (existingSnap.exists()) {
      const existingMsgsQuery = query(
        collection(db, 'users', safeUid, 'conversations', convPayload.id, 'messages'),
        where('ownerId', '==', safeUid)
      );
      const existingMsgsSnap = await getDocs(existingMsgsQuery);
      for (const mDoc of existingMsgsSnap.docs) {
        const d = mDoc.data();
        existingMsgMap.set(mDoc.id, {
          content: String(d.content ?? ''),
          isError: Boolean(d.isError),
          sourcesJson: JSON.stringify(Array.isArray(d.sources) ? d.sources : null),
        });
      }
    }

    const batch = writeBatch(db);

    if (!existingSnap.exists()) {
      batch.set(convRef, {
        ...convPayload,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      batch.update(convRef, {
        title: convPayload.title,
        archived: convPayload.archived,
        messageCount: convPayload.messageCount,
        lastMessagePreview: convPayload.lastMessagePreview,
        updatedAt: serverTimestamp(),
      });
    }

    const recentMessages = conv.messages
      .filter((m) => m.content.trim().length > 0 || m.isError || (m.attachments?.length ?? 0) > 0)
      .slice(-50);

    const seenMsgIds = new Set<string>();
    for (const msg of recentMessages) {
      const msgPayload = buildMessagePayload(safeUid, convPayload.id, msg);
      if (seenMsgIds.has(msgPayload.id)) {
        continue;
      }
      seenMsgIds.add(msgPayload.id);

      const msgRef = doc(
        db,
        'users',
        safeUid,
        'conversations',
        convPayload.id,
        'messages',
        msgPayload.id
      );

      const existingMsg = existingMsgMap.get(msgPayload.id);
      if (!existingMsg) {
        batch.set(msgRef, {
          ...msgPayload,
          createdAt: serverTimestamp(),
        });
      } else {
        const nextSourcesJson = JSON.stringify(msgPayload.sources ?? null);
        const contentChanged = existingMsg.content !== msgPayload.content;
        const isErrorChanged = existingMsg.isError !== msgPayload.isError;
        const sourcesChanged =
          Boolean(msgPayload.sources) && existingMsg.sourcesJson !== nextSourcesJson;

        if (contentChanged || isErrorChanged || sourcesChanged) {
          const msgUpdate: Record<string, unknown> = {
            content: msgPayload.content,
            isError: msgPayload.isError,
          };
          if (msgPayload.sources) {
            msgUpdate.sources = msgPayload.sources;
          }
          batch.update(msgRef, msgUpdate);
        }
      }
    }

    await batch.commit();
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, convPath);
  }
}

export async function updateCloudConversationStatus(
  uid: string,
  conv: Conversation
): Promise<void> {
  const safeUid = sanitizeFirestoreId(uid, 'user');
  const convPayload = buildConversationPayload(safeUid, conv);
  const convPath = `users/${safeUid}/conversations/${convPayload.id}`;
  const ref = doc(db, 'users', safeUid, 'conversations', convPayload.id);

  try {
    const snap = await getDoc(ref);
    if (!snap.exists()) {
      await saveCloudConversationWithMessages(safeUid, conv);
      return;
    }
    await updateDoc(ref, {
      title: convPayload.title,
      archived: convPayload.archived,
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, convPath);
  }
}

export async function deleteCloudConversation(uid: string, convId: string): Promise<void> {
  const safeUid = sanitizeFirestoreId(uid, 'user');
  const safeConvId = sanitizeFirestoreId(convId, 'conv');
  const convPath = `users/${safeUid}/conversations/${safeConvId}`;

  try {
    const msgsQuery = query(
      collection(db, 'users', safeUid, 'conversations', safeConvId, 'messages'),
      where('ownerId', '==', safeUid),
      limit(100)
    );
    const msgsSnap = await getDocs(msgsQuery);
    const batch = writeBatch(db);
    msgsSnap.forEach((docSnap) => batch.delete(docSnap.ref));
    batch.delete(doc(db, 'users', safeUid, 'conversations', safeConvId));
    await batch.commit();
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, convPath);
  }
}

export async function deleteAllCloudConversations(uid: string): Promise<void> {
  const safeUid = sanitizeFirestoreId(uid, 'user');
  const listPath = `users/${safeUid}/conversations`;
  try {
    const q = query(
      collection(db, 'users', safeUid, 'conversations'),
      where('ownerId', '==', safeUid),
      limit(50)
    );
    const snap = await getDocs(q);
    for (const convDoc of snap.docs) {
      await deleteCloudConversation(safeUid, convDoc.id);
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, listPath);
  }
}

export async function saveCloudProject(
  uid: string,
  project: { id: string; name: string }
): Promise<void> {
  const safeUid = sanitizeFirestoreId(uid, 'user');
  const payload = buildProjectPayload(safeUid, project);
  const path = `users/${safeUid}/projects/${payload.id}`;
  const ref = doc(db, 'users', safeUid, 'projects', payload.id);

  try {
    const snap = await getDoc(ref);
    if (!snap.exists()) {
      await setDoc(ref, {
        ...payload,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      return;
    }
    await updateDoc(ref, {
      name: payload.name,
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function deleteCloudProject(uid: string, projectId: string): Promise<void> {
  const safeUid = sanitizeFirestoreId(uid, 'user');
  const safeProjectId = sanitizeFirestoreId(projectId, 'proj');
  const path = `users/${safeUid}/projects/${safeProjectId}`;
  try {
    await deleteDoc(doc(db, 'users', safeUid, 'projects', safeProjectId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

export async function loadCloudWorkspace(uid: string): Promise<CloudWorkspaceSnapshot> {
  const safeUid = sanitizeFirestoreId(uid, 'user');
  const prefPath = `users/${safeUid}/preferences/workspace`;
  const convPath = `users/${safeUid}/conversations`;
  const projPath = `users/${safeUid}/projects`;

  let preferences: CloudPreferencesBundle | undefined;
  let planTier: PlanTier | undefined;

  try {
    const kSnap = await getDoc(doc(db, 'kullanicilar', safeUid));
    if (kSnap.exists()) {
      planTier = sanitizePlanTier(kSnap.data()?.planTier);
    } else {
      const profileSnap = await getDoc(doc(db, 'users', safeUid));
      if (profileSnap.exists()) {
        planTier = sanitizePlanTier(profileSnap.data()?.planTier);
      }
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, `kullanicilar/${safeUid}`);
  }

  try {
    const prefSnap = await getDoc(doc(db, 'users', safeUid, 'preferences', 'workspace'));
    if (prefSnap.exists()) {
      const data = prefSnap.data() as CloudPreferencesBundle;
      preferences = {
        general: data.general,
        appearance: data.appearance,
        voice: data.voice,
        personalization: data.personalization,
        appSettings: data.appSettings,
        sidebarPrefs: data.sidebarPrefs,
      };
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, prefPath);
  }

  const conversations: Conversation[] = [];
  try {
    const convQuery = query(
      collection(db, 'users', safeUid, 'conversations'),
      where('ownerId', '==', safeUid),
      limit(30)
    );
    const convSnap = await getDocs(convQuery);
    const sortedDocs = [...convSnap.docs].sort(
      (a, b) => timestampToMs(b.data().updatedAt, 0) - timestampToMs(a.data().updatedAt, 0)
    );

    for (const convDoc of sortedDocs) {
      const data = convDoc.data();
      const messagesPath = `users/${safeUid}/conversations/${convDoc.id}/messages`;
      let messages: ChatMessage[] = [];
      try {
        const msgQuery = query(
          collection(db, 'users', safeUid, 'conversations', convDoc.id, 'messages'),
          where('ownerId', '==', safeUid),
          limit(60)
        );
        const msgSnap = await getDocs(msgQuery);
        messages = msgSnap.docs
          .map((mDoc) => {
            const m = mDoc.data();
            const attMeta = Array.isArray(m.attachmentMeta)
              ? (m.attachmentMeta as CloudAttachmentMeta[])
              : undefined;
            return {
              id: String(m.id || mDoc.id),
              role: m.role === 'assistant' ? ('assistant' as const) : ('user' as const),
              content: String(m.content ?? ''),
              createdAt: timestampToMs(m.createdAt),
              isError: Boolean(m.isError),
              sources: Array.isArray(m.sources) ? (m.sources as SiteSourceRef[]) : undefined,
              attachments: attMeta?.map((att) => ({
                id: att.id,
                name: att.name,
                mimeType: att.mimeType,
                size: att.size,
                kind: att.kind,
              })),
            };
          })
          .sort((a, b) => a.createdAt - b.createdAt);
      } catch (err) {
        handleFirestoreError(err, OperationType.LIST, messagesPath);
      }

      conversations.push({
        id: String(data.id || convDoc.id),
        title: String(data.title || 'Yeni sohbet'),
        archived: Boolean(data.archived),
        createdAt: timestampToMs(data.createdAt),
        updatedAt: timestampToMs(data.updatedAt),
        messages,
      });
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, convPath);
  }

  const projects: Array<{ id: string; name: string; createdAt: number }> = [];
  try {
    const projQuery = query(
      collection(db, 'users', safeUid, 'projects'),
      where('ownerId', '==', safeUid),
      limit(30)
    );
    const projSnap = await getDocs(projQuery);
    for (const projDoc of projSnap.docs) {
      const p = projDoc.data();
      projects.push({
        id: String(p.id || projDoc.id),
        name: String(p.name || 'Proje'),
        createdAt: timestampToMs(p.createdAt),
      });
    }
    projects.sort((a, b) => b.createdAt - a.createdAt);
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, projPath);
  }

  const mesajlar = await loadMesajKayitlari(safeUid);
  const dosyalar = await loadCloudDosyalar(safeUid);

  return {
    planTier,
    preferences,
    conversations,
    projects,
    mesajlar,
    dosyalar,
  };
}

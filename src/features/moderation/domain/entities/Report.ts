/** Pourquoi un contenu est signalé (dans l'ordre d'affichage). */
export type ReportReason = 'forbidden' | 'inappropriate' | 'spam' | 'false' | 'other';

export const REPORT_REASONS: readonly ReportReason[] = ['forbidden', 'inappropriate', 'spam', 'false', 'other'];

export const isReportReason = (value: unknown): value is ReportReason => REPORT_REASONS.includes(value as ReportReason);

/** Ce qui est signalé : un spot entier, un message de sa discussion, ou une annonce du Market. */
export type ReportTarget =
  | { readonly kind: 'spot'; readonly spotId: string }
  | { readonly kind: 'message'; readonly spotId: string; readonly messageId: string }
  | { readonly kind: 'listing'; readonly listingId: string };

/**
 * L'identifiant rangé dans la colonne `spot_id` des signalements (base du téléphone et serveur) :
 * le spot pour un spot ou un message, l'annonce pour une annonce.
 */
export const reportSubjectId = (target: ReportTarget): string => (target.kind === 'listing' ? target.listingId : target.spotId);

/** Colonnes `target_kind`, `spot_id`, `message_id` → cible du signalement. */
export function targetFromColumns(kind: string, subjectId: string, messageId: string | null): ReportTarget {
  if (kind === 'listing') return { kind: 'listing', listingId: subjectId };
  if (kind === 'message' && messageId) return { kind: 'message', spotId: subjectId, messageId };
  return { kind: 'spot', spotId: subjectId };
}

/**
 * Un signalement envoyé à la modération.
 * L'auteur du contenu signalé ne voit jamais qui l'a signalé.
 */
export interface Report {
  readonly id: string;
  readonly reporterId: string;
  readonly target: ReportTarget;
  readonly reason: ReportReason;
  /** Précisions libres (facultatives, sauf pour « Autre raison »). */
  readonly details: string;
  /** Date d'envoi, en millisecondes depuis 1970. */
  readonly createdAt: number;
}

/** Une personne que l'utilisateur a bloquée : ses spots et messages lui sont masqués. */
export interface BlockedUser {
  readonly blockerId: string;
  readonly blockedId: string;
  /** Nom affiché au moment du blocage (pour la liste « Utilisateurs bloqués »). */
  readonly blockedName: string;
  readonly createdAt: number;
}

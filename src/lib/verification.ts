import type { Listing } from "./api";

/** Matches ListingVerificationStatus in the API. */
export const VERIFICATION_STATUS = {
  Pending: 0,
  Verified: 1,
  Revoked: 2,
  Rejected: 3,
} as const;

export type VerificationCode = (typeof VERIFICATION_STATUS)[keyof typeof VERIFICATION_STATUS];

type VerificationMeta = {
  label: string;
  codeLabel: string;
  badge: string;
  hint: string;
};

export const VERIFICATION_META: Record<VerificationCode, VerificationMeta> = {
  0: {
    label: "Pending review",
    codeLabel: "Verified = 0",
    badge: "bg-amber-50 text-amber-700 border-amber-200",
    hint: "Waiting for admin compliance review. Hidden from public search.",
  },
  1: {
    label: "Verified",
    codeLabel: "Verified = 1",
    badge: "bg-emerald-50 text-emerald-700 border-emerald-200",
    hint: "Approved by admin compliance and visible in public search.",
  },
  2: {
    label: "Revoked",
    codeLabel: "Verified = 2",
    badge: "bg-rose-50 text-rose-700 border-rose-200",
    hint: "Verification was revoked by admin compliance. Hidden from public search.",
  },
  3: {
    label: "Rejected",
    codeLabel: "Verified = 3",
    badge: "bg-red-50 text-red-700 border-red-200",
    hint: "Listing was rejected by admin compliance. Hidden from public search.",
  },
};

export type VerificationInfo = {
  code: VerificationCode;
  meta: VerificationMeta;
  reason: string | null;
};

const ADMIN_NOTE_PREFIX = /^\[admin\]\s*/i;

/** Reads the numeric Verified column, with a defensive fallback for legacy boolean data. */
export function getVerification(listing: Pick<Listing, "verified" | "statusDetail">): VerificationInfo {
  const raw = listing.verified as number | boolean | null | undefined;
  const candidate = raw === true ? 1 : raw === false ? 0 : raw;
  const code: VerificationCode =
    typeof candidate === "number" && candidate in VERIFICATION_META
      ? (candidate as VerificationCode)
      : VERIFICATION_STATUS.Pending;

  const detail = listing.statusDetail?.replace(ADMIN_NOTE_PREFIX, "").trim();
  return { code, meta: VERIFICATION_META[code], reason: detail ? detail : null };
}

export function isPubliclyVerified(listing: Pick<Listing, "verified" | "statusDetail">): boolean {
  return getVerification(listing).code === VERIFICATION_STATUS.Verified;
}

export function hasVerificationIssue(listing: Pick<Listing, "verified" | "statusDetail">): boolean {
  const code = getVerification(listing).code;
  return code === VERIFICATION_STATUS.Revoked || code === VERIFICATION_STATUS.Rejected;
}

export function verificationReason(listing: Pick<Listing, "verified" | "statusDetail">): string {
  const info = getVerification(listing);
  return info.reason ?? info.meta.hint;
}

export type ListingIssue = {
  id: string;
  label: string;
  detail: string;
  severity: "critical" | "warning";
};

const SAFETY_KEYWORDS = [
  "cctv", "security", "fire extinguisher", "smoke", "alarm",
  "sprinkler", "elevator", "first aid", "emergency",
];

/** Issues an owner should see on their listing, including verification decisions. */
export function getListingIssues(listing: Listing): ListingIssue[] {
  const issues: ListingIssue[] = [];
  const verification = getVerification(listing);

  if (hasVerificationIssue(listing)) {
    issues.unshift({
      id: `verification-${verification.code}`,
      label: verification.meta.label,
      detail: verificationReason(listing),
      severity: "critical",
    });
  } else if (verification.code === VERIFICATION_STATUS.Pending) {
    issues.unshift({
      id: "verification-pending",
      label: verification.meta.label,
      detail: verificationReason(listing),
      severity: "warning",
    });
  }

  const searchable = [
    listing.title,
    listing.description,
    listing.location,
    ...(listing.amenities ?? listing.tags ?? []),
    ...(listing.rules ?? []),
  ].join(" ").toLowerCase();

  if (!(listing.photos ?? []).length) {
    issues.push({ id: "photos", label: "Photo evidence missing", detail: "Add at least one photo of the property.", severity: "critical" });
  }
  if (!SAFETY_KEYWORDS.some((keyword) => searchable.includes(keyword))) {
    issues.push({ id: "safety", label: "Safety details missing", detail: "Mention CCTV, security, fire equipment, or alarms in the listing.", severity: "critical" });
  }
  if ((listing.description ?? "").trim().length < 40) {
    issues.push({ id: "description", label: "Description too short", detail: "Add at least 40 characters describing the space.", severity: "warning" });
  }
  if (!(listing.rules ?? []).length) {
    issues.push({ id: "rules", label: "House rules missing", detail: "Declare at least one house rule for the property.", severity: "warning" });
  }

  return issues;
}

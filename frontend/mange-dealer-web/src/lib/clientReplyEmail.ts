import type { Language } from "./language";

export type ReplyDecision = "approve" | "reject";

export type ApproveReasonId =
  | "available_viewing"
  | "available_price_confirmed"
  | "available_meeting_scheduled"
  | "other";

export type RejectReasonId =
  | "already_taken"
  | "price_mismatch"
  | "need_more_info"
  | "date_unavailable"
  | "other";

export type ReplyReasonId = ApproveReasonId | RejectReasonId;

export type ReplyMessageMode = "auto" | "custom";

export type ReplyTargetContext = {
  kind: "request" | "meeting";
  id: string;
  userId?: string | null;
  clientName: string;
  clientEmail?: string | null;
  clientPhone?: string | null;
  listingTitle: string;
  preferredDate?: string | null;
  preferredTime?: string | null;
  location?: string | null;
};

export type BuiltClientReply = {
  subject: string;
  body: string;
  notificationTitle: string;
  notificationMessage: string;
  decisionLabel: string;
  reasonLabel: string;
};

type ReasonStrings = {
  label: string;
  sentence: string;
  nextStep: string;
};

type EmailLanguageCopy = {
  greeting: (name: string) => string;
  listingLine: (listing: string) => string;
  decisionLine: (decisionText: string) => string;
  approveDecisionLabel: string;
  rejectDecisionLabel: string;
  approveSubject: (listing: string) => string;
  rejectSubject: (listing: string) => string;
  approveNotifTitle: string;
  rejectNotifTitle: string;
  approveMeetingNotifTitle: string;
  rejectMeetingNotifTitle: string;
  meetingDetailsLine: (date: string, time?: string | null, location?: string | null) => string;
  notePrefix: string;
  signOff: string;
  approveReasons: Record<ApproveReasonId, ReasonStrings>;
  rejectReasons: Record<RejectReasonId, ReasonStrings>;
};

export const EMAIL_COPY_BY_LANGUAGE: Record<Language, EmailLanguageCopy> = {
  English: {
    greeting: (name) => `Hello ${name},`,
    listingLine: (listing) => `Listing: ${listing}`,
    decisionLine: (decisionText) => `Decision: ${decisionText}`,
    approveDecisionLabel: "Approved",
    rejectDecisionLabel: "Not approved",
    approveSubject: (listing) => `Update from Mengistu Dealer: ${listing} — Approved`,
    rejectSubject: (listing) => `Update from Mengistu Dealer: ${listing}`,
    approveNotifTitle: "Your request was approved",
    rejectNotifTitle: "Your request was declined",
    approveMeetingNotifTitle: "Your meeting was approved",
    rejectMeetingNotifTitle: "Your meeting was declined",
    meetingDetailsLine: (date, time, location) =>
      `Scheduled / Preferred time: ${date}${time ? ` at ${time}` : ""}${location ? ` • ${location}` : ""}`,
    notePrefix: "Note:",
    signOff: "Best regards,\nMengistu Dealer",
    approveReasons: {
      available_viewing: {
        label: "Available — come for a viewing",
        sentence: "Good news — this listing is available and ready for a viewing.",
        nextStep: "Please contact Mengistu to confirm your arrival time.",
      },
      available_price_confirmed: {
        label: "Available — price confirmed",
        sentence: "This listing is available and the price has been confirmed.",
        nextStep: "Reach out to Mengistu to proceed with the next steps.",
      },
      available_meeting_scheduled: {
        label: "Available — meeting scheduled",
        sentence: "This listing is available and your meeting is scheduled.",
        nextStep: "Please check your Meetings page for the time and location details.",
      },
      other: {
        label: "Other",
        sentence: "Your request has been approved by Mengistu Dealer.",
        nextStep: "Please stay in touch with Mengistu for the next steps.",
      },
    },
    rejectReasons: {
      already_taken: {
        label: "Already taken / sold",
        sentence: "Unfortunately, this listing is already taken or sold.",
        nextStep: "You can browse other available options on Mengistu Dealer anytime.",
      },
      price_mismatch: {
        label: "Price does not match",
        sentence: "Unfortunately, we could not match the requested price for this listing.",
        nextStep: "Feel free to contact Mengistu if you would like to review other options in your budget.",
      },
      need_more_info: {
        label: "Need more information",
        sentence: "We need a little more information before we can approve this request.",
        nextStep: "Please reply or contact Mengistu directly with the additional details.",
      },
      date_unavailable: {
        label: "Not available on that date",
        sentence: "That date or time is not available for a viewing or meeting.",
        nextStep: "Please suggest another date and time and we will be glad to arrange it.",
      },
      other: {
        label: "Other",
        sentence: "We are unable to approve this request at this time.",
        nextStep: "Please contact Mengistu if you have any questions or would like to see similar listings.",
      },
    },
  },
  "Afaan Oromo": {
    greeting: (name) => `Akkam ${name},`,
    listingLine: (listing) => `Tarreeffama: ${listing}`,
    decisionLine: (decisionText) => `Murtii: ${decisionText}`,
    approveDecisionLabel: "Mirkanaa'eera",
    rejectDecisionLabel: "Hin mirkanoofne",
    approveSubject: (listing) => `Odeeffannoo Mengistu Dealer irraa: ${listing} — Mirkanaa'eera`,
    rejectSubject: (listing) => `Odeeffannoo Mengistu Dealer irraa: ${listing}`,
    approveNotifTitle: "Gaaffiin kee mirkanaa'eera",
    rejectNotifTitle: "Gaaffiin kee hin mirkanoofne",
    approveMeetingNotifTitle: "Walgahiin kee mirkanaa'eera",
    rejectMeetingNotifTitle: "Walgahiin kee hin mirkanoofne",
    meetingDetailsLine: (date, time, location) =>
      `Yeroo qabame / filatame: ${date}${time ? ` sa'aatii ${time}` : ""}${location ? ` • ${location}` : ""}`,
    notePrefix: "Yaadannoo:",
    signOff: "Nagaa wajjin,\nMengistu Dealer",
    approveReasons: {
      available_viewing: {
        label: "Jira — daawwannaaf koottu",
        sentence: "Oduu gaarii — tarreeffamni kun qophaa'aadha, daawwannaaf dhufuu dandeessa.",
        nextStep: "Yeroo dhufaatii kee mirkaneessuuf Mengistu quunnami.",
      },
      available_price_confirmed: {
        label: "Jira — gatiin mirkanaa'eera",
        sentence: "Tarreeffamni kun qophaa'aadha, gatiin isaas mirkanaa'eera.",
        nextStep: "Tarkaanfii itti aanuuf Mengistu kallattiin quunnami.",
      },
      available_meeting_scheduled: {
        label: "Jira — walgahiin qabameera",
        sentence: "Tarreeffamni kun qophaa'aadha, walgahiin kees qabameera.",
        nextStep: "Yeroo fi iddoo walgahii fuula Walgahiiwwanii irratti ilaali.",
      },
      other: {
        label: "Kan biraa",
        sentence: "Gaaffiin kee Mengistu Dealer biratti mirkanaa'eera.",
        nextStep: "Tarkaanfii itti aanuuf Mengistu waliin quunnamtii itti fufi.",
      },
    },
    rejectReasons: {
      already_taken: {
        label: "Duraan fudhatameera / gurgurameera",
        sentence: "Dhiifama, tarreeffamni kun duraan fudhatameera ykn gurgurameera.",
        nextStep: "Filannoowwan biroo qophaa'an yeroo kamuu Mengistu Dealer irratti ilaaluu dandeessa.",
      },
      price_mismatch: {
        label: "Gatiin wal hin simu",
        sentence: "Dhiifama, gatiin gaafatame tarreeffama kana waliin wal hin simne.",
        nextStep: "Filannoowwan bajata keetiin walsiman ilaaluuf Mengistu quunnami.",
      },
      need_more_info: {
        label: "Odeeffannoo dabalataa barbaachisa",
        sentence: "Gaaffii kana osoo hin mirkaneessin dura odeeffannoo dabalataa barbaanna.",
        nextStep: "Odeeffannoo dabalataa waliin deebii ergi ykn Mengistu kallattiin quunnami.",
      },
      date_unavailable: {
        label: "Guyyaa sanatti hin mijatu",
        sentence: "Guyyaan ykn sa'aatiin filatame daawwannaa ykn walgahiif hin mijatu.",
        nextStep: "Maaloo guyyaa fi sa'aatii biraa eeruun nuuf ergi.",
      },
      other: {
        label: "Kan biraa",
        sentence: "Yeroo ammaatti gaaffii kana mirkaneessuu hin dandeenye.",
        nextStep: "Gaaffii yoo qabaatte ykn tarreeffama walfakkaatu ilaaluu yoo barbaadde Mengistu quunnami.",
      },
    },
  },
  አማርኛ: {
    greeting: (name) => `ሰላም ${name}፣`,
    listingLine: (listing) => `ዝርዝር: ${listing}`,
    decisionLine: (decisionText) => `ውሳኔ: ${decisionText}`,
    approveDecisionLabel: "ጸድቋል",
    rejectDecisionLabel: "አልጸደቀም",
    approveSubject: (listing) => `ከMengistu Dealer የመጣ መልእክት: ${listing} — ጸድቋል`,
    rejectSubject: (listing) => `ከMengistu Dealer የመጣ መልእክት: ${listing}`,
    approveNotifTitle: "ጥያቄዎ ጸድቋል",
    rejectNotifTitle: "ጥያቄዎ አልጸደቀም",
    approveMeetingNotifTitle: "ቀጠሮዎ ጸድቋል",
    rejectMeetingNotifTitle: "ቀጠሮዎ አልጸደቀም",
    meetingDetailsLine: (date, time, location) =>
      `የተያዘ / የተመረጠ ጊዜ: ${date}${time ? ` በ ${time}` : ""}${location ? ` • ${location}` : ""}`,
    notePrefix: "ማስታወሻ:",
    signOff: "ከሰላምታ ጋር፣\nMengistu Dealer",
    approveReasons: {
      available_viewing: {
        label: "ይገኛል — ለጉብኝት ይምጡ",
        sentence: "መልካም ዜና — ይህ ዝርዝር ይገኛል እና ለጉብኝት ዝግጁ ነው።",
        nextStep: "የሚመጡበትን ሰዓት ለማረጋገጥ እባክዎ Mengistuን ያነጋግሩ።",
      },
      available_price_confirmed: {
        label: "ይገኛል — ዋጋው ተረጋግጧል",
        sentence: "ይህ ዝርዝር ይገኛል እና ዋጋው ተረጋግጧል።",
        nextStep: "ለቀጣዩ ሂደት እባክዎ Mengistuን በቀጥታ ያነጋግሩ።",
      },
      available_meeting_scheduled: {
        label: "ይገኛል — ቀጠሮ ተይዟል",
        sentence: "ይህ ዝርዝር ይገኛል እና ቀጠሮዎ ተይዟል።",
        nextStep: "የቀጠሮውን ሰዓት እና ቦታ በቀጠሮዎች ገጽ ላይ ይመልከቱ።",
      },
      other: {
        label: "ሌላ",
        sentence: "ጥያቄዎ በMengistu Dealer ጸድቋል።",
        nextStep: "ለቀጣይ ዝርዝሮች እባክዎ ከMengistu ጋር ይገናኙ።",
      },
    },
    rejectReasons: {
      already_taken: {
        label: "አስቀድሞ ተይዟል / ተሽጧል",
        sentence: "ይቅርታ፣ ይህ ዝርዝር አስቀድሞ ተይዟል ወይም ተሽጧል።",
        nextStep: "በMengistu Dealer ላይ ሌሎች የሚገኙ አማራጮችን በማንኛውም ጊዜ መመልከት ይችላሉ።",
      },
      price_mismatch: {
        label: "ዋጋው አይጣጣምም",
        sentence: "ይቅርታ፣ የተጠየቀው ዋጋ ከዚህ ዝርዝር ጋር አልተጣጣመም።",
        nextStep: "ከበጀትዎ ጋር የሚስማሙ ሌሎች አማራጮችን ለማየት Mengistuን ያነጋግሩ።",
      },
      need_more_info: {
        label: "ተጨማሪ መረጃ ያስፈልጋል",
        sentence: "ይህን ጥያቄ ከማጽደቃችን በፊት ተጨማሪ መረጃ እንፈልጋለን።",
        nextStep: "እባክዎ ተጨማሪ ዝርዝሮችን ይላኩ ወይም Mengistuን በቀጥታ ያነጋግሩ።",
      },
      date_unavailable: {
        label: "በዚያ ቀን አይገኝም",
        sentence: "የተመረጠው ቀን ወይም ሰዓት ለጉብኝት ወይም ለቀጠሮ አይመችም።",
        nextStep: "እባክዎ ሌላ ቀን እና ሰዓት ይጠቁሙን፣ በደስታ እናዘጋጃለን።",
      },
      other: {
        label: "ሌላ",
        sentence: "በአሁኑ ጊዜ ይህን ጥያቄ ማጽደቅ አልቻልንም።",
        nextStep: "ጥያቄ ካለዎት ወይም ተመሳሳይ ዝርዝሮችን ማየት ከፈለጉ Mengistuን ያነጋግሩ።",
      },
    },
  },
};

export const APPROVE_REASON_IDS: ApproveReasonId[] = [
  "available_viewing",
  "available_price_confirmed",
  "available_meeting_scheduled",
  "other",
];

export const REJECT_REASON_IDS: RejectReasonId[] = [
  "already_taken",
  "price_mismatch",
  "need_more_info",
  "date_unavailable",
  "other",
];

export function buildClientReplyEmail(params: {
  target: ReplyTargetContext;
  decision: ReplyDecision;
  reasonId: ReplyReasonId;
  optionalNote?: string;
  language: Language;
  messageMode: ReplyMessageMode;
  customMessage?: string;
}): BuiltClientReply {
  const {
    target,
    decision,
    reasonId,
    optionalNote,
    language,
    messageMode,
    customMessage,
  } = params;

  const langCopy = EMAIL_COPY_BY_LANGUAGE[language];
  const decisionLabel =
    decision === "approve"
      ? langCopy.approveDecisionLabel
      : langCopy.rejectDecisionLabel;

  const reasonEntry: ReasonStrings =
    decision === "approve"
      ? langCopy.approveReasons[
          (reasonId in langCopy.approveReasons
            ? reasonId
            : "other") as ApproveReasonId
        ]
      : langCopy.rejectReasons[
          (reasonId in langCopy.rejectReasons
            ? reasonId
            : "other") as RejectReasonId
        ];

  const subject =
    decision === "approve"
      ? langCopy.approveSubject(target.listingTitle)
      : langCopy.rejectSubject(target.listingTitle);

  const headerLines = [
    langCopy.greeting(target.clientName),
    "",
    langCopy.listingLine(target.listingTitle),
    langCopy.decisionLine(decisionLabel),
  ];

  const trimmedNote = optionalNote?.trim() ?? "";
  const trimmedCustom = customMessage?.trim() ?? "";

  let bodyLines: string[];

  if (messageMode === "custom" && trimmedCustom.length > 0) {
    bodyLines = [...headerLines, "", trimmedCustom, "", langCopy.signOff];
  } else {
    bodyLines = [...headerLines, "", reasonEntry.sentence];
    if (trimmedNote) {
      bodyLines.push(`${langCopy.notePrefix} ${trimmedNote}`);
    }
    if (target.preferredDate) {
      bodyLines.push(
        langCopy.meetingDetailsLine(
          target.preferredDate,
          target.preferredTime,
          target.location,
        ),
      );
    }
    bodyLines.push("", reasonEntry.nextStep, "", langCopy.signOff);
  }

  const notificationTitle =
    target.kind === "meeting"
      ? decision === "approve"
        ? langCopy.approveMeetingNotifTitle
        : langCopy.rejectMeetingNotifTitle
      : decision === "approve"
        ? langCopy.approveNotifTitle
        : langCopy.rejectNotifTitle;

  const notificationMessage =
    messageMode === "custom" && trimmedCustom.length > 0
      ? `${target.listingTitle} (${decisionLabel}) — ${reasonEntry.label}: ${trimmedCustom}`
      : `${target.listingTitle} (${decisionLabel}) — ${reasonEntry.label}${
          trimmedNote ? `. ${trimmedNote}` : ""
        }`;

  return {
    subject,
    body: bodyLines.join("\n"),
    notificationTitle,
    notificationMessage,
    decisionLabel,
    reasonLabel: reasonEntry.label,
  };
}

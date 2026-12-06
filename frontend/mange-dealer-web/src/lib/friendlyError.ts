import { ApiClientError, isOfflineError } from "./api";
import type { Language } from "./language";

export type FriendlyErrorContext =
  | "general"
  | "loadPage"
  | "loadListings"
  | "loadListing"
  | "loadContact"
  | "loadDashboard"
  | "loadSaved"
  | "loadRequests"
  | "requestDetail"
  | "loadMeetings"
  | "loadNotifications"
  | "loadClients"
  | "loadClientDetail"
  | "loadSettings"
  | "loadAuditLogs"
  | "loadStats"
  | "login"
  | "signup"
  | "session"
  | "save"
  | "unsave"
  | "submitRequest"
  | "scheduleMeeting"
  | "rescheduleMeeting"
  | "cancelMeeting"
  | "updateMeeting"
  | "updateStatus"
  | "markNotification"
  | "deleteNotification"
  | "clearNotifications"
  | "saveListing"
  | "uploadMedia"
  | "reorderMedia"
  | "setCover"
  | "deleteMedia"
  | "saveSettings"
  | "saveNote"
  | "deleteNote"
  | "sendReply"
  | "loadWanted"
  | "submitWanted"
  | "loadChat"
  | "sendChat"
  | "forgotPassword"
  | "resetPassword";

type ErrorCopy = {
  offline: string;
  timeout: string;
  network: string;
  unauthorized: string;
  loginInvalid: string;
  signupConflict: string;
  forbidden: string;
  notFound: string;
  contexts: Record<FriendlyErrorContext, string>;
};

const ERROR_DICTIONARY: Record<Language, ErrorCopy> = {
  English: {
    offline:
      "You are offline. Please check your internet connection and try again.",
    timeout:
      "This is taking too long. Please check your internet connection and try again.",
    network:
      "We could not connect right now. Please check your internet connection and try again.",
    unauthorized: "Your session ended. Please sign in again.",
    loginInvalid:
      "Your email or password is not correct. Please check and try again.",
    signupConflict:
      "An account with this email already exists. Please sign in instead.",
    forbidden: "You cannot perform this action with your account.",
    notFound: "We could not find what you were looking for.",
    contexts: {
      general: "Something went wrong. Please try again.",
      loadPage: "This page did not load. Please try again.",
      loadListings: "Listings did not load right now. Please try again.",
      loadListing: "This listing did not load. Please try again.",
      loadContact: "Contact details did not load right now. Please try again.",
      loadDashboard: "Some dashboard details did not load. Please try again.",
      loadSaved: "Your saved listings did not load. Please try again.",
      loadRequests: "Requests did not load. Please try again.",
      requestDetail: "Request details did not load. Please try again.",
      loadMeetings: "Meetings did not load. Please try again.",
      loadNotifications: "Notifications did not load. Please try again.",
      loadClients: "Clients did not load. Please try again.",
      loadClientDetail: "Client details did not load. Please try again.",
      loadSettings: "Contact settings did not load. Please try again.",
      loadAuditLogs: "Activity history did not load. Please try again.",
      loadStats: "Statistics did not load. Please try again.",
      login: "We could not sign you in right now. Please try again.",
      signup:
        "We could not create your account right now. Please check your details and try again.",
      session:
        "We could not verify your account right now. Please check your internet connection and try again.",
      save: "This listing could not be saved. Please try again.",
      unsave:
        "This listing could not be removed from saved items. Please try again.",
      submitRequest: "Your request could not be sent. Please try again.",
      scheduleMeeting: "This meeting could not be scheduled. Please try again.",
      rescheduleMeeting:
        "This meeting could not be rescheduled. Please try again.",
      cancelMeeting: "This meeting could not be cancelled. Please try again.",
      updateMeeting: "This meeting could not be updated. Please try again.",
      updateStatus: "The status could not be updated. Please try again.",
      markNotification: "This notification could not be updated. Please try again.",
      deleteNotification:
        "This notification could not be deleted. Please try again.",
      clearNotifications:
        "Notifications could not be cleared. Please try again.",
      saveListing: "Your listing could not be saved. Please try again.",
      uploadMedia:
        "Your photo or video could not be uploaded. Please try again.",
      reorderMedia: "Photo order could not be updated. Please try again.",
      setCover: "The cover photo could not be updated. Please try again.",
      deleteMedia: "This photo or video could not be removed. Please try again.",
      saveSettings: "Contact settings could not be saved. Please try again.",
      saveNote: "Your note could not be saved. Please try again.",
      deleteNote: "This note could not be deleted. Please try again.",
      sendReply: "Your reply could not be sent right now. Please try again.",
      loadWanted: "Wanted requests did not load right now. Please try again.",
      submitWanted: "Your request could not be sent right now. Please try again.",
      loadChat: "Messages did not load right now. Please try again.",
      sendChat: "Your message could not be sent right now. Please try again.",
      forgotPassword:
        "We could not process your request right now. Please try again.",
      resetPassword:
        "We could not reset your password right now. Please try again.",
    },
  },
  "Afaan Oromo": {
    offline:
      "Intarneetiirraa adda citaniittu. Maaloo walqunnamtii intarneetii keessan mirkaneeffadhaatii irra deebi'aa yaalaa.",
    timeout:
      "Kunis yeroo dheeraa fudhachaa jira. Maaloo walqunnamtii intarneetii keessan mirkaneeffadhaatii irra deebi'aa yaalaa.",
    network:
      "Amma walqunnamuun hin danda'amne. Maaloo walqunnamtii intarneetii keessan mirkaneeffadhaatii irra deebi'aa yaalaa.",
    unauthorized: "Turtii keessan xumurameera. Maaloo irra deebi'aa seenaa.",
    loginInvalid:
      "Imeeliin ykn jechi icciitii keessan sirrii miti. Maaloo mirkaneeffadhaatii irra deebi'aa yaalaa.",
    signupConflict:
      "Herregni imeelii kanaan duraan ni jira. Maaloo bakka isaa seenaa.",
    forbidden: "Herrega keessaniin gocha kana raawwachuu hin dandeessan.",
    notFound: "Wanti barbaaddan kun argamuu hin dandeenye.",
    contexts: {
      general: "Rakkoon uumameera. Maaloo irra deebi'aa yaalaa.",
      loadPage: "Fuulli kun hin banamne. Maaloo irra deebi'aa yaalaa.",
      loadListings:
        "Tarreen amma hin fe'amne. Maaloo irra deebi'aa yaalaa.",
      loadListing: "Tarreen kun hin fe'amne. Maaloo irra deebi'aa yaalaa.",
      loadContact:
        "Odeeffannoon quunnamtii amma hin fe'amne. Maaloo irra deebi'aa yaalaa.",
      loadDashboard:
        "Odeeffannoon daashboordii tokko tokko hin fe'amne. Maaloo irra deebi'aa yaalaa.",
      loadSaved:
        "Tarreewwan olkeewwattan hin fe'amne. Maaloo irra deebi'aa yaalaa.",
      loadRequests: "Gaaffileen hin fe'amne. Maaloo irra deebi'aa yaalaa.",
      requestDetail:
        "Bal'inni gaaffii hin fe'amne. Maaloo irra deebi'aa yaalaa.",
      loadMeetings: "Wal-argiiwwan hin fe'amne. Maaloo irra deebi'aa yaalaa.",
      loadNotifications:
        "Beeksisoonni hin fe'amne. Maaloo irra deebi'aa yaalaa.",
      loadClients: "Maamiltoonni hin fe'amne. Maaloo irra deebi'aa yaalaa.",
      loadClientDetail:
        "Odeeffannoon maamilaa hin fe'amne. Maaloo irra deebi'aa yaalaa.",
      loadSettings:
        "Qindaa'inni quunnamtii hin fe'amne. Maaloo irra deebi'aa yaalaa.",
      loadAuditLogs:
        "Seenaan hojii hin fe'amne. Maaloo irra deebi'aa yaalaa.",
      loadStats: "Istaatistiksiin hin fe'amne. Maaloo irra deebi'aa yaalaa.",
      login: "Amma seenuun hin danda'amne. Maaloo irra deebi'aa yaalaa.",
      signup:
        "Amma herrega banuun hin danda'amne. Maaloo odeeffannoo keessan mirkaneeffadhaatii irra deebi'aa yaalaa.",
      session:
        "Amma herrega keessan mirkaneessuun hin danda'amne. Maaloo walqunnamtii intarneetii keessan mirkaneeffadhaatii irra deebi'aa yaalaa.",
      save: "Tarree kana olkaa'uun hin danda'amne. Maaloo irra deebi'aa yaalaa.",
      unsave:
        "Tarree kana keessaa haquun hin danda'amne. Maaloo irra deebi'aa yaalaa.",
      submitRequest:
        "Gaaffiin keessan ergamuu hin dandeenye. Maaloo irra deebi'aa yaalaa.",
      scheduleMeeting:
        "Wal-argii kana qopheessuun hin danda'amne. Maaloo irra deebi'aa yaalaa.",
      rescheduleMeeting:
        "Yeroo wal-argii kana jijjiiruun hin danda'amne. Maaloo irra deebi'aa yaalaa.",
      cancelMeeting:
        "Wal-argii kana haquun hin danda'amne. Maaloo irra deebi'aa yaalaa.",
      updateMeeting:
        "Wal-argii kana haaromsuun hin danda'amne. Maaloo irra deebi'aa yaalaa.",
      updateStatus:
        "Haala isaa jijjiiruun hin danda'amne. Maaloo irra deebi'aa yaalaa.",
      markNotification:
        "Beeksisa kana haaromsuun hin danda'amne. Maaloo irra deebi'aa yaalaa.",
      deleteNotification:
        "Beeksisa kana haquun hin danda'amne. Maaloo irra deebi'aa yaalaa.",
      clearNotifications:
        "Beeksisoota hunda haquun hin danda'amne. Maaloo irra deebi'aa yaalaa.",
      saveListing:
        "Tarreen kun olkaa'amuu hin dandeenye. Maaloo irra deebi'aa yaalaa.",
      uploadMedia:
        "Suuraan ykn viidiyoon keessan fe'amuu hin dandeenye. Maaloo irra deebi'aa yaalaa.",
      reorderMedia:
        "Tartiiba suuraa jijjiiruun hin danda'amne. Maaloo irra deebi'aa yaalaa.",
      setCover:
        "Suuraa qolaa jijjiiruun hin danda'amne. Maaloo irra deebi'aa yaalaa.",
      deleteMedia:
        "Suuraa ykn viidiyoo kana haquun hin danda'amne. Maaloo irra deebi'aa yaalaa.",
      saveSettings:
        "Qindaa'inni quunnamtii olkaa'amuu hin dandeenye. Maaloo irra deebi'aa yaalaa.",
      saveNote:
        "Yaadannoon keessan olkaa'amuu hin dandeenye. Maaloo irra deebi'aa yaalaa.",
      deleteNote:
        "Yaadannoo kana haquun hin danda'amne. Maaloo irra deebi'aa yaalaa.",
      sendReply:
        "Deebiin keessan amma ergamuu hin dandeenye. Maaloo irra deebi'aa yaalaa.",
      loadWanted:
        "Gaaffileen fedhii maamiltootaa amma hin fe'amne. Maaloo irra deebi'aa yaalaa.",
      submitWanted:
        "Gaaffiin keessan amma ergamuu hin dandeenye. Maaloo irra deebi'aa yaalaa.",
      loadChat: "Ergaaleen amma hin fe'amne. Maaloo irra deebi'aa yaalaa.",
      sendChat: "Ergaan keessan amma ergamuu hin dandeenye. Maaloo irra deebi'aa yaalaa.",
      forgotPassword:
        "Gaaffii keessan amma keessummeessuun hin danda'amne. Maaloo irra deebi'aa yaalaa.",
      resetPassword:
        "Jecha icciitii keessan amma haaromsuun hin danda'amne. Maaloo irra deebi'aa yaalaa.",
    },
  },
  አማርኛ: {
    offline:
      "ከኢንተርኔት ጋር አልተገናኙም። እባክዎ የኢንተርኔት ግንኙነትዎን ያረጋግጡና እንደገና ይሞክሩ።",
    timeout:
      "ይህ ከሚገባው በላይ ጊዜ እየወሰደ ነው። እባክዎ የኢንተርኔት ግንኙነትዎን ያረጋግጡና እንደገና ይሞክሩ።",
    network:
      "አሁን መገናኘት አልተቻለም። እባክዎ የኢንተርኔት ግንኙነትዎን ያረጋግጡና እንደገና ይሞክሩ።",
    unauthorized: "የመግቢያ ጊዜዎ አልቋል። እባክዎ እንደገና ይግቡ።",
    loginInvalid:
      "ኢሜይልዎ ወይም የይለፍ ቃልዎ ትክክል አይደለም። እባክዎ ያረጋግጡና እንደገና ይሞክሩ።",
    signupConflict:
      "በዚህ ኢሜይል የተከፈተ መለያ አስቀድሞ አለ። እባክዎ በዚያ ይግቡ።",
    forbidden: "በዚህ መለያ ይህን ተግባር ማከናወን አይችሉም።",
    notFound: "የፈለጉት መረጃ ሊገኝ አልቻለም።",
    contexts: {
      general: "የሆነ ችግር ተፈጥሯል። እባክዎ እንደገና ይሞክሩ።",
      loadPage: "ይህ ገጽ መጫን አልቻለም። እባክዎ እንደገና ይሞክሩ።",
      loadListings: "ዝርዝሮች አሁን መጫን አልቻሉም። እባክዎ እንደገና ይሞክሩ።",
      loadListing: "ይህ ዝርዝር መጫን አልቻለም። እባክዎ እንደገና ይሞክሩ።",
      loadContact: "የመገኛ መረጃ አሁን መጫን አልቻለም። እባክዎ እንደገና ይሞክሩ።",
      loadDashboard: "አንዳንድ የዳሽቦርድ መረጃዎች መጫን አልቻሉም። እባክዎ እንደገና ይሞክሩ።",
      loadSaved: "የተቀመጡ ዝርዝሮችዎ መጫን አልቻሉም። እባክዎ እንደገና ይሞክሩ።",
      loadRequests: "ጥያቄዎች መጫን አልቻሉም። እባክዎ እንደገና ይሞክሩ።",
      requestDetail: "የጥያቄው ዝርዝር መጫን አልቻለም። እባክዎ እንደገና ይሞክሩ።",
      loadMeetings: "ቀጠሮዎች መጫን አልቻሉም። እባክዎ እንደገና ይሞክሩ።",
      loadNotifications: "ማሳወቂያዎች መጫን አልቻሉም። እባክዎ እንደገና ይሞክሩ።",
      loadClients: "ደንበኞች መጫን አልቻሉም። እባክዎ እንደገና ይሞክሩ።",
      loadClientDetail: "የደንበኛው መረጃ መጫን አልቻለም። እባክዎ እንደገና ይሞክሩ።",
      loadSettings: "የመገኛ ቅንብሮች መጫን አልቻሉም። እባክዎ እንደገና ይሞክሩ።",
      loadAuditLogs: "የእንቅስቃሴ ታሪክ መጫን አልቻለም። እባክዎ እንደገና ይሞክሩ።",
      loadStats: "ስታቲስቲክስ መጫን አልቻለም። እባክዎ እንደገና ይሞክሩ።",
      login: "አሁን መግባት አልተቻለም። እባክዎ እንደገና ይሞክሩ።",
      signup:
        "አሁን መለያዎን መፍጠር አልተቻለም። እባክዎ መረጃዎን ያረጋግጡና እንደገና ይሞክሩ።",
      session:
        "መለያዎን አሁን ማረጋገጥ አልተቻለም። እባክዎ የኢንተርኔት ግንኙነትዎን ያረጋግጡና እንደገና ይሞክሩ።",
      save: "ይህን ዝርዝር ማስቀመጥ አልተቻለም። እባክዎ እንደገና ይሞክሩ።",
      unsave: "ይህን ዝርዝር ከተቀመጡት ማስወገድ አልተቻለም። እባክዎ እንደገና ይሞክሩ።",
      submitRequest: "ጥያቄዎ መላክ አልቻለም። እባክዎ እንደገና ይሞክሩ።",
      scheduleMeeting: "ይህን ቀጠሮ ማስያዝ አልተቻለም። እባክዎ እንደገና ይሞክሩ።",
      rescheduleMeeting: "ይህን ቀጠሮ ማስተላለፍ አልተቻለም። እባክዎ እንደገና ይሞክሩ።",
      cancelMeeting: "ይህን ቀጠሮ መሰረዝ አልተቻለም። እባክዎ እንደገና ይሞክሩ።",
      updateMeeting: "ይህን ቀጠሮ ማዘመን አልተቻለም። እባክዎ እንደገና ይሞክሩ።",
      updateStatus: "ሁኔታውን ማዘመን አልተቻለም። እባክዎ እንደገና ይሞክሩ።",
      markNotification: "ይህን ማሳወቂያ ማዘመን አልተቻለም። እባክዎ እንደገና ይሞክሩ።",
      deleteNotification: "ይህን ማሳወቂያ መሰረዝ አልተቻለም። እባክዎ እንደገና ይሞክሩ።",
      clearNotifications: "ማሳወቂያዎችን ማጽዳት አልተቻለም። እባክዎ እንደገና ይሞክሩ።",
      saveListing: "ዝርዝርዎ መቀመጥ አልቻለም። እባክዎ እንደገና ይሞክሩ።",
      uploadMedia: "ፎቶዎ ወይም ቪዲዮዎ መጫን አልቻለም። እባክዎ እንደገና ይሞክሩ።",
      reorderMedia: "የፎቶ ቅደም ተከተል መቀየር አልቻለም። እባክዎ እንደገና ይሞክሩ።",
      setCover: "የሽፋን ፎቶውን ማዘመን አልተቻለም። እባክዎ እንደገና ይሞክሩ።",
      deleteMedia: "ይህን ፎቶ ወይም ቪዲዮ ማስወገድ አልተቻለም። እባክዎ እንደገና ይሞክሩ።",
      saveSettings: "የመገኛ ቅንብሮች መቀመጥ አልቻሉም። እባክዎ እንደገና ይሞክሩ።",
      saveNote: "ማስታወሻዎ መቀመጥ አልቻለም። እባክዎ እንደገና ይሞክሩ።",
      deleteNote: "ይህን ማስታወሻ መሰረዝ አልቻለም። እባክዎ እንደገና ይሞክሩ።",
      sendReply: "መልስዎ አሁን መላክ አልቻለም። እባክዎ እንደገና ይሞክሩ።",
      loadWanted: "የደንበኞች ፍላጎት ጥያቄዎች አሁን መጫን አልቻሉም። እባክዎ እንደገና ይሞክሩ።",
      submitWanted: "ጥያቄዎ አሁን መላክ አልቻለም። እባክዎ እንደገና ይሞክሩ።",
      loadChat: "መልዕክቶች አሁን መጫን አልቻሉም። እባክዎ እንደገና ይሞክሩ።",
      sendChat: "መልዕክትዎ አሁን መላክ አልቻለም። እባክዎ እንደገና ይሞክሩ።",
      forgotPassword:
        "ጥያቄዎን አሁን ማስተናገድ አልተቻለም። እባክዎ እንደገና ይሞክሩ።",
      resetPassword:
        "የይለፍ ቃልዎን አሁን መቀየር አልተቻለም። እባክዎ እንደገና ይሞክሩ።",
    },
  },
};

export function getOfflineMessage(language: Language): string {
  return (ERROR_DICTIONARY[language] ?? ERROR_DICTIONARY.English).offline;
}

export function getFriendlyErrorMessage(
  error: unknown,
  language: Language,
  context: FriendlyErrorContext = "general",
): string {
  const dict = ERROR_DICTIONARY[language] ?? ERROR_DICTIONARY.English;

  if (typeof navigator !== "undefined" && navigator.onLine === false) {
    return dict.offline;
  }

  if (error instanceof ApiClientError) {
    if (error.code === "offline") {
      return dict.offline;
    }
    if (error.code === "timeout") {
      return dict.timeout;
    }
    if (error.code === "network") {
      return dict.network;
    }
    if (error.status === 401) {
      return context === "login" ? dict.loginInvalid : dict.unauthorized;
    }
    if (error.status === 403) {
      return dict.forbidden;
    }
    if (error.status === 409 && context === "signup") {
      return dict.signupConflict;
    }
    if (error.status === 404) {
      return context === "loadListing" ||
        context === "loadClientDetail" ||
        context === "requestDetail"
        ? dict.contexts[context]
        : dict.notFound;
    }
    return dict.contexts[context] ?? dict.contexts.general;
  }

  if (isOfflineError(error)) {
    return dict.offline;
  }

  return dict.contexts[context] ?? dict.contexts.general;
}

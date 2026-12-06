"use client";

import { useLanguage, type Language } from "./language";

export type { Language };
export { SUPPORTED_LANGUAGES, setStoredLanguage, useLanguage } from "./language";

export function getHtmlLang(language: Language): "en" | "om" | "am" {
  switch (language) {
    case "Afaan Oromo":
      return "om";
    case "አማርኛ":
      return "am";
    default:
      return "en";
  }
}

export type TranslationDictionary = {
  nav: {
    home: string;
    howItWorks: string;
    explore: string;
    about: string;
    contact: string;
    signIn: string;
    dashboard: string;
    menu: string;
    close: string;
    languageLabel: string;
    switchToDark: string;
    switchToLight: string;
    darkShort: string;
    lightShort: string;
  };
  clientNav: {
    clientArea: string;
    brandSub: string;
    overview: string;
    saved: string;
    requests: string;
    meetings: string;
    chat: string;
    notifications: string;
    profile: string;
    explore: string;
    explorePublic: string;
    signOut: string;
  };
  adminNav: {
    adminPanel: string;
    brandSub: string;
    overview: string;
    listings: string;
    clients: string;
    requests: string;
    meetings: string;
    chat: string;
    statistics: string;
    settings: string;
    auditLogs: string;
    alerts: string;
    publicSite: string;
    signOut: string;
  };
  common: {
    loading: string;
    retry: string;
    retryLiveApi: string;
    refresh: string;
    cancel: string;
    keep: string;
    open: string;
    previous: string;
    next: string;
    today: string;
    all: string;
    openInOpenStreetMap: string;
    locationMapHeading: string;
    officeMapHeading: string;
    mapNoCoordsNote: string;
    mapLoadFailedNote: string;
    mapInteractiveNote: string;
    videoLabel: string;
    videoUnavailable: string;
    noOnlineNegotiationShort: string;
  };
  home: {
    name: string;
    subtitle: string;
    headline: string;
    paragraph: string;
    howItWorks: string;
    explore: string;
    aboutMe: string;
    signInUp: string;
    contactLink: string;
    note: string;
    languageLabel: string;
    skipIntro: string;
  };
  explore: {
    eyebrow: string;
    heading: string;
    subtitle: string;
    searchPlaceholder: string;
    allTypes: string;
    typeRent: string;
    typeSale: string;
    minPricePlaceholder: string;
    maxPricePlaceholder: string;
    sortLabel: string;
    sortDefault: string;
    sortPriceAsc: string;
    sortPriceDesc: string;
    sortTitleAsc: string;
    reset: string;
    showing: string;
    of: string;
    listingsWord: string;
    noNegotiation: string;
    details: string;
    save: string;
    saved: string;
    contact: string;
    loadMore: string;
    loadingMore: string;
    loadingLabel: string;
    emptyTitle: string;
    emptyBody: string;
    noMatchesTitle: string;
    noMatchesBody: string;
    clearFilters: string;
    retryApi: string;
    stillConnecting: string;
    connectionFailed: string;
    viewSaved: string;
    fallbackNoApi: string;
    fallbackWithErrorPrefix: string;
    signInToSave: string;
    savedToAccount: string;
    saveFailed: string;
    unsaveFailed: string;
    removedFromSaved: string;
    alreadySaved: string;
    savedToPreview: string;
    categories: Record<
      "All" | "Apartment" | "House" | "Car" | "Land" | "Hall" | "Guest House",
      string
    >;
    statuses: Record<"Available" | "Booked" | "New" | "Verified" | "Pending", string>;
  };
  listingDetail: {
    backToExplore: string;
    featuresHeading: string;
    locationHeading: string;
    interestedHeading: string;
    interestedBody: string;
    noNegotiation: string;
    mediaPolicyTitle: string;
    mediaPolicyBody: string;
    signInToRequest: string;
    createAccountToBook: string;
    requestListing: string;
    saveListing: string;
    saved: string;
    viewSaved: string;
    coverLabel: string;
    mediaWord: string;
    previousPhoto: string;
    nextPhoto: string;
    loadingLabel: string;
    notFoundTitle: string;
    notFoundBody: string;
    errorTitle: string;
    errorFallbackBody: string;
    tryAgain: string;
    fallbackNoApi: string;
    fallbackWithErrorPrefix: string;
    signInToSave: string;
    savedToAccount: string;
    saveFailed: string;
    unsaveFailed: string;
    removedFromSaved: string;
    alreadySaved: string;
    savedToPreview: string;
  };
  howItWorks: {
    eyebrow: string;
    heading: string;
    intro: string;
    exploreCta: string;
    signInCta: string;
    stepsEyebrow: string;
    stepsHeading: string;
    publicEyebrow: string;
    publicHeading: string;
    publicBody: string;
    checklistHeading: string;
    steps: { number: string; title: string; text: string }[];
    clientFeatures: string[];
  };
  about: {
    eyebrow: string;
    heading: string;
    intro: string;
    openLabel: string;
    roleLabel: string;
    portraitCaption: string;
    cards: { number: string; title: string; text: string; href: string }[];
  };
  aboutProfile: {
    backToAbout: string;
    eyebrow: string;
    heading: string;
    intro: string;
    contactCta: string;
    exploreCta: string;
    roleLabel: string;
    portraitCaption: string;
    trustPoints: { number: string; title: string; text: string }[];
  };
  aboutServices: {
    backToAbout: string;
    eyebrow: string;
    heading: string;
    intro: string;
    nextStepEyebrow: string;
    nextStepHeading: string;
    nextStepBody: string;
    exploreCta: string;
    contactCta: string;
    services: {
      number: string;
      title: string;
      text: string;
      examples: string[];
    }[];
  };
  aboutContact: {
    backToAbout: string;
    eyebrow: string;
    heading: string;
    intro: string;
    directChannelsHeading: string;
    socialHeading: string;
    officeHeading: string;
    officeLocationLabel: string;
    hoursLabel: string;
    emptyHeading: string;
    emptyBody: string;
    ctaButton: string;
    retryButton: string;
    loadingLabel: string;
    fallbackNoApi: string;
    fallbackWithErrorPrefix: string;
    channelLabels: {
      phone: string;
      whatsapp: string;
      email: string;
      telegram: string;
    };
    channelDescriptions: {
      phone: string;
      whatsapp: string;
      email: string;
      telegram: string;
    };
  };
  login: {
    eyebrow: string;
    heading: string;
    intro: string;
    continueToPrefix: string;
    noNegotiationHeading: string;
    noNegotiationBody: string;
    tabSignIn: string;
    tabCreateAccount: string;
    welcomeBack: string;
    createYourAccount: string;
    signInPrompt: string;
    registerPrompt: string;
    fullNameLabel: string;
    fullNamePlaceholder: string;
    emailLabel: string;
    emailPlaceholder: string;
    phoneLabel: string;
    optionalLabel: string;
    passwordLabel: string;
    passwordPlaceholderLogin: string;
    passwordPlaceholderSignup: string;
    submittingSignIn: string;
    submittingCreate: string;
    noAccountPrompt: string;
    createOneLink: string;
    haveAccountPrompt: string;
    signInLink: string;
    signedInLabel: string;
    demoSessionLabel: string;
    continueToClient: string;
    benefits: { title: string; text: string }[];
    validation: {
      nameShort: string;
      nameLong: string;
      phoneInvalid: string;
      emailInvalid: string;
      passwordRequired: string;
      passwordShort: string;
      passwordLong: string;
    };
  };
  meetings: {
    clientEyebrow: string;
    clientHeading: string;
    clientSubtitle: string;
    requestViewingCta: string;
    adminEyebrow: string;
    adminHeading: string;
    adminSubtitle: string;
    newAppointmentEyebrow: string;
    scheduleMeetingHeading: string;
    listView: string;
    calendarView: string;
    all: string;
    scheduled: string;
    completed: string;
    cancelled: string;
    modeInPerson: string;
    modePhone: string;
    modeVideo: string;
    dateLabel: string;
    timeLabel: string;
    locationLabel: string;
    modeLabel: string;
    statusLabel: string;
    noteLabel: string;
    viewListing: string;
    openMapLink: string;
    reschedule: string;
    cancelMeeting: string;
    markCompleted: string;
    confirmCancel: string;
    yesCancel: string;
    cancelling: string;
    rescheduleHeading: string;
    newDateLabel: string;
    newTimeLabel: string;
    noteOptionalLabel: string;
    saveNewTime: string;
    saving: string;
    noMeetingsEmpty: string;
    noMeetingsBody: string;
    goToRequests: string;
    noMeetingsOnDate: string;
    selectDateHint: string;
    showingDatePrefix: string;
    clearDateFilter: string;
    pastDateRejected: string;
    weekdaysShort: [string, string, string, string, string, string, string];
    monthNames: [
      string,
      string,
      string,
      string,
      string,
      string,
      string,
      string,
      string,
      string,
      string,
      string,
    ];
  };
};

export const translations: Record<Language, TranslationDictionary> = {
  English: {
    nav: {
      home: "Home",
      howItWorks: "How It Works",
      explore: "Explore",
      about: "About",
      contact: "Contact",
      signIn: "Sign In / Up",
      dashboard: "Dashboard",
      menu: "Menu",
      close: "Close",
      languageLabel: "Choose language",
      switchToDark: "Switch to dark mode",
      switchToLight: "Switch to light mode",
      darkShort: "Dark",
      lightShort: "Light",
    },
    clientNav: {
      clientArea: "Client Area",
      brandSub: "Mengistu Dealer",
      overview: "Overview",
      saved: "Saved",
      requests: "Requests",
      meetings: "Meetings",
      chat: "Chat",
      notifications: "Notifications",
      profile: "Profile",
      explore: "Explore",
      explorePublic: "Explore Public Listings",
      signOut: "Sign Out",
    },
    adminNav: {
      adminPanel: "Admin Panel",
      brandSub: "Mengistu Control",
      overview: "Overview",
      listings: "Listings",
      clients: "Clients",
      requests: "Requests",
      meetings: "Meetings",
      chat: "Chat",
      statistics: "Statistics",
      settings: "Settings",
      auditLogs: "Audit Logs",
      alerts: "Alerts",
      publicSite: "Public Site",
      signOut: "Sign Out",
    },
    common: {
      loading: "Loading…",
      retry: "Retry",
      retryLiveApi: "Try Again",
      refresh: "Refresh",
      cancel: "Cancel",
      keep: "Keep",
      open: "Open",
      previous: "Previous",
      next: "Next",
      today: "Today",
      all: "All",
      openInOpenStreetMap: "Open in OpenStreetMap",
      locationMapHeading: "Location & Map",
      officeMapHeading: "Office Location Map",
      mapNoCoordsNote:
        "Exact coordinates are not published yet. Map is centred on Addis Ababa — use the address shown or open in OpenStreetMap.",
      mapLoadFailedNote:
        "Interactive map could not load right now. Use the button above to view this location in OpenStreetMap.",
      mapInteractiveNote: "Interactive OpenStreetMap",
      videoLabel: "Video",
      videoUnavailable: "This video could not be played in your browser.",
      noOnlineNegotiationShort: "No online negotiation. Contact Mengistu directly.",
    },
    home: {
      name: "Mengistu.",
      subtitle: "Personal Dealer Platform",
      headline: "Find the right deal through a trusted dealer.",
      paragraph:
        "Learn how the platform works, explore available listings, know Mengistu, or sign in when you are ready to contact, book, or request.",
      howItWorks: "How It Works",
      explore: "Explore",
      aboutMe: "About Mengistu",
      signInUp: "Sign In / Up",
      contactLink: "Contact details",
      note: "Booking and requests are available after creating an account.",
      languageLabel: "Choose language",
      skipIntro: "Skip Intro",
    },
    explore: {
      eyebrow: "Explore Listings",
      heading: "Real options, clear prices, direct contact.",
      subtitle:
        "Browse available houses, apartments, cars, land, halls, and guest houses. Prices are visible. Final discussion happens directly with Mengistu.",
      searchPlaceholder: "Search location, title, or category...",
      allTypes: "Rent / Sale",
      typeRent: "Rent",
      typeSale: "Sale",
      minPricePlaceholder: "Min price",
      maxPricePlaceholder: "Max price",
      sortLabel: "Sort listings",
      sortDefault: "Sort: Featured",
      sortPriceAsc: "Price: Low to High",
      sortPriceDesc: "Price: High to Low",
      sortTitleAsc: "Title: A to Z",
      reset: "Reset",
      showing: "Showing",
      of: "of",
      listingsWord: "listing(s)",
      noNegotiation: "No online negotiation. Contact Mengistu directly.",
      details: "Details",
      save: "Save",
      saved: "Saved",
      contact: "Sign In",
      loadMore: "Load More Listings",
      loadingMore: "Loading…",
      loadingLabel: "Loading listings",
      emptyTitle: "No published listings yet",
      emptyBody:
        "Check back soon or contact Mengistu directly with what you are looking for.",
      noMatchesTitle: "No listings match your filters",
      noMatchesBody: "Try a different category, search term, or price range.",
      clearFilters: "Clear Filters",
      retryApi: "Try Again",
      stillConnecting: "Still connecting, please wait a moment…",
      connectionFailed: "We could not connect right now. Please try again.",
      viewSaved: "View Saved Listings",
      fallbackNoApi:
        "Showing sample listings for preview.",
      fallbackWithErrorPrefix:
        "Showing sample listings because live listings could not load right now",
      signInToSave: "Sign in to save this listing to your client account.",
      savedToAccount: "Saved to your account.",
      saveFailed: "Could not save this listing right now.",
      unsaveFailed: "Could not remove this listing right now.",
      removedFromSaved: "Removed from your saved listings.",
      alreadySaved: "This listing is already saved.",
      savedToPreview: "Saved to your browser preview list.",
      categories: {
        All: "All",
        Apartment: "Apartment",
        House: "House",
        Car: "Car",
        Land: "Land",
        Hall: "Hall",
        "Guest House": "Guest House",
      },
      statuses: {
        Available: "Available",
        Booked: "Booked",
        New: "New",
        Verified: "Verified",
        Pending: "Pending",
      },
    },
    listingDetail: {
      backToExplore: "Back to Explore",
      featuresHeading: "Key Features",
      locationHeading: "Location & Map",
      interestedHeading: "Interested in this listing?",
      interestedBody:
        "Sign in to submit a viewing request, book a meeting, or ask Mengistu directly about this listing.",
      noNegotiation:
        "No online negotiation or bidding is available. Final price discussion happens directly with Mengistu by phone, email, or in person.",
      mediaPolicyTitle: "Verified Listing Media",
      mediaPolicyBody:
        "Listings support up to 20 verified photos (max 5 MB each, JPEG/PNG/WebP) and 5 videos (max 50 MB each, MP4/WebM/MOV), managed directly by Mengistu.",
      signInToRequest: "Sign In to Request Viewing",
      createAccountToBook: "Create Account to Book",
      requestListing: "Request Viewing / Contact",
      saveListing: "Save Listing",
      saved: "Saved",
      viewSaved: "View Saved Listings",
      coverLabel: "Cover photo",
      mediaWord: "Media",
      previousPhoto: "Previous media",
      nextPhoto: "Next media",
      loadingLabel: "Loading listing details",
      notFoundTitle: "Listing not found",
      notFoundBody:
        "The listing you are looking for does not exist or is unpublished.",
      errorTitle: "Unable to load listing",
      errorFallbackBody: "This listing did not load. Please try again.",
      tryAgain: "Try Again",
      fallbackNoApi:
        "Showing a sample listing for preview.",
      fallbackWithErrorPrefix:
        "Showing a sample listing because this listing could not load right now",
      signInToSave: "Please sign in to save this listing to your account.",
      savedToAccount: "Saved to your account.",
      saveFailed: "Could not save this listing right now.",
      unsaveFailed: "Could not remove this listing right now.",
      removedFromSaved: "Removed from your saved listings.",
      alreadySaved: "This listing is already saved.",
      savedToPreview: "Saved to your browser preview list.",
    },
    howItWorks: {
      eyebrow: "How It Works",
      heading: "Clear steps from browsing to direct contact.",
      intro:
        "The platform is designed to keep the process straightforward. Learn about Mengistu, explore available listings, and create an account when you are ready to request a viewing or book a meeting.",
      exploreCta: "Explore Listings",
      signInCta: "Sign In to Request / Book",
      stepsEyebrow: "Step by Step",
      stepsHeading: "Six clear steps, no confusion.",
      publicEyebrow: "Public First",
      publicHeading: "Public browsing first. Account actions when ready.",
      publicBody:
        "Anyone can browse listings and check visible prices. Requesting viewings, scheduling meetings, and submitting custom needs require a client account so Mengistu can follow up cleanly.",
      checklistHeading: "What clients can do",
      steps: [
        {
          number: "01",
          title: "Understand the service",
          text: "Learn what Mengistu handles and how the platform connects you with verified property rentals, property sales, and vehicle sales.",
        },
        {
          number: "02",
          title: "Explore available listings",
          text: "Browse houses, apartments, vehicles, land, halls, and guest houses with clear visible pricing and photos.",
        },
        {
          number: "03",
          title: "Sign in when ready",
          text: "Create a client account or sign in whenever you are ready to request a viewing, save favorites, or schedule a meeting.",
        },
        {
          number: "04",
          title: "Send a viewing or purchase request",
          text: "Submit your preferred date, time, and questions directly against a listing or tell Mengistu what you are looking for.",
        },
        {
          number: "05",
          title: "Mengistu follows up directly",
          text: "Mengistu reviews every request and contacts you through phone, WhatsApp, email, or a scheduled meeting.",
        },
        {
          number: "06",
          title: "Final agreement happens directly",
          text: "There is no online bidding or negotiation chat. All final price discussions and agreements happen directly with Mengistu.",
        },
      ],
      clientFeatures: [
        "Browse available listings publicly",
        "See clear prices up front",
        "Create an account when serious",
        "Request a viewing appointment",
        "Schedule an in-person, phone, or video meeting",
        "Submit custom buying or rental needs",
        "Receive updates when requests change",
        "Contact Mengistu directly",
      ],
    },
    about: {
      eyebrow: "About Mengistu",
      heading: "Choose what you want to know.",
      intro:
        "This section is organized into focused pages so visitors can quickly learn about Mengistu, reach his published contact channels, or review the services he handles.",
      openLabel: "Open",
      roleLabel: "Personal Dealer",
      portraitCaption:
        "Clear listings. Direct contact. Organized client requests.",
      cards: [
        {
          number: "01",
          title: "Profile",
          text: "Learn who Mengistu is, how he works, and why clients trust the platform.",
          href: "/about/profile",
        },
        {
          number: "02",
          title: "Contact",
          text: "View published phone, WhatsApp, email, office address, and working hours.",
          href: "/about/contact",
        },
        {
          number: "03",
          title: "Services",
          text: "See the deals Mengistu handles: houses, apartments, vehicle sales, land, halls, and guest houses.",
          href: "/about/services",
        },
      ],
    },
    aboutProfile: {
      backToAbout: "Back to About",
      eyebrow: "Mengistu Profile",
      heading: "Trust first. Listings second.",
      intro:
        "Mengistu connects clients with real estate rentals and sales as well as verified vehicle sales. The platform helps visitors understand the service, browse clear options, and connect directly without middlemen confusion.",
      contactCta: "Contact Mengistu",
      exploreCta: "Explore Listings",
      roleLabel: "Personal Dealer",
      portraitCaption:
        "A single, reliable contact point for clear property and vehicle opportunities.",
      trustPoints: [
        {
          number: "01",
          title: "Direct contact",
          text: "Clients do not need to guess who to speak with. Mengistu is the direct point of contact for every listing.",
        },
        {
          number: "02",
          title: "Clear categories",
          text: "Listings are organized into houses, apartments, vehicles for sale, land, halls, and guest houses.",
        },
        {
          number: "03",
          title: "Visible prices",
          text: "Every published listing shows clear pricing before you spend time requesting a viewing.",
        },
        {
          number: "04",
          title: "No online negotiation",
          text: "Final price discussions happen directly with Mengistu by phone, email, WhatsApp, or in-person meeting.",
        },
      ],
    },
    aboutServices: {
      backToAbout: "Back to About",
      eyebrow: "Services",
      heading: "What Mengistu handles.",
      intro:
        "Services are grouped clearly so clients immediately know whether Mengistu can help before sending a viewing or buying request.",
      nextStepEyebrow: "Next Step",
      nextStepHeading: "Browse available listings.",
      nextStepBody:
        "Explore active listings with clear pricing, then sign in or reach out directly when you are ready to move forward.",
      exploreCta: "Explore Listings",
      contactCta: "Contact Mengistu",
      services: [
        {
          number: "01",
          title: "Houses",
          text: "Rental and sale opportunities for families and clients looking for a full house.",
          examples: ["Family houses", "Long-term rent", "Sale options"],
        },
        {
          number: "02",
          title: "Apartments",
          text: "Apartment options for professionals, students, families, and long-term or short-term stays.",
          examples: ["Studio", "1 bedroom", "2+ bedrooms"],
        },
        {
          number: "03",
          title: "Vehicles (Sale Only)",
          text: "Verified vehicle sales with clear specifications, transparent pricing, and direct inspection scheduling.",
          examples: ["Sedans & SUVs", "Direct inspection", "Sale listings only"],
        },
        {
          number: "04",
          title: "Land",
          text: "Land opportunities for residential construction and long-term investment.",
          examples: ["Residential plots", "Investment land", "For sale"],
        },
        {
          number: "05",
          title: "Halls",
          text: "Meeting halls and event spaces for programs, trainings, and family gatherings.",
          examples: ["Meetings", "Events", "Trainings"],
        },
        {
          number: "06",
          title: "Guest Houses",
          text: "Guest house rooms for travelers, business visitors, and short stays.",
          examples: ["Short stay", "City access", "Furnished rooms"],
        },
      ],
    },
    aboutContact: {
      backToAbout: "Back to About",
      eyebrow: "Contact Mengistu",
      heading: "Reach him directly.",
      intro:
        "Only contact channels published by Mengistu appear here. You can also sign in to send an organized viewing or booking request.",
      directChannelsHeading: "Direct Channels",
      socialHeading: "Social Channels",
      officeHeading: "Office & Hours",
      officeLocationLabel: "Office Location",
      hoursLabel: "Working Hours",
      emptyHeading: "Direct contact details are currently private",
      emptyBody:
        "Sign in or create an account to submit a request and Mengistu will follow up with you directly.",
      ctaButton: "Sign In / Create Account to Request",
      retryButton: "Try Again",
      loadingLabel: "Loading contact details",
      fallbackNoApi:
        "Showing sample contact details for preview.",
      fallbackWithErrorPrefix:
        "Showing sample contact details because live contact details could not load right now",
      channelLabels: {
        phone: "Phone",
        whatsapp: "WhatsApp",
        email: "Email",
        telegram: "Telegram",
      },
      channelDescriptions: {
        phone: "Call Mengistu directly for serious inquiries.",
        whatsapp: "Send a message about listings or viewing appointments.",
        email: "Use email for detailed requests and documents.",
        telegram: "Reach Mengistu through Telegram.",
      },
    },
    login: {
      eyebrow: "Client Account",
      heading: "Sign in when you are ready to request or book.",
      intro:
        "Anyone can browse listings publicly. Saving listings to your account, sending viewing requests, and managing meetings require a verified client session.",
      continueToPrefix: "After signing in, you will continue to",
      noNegotiationHeading: "Direct dealer handling — no online negotiation",
      noNegotiationBody:
        "Your account tracks requests, viewings, and appointments. Final price discussion and deal terms happen directly with Mengistu by phone, email, or in person.",
      tabSignIn: "Sign In",
      tabCreateAccount: "Create Account",
      welcomeBack: "Welcome back.",
      createYourAccount: "Create your client account.",
      signInPrompt: "Sign in with your registered email and password.",
      registerPrompt:
        "Register to save listings, submit requests, and track meetings.",
      fullNameLabel: "Full Name",
      fullNamePlaceholder: "Enter your full name",
      emailLabel: "Email Address",
      emailPlaceholder: "you@example.com",
      phoneLabel: "Phone / WhatsApp",
      optionalLabel: "(optional)",
      passwordLabel: "Password",
      passwordPlaceholderLogin: "Enter your password",
      passwordPlaceholderSignup: "Minimum 8 characters",
      submittingSignIn: "Signing In...",
      submittingCreate: "Creating Account...",
      noAccountPrompt: "Don't have an account?",
      createOneLink: "Create one",
      haveAccountPrompt: "Already have an account?",
      signInLink: "Sign in",
      signedInLabel: "Signed In",
      demoSessionLabel: "Active Demo Preview Session",
      continueToClient: "Continue to Client Area",
      benefits: [
        {
          title: "Save listings",
          text: "Keep your shortlist of properties and vehicles synced to your client account.",
        },
        {
          title: "Submit requests",
          text: "Request a viewing, purchase, rent inquiry, or custom follow-up directly.",
        },
        {
          title: "Manage meetings",
          text: "Track scheduled appointments and reschedule or cancel when plans change.",
        },
        {
          title: "Receive updates",
          text: "See notifications when requests are reviewed or meetings are confirmed.",
        },
      ],
      validation: {
        nameShort: "Please enter your full name (at least 2 characters).",
        nameLong: "Full name must be 100 characters or fewer.",
        phoneInvalid: "Enter a valid phone number or leave this field blank.",
        emailInvalid: "Please enter a valid email address.",
        passwordRequired: "Please enter your password.",
        passwordShort: "Password must be at least 8 characters long.",
        passwordLong: "Password must be 72 characters or fewer.",
      },
    },
    meetings: {
      clientEyebrow: "Meetings & Viewings",
      clientHeading: "Your scheduled appointments.",
      clientSubtitle:
        "View confirmed dates, locations, and meeting modes in chronological order or on the month calendar. Reschedule or cancel upcoming meetings anytime.",
      requestViewingCta: "Request a Viewing",
      adminEyebrow: "Admin Meetings & Schedule",
      adminHeading: "Schedule & manage client meetings.",
      adminSubtitle:
        "Book viewing appointments linked to requests or listings, browse chronologically or by calendar month, reschedule, or mark completed/cancelled. Past dates are rejected.",
      newAppointmentEyebrow: "New Appointment",
      scheduleMeetingHeading: "Schedule a meeting",
      listView: "List View",
      calendarView: "Month Calendar",
      all: "All",
      scheduled: "Scheduled",
      completed: "Completed",
      cancelled: "Cancelled",
      modeInPerson: "In Person",
      modePhone: "Phone Call",
      modeVideo: "Video Call",
      dateLabel: "Date",
      timeLabel: "Time",
      locationLabel: "Location",
      modeLabel: "Mode",
      statusLabel: "Status",
      noteLabel: "Note",
      viewListing: "View Listing",
      openMapLink: "Open Map Link",
      reschedule: "Reschedule",
      cancelMeeting: "Cancel Meeting",
      markCompleted: "Mark Completed",
      confirmCancel: "Confirm cancel?",
      yesCancel: "Yes, Cancel",
      cancelling: "Cancelling...",
      rescheduleHeading: "Reschedule Meeting",
      newDateLabel: "New Date",
      newTimeLabel: "New Time",
      noteOptionalLabel: "Note (optional)",
      saveNewTime: "Save New Time",
      saving: "Saving...",
      noMeetingsEmpty: "No meetings found",
      noMeetingsBody:
        "Submit a viewing or purchase request for a listing, and Mengistu will schedule your appointment here.",
      goToRequests: "Go to Requests",
      noMeetingsOnDate: "No meetings scheduled on this date.",
      selectDateHint: "Select any highlighted date to filter meetings for that day.",
      showingDatePrefix: "Showing meetings for",
      clearDateFilter: "Show all dates",
      pastDateRejected:
        "Meeting date and time must be in the future (past dates are rejected).",
      weekdaysShort: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
      monthNames: [
        "January",
        "February",
        "March",
        "April",
        "May",
        "June",
        "July",
        "August",
        "September",
        "October",
        "November",
        "December",
      ],
    },
  },

  "Afaan Oromo": {
    nav: {
      home: "Fuula Jalqabaa",
      howItWorks: "Akkaataa Hojii",
      explore: "Ilaali",
      about: "Waa’ee Mengistu",
      contact: "Quunnamtii",
      signIn: "Seeni / Galmaa’i",
      dashboard: "Daashboordii",
      menu: "Meenuu",
      close: "Cufi",
      languageLabel: "Afaan filadhu",
      switchToDark: "Gara bifa dukkanaa’aatti jijjiiri",
      switchToLight: "Gara bifa ifaatti jijjiiri",
      darkShort: "Dukkana",
      lightShort: "Ifa",
    },
    clientNav: {
      clientArea: "Bakka Maamilaa",
      brandSub: "Daldalaa Mengistu",
      overview: "Cuunfaa",
      saved: "Olkaa’aman",
      requests: "Gaaffilee",
      meetings: "Wal-argii",
      chat: "Haasaa",
      notifications: "Beeksisa",
      profile: "Eenyummaa",
      explore: "Ilaali",
      explorePublic: "Listings Hawaasaa Ilaali",
      signOut: "Ba’i",
    },
    adminNav: {
      adminPanel: "Bulchiinsa Admin",
      brandSub: "To’annoo Mengistu",
      overview: "Cuunfaa",
      listings: "Listings",
      clients: "Maamiloota",
      requests: "Gaaffilee",
      meetings: "Wal-argii",
      chat: "Haasaa",
      statistics: "Istaatistiksii",
      settings: "Qindaa’ina",
      auditLogs: "Galmee Hordoffii",
      alerts: "Beeksisa",
      publicSite: "Fuula Hawaasaa",
      signOut: "Ba’i",
    },
    common: {
      loading: "Fe’amaa jira…",
      retry: "Irra Deebi’i Yaali",
      retryLiveApi: "Irra Deebi’i Yaali",
      refresh: "Haaromsi",
      cancel: "Haqi",
      keep: "Dhiisi",
      open: "Bani",
      previous: "Kan Duraa",
      next: "Kan Itti Aanu",
      today: "Har’a",
      all: "Hunda",
      openInOpenStreetMap: "OpenStreetMap keessatti bani",
      locationMapHeading: "Teessoo fi Kaartaa",
      officeMapHeading: "Kaartaa Teessoo Waajjiraa",
      mapNoCoordsNote:
        "Koordinaatiin sirriin amma hin maxxanfamne. Kaartaan Finfinnee irratti xiyyeeffata — teessoo mul’atu fayyadami ykn OpenStreetMap keessatti bani.",
      mapLoadFailedNote:
        "Kaartaan amma fe’uu hin dandeenye. Teessoo kana OpenStreetMap keessatti ilaaluuf button olii tuqi.",
      mapInteractiveNote: "Kaartaa OpenStreetMap Socho’aa",
      videoLabel: "Viidiyoo",
      videoUnavailable: "Viidiyoon kun browser kee keessatti taphachuu hin dandeenye.",
      noOnlineNegotiationShort: "Mariin online hin jiru. Kallattiin Mengistu quunnami.",
    },
    home: {
      name: "Mengistu.",
      subtitle: "Waltajjii Daldalaa Dhuunfaa",
      headline: "Daldalaa amanamaa waliin waan barbaaddu argadhu.",
      paragraph:
        "Akka waltajjiin kun hojjetu baradhu, listings qophaa’an ilaali, waa’ee Mengistu beeki, ykn yeroo quunnamuu, beellama qabachuu ykn gaafachuu barbaaddu seeni.",
      howItWorks: "Akkaataa Itti Hojjetu",
      explore: "Ilaali",
      aboutMe: "Waa’ee Mengistu",
      signInUp: "Seeni / Galmaa’i",
      contactLink: "Odeeffannoo quunnamtii",
      note: "Beellamaa fi gaaffii erguuf account uumuu qabda.",
      languageLabel: "Afaan filadhu",
      skipIntro: "Seensa darbi",
    },
    explore: {
      eyebrow: "Listings Ilaali",
      heading: "Filannoo dhugaa, gatii ifa ta’e, quunnamtii kallattii.",
      subtitle:
        "Manneen, apartment, konkolaataa, lafa, galma fi guest house qophaa’an ilaali. Gatiin ifatti mul’ata. Mariin xumuraa kallattiin Mengistu waliin ta’a.",
      searchPlaceholder: "Iddoo, mata-duree ykn gosa barbaadi...",
      allTypes: "Kiraa / Gurgurtaa",
      typeRent: "Kiraa",
      typeSale: "Gurgurtaa",
      minPricePlaceholder: "Gatii xiqqaa",
      maxPricePlaceholder: "Gatii olaanaa",
      sortLabel: "Tartiiba",
      sortDefault: "Tartiiba: Duraa",
      sortPriceAsc: "Gatii: Xiqqaa gara Guddaa",
      sortPriceDesc: "Gatii: Guddaa gara Xiqqaa",
      sortTitleAsc: "Maqaa: A – Z",
      reset: "Haqi",
      showing: "Mul’ataa kan jiru",
      of: "keessaa",
      listingsWord: "listing(s)",
      noNegotiation: "Mariin online hin jiru. Kallattiin Mengistu quunnami.",
      details: "Bal’ina",
      save: "Olkaa’i",
      saved: "Olkaa’ameera",
      contact: "Seeni",
      loadMore: "Dabalata Ilaali",
      loadingMore: "Fe’amaa jira…",
      loadingLabel: "Listings fe’amaa jiru",
      emptyTitle: "Listing maxxanfame amma hin jiru",
      emptyBody:
        "Yeroo biraa deebi’ii ilaali ykn waan barbaaddu kallattiin Mengistutti himi.",
      noMatchesTitle: "Listing ulaagaa keetiin wal-simu hin argamne",
      noMatchesBody: "Gosa, jecha barbaachaa ykn gatii biraa yaali.",
      clearFilters: "Ulaagaa Haqi",
      retryApi: "Irra Deebi’i Yaali",
      stillConnecting: "Amma iyyuu walqunnamaa jira, maaloo yeroo muraasa eegaa…",
      connectionFailed:
        "Amma walqunnamuun hin danda'amne. Maaloo irra deebi'aa yaalaa.",
      viewSaved: "Kan Olkaa’aman Ilaali",
      fallbackNoApi:
        "Fakkeenya listing agarsiisaaf mul’isaa jira.",
      fallbackWithErrorPrefix:
        "Tarreewwan dhugaa amma fe’uu waan hin dandeenyeef fakkeenya mul’isaa jira",
      signInToSave: "Listing kana account keetti olkaa’uuf seeni.",
      savedToAccount: "Account keetti olkaa’ameera.",
      saveFailed: "Listing kana amma olkaa’uun hin danda’amne.",
      unsaveFailed: "Listing kana amma haquun hin danda’amne.",
      removedFromSaved: "Tarree olkaa’aman keessaa haqameera.",
      alreadySaved: "Listing kun duraan olkaa’ameera.",
      savedToPreview: "Tarree fakkeenya browser keetti olkaa’ameera.",
      categories: {
        All: "Hunda",
        Apartment: "Apartment",
        House: "Mana",
        Car: "Konkolaataa",
        Land: "Lafa",
        Hall: "Galma",
        "Guest House": "Mana Keessummaa",
      },
      statuses: {
        Available: "Qophaa’aa",
        Booked: "Qabameera",
        New: "Haaraa",
        Verified: "Mirkanaa’e",
        Pending: "Eeggataa",
      },
    },
    listingDetail: {
      backToExplore: "Gara Explore deebi’i",
      featuresHeading: "Amaloota Ijoo",
      locationHeading: "Teessoo fi Kaartaa",
      interestedHeading: "Listing kana barbaaddaa?",
      interestedBody:
        "Gaaffii daawwannaa erguuf, wal-argii qabsiisuuf ykn Mengistu gaafachuuf seeni.",
      noNegotiation:
        "Mariin gatii online ykn caalbaasiin hin jiru. Mariin xumuraa kallattiin Mengistu waliin bilbilaan, emailiin ykn qaamaan ta’a.",
      mediaPolicyTitle: "Suuraa fi Viidiyoo Mirkanaa’e",
      mediaPolicyBody:
        "Listing tokko hanga suuraa 20 (tokko tokko max 5 MB, JPEG/PNG/WebP) fi viidiyoo 5 (tokko tokko max 50 MB, MP4/WebM/MOV) Mengistudhaan bulfamu qabaachuu danda’a.",
      signInToRequest: "Gaaffii Erguuf Seeni",
      createAccountToBook: "Beellamaaf Account Uumi",
      requestListing: "Gaaffii Ergi / Quunnami",
      saveListing: "Listing Olkaa’i",
      saved: "Olkaa’ameera",
      viewSaved: "Kan Olkaa’aman Ilaali",
      coverLabel: "Suuraa cover",
      mediaWord: "Miidiyaa",
      previousPhoto: "Miidiyaa duraa",
      nextPhoto: "Miidiyaa itti aanu",
      loadingLabel: "Bal’ina listing fe’amaa jira",
      notFoundTitle: "Listing hin argamne",
      notFoundBody: "Listing ati barbaaddu hin jiru ykn hin maxxanfamne.",
      errorTitle: "Listing fe’uu hin dandeenye",
      errorFallbackBody: "Tarreen kun amma hin fe’amne. Maaloo irra deebi’i yaali.",
      tryAgain: "Irra Deebi’i Yaali",
      fallbackNoApi:
        "Fakkeenya listing agarsiisaaf mul’isaa jira.",
      fallbackWithErrorPrefix:
        "Odeeffannoo kana amma fe’uu waan hin dandeenyeef fakkeenya mul’isaa jira",
      signInToSave: "Listing kana account keetti olkaa’uuf seeni.",
      savedToAccount: "Account keetti olkaa’ameera.",
      saveFailed: "Listing kana amma olkaa’uun hin danda’amne.",
      unsaveFailed: "Listing kana amma haquun hin danda’amne.",
      removedFromSaved: "Tarree olkaa’aman keessaa haqameera.",
      alreadySaved: "Listing kun duraan olkaa’ameera.",
      savedToPreview: "Tarree fakkeenya browser keetti olkaa’ameera.",
    },
    howItWorks: {
      eyebrow: "Akkaataa Itti Hojjetu",
      heading: "Tarkaanfii ifa ta’e ilaaluu irraa gara quunnamtii kallattiitti.",
      intro:
        "Waltajjiin kun adeemsa salphaa gochuuf qophaa’e. Waa’ee Mengistu baradhu, listings ilaali, yeroo qophoofte gaaffii daawwannaa ykn wal-argii erguuf account uumi.",
      exploreCta: "Listings Ilaali",
      signInCta: "Gaaffii / Beellamaaf Seeni",
      stepsEyebrow: "Tarkaanfii Tarkaanfiin",
      stepsHeading: "Tarkaanfii ja’a ifa ta’an, burjaajjii malee.",
      publicEyebrow: "Dura Ilaali",
      publicHeading: "Ilaalcha bilisaa dura. Account yeroo qophoofte.",
      publicBody:
        "Namni kamiyyuu listings fi gatii ifa ta’e ilaaluu danda’a. Gaaffii daawwannaa, beellamaa fi fedhii addaa erguuf account maamilaa barbaachisa.",
      checklistHeading: "Waan maamiltoonni gochuu danda’an",
      steps: [
        {
          number: "01",
          title: "Tajaajilicha hubadhu",
          text: "Waan Mengistu hojjetu fi akkaataa kiraa mana, gurgurtaa mana fi gurgurtaa konkolaataa mirkanaa’aa waliin si walqunnamsiisu baradhu.",
        },
        {
          number: "02",
          title: "Listings qophaa’an ilaali",
          text: "Manneen, apartment, konkolaataa, lafa, galma fi mana keessummaa gatii ifaa fi suuraa waliin daawwadhu.",
        },
        {
          number: "03",
          title: "Yeroo qophoofte seeni",
          text: "Gaaffii daawwannaa erguuf, filannoo olkaa’uuf ykn wal-argii qabsiisuuf account uumi ykn seeni.",
        },
        {
          number: "04",
          title: "Gaaffii daawwannaa ykn bittaa ergi",
          text: "Guyyaa, sa’aatii fi gaaffii kee listing tokko irratti ergi ykn waan barbaaddu Mengistutti beeksisi.",
        },
        {
          number: "05",
          title: "Mengistu kallattiin si quunnama",
          text: "Mengistu gaaffii hunda sakatta’ee bilbilaan, WhatsApp, emailiin ykn wal-argii qabameen si quunnama.",
        },
        {
          number: "06",
          title: "Waliigalteen xumuraa kallattiin ta’a",
          text: "Caalbaasiin ykn mariin online hin jiru. Mariin gatii fi waliigalteen xumuraa kallattiin Mengistu waliin raawwatama.",
        },
      ],
      clientFeatures: [
        "Listings qophaa’an bilisaan ilaali",
        "Gatii ifa ta’e dursii argi",
        "Yeroo qophoofte account uumi",
        "Beellama daawwannaa gaafadhu",
        "Wal-argii qaamaan, bilbilaan ykn viidiyoon qabsiisi",
        "Fedhii bittaa ykn kiraa addaa ergi",
        "Jijjiirama gaaffii keetii irratti beeksisa argadhu",
        "Kallattiin Mengistu quunnami",
      ],
    },
    about: {
      eyebrow: "Waa’ee Mengistu",
      heading: "Waan beekuu barbaaddu filadhu.",
      intro:
        "Kutaan kun fuulota xiyyeeffannoo qabanitti qoodameera: waa’ee Mengistu, karaalee quunnamtii ifa godhaman, fi tajaajiloota inni kennu salphaatti argachuu dandeessa.",
      openLabel: "Bani",
      roleLabel: "Daldalaa Dhuunfaa",
      portraitCaption:
        "Listings ifa ta’e. Quunnamtii kallattii. Gaaffii qindaawaa.",
      cards: [
        {
          number: "01",
          title: "Eenyummaa",
          text: "Mengistu eenyu akka ta’e, akkamitti akka hojjetu fi maamiltoonni maaliif akka amanan baradhu.",
          href: "/about/profile",
        },
        {
          number: "02",
          title: "Quunnamtii",
          text: "Bilbila, WhatsApp, email, teessoo waajjiraa fi sa’aatii hojii ifa ta’e ilaali.",
          href: "/about/contact",
        },
        {
          number: "03",
          title: "Tajaajiloota",
          text: "Daldala Mengistu hojjetu ilaali: manneen, apartment, gurgurtaa konkolaataa, lafa, galma fi mana keessummaa.",
          href: "/about/services",
        },
      ],
    },
    aboutProfile: {
      backToAbout: "Gara Waa’ee deebi’i",
      eyebrow: "Eenyummaa Mengistu",
      heading: "Amantaa dura. Listings itti aansee.",
      intro:
        "Mengistu maamiltoota kiraa fi gurgurtaa manneen akkasumas gurgurtaa konkolaataa mirkanaa’aa waliin walqunnamsiisa. Waltajjiin kun burjaajjii malee kallattiin walqunnamuuf gargaara.",
      contactCta: "Mengistu Quunnami",
      exploreCta: "Listings Ilaali",
      roleLabel: "Daldalaa Dhuunfaa",
      portraitCaption:
        "Karaa quunnamtii amanamaa tokko carraa mana fi konkolaataa ifa ta’eef.",
      trustPoints: [
        {
          number: "01",
          title: "Quunnamtii kallattii",
          text: "Maamiltoonni eenyuun akka dubbisan hin shakkan. Mengistu listing hundaaf nama quunnamtii kallattiiti.",
        },
        {
          number: "02",
          title: "Gosa ifa ta’e",
          text: "Listings manneen, apartment, konkolaataa gurgurtaa, lafa, galma fi mana keessummaatti qoodamaniiru.",
        },
        {
          number: "03",
          title: "Gatii ifatti mul’atu",
          text: "Listing maxxanfame hundi utuu daawwannaa hin gaafatin gatii ifa ta’e mul’isa.",
        },
        {
          number: "04",
          title: "Marii online hin qabu",
          text: "Mariin gatii xumuraa bilbilaan, emailiin, WhatsApp ykn qaamaan kallattiin Mengistu waliin ta’a.",
        },
      ],
    },
    aboutServices: {
      backToAbout: "Gara Waa’ee deebi’i",
      eyebrow: "Tajaajiloota",
      heading: "Waan Mengistu hojjetu.",
      intro:
        "Tajaajiloonni ifatti qoodamaniiru kanaaf maamiltoonni utuu gaaffii hin ergin dura waan Mengistu gargaaruu danda’u beeku.",
      nextStepEyebrow: "Tarkaanfii Itti Aanu",
      nextStepHeading: "Listings qophaa’an ilaali.",
      nextStepBody:
        "Listings gatii ifaa qaban daawwadhu, itti aansee yeroo qophoofte seeni ykn kallattiin quunnami.",
      exploreCta: "Listings Ilaali",
      contactCta: "Mengistu Quunnami",
      services: [
        {
          number: "01",
          title: "Manneen",
          text: "Carraa kiraa fi gurgurtaa maatii fi maamiltoota mana guutuu barbaadaniif.",
          examples: ["Manneen maatii", "Kiraa yeroo dheeraa", "Filannoo gurgurtaa"],
        },
        {
          number: "02",
          title: "Apartment",
          text: "Filannoo apartment hojjettoota, barattoota, maatii fi tursiisa gabaabaa ykn dheeraaf.",
          examples: ["Studio", "Kutaa ciisichaa 1", "Kutaa ciisichaa 2+"],
        },
        {
          number: "03",
          title: "Konkolaataa (Gurgurtaa Qofa)",
          text: "Gurgurtaa konkolaataa mirkanaa’e ibsa guutuu, gatii ifaa fi beellama sakatta’iinsa kallattii waliin.",
          examples: ["Sedan & SUV", "Sakatta’iinsa kallattii", "Gurgurtaa qofa"],
        },
        {
          number: "04",
          title: "Lafa",
          text: "Carraa lafaa ijaarsa mana jireenyaa fi investimentii yeroo dheeraaf.",
          examples: ["Lafa mana jireenyaa", "Lafa investimentii", "Gurgurtaaf"],
        },
        {
          number: "05",
          title: "Galma",
          text: "Galma walgahii fi sagantaa leenjii, walga’ii fi qophii maatiif.",
          examples: ["Walgahii", "Sagantaalee", "Leenjii"],
        },
        {
          number: "06",
          title: "Mana Keessummaa",
          text: "Kutaa mana keessummaa imaltoota, keessummoota daldalaa fi tursiisa gabaabaaf.",
          examples: ["Tursiisa gabaabaa", "Giddu-gala magaalaa", "Kutaa qophaa’e"],
        },
      ],
    },
    aboutContact: {
      backToAbout: "Gara Waa’ee deebi’i",
      eyebrow: "Mengistu Quunnami",
      heading: "Kallattiin quunnami.",
      intro:
        "Karaalee quunnamtii Mengistu ifa godhe qofatu asitti mul’ata. Gaaffii daawwannaa ykn beellamaa qindaawaa erguufis seenuu dandeessa.",
      directChannelsHeading: "Karaalee Kallattii",
      socialHeading: "Miidiyaa Hawaasaa",
      officeHeading: "Waajjiraa fi Sa’aatii Hojii",
      officeLocationLabel: "Teessoo Waajjiraa",
      hoursLabel: "Sa’aatii Hojii",
      emptyHeading: "Odeeffannoon quunnamtii yeroof dhuunfaadha",
      emptyBody:
        "Gaaffii erguuf seeni ykn account uumi; Mengistu kallattiin si quunnama.",
      ctaButton: "Gaaffii Erguuf Seeni / Galmaa’i",
      retryButton: "Irra Deebi’i Yaali",
      loadingLabel: "Odeeffannoon quunnamtii fe’amaa jira",
      fallbackNoApi:
        "Odeeffannoo quunnamtii fakkeenyaa agarsiisaaf mul’isaa jira.",
      fallbackWithErrorPrefix:
        "Odeeffannoo quunnamtii amma fe’uu waan hin dandeenyeef fakkeenya mul’isaa jira",
      channelLabels: {
        phone: "Bilbila",
        whatsapp: "WhatsApp",
        email: "Email",
        telegram: "Telegram",
      },
      channelDescriptions: {
        phone: "Gaaffii dhugaaf kallattiin Mengistutti bilbili.",
        whatsapp: "Waa’ee listings ykn beellama daawwannaa ergaa ergi.",
        email: "Gaaffii bal’aa fi sanadootaaf email fayyadami.",
        telegram: "Karaa Telegram Mengistu quunnami.",
      },
    },
    login: {
      eyebrow: "Account Maamilaa",
      heading: "Yeroo gaafachuu ykn beellama qabachuuf qophoofte seeni.",
      intro:
        "Namni kamiyyuu listings bilisaan ilaaluu danda’a. Olkaa’uu, gaaffii daawwannaa erguu fi wal-argii hordofuuf seenuu barbaachisa.",
      continueToPrefix: "Erga seentee booda gara kanaatti itti fufta:",
      noNegotiationHeading: "Hojii daldalaa kallattii — marii online malee",
      noNegotiationBody:
        "Account kee gaaffilee, daawwannaa fi beellamoota hordofa. Mariin gatii xumuraa kallattiin Mengistu waliin bilbilaan, emailiin ykn qaamaan ta’a.",
      tabSignIn: "Seeni",
      tabCreateAccount: "Account Uumi",
      welcomeBack: "Baga nagaan deebite.",
      createYourAccount: "Account maamilaa kee uumi.",
      signInPrompt: "Email fi jecha iccitii galmaa’een seeni.",
      registerPrompt:
        "Listings olkaa’uuf, gaaffii erguuf fi wal-argii hordofuuf galmaa’i.",
      fullNameLabel: "Maqaa Guutuu",
      fullNamePlaceholder: "Maqaa guutuu kee galchi",
      emailLabel: "Teessoo Email",
      emailPlaceholder: "ati@example.com",
      phoneLabel: "Bilbila / WhatsApp",
      optionalLabel: "(dirqama miti)",
      passwordLabel: "Jecha Iccitii",
      passwordPlaceholderLogin: "Jecha iccitii kee galchi",
      passwordPlaceholderSignup: "Yoo xiqqaate qubee 8",
      submittingSignIn: "Seenaa jira...",
      submittingCreate: "Account uumaa jira...",
      noAccountPrompt: "Account hin qabduu?",
      createOneLink: "Tokko uumi",
      haveAccountPrompt: "Duraan account qabdaa?",
      signInLink: "Seeni",
      signedInLabel: "Seenteetta",
      demoSessionLabel: "Yeroo Fakkeenyaa (Demo Preview)",
      continueToClient: "Gara Bakka Maamilaatti Itti Fufi",
      benefits: [
        {
          title: "Listings olkaa’i",
          text: "Filannoo manneen fi konkolaataa account keetti walqabsiisi.",
        },
        {
          title: "Gaaffii ergi",
          text: "Gaaffii daawwannaa, bittaa, kiraa ykn hordoffii addaa kallattiin ergi.",
        },
        {
          title: "Wal-argii bulchi",
          text: "Beellamoota qabaman hordofi, yeroo barbaachisu jijjiiri ykn haqi.",
        },
        {
          title: "Beeksisa argadhu",
          text: "Yeroo gaaffiin ilaalamu ykn wal-argiin mirkanaa’u beeksisa argi.",
        },
      ],
      validation: {
        nameShort: "Maaloo maqaa guutuu kee galchi (yoo xiqqaate qubee 2).",
        nameLong: "Maqaan guutuun qubee 100 caaluu hin qabu.",
        phoneInvalid: "Lakkoofsa bilbilaa sirrii galchi ykn duwwaa dhiisi.",
        emailInvalid: "Maaloo teessoo email sirrii galchi.",
        passwordRequired: "Maaloo jecha iccitii kee galchi.",
        passwordShort: "Jechi iccitii yoo xiqqaate qubee 8 ta’uu qaba.",
        passwordLong: "Jechi iccitii qubee 72 caaluu hin qabu.",
      },
    },
    meetings: {
      clientEyebrow: "Wal-argii fi Daawwannaa",
      clientHeading: "Beellamoota kee qabaman.",
      clientSubtitle:
        "Guyyaa, sa’aatii, teessoo fi haala wal-argii tartiiba yeroon ykn kaartaa ji’aan ilaali. Wal-argii dhufu yeroo kamuu jijjiiruu ykn haquu dandeessa.",
      requestViewingCta: "Daawwannaa Gaafadhu",
      adminEyebrow: "Wal-argii fi Sagantaa Admin",
      adminHeading: "Wal-argii maamiltootaa qabsiisi fi bulchi.",
      adminSubtitle:
        "Beellama daawwannaa gaaffii ykn listing waliin walqabsiisi, tartiiba yeroon ykn ji’aan ilaali, jijjiiri ykn xumurame/haqame jedhi. Guyyaan darbe hin fudhatamu.",
      newAppointmentEyebrow: "Beellama Haaraa",
      scheduleMeetingHeading: "Wal-argii qabsiisi",
      listView: "Tarree Tartiibaan",
      calendarView: "Kalandarii Ji’aa",
      all: "Hunda",
      scheduled: "Qabameera",
      completed: "Xumurameera",
      cancelled: "Haqameera",
      modeInPerson: "Qaamaan",
      modePhone: "Bilbilaan",
      modeVideo: "Viidiyoon",
      dateLabel: "Guyyaa",
      timeLabel: "Sa’aatii",
      locationLabel: "Teessoo",
      modeLabel: "Haala",
      statusLabel: "Haala Ammaa",
      noteLabel: "Yaadannoo",
      viewListing: "Listing Ilaali",
      openMapLink: "Kaartaa Bani",
      reschedule: "Yeroo Jijjiiri",
      cancelMeeting: "Wal-argii Haqi",
      markCompleted: "Xumurameera Jedhi",
      confirmCancel: "Haquu mirkaneessitaa?",
      yesCancel: "Eeyyee, Haqi",
      cancelling: "Haqamaa jira...",
      rescheduleHeading: "Wal-argii Yeroo Jijjiiri",
      newDateLabel: "Guyyaa Haaraa",
      newTimeLabel: "Sa’aatii Haaraa",
      noteOptionalLabel: "Yaadannoo (dirqama miti)",
      saveNewTime: "Yeroo Haaraa Olkaa’i",
      saving: "Olkaa’amaa jira...",
      noMeetingsEmpty: "Wal-argiin hin argamne",
      noMeetingsBody:
        "Listing tokkoof gaaffii daawwannaa ykn bittaa ergi; Mengistu beellama kee asitti qabsiisa.",
      goToRequests: "Gara Gaaffileetti Deemi",
      noMeetingsOnDate: "Guyyaa kana wal-argiin qabame hin jiru.",
      selectDateHint: "Wal-argii guyyaa sanaa ilaaluuf guyyaa mallatteeffame tuqi.",
      showingDatePrefix: "Wal-argii guyyaa",
      clearDateFilter: "Guyyoota hunda agarsiisi",
      pastDateRejected:
        "Guyyaa fi sa’aatiin wal-argii gara fuulduraa ta’uu qaba (guyyaan darbe hin fudhatamu).",
      weekdaysShort: ["Dil", "Wix", "Qib", "Rob", "Kam", "Jim", "San"],
      monthNames: [
        "Amajjii",
        "Guraandhala",
        "Bitootessa",
        "Elba",
        "Caamsaa",
        "Waxabajjii",
        "Adoolessa",
        "Hagayya",
        "Fuulbana",
        "Onkololeessa",
        "Sadaasa",
        "Muddee",
      ],
    },
  },

  "አማርኛ": {
    nav: {
      home: "መነሻ",
      howItWorks: "እንዴት ይሰራል",
      explore: "ዝርዝሮች",
      about: "ስለ Mengistu",
      contact: "ያግኙን",
      signIn: "ይግቡ / ይመዝገቡ",
      dashboard: "ዳሽቦርድ",
      menu: "ሜኑ",
      close: "ዝጋ",
      languageLabel: "ቋንቋ ይምረጡ",
      switchToDark: "ወደ ጨለማ ገጽታ ቀይር",
      switchToLight: "ወደ ብሩህ ገጽታ ቀይር",
      darkShort: "ጨለማ",
      lightShort: "ብሩህ",
    },
    clientNav: {
      clientArea: "የደንበኛ ገጽ",
      brandSub: "Mengistu ዴለር",
      overview: "አጠቃላይ",
      saved: "የተቀመጡ",
      requests: "ጥያቄዎች",
      meetings: "ቀጠሮዎች",
      chat: "ውይይት",
      notifications: "ማሳወቂያዎች",
      profile: "መገለጫ",
      explore: "ዝርዝሮች",
      explorePublic: "የህዝብ ዝርዝሮችን ይመልከቱ",
      signOut: "ውጣ",
    },
    adminNav: {
      adminPanel: "የአስተዳዳሪ ገጽ",
      brandSub: "Mengistu መቆጣጠሪያ",
      overview: "አጠቃላይ",
      listings: "ዝርዝሮች",
      clients: "ደንበኞች",
      requests: "ጥያቄዎች",
      meetings: "ቀጠሮዎች",
      chat: "ውይይት",
      statistics: "ስታቲስቲክስ",
      settings: "ቅንብሮች",
      auditLogs: "የክትትል መዝገብ",
      alerts: "ማሳወቂያ",
      publicSite: "የህዝብ ገጽ",
      signOut: "ውጣ",
    },
    common: {
      loading: "በመጫን ላይ…",
      retry: "እንደገና ሞክር",
      retryLiveApi: "እንደገና ሞክር",
      refresh: "አድስ",
      cancel: "ሰርዝ",
      keep: "አቆይ",
      open: "ክፈት",
      previous: "ቀዳሚ",
      next: "ቀጣይ",
      today: "ዛሬ",
      all: "ሁሉም",
      openInOpenStreetMap: "በOpenStreetMap ክፈት",
      locationMapHeading: "አድራሻ እና ካርታ",
      officeMapHeading: "የቢሮ አድራሻ ካርታ",
      mapNoCoordsNote:
        "ትክክለኛ ኮኦርዲኔት እስካሁን አልተመዘገበም። ካርታው በአዲስ አበባ ላይ ያተኩራል — የተጠቀሰውን አድራሻ ይጠቀሙ ወይም በOpenStreetMap ይክፈቱ።",
      mapLoadFailedNote:
        "ካርታውን አሁን መጫን አልተቻለም። አድራሻውን በOpenStreetMap ለማየት ከላይ ያለውን ቁልፍ ይጠቀሙ።",
      mapInteractiveNote: "በይነተገናኝ OpenStreetMap ካርታ",
      videoLabel: "ቪዲዮ",
      videoUnavailable: "ይህ ቪዲዮ በአሳሽዎ ውስጥ መጫወት አልቻለም።",
      noOnlineNegotiationShort: "በኦንላይን ድርድር የለም። በቀጥታ Mengistuን ያግኙ።",
    },
    home: {
      name: "Mengistu.",
      subtitle: "የግል ዴለር ፕላትፎርም",
      headline: "በታማኝ ዴለር ትክክለኛውን ዕድል ያግኙ።",
      paragraph:
        "ፕላትፎርሙ እንዴት እንደሚሰራ ይወቁ፣ ያሉ ዝርዝሮችን ይመልከቱ፣ ስለ Mengistu ይወቁ፣ ወይም ለመገናኘት፣ ቀጠሮ ለመያዝ ወይም ለመጠየቅ ሲዘጋጁ ይግቡ።",
      howItWorks: "እንዴት ይሰራል",
      explore: "ዝርዝሮች",
      aboutMe: "ስለ Mengistu",
      signInUp: "ይግቡ / ይመዝገቡ",
      contactLink: "የመገኛ መረጃ",
      note: "ቀጠሮ ለመያዝ እና ጥያቄ ለመላክ መለያ መፍጠር ያስፈልጋል።",
      languageLabel: "ቋንቋ ይምረጡ",
      skipIntro: "መግቢያ ዝለል",
    },
    explore: {
      eyebrow: "ዝርዝሮችን ይመልከቱ",
      heading: "ትክክለኛ አማራጮች፣ ግልጽ ዋጋ፣ ቀጥታ ግንኙነት።",
      subtitle:
        "ቤቶችን፣ አፓርታማዎችን፣ መኪኖችን፣ መሬትን፣ አዳራሾችን እና የእንግዳ ማረፊያዎችን ይመልከቱ። ዋጋዎች በግልጽ ይታያሉ። የመጨረሻ ውይይት በቀጥታ ከMengistu ጋር ይደረጋል።",
      searchPlaceholder: "ቦታ፣ ርዕስ ወይም ምድብ ይፈልጉ...",
      allTypes: "ኪራይ / ሽያጭ",
      typeRent: "ኪራይ",
      typeSale: "ሽያጭ",
      minPricePlaceholder: "ዝቅተኛ ዋጋ",
      maxPricePlaceholder: "ከፍተኛ ዋጋ",
      sortLabel: "ደርድር",
      sortDefault: "ቅደም ተከተል: መደበኛ",
      sortPriceAsc: "ዋጋ: ከዝቅተኛ ወደ ከፍተኛ",
      sortPriceDesc: "ዋጋ: ከከፍተኛ ወደ ዝቅተኛ",
      sortTitleAsc: "ርዕስ: A – Z",
      reset: "ዳግም አስጀምር",
      showing: "የሚታዩ",
      of: "ከ",
      listingsWord: "ዝርዝር(ሮች)",
      noNegotiation: "በኦንላይን ድርድር የለም። በቀጥታ Mengistuን ያግኙ።",
      details: "ዝርዝር",
      save: "አስቀምጥ",
      saved: "ተቀምጧል",
      contact: "ይግቡ",
      loadMore: "ተጨማሪ ይመልከቱ",
      loadingMore: "በመጫን ላይ…",
      loadingLabel: "ዝርዝሮች በመጫን ላይ ናቸው",
      emptyTitle: "እስካሁን የታተመ ዝርዝር የለም",
      emptyBody: "በቅርቡ ይመለሱ ወይም የሚፈልጉትን ለMengistu በቀጥታ ያሳውቁ።",
      noMatchesTitle: "ከፍለጋዎ ጋር የሚስማማ ዝርዝር አልተገኘም",
      noMatchesBody: "ሌላ ምድብ፣ የፍለጋ ቃል ወይም የዋጋ ክልል ይሞክሩ።",
      clearFilters: "ማጣሪያዎችን አጽዳ",
      retryApi: "እንደገና ሞክር",
      stillConnecting: "አሁንም በመገናኘት ላይ ነው፣ እባክዎ ትንሽ ይጠብቁ…",
      connectionFailed: "አሁን መገናኘት አልተቻለም። እባክዎ እንደገና ይሞክሩ።",
      viewSaved: "የተቀመጡትን ይመልከቱ",
      fallbackNoApi: "የናሙና ዝርዝሮች ለቅድመ-እይታ እየታዩ ነው።",
      fallbackWithErrorPrefix:
        "ቀጥታ ዝርዝሮች አሁን መጫን ስላልቻሉ የናሙና ዝርዝሮች እየታዩ ነው",
      signInToSave: "ይህን ዝርዝር በመለያዎ ለማስቀመጥ እባክዎ ይግቡ።",
      savedToAccount: "በመለያዎ ውስጥ ተቀምጧል።",
      saveFailed: "ይህን ዝርዝር አሁን ማስቀመጥ አልተቻለም።",
      unsaveFailed: "ይህን ዝርዝር አሁን ማስወገድ አልተቻለም።",
      removedFromSaved: "ከተቀመጡ ዝርዝሮችዎ ተወግዷል።",
      alreadySaved: "ይህ ዝርዝር ቀድሞ ተቀምጧል።",
      savedToPreview: "በአሳሽዎ ናሙና ዝርዝር ውስጥ ተቀምጧል።",
      categories: {
        All: "ሁሉም",
        Apartment: "አፓርታማ",
        House: "ቤት",
        Car: "መኪና",
        Land: "መሬት",
        Hall: "አዳራሽ",
        "Guest House": "የእንግዳ ማረፊያ",
      },
      statuses: {
        Available: "ይገኛል",
        Booked: "ተይዟል",
        New: "አዲስ",
        Verified: "የተረጋገጠ",
        Pending: "በመጠባበቅ ላይ",
      },
    },
    listingDetail: {
      backToExplore: "ወደ ዝርዝሮች ተመለስ",
      featuresHeading: "ዋና ባህሪያት",
      locationHeading: "አድራሻ እና ካርታ",
      interestedHeading: "ይህን ዝርዝር ይፈልጋሉ?",
      interestedBody:
        "የጉብኝት ጥያቄ ለመላክ፣ ቀጠሮ ለመያዝ ወይም Mengistuን በቀጥታ ለመጠየቅ እባክዎ ይግቡ።",
      noNegotiation:
        "በኦንላይን ድርድር ወይም ጨረታ የለም። የመጨረሻ የዋጋ ውይይት በቀጥታ ከMengistu ጋር በስልክ፣ በኢሜይል ወይም በአካል ይደረጋል።",
      mediaPolicyTitle: "የተረጋገጡ ፎቶዎች እና ቪዲዮዎች",
      mediaPolicyBody:
        "እያንዳንዱ ዝርዝር እስከ 20 የተረጋገጡ ፎቶዎች (እያንዳንዱ እስከ 5 MB፣ JPEG/PNG/WebP) እና 5 ቪዲዮዎች (እያንዳንዱ እስከ 50 MB፣ MP4/WebM/MOV) ይደግፋል።",
      signInToRequest: "ለመጠየቅ ይግቡ",
      createAccountToBook: "ቀጠሮ ለመያዝ መለያ ይፍጠሩ",
      requestListing: "ጥያቄ ላክ / ቀጠሮ ያዝ",
      saveListing: "ዝርዝሩን አስቀምጥ",
      saved: "ተቀምጧል",
      viewSaved: "የተቀመጡትን ይመልከቱ",
      coverLabel: "ዋና ፎቶ",
      mediaWord: "ሚዲያ",
      previousPhoto: "ቀዳሚ ሚዲያ",
      nextPhoto: "ቀጣይ ሚዲያ",
      loadingLabel: "የዝርዝሩ መረጃ በመጫን ላይ ነው",
      notFoundTitle: "ዝርዝሩ አልተገኘም",
      notFoundBody: "የሚፈልጉት ዝርዝር የለም ወይም አልታተመም።",
      errorTitle: "ዝርዝሩን መጫን አልተቻለም",
      errorFallbackBody: "ይህ ዝርዝር መጫን አልቻለም። እባክዎ እንደገና ይሞክሩ።",
      tryAgain: "እንደገና ሞክር",
      fallbackNoApi: "የናሙና ዝርዝር ለቅድመ-እይታ እየታየ ነው።",
      fallbackWithErrorPrefix:
        "ይህ ዝርዝር አሁን መጫን ስላልቻለ የናሙና ዝርዝር እየታየ ነው",
      signInToSave: "ይህን ዝርዝር በመለያዎ ለማስቀመጥ እባክዎ ይግቡ።",
      savedToAccount: "በመለያዎ ውስጥ ተቀምጧል።",
      saveFailed: "ይህን ዝርዝር አሁን ማስቀመጥ አልተቻለም።",
      unsaveFailed: "ይህን ዝርዝር አሁን ማስወገድ አልተቻለም።",
      removedFromSaved: "ከተቀመጡ ዝርዝሮችዎ ተወግዷል።",
      alreadySaved: "ይህ ዝርዝር ቀድሞ ተቀምጧል።",
      savedToPreview: "በአሳሽዎ ናሙና ዝርዝር ውስጥ ተቀምጧል።",
    },
    howItWorks: {
      eyebrow: "እንዴት ይሰራል",
      heading: "ከማሰስ እስከ ቀጥታ ግንኙነት ግልጽ እርምጃዎች።",
      intro:
        "ፕላትፎርሙ ሂደቱን ቀላል ለማድረግ ተዘጋጅቷል። ስለ Mengistu ይወቁ፣ ዝርዝሮችን ይመልከቱ እና ጉብኝት ለመጠየቅ ወይም ቀጠሮ ለመያዝ ሲዘጋጁ መለያ ይፍጠሩ።",
      exploreCta: "ዝርዝሮችን ይመልከቱ",
      signInCta: "ለመጠየቅ / ቀጠሮ ለመያዝ ይግቡ",
      stepsEyebrow: "በቅደም ተከተል",
      stepsHeading: "ስድስት ግልጽ እርምጃዎች፣ ያለ ግራ መጋባት።",
      publicEyebrow: "ቅድሚያ መመልከት",
      publicHeading: "መጀመሪያ በነፃ ይመልከቱ። ሲዘጋጁ መለያ ይፍጠሩ።",
      publicBody:
        "ማንኛውም ሰው ዝርዝሮችን እና ግልጽ ዋጋዎችን መመልከት ይችላል። ጉብኝት ለመጠየቅ፣ ቀጠሮ ለመያዝ እና ልዩ ፍላጎት ለመላክ የደንበኛ መለያ ያስፈልጋል።",
      checklistHeading: "ደንበኞች ምን ማድረግ ይችላሉ",
      steps: [
        {
          number: "01",
          title: "አገልግሎቱን ይረዱ",
          text: "Mengistu ምን እንደሚሰራ እና ፕላትፎርሙ ከተረጋገጡ የቤት ኪራይ፣ የቤት ሽያጭ እና የመኪና ሽያጭ ጋር እንዴት እንደሚያገናኝዎት ይወቁ።",
        },
        {
          number: "02",
          title: "ያሉ ዝርዝሮችን ይመልከቱ",
          text: "ቤቶችን፣ አፓርታማዎችን፣ መኪኖችን፣ መሬትን፣ አዳራሾችን እና የእንግዳ ማረፊያዎችን ከግልጽ ዋጋ እና ፎቶ ጋር ያስሱ።",
        },
        {
          number: "03",
          title: "ሲዘጋጁ ይግቡ",
          text: "ጉብኝት ለመጠየቅ፣ ተወዳጆችን ለማስቀመጥ ወይም ቀጠሮ ለመያዝ ሲዘጋጁ የደንበኛ መለያ ይፍጠሩ ወይም ይግቡ።",
        },
        {
          number: "04",
          title: "የጉብኝት ወይም የግዢ ጥያቄ ይላኩ",
          text: "የሚመችዎትን ቀን፣ ሰዓት እና ጥያቄ በዝርዝሩ ላይ ይላኩ ወይም የሚፈልጉትን ለMengistu ያሳውቁ።",
        },
        {
          number: "05",
          title: "Mengistu በቀጥታ ያገኝዎታል",
          text: "Mengistu እያንዳንዱን ጥያቄ ገምግሞ በስልክ፣ በWhatsApp፣ በኢሜይል ወይም በተያዘ ቀጠሮ ያገኝዎታል።",
        },
        {
          number: "06",
          title: "የመጨረሻ ስምምነት በቀጥታ ይደረጋል",
          text: "በኦንላይን ጨረታ ወይም የድርድር ውይይት የለም። ሁሉም የመጨረሻ የዋጋ ውይይቶች እና ስምምነቶች በቀጥታ ከMengistu ጋር ይደረጋሉ።",
        },
      ],
      clientFeatures: [
        "ያሉ ዝርዝሮችን በነፃ ይመልከቱ",
        "ግልጽ ዋጋዎችን ቀድመው ይመልከቱ",
        "ሲዘጋጁ መለያ ይፍጠሩ",
        "የጉብኝት ቀጠሮ ይጠይቁ",
        "በአካል፣ በስልክ ወይም በቪዲዮ ቀጠሮ ይያዙ",
        "ልዩ የግዢ ወይም የኪራይ ፍላጎት ይላኩ",
        "የጥያቄዎ ሁኔታ ሲቀየር ማሳወቂያ ይቀበሉ",
        "Mengistuን በቀጥታ ያግኙ",
      ],
    },
    about: {
      eyebrow: "ስለ Mengistu",
      heading: "ማወቅ የሚፈልጉትን ይምረጡ።",
      intro:
        "ይህ ክፍል ጎብኚዎች ስለ Mengistu፣ ስለታተሙ ቀጥታ የመገኛ አድራሻዎች እና ስለሚሰጣቸው አገልግሎቶች በፍጥነት እንዲያውቁ ተደራጅቷል።",
      openLabel: "ክፈት",
      roleLabel: "የግል ዴለር",
      portraitCaption: "ግልጽ ዝርዝሮች። ቀጥታ ግንኙነት። የተደራጀ የደንበኛ አገልግሎት።",
      cards: [
        {
          number: "01",
          title: "መገለጫ",
          text: "Mengistu ማን እንደሆነ፣ እንዴት እንደሚሰራ እና ደንበኞች ለምን እንደሚያምኑት ይወቁ።",
          href: "/about/profile",
        },
        {
          number: "02",
          title: "ያግኙን",
          text: "የታተሙ ስልክ፣ WhatsApp፣ ኢሜይል፣ የቢሮ አድራሻ እና የስራ ሰዓት ይመልከቱ።",
          href: "/about/contact",
        },
        {
          number: "03",
          title: "አገልግሎቶች",
          text: "Mengistu የሚሰራቸውን ጉዳዮች ይመልከቱ: ቤቶች፣ አፓርታማዎች፣ የመኪና ሽያጭ፣ መሬት፣ አዳራሾች እና የእንግዳ ማረፊያዎች።",
          href: "/about/services",
        },
      ],
    },
    aboutProfile: {
      backToAbout: "ወደ ስለ Mengistu ተመለስ",
      eyebrow: "የMengistu መገለጫ",
      heading: "እምነት ቀድሞ። ዝርዝሮች ቀጥሎ።",
      intro:
        "Mengistu ደንበኞችን ከሪል እስቴት ኪራይ እና ሽያጭ እንዲሁም ከተረጋገጡ የመኪና ሽያጮች ጋር ያገናኛል። ፕላትፎርሙ ያለ ደላላ ግራ መጋባት በቀጥታ እንዲገናኙ ያግዛል።",
      contactCta: "Mengistuን ያግኙ",
      exploreCta: "ዝርዝሮችን ይመልከቱ",
      roleLabel: "የግል ዴለር",
      portraitCaption: "ለግልጽ የንብረት እና የተሽከርካሪ ዕድሎች አንድ ታማኝ የመገኛ ነጥብ።",
      trustPoints: [
        {
          number: "01",
          title: "ቀጥታ ግንኙነት",
          text: "ደንበኞች ማንን ማናገር እንዳለባቸው መገመት አያስፈልጋቸውም። Mengistu ለእያንዳንዱ ዝርዝር ቀጥታ ተጠሪ ነው።",
        },
        {
          number: "02",
          title: "ግልጽ ምድቦች",
          text: "ዝርዝሮች በቤቶች፣ አፓርታማዎች፣ የሚሸጡ መኪኖች፣ መሬት፣ አዳራሾች እና የእንግዳ ማረፊያዎች ተደራጅተዋል።",
        },
        {
          number: "03",
          title: "ግልጽ ዋጋ",
          text: "እያንዳንዱ የታተመ ዝርዝር ጉብኝት ከመጠየቅዎ በፊት ግልጽ ዋጋ ያሳያል።",
        },
        {
          number: "04",
          title: "በኦንላይን ድርድር የለም",
          text: "የመጨረሻ የዋጋ ውይይት በቀጥታ ከMengistu ጋር በስልክ፣ በኢሜይል፣ በWhatsApp ወይም በአካል ይደረጋል።",
        },
      ],
    },
    aboutServices: {
      backToAbout: "ወደ ስለ Mengistu ተመለስ",
      eyebrow: "አገልግሎቶች",
      heading: "Mengistu የሚሰጣቸው አገልግሎቶች።",
      intro:
        "ደንበኞች የጉብኝት ወይም የግዢ ጥያቄ ከመላካቸው በፊት Mengistu ምን እንደሚያገለግል በግልጽ እንዲያውቁ አገልግሎቶች ተደራጅተዋል።",
      nextStepEyebrow: "ቀጣይ እርምጃ",
      nextStepHeading: "ያሉ ዝርዝሮችን ይመልከቱ።",
      nextStepBody:
        "ግልጽ ዋጋ ያላቸውን ዝርዝሮች ያስሱ፣ ከዚያ ለመቀጠል ሲዘጋጁ ይግቡ ወይም በቀጥታ ያግኙን።",
      exploreCta: "ዝርዝሮችን ይመልከቱ",
      contactCta: "Mengistuን ያግኙ",
      services: [
        {
          number: "01",
          title: "ቤቶች",
          text: "ሙሉ ቤት ለሚፈልጉ ቤተሰቦች እና ደንበኞች የኪራይ እና የሽያጭ አማራጮች።",
          examples: ["የቤተሰብ ቤቶች", "የረጅም ጊዜ ኪራይ", "የሽያጭ አማራጮች"],
        },
        {
          number: "02",
          title: "አፓርታማዎች",
          text: "ለባለሙያዎች፣ ለተማሪዎች፣ ለቤተሰቦች እና ለአጭር ወይም ለረጅም ቆይታ አፓርታማዎች።",
          examples: ["ስቱዲዮ", "1 መኝታ ቤት", "2+ መኝታ ቤት"],
        },
        {
          number: "03",
          title: "መኪኖች (ሽያጭ ብቻ)",
          text: "የተረጋገጡ የመኪና ሽያጮች ከግልጽ መረጃ፣ ግልጽ ዋጋ እና ቀጥታ የምርመራ ቀጠሮ ጋር።",
          examples: ["ሴዳን እና SUV", "ቀጥታ ምርመራ", "ለሽያጭ ብቻ"],
        },
        {
          number: "04",
          title: "መሬት",
          text: "ለመኖሪያ ቤት ግንባታ እና ለረጅም ጊዜ ኢንቨስትመንት የመሬት ዕድሎች።",
          examples: ["የመኖሪያ ቦታዎች", "የኢንቨስትመንት መሬት", "ለሽያጭ"],
        },
        {
          number: "05",
          title: "አዳራሾች",
          text: "ለስብሰባዎች፣ ለስልጠናዎች እና ለቤተሰብ ዝግጅቶች አዳራሾች።",
          examples: ["ስብሰባዎች", "ዝግጅቶች", "ስልጠናዎች"],
        },
        {
          number: "06",
          title: "የእንግዳ ማረፊያዎች",
          text: "ለተጓዦች፣ ለንግድ ጎብኚዎች እና ለአጭር ቆይታ ምቹ ክፍሎች።",
          examples: ["አጭር ቆይታ", "የከተማ መዳረሻ", "የተሟሉ ክፍሎች"],
        },
      ],
    },
    aboutContact: {
      backToAbout: "ወደ ስለ Mengistu ተመለስ",
      eyebrow: "Mengistuን ያግኙ",
      heading: "በቀጥታ ያግኙት።",
      intro:
        "Mengistu ለህዝብ የፈቀዳቸው የመገኛ አድራሻዎች ብቻ እዚህ ይታያሉ። የተደራጀ የጉብኝት ወይም የቀጠሮ ጥያቄ ለመላክ መግባትም ይችላሉ።",
      directChannelsHeading: "ቀጥታ መገኛዎች",
      socialHeading: "ማህበራዊ ሚዲያ",
      officeHeading: "ቢሮ እና የስራ ሰዓት",
      officeLocationLabel: "የቢሮ አድራሻ",
      hoursLabel: "የስራ ሰዓት",
      emptyHeading: "ቀጥታ የመገኛ መረጃዎች ለጊዜው አልታተሙም",
      emptyBody:
        "ጥያቄዎን ለመላክ እባክዎ ይግቡ ወይም መለያ ይፍጠሩ፤ Mengistu በቀጥታ ያገኝዎታል።",
      ctaButton: "ጥያቄ ለመላክ ይግቡ / ይመዝገቡ",
      retryButton: "እንደገና ሞክር",
      loadingLabel: "የመገኛ መረጃ በመጫን ላይ ነው",
      fallbackNoApi:
        "የናሙና የመገኛ መረጃ ለቅድመ-እይታ እየታየ ነው።",
      fallbackWithErrorPrefix:
        "ቀጥታ የመገኛ መረጃ አሁን መጫን ስላልቻለ የናሙና መረጃ እየታየ ነው",
      channelLabels: {
        phone: "ስልክ",
        whatsapp: "WhatsApp",
        email: "ኢሜይል",
        telegram: "Telegram",
      },
      channelDescriptions: {
        phone: "ለቁምነገር ጥያቄዎች በቀጥታ ለMengistu ይደውሉ።",
        whatsapp: "ስለ ዝርዝሮች ወይም የጉብኝት ቀጠሮ መልዕክት ይላኩ።",
        email: "ለዝርዝር ጥያቄዎች እና ሰነዶች ኢሜይል ይጠቀሙ።",
        telegram: "በTelegram Mengistuን ያግኙ።",
      },
    },
    login: {
      eyebrow: "የደንበኛ መለያ",
      heading: "ጥያቄ ለመላክ ወይም ቀጠሮ ለመያዝ ሲዘጋጁ ይግቡ።",
      intro:
        "ማንኛውም ሰው ዝርዝሮችን በነፃ መመልከት ይችላል። ዝርዝሮችን ለማስቀመጥ፣ የጉብኝት ጥያቄ ለመላክ እና ቀጠሮዎችን ለማስተዳደር የደንበኛ መለያ ያስፈልጋል።",
      continueToPrefix: "ከገቡ በኋላ የሚቀጥሉበት ገጽ:",
      noNegotiationHeading: "ቀጥታ የዴለር አገልግሎት — ያለ ኦንላይን ድርድር",
      noNegotiationBody:
        "መለያዎ ጥያቄዎችን፣ ጉብኝቶችን እና ቀጠሮዎችን ይከታተላል። የመጨረሻ የዋጋ ውይይት በቀጥታ ከMengistu ጋር በስልክ፣ በኢሜይል ወይም በአካል ይደረጋል።",
      tabSignIn: "ይግቡ",
      tabCreateAccount: "መለያ ይፍጠሩ",
      welcomeBack: "እንኳን በደህና ተመለሱ።",
      createYourAccount: "የደንበኛ መለያዎን ይፍጠሩ።",
      signInPrompt: "በተመዘገቡበት ኢሜይል እና የይለፍ ቃል ይግቡ።",
      registerPrompt:
        "ዝርዝሮችን ለማስቀመጥ፣ ጥያቄ ለመላክ እና ቀጠሮዎችን ለመከታተል ይመዝገቡ።",
      fullNameLabel: "ሙሉ ስም",
      fullNamePlaceholder: "ሙሉ ስምዎን ያስገቡ",
      emailLabel: "የኢሜይል አድራሻ",
      emailPlaceholder: "you@example.com",
      phoneLabel: "ስልክ / WhatsApp",
      optionalLabel: "(አማራጭ)",
      passwordLabel: "የይለፍ ቃል",
      passwordPlaceholderLogin: "የይለፍ ቃልዎን ያስገቡ",
      passwordPlaceholderSignup: "ቢያንስ 8 ቁምፊዎች",
      submittingSignIn: "በመግባት ላይ...",
      submittingCreate: "መለያ በመፍጠር ላይ...",
      noAccountPrompt: "መለያ የለዎትም?",
      createOneLink: "መለያ ይፍጠሩ",
      haveAccountPrompt: "ቀድሞ መለያ አለዎት?",
      signInLink: "ይግቡ",
      signedInLabel: "ገብተዋል",
      demoSessionLabel: "ንቁ የናሙና (Demo Preview) ክፍለ ጊዜ",
      continueToClient: "ወደ ደንበኛ ገጽ ይቀጥሉ",
      benefits: [
        {
          title: "ዝርዝሮችን ያስቀምጡ",
          text: "የመረጧቸውን ቤቶች እና መኪኖች በመለያዎ ውስጥ ያስቀምጡ።",
        },
        {
          title: "ጥያቄዎችን ይላኩ",
          text: "የጉብኝት፣ የግዢ፣ የኪራይ ወይም የልዩ ፍላጎት ጥያቄ በቀጥታ ይላኩ።",
        },
        {
          title: "ቀጠሮዎችን ያስተዳድሩ",
          text: "የተያዙ ቀጠሮዎችን ይከታተሉ፤ ዕቅድ ሲቀየር ያሻሽሉ ወይም ይሰርዙ።",
        },
        {
          title: "ማሳወቂያዎችን ይቀበሉ",
          text: "ጥያቄዎ ሲታይ ወይም ቀጠሮ ሲረጋገጥ ማሳወቂያ ይመልከቱ።",
        },
      ],
      validation: {
        nameShort: "እባክዎ ሙሉ ስምዎን ያስገቡ (ቢያንስ 2 ቁምፊዎች)።",
        nameLong: "ሙሉ ስም ከ100 ቁምፊዎች መብለጥ የለበትም።",
        phoneInvalid: "ትክክለኛ ስልክ ቁጥር ያስገቡ ወይም ባዶ ይተዉት።",
        emailInvalid: "እባክዎ ትክክለኛ የኢሜይል አድራሻ ያስገቡ።",
        passwordRequired: "እባክዎ የይለፍ ቃልዎን ያስገቡ።",
        passwordShort: "የይለፍ ቃል ቢያንስ 8 ቁምፊዎች መሆን አለበት።",
        passwordLong: "የይለፍ ቃል ከ72 ቁምፊዎች መብለጥ የለበትም።",
      },
    },
    meetings: {
      clientEyebrow: "ቀጠሮዎች እና ጉብኝቶች",
      clientHeading: "የተያዙ ቀጠሮዎችዎ።",
      clientSubtitle:
        "የተረጋገጡ ቀናትን፣ አድራሻዎችን እና የስብሰባ ሁኔታዎችን በጊዜ ቅደም ተከተል ወይም በወር ካላንደር ይመልከቱ። የሚመጡ ቀጠሮዎችን በማንኛውም ጊዜ ማሻሻል ወይም መሰረዝ ይችላሉ።",
      requestViewingCta: "ጉብኝት ይጠይቁ",
      adminEyebrow: "የአስተዳዳሪ ቀጠሮዎች እና መርሃ ግብር",
      adminHeading: "የደንበኛ ቀጠሮዎችን ያቅዱ እና ያስተዳድሩ።",
      adminSubtitle:
        "ከጥያቄዎች ወይም ዝርዝሮች ጋር የተያያዙ የጉብኝት ቀጠሮዎችን ይያዙ፣ በዝርዝር ወይም በወር ካላንደር ይመልከቱ፣ ያሻሽሉ ወይም ያጠናቅቁ። ያለፉ ቀናት አይፈቀዱም።",
      newAppointmentEyebrow: "አዲስ ቀጠሮ",
      scheduleMeetingHeading: "ቀጠሮ ይያዙ",
      listView: "የጊዜ ዝርዝር",
      calendarView: "የወር ካላንደር",
      all: "ሁሉም",
      scheduled: "የተያዘ",
      completed: "የተጠናቀቀ",
      cancelled: "የተሰረዘ",
      modeInPerson: "በአካል",
      modePhone: "በስልክ",
      modeVideo: "በቪዲዮ",
      dateLabel: "ቀን",
      timeLabel: "ሰዓት",
      locationLabel: "አድራሻ",
      modeLabel: "ሁኔታ",
      statusLabel: "ደረጃ",
      noteLabel: "ማስታወሻ",
      viewListing: "ዝርዝሩን ይመልከቱ",
      openMapLink: "ካርታ ክፈት",
      reschedule: "ቀን/ሰዓት ቀይር",
      cancelMeeting: "ቀጠሮ ሰርዝ",
      markCompleted: "ተጠናቅቋል በል",
      confirmCancel: "መሰረዝን ያረጋግጣሉ?",
      yesCancel: "አዎ፣ ሰርዝ",
      cancelling: "በመሰረዝ ላይ...",
      rescheduleHeading: "ቀጠሮን ያሻሽሉ",
      newDateLabel: "አዲስ ቀን",
      newTimeLabel: "አዲስ ሰዓት",
      noteOptionalLabel: "ማስታወሻ (አማራጭ)",
      saveNewTime: "አዲስ ሰዓት አስቀምጥ",
      saving: "በማስቀመጥ ላይ...",
      noMeetingsEmpty: "ምንም ቀጠሮ አልተገኘም",
      noMeetingsBody:
        "ለዝርዝር የጉብኝት ወይም የግዢ ጥያቄ ይላኩ፤ Mengistu ቀጠሮዎን እዚህ ያዘጋጃል።",
      goToRequests: "ወደ ጥያቄዎች ሂድ",
      noMeetingsOnDate: "በዚህ ቀን የተያዘ ቀጠሮ የለም።",
      selectDateHint: "የዚያን ቀን ቀጠሮዎች ለማየት ምልክት የተደረገበትን ቀን ይምረጡ።",
      showingDatePrefix: "የሚታዩ ቀጠሮዎች ለቀን",
      clearDateFilter: "ሁሉንም ቀናት አሳይ",
      pastDateRejected:
        "የቀጠሮው ቀን እና ሰዓት ወደፊት መሆን አለበት (ያለፉ ቀናት አይፈቀዱም)።",
      weekdaysShort: ["እሁድ", "ሰኞ", "ማክሰ", "ረቡዕ", "ሐሙስ", "አርብ", "ቅዳሜ"],
      monthNames: [
        "ጃንዋሪ",
        "ፌብሩዋሪ",
        "ማርች",
        "ኤፕሪል",
        "ሜይ",
        "ጁን",
        "ጁላይ",
        "ኦገስት",
        "ሴፕቴምበር",
        "ኦክቶበር",
        "ኖቬምበር",
        "ዲሴምበር",
      ],
    },
  },
};

export function useTranslations() {
  const [language, setLanguage] = useLanguage();
  return {
    language,
    setLanguage,
    t: translations[language],
  };
}

"use client";

import { useLanguage, type Language } from "./language";

export type ExtraTranslations = {
  guards: {
    verifyingClientSession: string;
    redirectingSignIn: string;
    clientAreaRequiresAuth: string;
    demoPreviewMode: string;
    demoPreviewClientNote: string;
    exitDemo: string;
    loadingClientArea: string;
    verifyingAdminAccess: string;
    adminRoleNote: string;
    verificationRequired: string;
    couldNotVerifyAdmin: string;
    adminVerifyFallbackError: string;
    retryVerification: string;
    signOut: string;
    adminOnlyBadge: string;
    adminPrivilegesRequired: string;
    signedInAsPrefix: string;
    withRoleMiddle: string;
    restrictedToAdminsSuffix: string;
    goToClientDashboard: string;
    browsePublicListings: string;
    adminDemoPreviewMode: string;
    demoPreviewAdminNote: string;
    loadingAdminPanel: string;
  };
  loginExtra: {
    demoHeading: string;
    demoBodySuffix: string;
    clientDemoButton: string;
    adminDemoButton: string;
    apiUnconfiguredError: string;
    serviceUnavailable503: string;
    networkError: string;
    loadingSignIn: string;
  };
  book: {
    eyebrow: string;
    heading: string;
    intro: string;
    importantHeading: string;
    importantBody: string;
    cards: Array<{ title: string; text: string }>;
    formEyebrow: string;
    formHeading: string;
    formIntro: string;
    lookingForLabel: string;
    requestTypes: Record<string, string>;
    fullNameLabel: string;
    fullNamePlaceholder: string;
    phoneLabel: string;
    locationLabel: string;
    locationPlaceholder: string;
    budgetLabel: string;
    budgetPlaceholder: string;
    deadlineLabel: string;
    messageLabel: string;
    messagePlaceholder: string;
    submitCta: string;
  };
  client: {
    overviewEyebrow: string;
    welcomeBackPrefix: string;
    overviewSubtitle: string;
    exploreListings: string;
    newRequest: string;
    loadErrorTitle: string;
    kpiSaved: string;
    kpiSavedHint: string;
    kpiSavedCta: string;
    kpiRequests: string;
    kpiRequestsHint: string;
    kpiRequestsCta: string;
    kpiMeetings: string;
    kpiMeetingsHint: string;
    kpiMeetingsCta: string;
    kpiUnread: string;
    kpiUnreadHint: string;
    kpiUnreadCta: string;
    recentRequests: string;
    viewAll: string;
    noRequestsYet: string;
    createFirstRequest: string;
    typeLabel: string;
    preferredLabel: string;
    upcomingMeetings: string;
    noMeetingsRightNow: string;
    noMeetingsHint: string;
    atTime: string;
    latestNotifications: string;
    openInbox: string;
    allCaughtUp: string;
    savedEyebrow: string;
    savedHeading: string;
    savedSubtitle: string;
    backToDashboard: string;
    exploreMoreListings: string;
    noSavedYet: string;
    noSavedBody: string;
    browseListings: string;
    detailsBtn: string;
    requestBtn: string;
    unsaveBtn: string;
    requestsEyebrow: string;
    requestsHeading: string;
    requestsSubtitle: string;
    sendRequestEyebrow: string;
    sendRequestHeading: string;
    listingFieldLabel: string;
    selectListingPlaceholder: string;
    viewShort: string;
    requestTypeLabel: string;
    vehiclesSaleOnly: string;
    requestTypeOptions: Record<
      "viewing" | "purchase" | "rent" | "enquiry" | "wanted",
      { label: string; desc: string }
    >;
    contactMethods: Record<"phone" | "whatsapp" | "email" | "telegram", string>;
    requestStatuses: Record<
      "all" | "pending" | "approved" | "declined" | "completed",
      string
    >;
    preferredDateLabel: string;
    preferredTimeLabel: string;
    contactMethodLabel: string;
    phoneLabel: string;
    areaNotesLabel: string;
    optionalTag: string;
    areaPlaceholder: string;
    budgetLabel: string;
    budgetPlaceholder: string;
    locationLabel: string;
    deadlineLabel: string;
    messageLabel: string;
    messagePlaceholder: string;
    submittingRequest: string;
    submitRequest: string;
    myHistoryEyebrow: string;
    submittedRequestsHeading: string;
    noRequestsFilter: string;
    contactShort: string;
    sentLabel: string;
    listingShort: string;
    viewDetails: string;
    requestDetailsHeading: string;
    loadingDetails: string;
    statusLabel: string;
    flexibleLabel: string;
    openLinkedListing: string;
    loadingRequests: string;
    notificationsEyebrow: string;
    notificationsHeading: string;
    notificationsSubtitle: string;
    unreadLabel: string;
    marking: string;
    markAllRead: string;
    allNotifications: string;
    unreadOnly: string;
    noUnreadNotifications: string;
    noNotificationsYet: string;
    notificationsEmptyHint: string;
    markRead: string;
    saving: string;
    clearAll: string;
    clearing: string;
    clearAllConfirmTitle: string;
    clearAllConfirmBody: string;
    confirmClearAll: string;
    deleteNotificationLabel: string;
    deleting: string;
    priorityLabels: Record<"low" | "medium" | "high", string>;
    profileEyebrow: string;
    profileSubtitle: string;
    accountRole: string;
    requestsSent: string;
    verifiedDetailsEyebrow: string;
    accountInfoHeading: string;
    fullNameLabel: string;
    emailLabel: string;
    memberSinceLabel: string;
    notProvidedReg: string;
    profileUpdatePrefix: string;
    contactPageLink: string;
    directProcessEyebrow: string;
    directProcessHeading: string;
    directProcessBody: string;
    submitViewingOrPurchase: string;
    checkScheduledMeetings: string;
  };
  admin: {
    overviewEyebrow: string;
    overviewHeading: string;
    signedInAsPrefix: string;
    manageListingsBtn: string;
    contactSettingsBtn: string;
    auditLogsBtn: string;
    kpiTotalListings: string;
    kpiPublishedOnPage: string;
    kpiAllStatuses: string;
    kpiManageListings: string;
    kpiPendingRequests: string;
    kpiTotalClientRequests: string;
    kpiAwaitingReview: string;
    kpiReviewInbox: string;
    kpiScheduledMeetings: string;
    kpiTotalAppointments: string;
    kpiUpcomingViewings: string;
    kpiOpenMeetings: string;
    kpiUnreadAlerts: string;
    kpiAdminInbox: string;
    kpiViewAlerts: string;
    pendingRequestsHeading: string;
    openInbox: string;
    noPendingRequests: string;
    upcomingMeetingsHeading: string;
    scheduleLink: string;
    noUpcomingMeetings: string;
    recentActivityHeading: string;
    allLogsLink: string;
    noAuditYet: string;
    byActor: string;
    listingsEyebrow: string;
    listingsHeading: string;
    listingsSubtitle: string;
    createListingBtn: string;
    editListingHeading: string;
    createDraftHeading: string;
    closeBtn: string;
    titleLabel: string;
    categoryLabel: string;
    realEstate: string;
    vehicle: string;
    listingTypeLabel: string;
    sale: string;
    rent: string;
    vehiclePolicyTitle: string;
    vehiclePolicyBody: string;
    priceLabel: string;
    currencyLabel: string;
    cityLabel: string;
    regionLabel: string;
    addressLabel: string;
    descriptionLabel: string;
    realEstateDetails: string;
    propertyTypeLabel: string;
    bedroomsLabel: string;
    bathroomsLabel: string;
    areaLabel: string;
    furnishedLabel: string;
    vehicleDetails: string;
    makeLabel: string;
    modelLabel: string;
    yearLabel: string;
    mileageLabel: string;
    markFeatured: string;
    saveChanges: string;
    createDraftBtn: string;
    mediaManagerEyebrow: string;
    closeMediaPanel: string;
    altTextLabel: string;
    altTextPlaceholder: string;
    uploadMediaBtn: string;
    workingBtn: string;
    loadingMedia: string;
    noMediaYet: string;
    coverBadge: string;
    moveLeft: string;
    moveRight: string;
    setCover: string;
    deleteBtn: string;
    totalListingsLabel: string;
    noListingsFound: string;
    featuredBadge: string;
    perMonth: string;
    mediaItemsLabel: string;
    publicViewBtn: string;
    editBtn: string;
    mediaBtn: string;
    changeStatusLabel: string;
    listingStatuses: Record<
      "all" | "draft" | "published" | "reserved" | "sold" | "rented" | "archived",
      string
    >;
    pageOf: string;
    requestsEyebrow: string;
    requestsHeading: string;
    requestsSubtitle: string;
    showingPrefix: string;
    ofWord: string;
    viewListingBtn: string;
    openDetailsBtn: string;
    backToRequests: string;
    requestDetailEyebrow: string;
    requestNotFoundTitle: string;
    requestNotFoundBody: string;
    requestMessageHeading: string;
    clientNameLabel: string;
    wantedSpecsLabel: string;
    directChatHeading: string;
    directChatSubtitle: string;
    openFloatingChatBtn: string;
    noLinkedClientChat: string;
    directChatEmpty: string;
    scheduleMeetingBtn: string;
    internalNotesLabel: string;
    internalNotesPlaceholder: string;
    updatingBtn: string;
    approveBtn: string;
    declineBtn: string;
    markCompletedBtn: string;
    adminNotePrefix: string;
    phonePrefix: string;
    emailPrefix: string;
    preferredPrefix: string;
    requestedDatePrefix: string;
    meetingsLinkedRequest: string;
    meetingsLinkedRequestPlaceholder: string;
    meetingsLinkedListing: string;
    meetingsLinkedListingPlaceholder: string;
    meetingsClientName: string;
    meetingsClientNamePlaceholder: string;
    meetingsClientPhone: string;
    meetingsTypeLabel: string;
    meetingsOptional: string;
    meetingsMapLink: string;
    meetingsDealDeadline: string;
    meetingsNotePlaceholder: string;
    loadingMeetings: string;
    settingsEyebrow: string;
    settingsHeading: string;
    settingsSubtitlePrefix: string;
    settingsSubtitleSuffix: string;
    reloadBtn: string;
    publishedEditorHeading: string;
    publishedEditorHint: string;
    publishedLabel: string;
    hiddenLabel: string;
    savingSettings: string;
    saveSettingsBtn: string;
    publicPreviewEyebrow: string;
    publicPreviewHeading: string;
    publicPreviewHint: string;
    noPublishedPreview: string;
    openPublicContactBtn: string;
    contactFieldLabels: Record<string, string>;
    auditEyebrow: string;
    auditHeading: string;
    auditSubtitle: string;
    filterByAction: string;
    allActions: string;
    filterByEntity: string;
    allEntities: string;
    logEntriesLabel: string;
    clearBtn: string;
    noAuditMatch: string;
    actorLabel: string;
    systemLabel: string;
    alertsEyebrow: string;
    alertsHeading: string;
    alertsSubtitle: string;
    allAlerts: string;
    noUnreadAlerts: string;
    noAlertsYet: string;
    backToDashboard: string;
    clientsEyebrow: string;
    clientsHeading: string;
    clientsSubtitle: string;
    clientsSearchLabel: string;
    clientsSearchPlaceholder: string;
    clientsStatusLabel: string;
    clientsAllStatuses: string;
    clientsStatusActive: string;
    clientsStatusInactive: string;
    clientsTotalLabel: string;
    clientsColName: string;
    clientsColEmail: string;
    clientsColPhone: string;
    clientsColStatus: string;
    clientsColJoined: string;
    clientsEmptyTitle: string;
    clientsEmptyBody: string;
    clientsNoMatchTitle: string;
    clientDetailsHeading: string;
    backToClients: string;
    accountDetailsHeading: string;
    historyHeading: string;
    savedListingsHeading: string;
    requestsHeadingShort: string;
    meetingsHeadingShort: string;
    notificationsHeadingShort: string;
    clientRoleLabel: string;
    clientRoleValue: string;
    clientNotFoundTitle: string;
    clientNotFoundBody: string;
    noSavedListingsForClient: string;
    noRequestsForClient: string;
    noMeetingsForClient: string;
    noNotificationsForClient: string;
    unreadBadge: string;
    readBadge: string;
    viewClientDetailsLabel: string;
    chatClientBtn: string;
    loadMoreAlertsBtn: string;
    lastBusinessEyebrow: string;
    lastBusinessHeading: string;
    noBusinessYetTitle: string;
    noBusinessYetBody: string;
    lastBusinessDateLabel: string;
    lastBusinessPlaceLabel: string;
    lastBusinessTypeLabel: string;
    lastBusinessListingLabel: string;
    lastBusinessStatusLabel: string;
    lastBusinessAmountLabel: string;
    lastBusinessDetailsLabel: string;
    lastBusinessViewDetails: string;
    lastBusinessHideDetails: string;
    lastBusinessOpenListing: string;
    lastBusinessDealDeadline: string;
    lastBusinessAdminNote: string;
    lastBusinessPreferredTime: string;
    lastBusinessScheduledFor: string;
    lastBusinessSavedStatus: string;
    lastBusinessTypes: {
      propertySale: string;
      propertyRent: string;
      vehicleSale: string;
      vehicleRent: string;
      meeting: string;
      request: string;
      savedListing: string;
    };
  };
  pwa: {
    installApp: string;
    iosModalTitle: string;
    iosModalSubtitle: string;
    iosStep1: string;
    iosStep2: string;
    iosStep3: string;
    androidModalTitle: string;
    androidModalSubtitle: string;
    androidStep1: string;
    androidStep2: string;
    androidStep3: string;
    desktopModalTitle: string;
    desktopModalSubtitle: string;
    desktopStep1: string;
    desktopStep2: string;
    desktopStep3: string;
    close: string;
  };
  adminReply: {
    replyButton: string;
    modalEyebrow: string;
    modalTitlePrefix: string;
    stepLabel: string;
    step1Short: string;
    step2Short: string;
    step3Short: string;
    step4Short: string;
    step5Short: string;
    step1Question: string;
    approveChoice: string;
    approveChoiceHint: string;
    rejectChoice: string;
    rejectChoiceHint: string;
    step2Question: string;
    optionalNoteLabel: string;
    optionalNotePlaceholder: string;
    step3Question: string;
    step3Hint: string;
    step4Question: string;
    autoMessageTitle: string;
    autoMessageDesc: string;
    customMessageTitle: string;
    customMessageDesc: string;
    customMessageLabel: string;
    customMessagePlaceholder: string;
    customMessageHint: string;
    customMessageRequired: string;
    step5Heading: string;
    previewToLabel: string;
    previewNoEmail: string;
    previewLanguageLabel: string;
    previewSubjectLabel: string;
    previewBodyLabel: string;
    backBtn: string;
    nextBtn: string;
    sendBtn: string;
    sendingBtn: string;
    doneBtn: string;
    cancelBtn: string;
    sentLiveTitle: string;
    sentLiveBody: string;
    previewModeTitle: string;
    previewModeBody: string;
    notifCreatedNote: string;
    statusUpdatedNote: string;
    repliedBadge: string;
    previewRecordedBadge: string;
  };
  adminWorkday: {
    pageEyebrow: string;
    pageTitle: string;
    todayWorkTitle: string;
    todayWorkSubtitle: string;
    rangeToday: string;
    rangeWeek: string;
    rangeMonth: string;
    emptyToday: string;
    emptyWeek: string;
    emptyMonth: string;
    jobTypeMeeting: string;
    jobTypeViewing: string;
    jobTypeInspection: string;
    jobTypeDeadline: string;
    allDayLabel: string;
    openSchedule: string;
    wantedTitle: string;
    wantedSubtitle: string;
    peopleWaitingSingle: string;
    peopleWaitingPlural: string;
    noNewRequests: string;
    badgeNew: string;
    badgeUrgent: string;
    urgentWaitingOverDay: string;
    urgentMeetingToday: string;
    urgentDeadlineSoon: string;
    openRequests: string;
    notesTitle: string;
    notesSubtitle: string;
    notePlaceholder: string;
    saveNoteBtn: string;
    savingNoteBtn: string;
    deleteNoteBtn: string;
    noNotesYet: string;
    noteSavedLocalHint: string;
    noteSavedDbHint: string;
    noteErrorSave: string;
    noteErrorDelete: string;
    placeLabel: string;
    listingLabel: string;
  };
  adminStats: {
    pageEyebrow: string;
    pageTitle: string;
    pageSubtitle: string;
    demoNote: string;
    kpiTotalListings: string;
    kpiPublishedSuffix: string;
    kpiActiveClients: string;
    kpiTotalClientsSuffix: string;
    kpiRequestsWeek: string;
    kpiPendingSuffix: string;
    kpiMeetingsWeek: string;
    kpiScheduledSuffix: string;
    chartRequestsTitle: string;
    chartRequestsSubtitle: string;
    chartListingsTitle: string;
    chartListingsSubtitle: string;
    chartTrendTitle: string;
    chartTrendSubtitle: string;
    seriesRequests: string;
    seriesMeetings: string;
    categoryRealEstate: string;
    categoryVehicles: string;
    statusApproved: string;
    statusPending: string;
    statusCompleted: string;
    statusDeclined: string;
    statusPublished: string;
    statusDraft: string;
    statusReserved: string;
    statusClosed: string;
    totalLabel: string;
    noDataYet: string;
    backToWorkday: string;
  };
  messages: {
    selectListingRequired: string;
    vehiclesSaleOnlyError: string;
    messageTooShort: string;
    messageTooLong: string;
    pastDateNotAllowed: string;
    requestSavedDemo: string;
    requestSentSuccess: string;
    requestNotFoundDemo: string;
    invalidMeetingLocation: string;
    meetingRescheduledDemo: string;
    meetingRescheduledSuccess: string;
    meetingCancelledDemo: string;
    meetingCancelledSuccess: string;
    listingTitleRange: string;
    listingDescTooShort: string;
    listingPriceInvalid: string;
    listingCityRequired: string;
    listingVehiclesSaleOnly: string;
    listingPropertyTypeRequired: string;
    listingVehicleMakeModelRequired: string;
    listingUpdatedDemo: string;
    listingCreatedDemo: string;
    listingUpdatedSuccess: string;
    listingCreatedSuccess: string;
    unsupportedFileType: string;
    mediaUploadPreviewOnly: string;
    mediaUploadedSuccess: string;
    coverUpdatedDemo: string;
    coverUpdatedSuccess: string;
    mediaOrderSaved: string;
    mediaRemovedDemo: string;
    mediaDeletedSuccess: string;
    meetingSelectRequestOrListing: string;
    meetingLocationRequired: string;
    meetingMapLinkInvalid: string;
    meetingDeadlinePast: string;
    meetingScheduledDemo: string;
    meetingScheduledSuccess: string;
    meetingRescheduledAdmin: string;
    listingStatusUpdatedDemo: string;
    listingStatusUpdatedSuccess: string;
    imageTooLarge: string;
    videoTooLarge: string;
    maxImagesReached: string;
    maxVideosReached: string;
    requestStatusDemo: string;
    requestStatusSuccess: string;
    meetingStatusDemo: string;
    meetingStatusSuccess: string;
    settingsUpdatedDemo: string;
    settingsUpdatedSuccess: string;
    demoClientFallback: string;
  };
  wanted: {
    ctaHeading: string;
    ctaSubtitle: string;
    openFormBtn: string;
    signInTitle: string;
    signInBody: string;
    signInBtn: string;
    createAccountBtn: string;
    modalEyebrow: string;
    modalTitle: string;
    closeBtn: string;
    stepWord: string;
    ofWord: string;
    reviewBadge: string;
    backBtn: string;
    nextBtn: string;
    reviewBtn: string;
    otherOption: string;
    otherInputPlaceholder: string;
    typeLabel: string;
    types: {
      house: string;
      apartment: string;
      land: string;
      car: string;
      other: string;
    };
    listingTypeLabel: string;
    saleLabel: string;
    buySaleLabel: string;
    rentLabel: string;
    placeLabel: string;
    placePlaceholder: string;
    places: {
      addisAbaba: string;
      harar: string;
      direDawa: string;
      adama: string;
      hawassa: string;
      otherPlace: string;
    };
    budgetLabel: string;
    budgetPlaceholder: string;
    budgetRanges: {
      saleUnder5M: string;
      sale5to15M: string;
      sale15to30M: string;
      saleOver30M: string;
      rentUnder25K: string;
      rent25to60K: string;
      rent60to120K: string;
      rentOver120K: string;
    };
    bedroomsLabel: string;
    bedroomsPlaceholder: string;
    bedroomOptions: {
      one: string;
      two: string;
      three: string;
      four: string;
      fivePlus: string;
      notImportant: string;
      other: string;
    };
    step1Question: string;
    step2Question: string;
    step3Question: string;
    step4Question: string;
    step4CustomAmountLabel: string;
    step4CustomAmountPlaceholder: string;
    step5Question: string;
    step5NotImportantHint: string;
    step6Question: string;
    step6DateLabel: string;
    step6ClearDateBtn: string;
    step6QuickLabel: string;
    deadlineOptions: {
      asap: string;
      oneMonth: string;
      threeMonths: string;
      noRush: string;
      other: string;
    };
    step7Question: string;
    step7OptionalHint: string;
    messageLabel: string;
    messagePlaceholder: string;
    reviewHeading: string;
    reviewSubtitle: string;
    reviewNone: string;
    reviewLabels: {
      type: string;
      purpose: string;
      place: string;
      budget: string;
      details: string;
      deadline: string;
      message: string;
    };
    submitBtn: string;
    submittingBtn: string;
    cancelBtn: string;
    sendAnotherBtn: string;
    validationSelectOption: string;
    validationOtherRequired: string;
    validationBudgetInvalid: string;
    validationDeadlineRequired: string;
    validationDeadlineDateInvalid: string;
    validationPlaceTooLong: string;
    validationMessageTooLong: string;
    confirmationMessage: string;
    adminSectionEyebrow: string;
    adminSectionTitle: string;
    adminSectionSubtitle: string;
    adminEmpty: string;
    adminCountSingle: string;
    adminCountPlural: string;
    adminColType: string;
    adminColPurpose: string;
    adminColPlace: string;
    adminColBudget: string;
    adminColBedrooms: string;
    adminColDeadline: string;
    adminColMessage: string;
    adminColUser: string;
    adminColDate: string;
    adminAnyBudget: string;
    adminNoPlace: string;
    adminNoDeadline: string;
    adminStatusOpen: string;
    adminStatusMatched: string;
    adminStatusClosed: string;
  };
  chat: {
    fabLabel: string;
    panelTitle: string;
    panelSubtitle: string;
    closeBtn: string;
    signInPromptTitle: string;
    signInPromptBody: string;
    signInBtn: string;
    createAccountBtn: string;
    emptyState: string;
    weWillReplySoon: string;
    inputPlaceholder: string;
    sendBtn: string;
    sendingBtn: string;
    youLabel: string;
    dealerLabel: string;
    validationEmpty: string;
    validationTooLong: string;
    adminLinkLabel: string;
    adminSectionEyebrow: string;
    adminSectionTitle: string;
    adminSectionSubtitle: string;
    adminEmpty: string;
    adminCountSingle: string;
    adminCountPlural: string;
    adminAwaitingReplyBadge: string;
    adminRepliedBadge: string;
    adminReplyPlaceholder: string;
    adminReplyBtn: string;
    adminSendingReplyBtn: string;
    adminPickClientTitle: string;
    adminPickClientSubtitle: string;
    adminSearchClientsPlaceholder: string;
    adminNoClientsYet: string;
    adminNoClientsMatch: string;
    adminBackToClientsBtn: string;
    adminEmptyThreadForClient: string;
    adminStartChatLabel: string;
    adminSelectClientLabel: string;
    adminSelectClientPlaceholder: string;
    adminOpenChatBtn: string;
    clientPageEyebrow: string;
    clientPageTitle: string;
    clientPageSubtitle: string;
    conversationsHeading: string;
    unreadBadgeLabel: string;
    noPreviewMessage: string;
    adminPageEyebrow: string;
    adminPageTitle: string;
    adminPageSubtitle: string;
    adminTabConversations: string;
    adminTabAllClients: string;
    adminSelectConversationPrompt: string;
    adminViewClientProfile: string;
    backToListBtn: string;
    messagesCountLabel: string;
    onlineLabel: string;
    offlineLabel: string;
    appearOnlineLabel: string;
    appearOnlineOnHint: string;
    appearOnlineOffHint: string;
    typingIndicator: string;
    statusSent: string;
    statusDelivered: string;
    statusSeen: string;
    seenAtPrefix: string;
    photoLabel: string;
    videoLabel: string;
    voiceLabel: string;
    attachImageBtn: string;
    attachVideoBtn: string;
    recordVoiceBtn: string;
    stopRecordingBtn: string;
    cancelRecordingBtn: string;
    sendVoiceBtn: string;
    recordingLabel: string;
    uploadingMedia: string;
    imageTooLarge: string;
    videoTooLarge: string;
    voiceTooLarge: string;
    unsupportedMedia: string;
    micPermissionError: string;
    tapToEnlarge: string;
    playVideoLabel: string;
    playVoiceLabel: string;
    pauseVoiceLabel: string;
    locationLabel: string;
    shareLocationBtn: string;
    locationModalTitle: string;
    locationModalSubtitle: string;
    locationSearchPlaceholder: string;
    locationSearchBtn: string;
    locationSearching: string;
    locationNoResults: string;
    locationUseCurrentBtn: string;
    locationLocating: string;
    locationGeoError: string;
    locationPlaceNameLabel: string;
    locationPlaceNamePlaceholder: string;
    locationTapMapHint: string;
    locationSendBtn: string;
    locationOpenOsmBtn: string;
  };
  clientGuide: {
    eyebrow: string;
    stepOf: string;
    backBtn: string;
    nextBtn: string;
    finishBtn: string;
    skipBtn: string;
    closeAria: string;
    steps: string[];
  };
  passwordReset: {
    forgotLink: string;
    resetSuccessBanner: string;
    forgotEyebrow: string;
    forgotTitle: string;
    forgotSubtitle: string;
    emailLabel: string;
    emailPlaceholder: string;
    emailInvalid: string;
    sendLinkBtn: string;
    sendingLinkBtn: string;
    genericSentTitle: string;
    genericSentBody: string;
    emailNotConfiguredTitle: string;
    emailNotConfiguredBody: string;
    demoEmailNotConfiguredBody: string;
    backToLogin: string;
    resetEyebrow: string;
    resetTitle: string;
    resetSubtitle: string;
    newPasswordLabel: string;
    newPasswordPlaceholder: string;
    confirmPasswordLabel: string;
    confirmPasswordPlaceholder: string;
    passwordShort: string;
    passwordLong: string;
    passwordMismatch: string;
    resetBtn: string;
    resettingBtn: string;
    invalidLinkTitle: string;
    invalidLinkBody: string;
    requestNewLinkBtn: string;
    tooManyAttempts: string;
    demoResetNote: string;
    loadingPage: string;
    showPassword: string;
    hidePassword: string;
  };
  themePicker: {
    heading: string;
    subtitle: string;
    defaultTag: string;
    lightTag: string;
  };
};

export const extraTranslations: Record<Language, ExtraTranslations> = {
  English: {
    guards: {
      verifyingClientSession: "Verifying Client Session...",
      redirectingSignIn: "Redirecting to Sign In...",
      clientAreaRequiresAuth: "Please sign in to open your client area.",
      demoPreviewMode: "Demo Preview Mode",
      demoPreviewClientNote:
        "Preview Mode is active. Showing clearly marked sample data.",
      exitDemo: "Exit Demo",
      loadingClientArea: "Loading client area...",
      verifyingAdminAccess: "Verifying Administrator Access...",
      adminRoleNote:
        "Your administrator access is checked before opening the control panel.",
      verificationRequired: "Verification Required",
      couldNotVerifyAdmin: "We could not verify your access.",
      adminVerifyFallbackError:
        "We could not confirm your administrator access right now. Please check your internet connection and try again.",
      retryVerification: "Retry Verification",
      signOut: "Sign Out",
      adminOnlyBadge: "Admin Access Only",
      adminPrivilegesRequired: "Administrator access required.",
      signedInAsPrefix: "You are signed in as",
      withRoleMiddle: "with role",
      restrictedToAdminsSuffix:
        "This area is restricted to Mengistu administrators.",
      goToClientDashboard: "Go to Client Dashboard",
      browsePublicListings: "Browse Public Listings",
      adminDemoPreviewMode: "Admin Demo Preview Mode",
      demoPreviewAdminNote:
        "Preview Mode is active. Showing sample data — changes stay in your browser only.",
      loadingAdminPanel: "Loading administrator panel...",
    },
    loginExtra: {
      demoHeading: "Preview Mode",
      demoBodySuffix:
        "Preview Mode is active here. You can explore the client or admin dashboard using clearly marked sample data.",
      clientDemoButton: "Client Demo Preview",
      adminDemoButton: "Admin Demo Preview",
      apiUnconfiguredError:
        "Live sign-in is not active in this preview. Use Demo Preview Mode below to explore.",
      serviceUnavailable503:
        "Sign-in is not available right now. Please try again in a moment.",
      networkError:
        "We could not connect right now. Please check your internet connection and try again.",
      loadingSignIn: "Loading sign-in page...",
    },
    book: {
      eyebrow: "Book / Request",
      heading: "Tell Mengistu what you need.",
      intro:
        "Use this page to request viewings, ask for specific deals, set deadlines, and book meetings directly with Mengistu.",
      importantHeading: "Important",
      importantBody:
        "No online negotiation happens here. This page only collects your request. Final discussion happens directly with Mengistu.",
      cards: [
        { title: "Request Viewing", text: "For a listing already shown." },
        { title: "Book Meeting", text: "Choose a convenient meeting time." },
        { title: "Custom Request", text: "Ask for something not listed yet." },
        { title: "Deadline Request", text: "Share when you need the deal." },
      ],
      formEyebrow: "Request Form",
      formHeading: "Send your deal request",
      formIntro:
        "Sign in or create your client account to submit requests, receive status notifications, and schedule meetings with Mengistu.",
      lookingForLabel: "What are you looking for?",
      requestTypes: {
        House: "House",
        Apartment: "Apartment",
        Car: "Car",
        Land: "Land",
        Hall: "Hall",
        "Guest House": "Guest House",
        Other: "Other",
      },
      fullNameLabel: "Full Name",
      fullNamePlaceholder: "Client full name",
      phoneLabel: "Phone / WhatsApp",
      locationLabel: "Preferred Location",
      locationPlaceholder: "Example: Bole, CMC, Adama...",
      budgetLabel: "Budget",
      budgetPlaceholder: "Example: $700/month",
      deadlineLabel: "Deadline / Needed Date",
      messageLabel: "Message",
      messagePlaceholder: "Describe what you need...",
      submitCta: "Create Account to Send Request",
    },
    client: {
      overviewEyebrow: "Client Dashboard",
      welcomeBackPrefix: "Welcome back,",
      overviewSubtitle:
        "Track your saved listings, active viewing requests, scheduled meetings, and updates from Mengistu in one place.",
      exploreListings: "Explore Listings",
      newRequest: "New Request",
      loadErrorTitle: "Unable to load live dashboard data",
      kpiSaved: "Saved Listings",
      kpiSavedHint: "Properties & vehicles saved to your shortlist",
      kpiSavedCta: "View Saved",
      kpiRequests: "My Requests",
      kpiRequestsHint: "Viewing, purchase, rent & general enquiries",
      kpiRequestsCta: "Manage Requests",
      kpiMeetings: "Meetings",
      kpiMeetingsHint: "Scheduled viewings and dealer appointments",
      kpiMeetingsCta: "View Meetings",
      kpiUnread: "Unread Alerts",
      kpiUnreadHint: "Status updates and schedule confirmations",
      kpiUnreadCta: "Open Inbox",
      recentRequests: "Recent Requests",
      viewAll: "View all",
      noRequestsYet: "You have not submitted any requests yet.",
      createFirstRequest: "Create your first request",
      typeLabel: "Type",
      preferredLabel: "Preferred",
      upcomingMeetings: "Upcoming Meetings",
      noMeetingsRightNow: "No scheduled meetings right now.",
      noMeetingsHint:
        "Submit a viewing request and Mengistu will schedule an appointment with you.",
      atTime: "at",
      latestNotifications: "Latest Notifications",
      openInbox: "Open inbox",
      allCaughtUp: "You're all caught up — no notifications yet.",
      savedEyebrow: "Saved Listings",
      savedHeading: "Your saved shortlist.",
      savedSubtitle:
        "Review properties and vehicles you saved, open full details, or submit a viewing request directly to Mengistu.",
      backToDashboard: "Back to Dashboard",
      exploreMoreListings: "Explore More Listings",
      noSavedYet: "No saved listings yet.",
      noSavedBody:
        "Browse Explore and save any property or vehicle you want to keep in your client shortlist.",
      browseListings: "Browse Listings",
      detailsBtn: "Details",
      requestBtn: "Request",
      unsaveBtn: "Unsave",
      requestsEyebrow: "Client Requests",
      requestsHeading: "Viewing, purchase & rent requests.",
      requestsSubtitle:
        "Submit a request for a specific listing and follow its status. Final price discussion happens directly with Mengistu—never via online bidding.",
      sendRequestEyebrow: "New Request",
      sendRequestHeading: "Send a request to Mengistu",
      listingFieldLabel: "Listing",
      selectListingPlaceholder: "— Select a published listing —",
      viewShort: "View",
      requestTypeLabel: "Request Type",
      vehiclesSaleOnly: "Vehicles are sale-only",
      requestTypeOptions: {
        viewing: {
          label: "Viewing",
          desc: "Schedule a property or vehicle inspection",
        },
        purchase: {
          label: "Purchase",
          desc: "Express direct buying interest",
        },
        rent: {
          label: "Rent",
          desc: "Enquire about renting a real-estate listing",
        },
        enquiry: {
          label: "General Enquiry",
          desc: "Ask a question about this listing",
        },
        wanted: {
          label: "Wanted Request",
          desc: "Custom property or vehicle search request",
        },
      },
      contactMethods: {
        phone: "Phone Call",
        whatsapp: "WhatsApp",
        email: "Email",
        telegram: "Telegram",
      },
      requestStatuses: {
        all: "All",
        pending: "Pending",
        approved: "Approved",
        declined: "Declined",
        completed: "Completed",
      },
      preferredDateLabel: "Preferred Date",
      preferredTimeLabel: "Preferred Time",
      contactMethodLabel: "Preferred Contact Method",
      phoneLabel: "Phone / WhatsApp",
      areaNotesLabel: "Area / Notes",
      optionalTag: "(optional)",
      areaPlaceholder: "e.g. Bole, CMC",
      budgetLabel: "Budget",
      budgetPlaceholder: "e.g. Ready cash / monthly",
      locationLabel: "Place / Location",
      deadlineLabel: "Deadline",
      messageLabel: "Message",
      messagePlaceholder:
        "Share your availability, questions, or timeline for this listing...",
      submittingRequest: "Submitting Request...",
      submitRequest: "Submit Request",
      myHistoryEyebrow: "My History",
      submittedRequestsHeading: "Your submitted requests",
      noRequestsFilter: "No requests found.",
      contactShort: "Contact",
      sentLabel: "Sent",
      listingShort: "Listing",
      viewDetails: "View Details",
      requestDetailsHeading: "Request Details",
      loadingDetails: "Loading request details...",
      statusLabel: "Status",
      flexibleLabel: "Flexible",
      openLinkedListing: "Open Linked Listing",
      loadingRequests: "Loading requests...",
      notificationsEyebrow: "Notifications",
      notificationsHeading: "Updates & alerts.",
      notificationsSubtitle:
        "Stay informed when Mengistu updates your requests or schedules a viewing meeting.",
      unreadLabel: "Unread",
      marking: "Marking...",
      markAllRead: "Mark All Read",
      allNotifications: "All Notifications",
      unreadOnly: "Unread Only",
      noUnreadNotifications: "No unread notifications.",
      noNotificationsYet: "No notifications yet.",
      notificationsEmptyHint:
        "Updates about your viewing requests and scheduled meetings will appear here automatically.",
      markRead: "Mark Read",
      saving: "Saving...",
      clearAll: "Clear All",
      clearing: "Clearing...",
      clearAllConfirmTitle: "Clear all notifications?",
      clearAllConfirmBody:
        "Are you sure? This will permanently remove all notifications from your inbox.",
      confirmClearAll: "Yes, Clear All",
      deleteNotificationLabel: "Delete notification",
      deleting: "Deleting...",
      priorityLabels: { low: "Low", medium: "Medium", high: "High" },
      profileEyebrow: "Account Profile",
      profileSubtitle:
        "Your verified client identity used for viewing requests, meetings, and direct follow-up with Mengistu.",
      accountRole: "Account Role",
      requestsSent: "Requests Sent",
      verifiedDetailsEyebrow: "Verified Details",
      accountInfoHeading: "Account information",
      fullNameLabel: "Full Name",
      emailLabel: "Email Address",
      memberSinceLabel: "Member Since",
      notProvidedReg: "Not provided during registration",
      profileUpdatePrefix:
        "Need to update your registered phone or email? Include your preferred contact number when submitting a request, or contact Mengistu directly on the",
      contactPageLink: "Contact page",
      directProcessEyebrow: "Direct Dealer Process",
      directProcessHeading: "Clear communication, no online bidding.",
      directProcessBody:
        "Your contact information is shared privately with Mengistu so he can follow up on your saved listings, viewing requests, and appointments.",
      submitViewingOrPurchase: "Submit a Viewing or Purchase Request",
      checkScheduledMeetings: "Check Scheduled Meetings",
    },
    admin: {
      overviewEyebrow: "Administrator Control Center",
      overviewHeading: "Mengistu Dealer Operations.",
      signedInAsPrefix: "Signed in as",
      manageListingsBtn: "+ Manage Listings",
      contactSettingsBtn: "Contact Settings",
      auditLogsBtn: "Audit Logs",
      kpiTotalListings: "Total Listings",
      kpiPublishedOnPage: "published",
      kpiAllStatuses: "All statuses",
      kpiManageListings: "Manage Listings",
      kpiPendingRequests: "Pending Requests",
      kpiTotalClientRequests: "total client requests",
      kpiAwaitingReview: "Awaiting review",
      kpiReviewInbox: "Review Inbox",
      kpiScheduledMeetings: "Scheduled Meetings",
      kpiTotalAppointments: "total appointments",
      kpiUpcomingViewings: "Upcoming viewings",
      kpiOpenMeetings: "Open Meetings",
      kpiUnreadAlerts: "Unread Alerts",
      kpiAdminInbox: "Admin notifications inbox",
      kpiViewAlerts: "View Alerts",
      pendingRequestsHeading: "Pending Requests",
      openInbox: "Open inbox",
      noPendingRequests: "No pending client requests right now.",
      upcomingMeetingsHeading: "Upcoming Meetings",
      scheduleLink: "Schedule",
      noUpcomingMeetings: "No scheduled meetings upcoming.",
      recentActivityHeading: "Recent Activity",
      allLogsLink: "All logs",
      noAuditYet: "No recorded admin audit activity yet.",
      byActor: "by",
      listingsEyebrow: "Admin Listings Manager",
      listingsHeading: "Listings & media control.",
      listingsSubtitle:
        "Create, edit, publish, reserve, archive, and manage photos & videos. Vehicles are sale-only; rentals apply to real estate only.",
      createListingBtn: "+ Create Listing",
      editListingHeading: "Edit Listing",
      createDraftHeading: "Create New Draft Listing",
      closeBtn: "Close",
      titleLabel: "Title",
      categoryLabel: "Category",
      realEstate: "Real Estate",
      vehicle: "Vehicle",
      listingTypeLabel: "Listing Type",
      sale: "Sale",
      rent: "Rent",
      vehiclePolicyTitle: "Vehicle Sale-Only Policy:",
      vehiclePolicyBody:
        "Vehicles can only be listed for Sale. Rental mode is disabled for vehicle listings.",
      priceLabel: "Price",
      currencyLabel: "Currency",
      cityLabel: "City",
      regionLabel: "Sub-city / Region",
      addressLabel: "Street / Landmark Address (optional)",
      descriptionLabel: "Description (min 10 chars)",
      realEstateDetails: "Real Estate Details",
      propertyTypeLabel: "Property Type",
      bedroomsLabel: "Bedrooms",
      bathroomsLabel: "Bathrooms",
      areaLabel: "Area (sqm)",
      furnishedLabel: "Furnished",
      vehicleDetails: "Vehicle Details (Sale Only)",
      makeLabel: "Make",
      modelLabel: "Model",
      yearLabel: "Year",
      mileageLabel: "Mileage (km)",
      markFeatured: "Mark as Featured Listing",
      saveChanges: "Save Changes",
      createDraftBtn: "Create Draft Listing",
      mediaManagerEyebrow: "Media Manager",
      closeMediaPanel: "Close Media Panel",
      altTextLabel: "Optional Alt Text / Caption",
      altTextPlaceholder: "e.g. Front exterior view",
      uploadMediaBtn: "+ Upload Photo / Video",
      workingBtn: "Working...",
      loadingMedia: "Loading media...",
      noMediaYet: "No media uploaded for this listing yet.",
      coverBadge: "Cover",
      moveLeft: "← Left",
      moveRight: "Right →",
      setCover: "Set Cover",
      deleteBtn: "Delete",
      totalListingsLabel: "Total",
      noListingsFound: "No listings found.",
      featuredBadge: "Featured",
      perMonth: "/ month",
      mediaItemsLabel: "media",
      publicViewBtn: "Public View",
      editBtn: "Edit",
      mediaBtn: "Media",
      changeStatusLabel: "Change Status:",
      listingStatuses: {
        all: "All",
        draft: "Draft",
        published: "Published",
        reserved: "Reserved",
        sold: "Sold",
        rented: "Rented",
        archived: "Archived",
      },
      pageOf: "Page",
      requestsEyebrow: "Admin Request Inbox",
      requestsHeading: "Client viewing & purchase requests.",
      requestsSubtitle:
        "Approve, decline, or complete requests following allowed status transitions. Status updates automatically notify the client and write an audit log entry.",
      showingPrefix: "Showing",
      ofWord: "of",
      viewListingBtn: "View Listing",
      openDetailsBtn: "Open Details",
      backToRequests: "Back to Requests",
      requestDetailEyebrow: "Request Detail",
      requestNotFoundTitle: "Request not found",
      requestNotFoundBody:
        "This request could not be found or is no longer available.",
      requestMessageHeading: "Request Details & Message",
      clientNameLabel: "Client Name",
      wantedSpecsLabel: "Looking For",
      directChatHeading: "Direct Chat with Client",
      directChatSubtitle:
        "Messages sent here appear in the client's help chat panel and notify them immediately.",
      openFloatingChatBtn: "Open Floating Chat",
      noLinkedClientChat:
        "This request is not linked to a registered client account yet, so in-app chat is unavailable. Use Guided Reply, phone, or email above.",
      directChatEmpty:
        "No chat messages with this client yet. Send a message below to start.",
      scheduleMeetingBtn: "Schedule Meeting",
      internalNotesLabel: "Internal Admin Notes (optional)",
      internalNotesPlaceholder: "Add follow-up note before changing status...",
      updatingBtn: "Updating...",
      approveBtn: "Approve",
      declineBtn: "Decline",
      markCompletedBtn: "Mark Completed",
      adminNotePrefix: "Admin note:",
      phonePrefix: "Phone:",
      emailPrefix: "Email:",
      preferredPrefix: "Preferred:",
      requestedDatePrefix: "Requested Date:",
      meetingsLinkedRequest: "Linked Request (recommended)",
      meetingsLinkedRequestPlaceholder: "— Optional: link to a client request —",
      meetingsLinkedListing: "Linked Listing",
      meetingsLinkedListingPlaceholder:
        "— Select listing (required if no request selected) —",
      meetingsClientName: "Client Name",
      meetingsClientNamePlaceholder: "Auto-filled from request",
      meetingsClientPhone: "Client Phone",
      meetingsTypeLabel: "Meeting Type",
      meetingsOptional: "(optional)",
      meetingsMapLink: "Map Link (https://)",
      meetingsDealDeadline: "Deal Deadline (optional)",
      meetingsNotePlaceholder: "Preparation details or instructions...",
      loadingMeetings: "Loading meetings...",
      settingsEyebrow: "Admin Contact Settings",
      settingsHeading: "Public dealer contact details.",
      settingsSubtitlePrefix:
        "Control exactly which contact fields are published to visitors on",
      settingsSubtitleSuffix:
        "Unchecked fields are hidden from visitors.",
      reloadBtn: "Reload",
      publishedEditorHeading: "Published Fields Editor",
      publishedEditorHint:
        'Toggle "Published" on any field to include it in the public contact page. Only enabled fields are editable and submitted.',
      publishedLabel: "Published",
      hiddenLabel: "Hidden",
      savingSettings: "Saving Settings...",
      saveSettingsBtn: "Save Published Contact Settings",
      publicPreviewEyebrow: "Public Preview",
      publicPreviewHeading: "What visitors see on /about/contact",
      publicPreviewHint:
        "Only fields checked as Published with a value will appear publicly.",
      noPublishedPreview: "No published contact details configured yet.",
      openPublicContactBtn: "Open Public Contact Page",
      contactFieldLabels: {
        phone: "Phone Number",
        whatsapp: "WhatsApp",
        email: "Public Email",
        telegram: "Telegram",
        office_location: "Office Location",
        working_hours: "Working Hours",
        facebook: "Facebook URL",
        instagram: "Instagram URL",
        tiktok: "TikTok URL",
        youtube: "YouTube URL",
        short_note: "Public Contact Note",
      },
      auditEyebrow: "Security & Compliance",
      auditHeading: "Administrator audit logs.",
      auditSubtitle:
        "Newest-first trail of privileged actions across listings, requests, meetings, and contact settings. Secret fields and tokens are never stored or displayed.",
      filterByAction: "Filter by Action",
      allActions: "All actions",
      filterByEntity: "Filter by Entity",
      allEntities: "All entities",
      logEntriesLabel: "log entries",
      clearBtn: "Clear",
      noAuditMatch: "No audit log entries match your filter.",
      actorLabel: "Actor:",
      systemLabel: "System",
      alertsEyebrow: "Admin Alerts",
      alertsHeading: "Administrator notifications.",
      alertsSubtitle:
        "New client requests and meeting changes triggered across the platform appear here.",
      allAlerts: "All Alerts",
      noUnreadAlerts: "No unread administrator alerts.",
      noAlertsYet: "No administrator alerts yet.",
      backToDashboard: "Back to Dashboard",
      clientsEyebrow: "Client Directory",
      clientsHeading: "Registered clients.",
      clientsSubtitle:
        "View client contact details, account status, and join dates across the Mengistu platform.",
      clientsSearchLabel: "Search clients",
      clientsSearchPlaceholder: "Search by name, email, or phone...",
      clientsStatusLabel: "Status",
      clientsAllStatuses: "All Statuses",
      clientsStatusActive: "Active",
      clientsStatusInactive: "Inactive",
      clientsTotalLabel: "clients",
      clientsColName: "Name",
      clientsColEmail: "Email",
      clientsColPhone: "Phone",
      clientsColStatus: "Status",
      clientsColJoined: "Date Joined",
      clientsEmptyTitle: "No clients yet",
      clientsEmptyBody:
        "Registered clients and clients who submit viewing or purchase requests will appear here.",
      clientsNoMatchTitle: "No clients match your search.",
      clientDetailsHeading: "Client Details",
      backToClients: "Back to Clients",
      accountDetailsHeading: "Account Details",
      historyHeading: "History",
      savedListingsHeading: "Saved Listings",
      requestsHeadingShort: "Requests",
      meetingsHeadingShort: "Meetings",
      notificationsHeadingShort: "Notifications",
      clientRoleLabel: "Role",
      clientRoleValue: "Client",
      clientNotFoundTitle: "Client not found",
      clientNotFoundBody:
        "This client record could not be found in the directory.",
      noSavedListingsForClient: "No saved listings for this client yet.",
      noRequestsForClient: "No requests sent by this client yet.",
      noMeetingsForClient: "No meetings scheduled for this client yet.",
      noNotificationsForClient: "No notifications for this client yet.",
      unreadBadge: "Unread",
      readBadge: "Read",
      viewClientDetailsLabel: "View client details",
      chatClientBtn: "Chat",
      loadMoreAlertsBtn: "Load older alerts",
      lastBusinessEyebrow: "Last Business",
      lastBusinessHeading: "Last business with this client",
      noBusinessYetTitle: "No business yet",
      noBusinessYetBody:
        "No requests, meetings, or saved listings have been recorded for this client yet.",
      lastBusinessDateLabel: "Date",
      lastBusinessPlaceLabel: "Place",
      lastBusinessTypeLabel: "Type",
      lastBusinessListingLabel: "Listing",
      lastBusinessStatusLabel: "Status",
      lastBusinessAmountLabel: "Amount",
      lastBusinessDetailsLabel: "Details",
      lastBusinessViewDetails: "View details",
      lastBusinessHideDetails: "Hide details",
      lastBusinessOpenListing: "Open listing",
      lastBusinessDealDeadline: "Deal deadline",
      lastBusinessAdminNote: "Admin note",
      lastBusinessPreferredTime: "Preferred schedule",
      lastBusinessScheduledFor: "Scheduled for",
      lastBusinessSavedStatus: "Saved",
      lastBusinessTypes: {
        propertySale: "Property Sale",
        propertyRent: "Property Rent",
        vehicleSale: "Vehicle Sale",
        vehicleRent: "Vehicle Rent",
        meeting: "Meeting / Inspection",
        request: "Client Request",
        savedListing: "Saved Listing",
      },
    },
    pwa: {
      installApp: "Install app",
      iosModalTitle: "Install Mengistu on iPhone / iPad",
      iosModalSubtitle:
        "Add Mengistu Dealer to your home screen for quick, full-screen access:",
      iosStep1: "Open this site in Safari.",
      iosStep2: "Tap the Share button in Safari's toolbar.",
      iosStep3: 'Scroll down and tap "Add to Home Screen".',
      androidModalTitle: "Install Mengistu on Android",
      androidModalSubtitle:
        "Add Mengistu Dealer to your home screen from your browser menu:",
      androidStep1: "Open this site in Chrome on your Android device.",
      androidStep2: "Tap the browser menu button (three dots ⋮) at the top right.",
      androidStep3: 'Tap "Install app" or "Add to Home screen", then confirm.',
      desktopModalTitle: "Install Mengistu Dealer",
      desktopModalSubtitle:
        "Install Mengistu Dealer as a standalone app from your browser:",
      desktopStep1: "Open the browser menu (three dots ⋮) at the top right in Chrome or Edge.",
      desktopStep2:
        'Choose "Install Mengistu Dealer", "Apps > Install this site as an app", or "Add to Home screen".',
      desktopStep3: "Click Install to launch Mengistu Dealer in its own window.",
      close: "Close",
    },
    adminReply: {
      replyButton: "Reply to client",
      modalEyebrow: "Guided Client Reply",
      modalTitlePrefix: "Reply to",
      stepLabel: "Step",
      step1Short: "Decision",
      step2Short: "Reason",
      step3Short: "Language",
      step4Short: "Message",
      step5Short: "Preview",
      step1Question: "What is your decision for this client?",
      approveChoice: "Approve",
      approveChoiceHint: "Confirm availability or proceed with the client.",
      rejectChoice: "Reject",
      rejectChoiceHint: "Decline or ask for a different date/option.",
      step2Question: "Choose a reason (one tap — no typing needed):",
      optionalNoteLabel: "Optional short note",
      optionalNotePlaceholder: "Add a brief note if you want (optional)...",
      step3Question: "Which language should the email be sent in?",
      step3Hint: "Both the email and the client's in-app notification will use this language.",
      step4Question: "How would you like to build the message?",
      autoMessageTitle: "Use the automatic message",
      autoMessageDesc: "Recommended — automatically written in the chosen language from your picks.",
      customMessageTitle: "Write my own message",
      customMessageDesc: "Type your own reply in your own words. Client name, listing, and decision stay included.",
      customMessageLabel: "Your message",
      customMessagePlaceholder: "Write your message to the client...",
      customMessageHint: "The greeting with the client name, listing name, and decision line will be added automatically around your text.",
      customMessageRequired: "Please type a short message or switch to the automatic message.",
      step5Heading: "Preview before sending",
      previewToLabel: "To",
      previewNoEmail: "No email on file (notification only)",
      previewLanguageLabel: "Email language",
      previewSubjectLabel: "Subject",
      previewBodyLabel: "Message",
      backBtn: "Back",
      nextBtn: "Next",
      sendBtn: "Send",
      sendingBtn: "Sending...",
      doneBtn: "Done",
      cancelBtn: "Cancel",
      sentLiveTitle: "Email sent to client",
      sentLiveBody: "The reply email was delivered to the client's registered email address.",
      previewModeTitle: "Email preview — saved without sending an email",
      previewModeBody: "Preview saved. Email delivery is currently in preview mode, so no live email was sent.",
      notifCreatedNote: "In-app notification created for the client in the same language.",
      statusUpdatedNote: "Status updated to match your decision.",
      repliedBadge: "Reply sent",
      previewRecordedBadge: "Email preview saved",
    },
    adminWorkday: {
      pageEyebrow: "Working Day",
      pageTitle: "Today with Mengistu.",
      todayWorkTitle: "Today's Work",
      todayWorkSubtitle: "Meetings, viewings, inspections, and deadlines on your calendar.",
      rangeToday: "Today",
      rangeWeek: "This Week",
      rangeMonth: "This Month",
      emptyToday: "Nothing scheduled for today.",
      emptyWeek: "Nothing scheduled for this week.",
      emptyMonth: "Nothing scheduled for this month.",
      jobTypeMeeting: "Meeting",
      jobTypeViewing: "Viewing",
      jobTypeInspection: "Inspection",
      jobTypeDeadline: "Deadline",
      allDayLabel: "Due",
      openSchedule: "Open Meetings",
      wantedTitle: "How Many People Wanted Me",
      wantedSubtitle: "New client requests listed first — urgent items marked in red.",
      peopleWaitingSingle: "person waiting for your reply",
      peopleWaitingPlural: "people waiting for your reply",
      noNewRequests: "No new client requests right now.",
      badgeNew: "NEW",
      badgeUrgent: "URGENT",
      urgentWaitingOverDay: "Waiting over 1 day",
      urgentMeetingToday: "Meeting today",
      urgentDeadlineSoon: "Deadline soon",
      openRequests: "Open Requests",
      notesTitle: "Notes",
      notesSubtitle: "Quick reminders to yourself for today.",
      notePlaceholder: "Write a short note to yourself for today...",
      saveNoteBtn: "Save Note",
      savingNoteBtn: "Saving...",
      deleteNoteBtn: "Delete",
      noNotesYet: "No notes yet. Write a quick reminder above.",
      noteSavedLocalHint: "Saved locally in Demo Preview Mode.",
      noteSavedDbHint: "Saved securely to your account.",
      noteErrorSave: "Could not save note right now.",
      noteErrorDelete: "Could not delete note right now.",
      placeLabel: "Place",
      listingLabel: "Listing",
    },
    adminStats: {
      pageEyebrow: "Analytics",
      pageTitle: "Business Statistics.",
      pageSubtitle: "Live overview of listings, active clients, weekly requests, and scheduled meetings.",
      demoNote: "Showing demo data in Admin Demo Preview Mode.",
      kpiTotalListings: "Total Listings",
      kpiPublishedSuffix: "published",
      kpiActiveClients: "Active Clients",
      kpiTotalClientsSuffix: "total clients",
      kpiRequestsWeek: "New Requests This Week",
      kpiPendingSuffix: "pending now",
      kpiMeetingsWeek: "Meetings This Week",
      kpiScheduledSuffix: "scheduled",
      chartRequestsTitle: "Requests Status Split",
      chartRequestsSubtitle: "Approved vs pending, completed, and declined requests.",
      chartListingsTitle: "Listings Breakdown",
      chartListingsSubtitle: "Inventory split by category and publication status.",
      chartTrendTitle: "Weekly Activity Trend",
      chartTrendSubtitle: "Requests and scheduled meetings across the last 4 weeks.",
      seriesRequests: "Requests",
      seriesMeetings: "Meetings",
      categoryRealEstate: "Real Estate",
      categoryVehicles: "Vehicles",
      statusApproved: "Approved",
      statusPending: "Pending",
      statusCompleted: "Completed",
      statusDeclined: "Declined",
      statusPublished: "Published",
      statusDraft: "Draft",
      statusReserved: "Reserved",
      statusClosed: "Sold / Rented",
      totalLabel: "Total",
      noDataYet: "No data recorded yet.",
      backToWorkday: "Back to Overview",
    },
    messages: {
      selectListingRequired: "Please select a listing for your request.",
      vehiclesSaleOnlyError:
        "Vehicles on Mengistu are for sale only. Please choose Viewing, Purchase, or Enquiry instead.",
      messageTooShort: "Please enter a short message (at least 5 characters).",
      messageTooLong: "Please keep your message under 2,000 characters.",
      pastDateNotAllowed: "Please choose today or a future date.",
      requestSavedDemo:
        "Request saved in Preview Mode. Sign in with a live account to send a real request.",
      requestSentSuccess:
        "Your request has been sent to Mengistu. You will receive a notification when it is reviewed.",
      requestNotFoundDemo: "We could not find this request.",
      invalidMeetingLocation: "Please enter a valid meeting location.",
      meetingRescheduledDemo: "Meeting rescheduled in Preview Mode.",
      meetingRescheduledSuccess: "Your meeting has been rescheduled.",
      meetingCancelledDemo: "Meeting cancelled in Preview Mode.",
      meetingCancelledSuccess: "Your meeting has been cancelled.",
      listingTitleRange: "Title must be between 3 and 150 characters.",
      listingDescTooShort: "Description must be at least 10 characters.",
      listingPriceInvalid: "Please enter a valid price.",
      listingCityRequired: "Please enter a city.",
      listingVehiclesSaleOnly:
        "Vehicles can only be listed for sale. Rental listings are for real estate only.",
      listingPropertyTypeRequired: "Please enter a property type.",
      listingVehicleMakeModelRequired:
        "Please enter the vehicle make and model.",
      listingUpdatedDemo: "Listing updated in Preview Mode.",
      listingCreatedDemo: "Draft listing saved in Preview Mode.",
      listingUpdatedSuccess: "Listing updated.",
      listingCreatedSuccess: "Listing saved as a draft. Publish it when ready.",
      unsupportedFileType:
        "Please choose a JPEG, PNG, or WebP photo, or an MP4, WebM, or MOV video.",
      mediaUploadPreviewOnly:
        "Uploading photos or videos requires a live account and is not available in Preview Mode.",
      mediaUploadedSuccess: "Photo or video uploaded.",
      coverUpdatedDemo: "Cover photo updated in Preview Mode.",
      coverUpdatedSuccess: "Cover photo updated.",
      mediaOrderSaved: "Photo order updated.",
      mediaRemovedDemo: "Photo or video removed in Preview Mode.",
      mediaDeletedSuccess: "Photo or video removed.",
      meetingSelectRequestOrListing:
        "Please select a client request or listing first.",
      meetingLocationRequired:
        "Please enter a location for an in-person meeting.",
      meetingMapLinkInvalid: "Map link must start with http:// or https://.",
      meetingDeadlinePast: "Deal deadline cannot be in the past.",
      meetingScheduledDemo: "Meeting scheduled in Preview Mode.",
      meetingScheduledSuccess: "Meeting scheduled and the client was notified.",
      meetingRescheduledAdmin:
        "Meeting rescheduled and the client was notified.",
      listingStatusUpdatedDemo: "Listing status updated in Preview Mode.",
      listingStatusUpdatedSuccess: "Listing status updated.",
      imageTooLarge:
        "This photo is too large. Please choose a photo up to 5 MB.",
      videoTooLarge:
        "This video is too large. Please choose a video up to 50 MB.",
      maxImagesReached: "You can upload up to 20 photos per listing.",
      maxVideosReached: "You can upload up to 5 videos per listing.",
      requestStatusDemo: "Request status updated in Preview Mode.",
      requestStatusSuccess: "Request updated and the client was notified.",
      meetingStatusDemo: "Meeting status updated in Preview Mode.",
      meetingStatusSuccess: "Meeting updated and the client was notified.",
      settingsUpdatedDemo: "Contact settings updated in Preview Mode.",
      settingsUpdatedSuccess:
        "Contact settings saved and published to the Contact page.",
      demoClientFallback: "Preview Client",
    },
    wanted: {
      ctaHeading: "Can't find what you're looking for?",
      ctaSubtitle:
        "Tell Mengistu the house, apartment, land, or car you want. You will be notified if a matching listing is published.",
      openFormBtn: "Can't find what you're looking for?",
      signInTitle: "Sign in to submit your request",
      signInBody:
        "Please sign in or create an account so Mengistu can follow up with you and send a notification when a matching property is listed.",
      signInBtn: "Sign In",
      createAccountBtn: "Create Account",
      modalEyebrow: "Special Property & Vehicle Request",
      modalTitle: "Can't find what you're looking for?",
      closeBtn: "Close",
      stepWord: "Step",
      ofWord: "of",
      reviewBadge: "Review & Send",
      backBtn: "Back",
      nextBtn: "Next",
      reviewBtn: "Review",
      otherOption: "Other",
      otherInputPlaceholder: "Write your own answer here...",
      typeLabel: "Type",
      types: {
        house: "House",
        apartment: "Apartment",
        land: "Land",
        car: "Car",
        other: "Other",
      },
      listingTypeLabel: "Sale or Rent",
      saleLabel: "For Sale",
      buySaleLabel: "Buy / Sale",
      rentLabel: "Rent",
      placeLabel: "Place",
      placePlaceholder: "Write the city or area you want...",
      places: {
        addisAbaba: "Addis Ababa",
        harar: "Harar",
        direDawa: "Dire Dawa",
        adama: "Adama",
        hawassa: "Hawassa",
        otherPlace: "Other place",
      },
      budgetLabel: "Budget (ETB)",
      budgetPlaceholder: "e.g. 15000000",
      budgetRanges: {
        saleUnder5M: "Under ETB 5,000,000",
        sale5to15M: "ETB 5,000,000 – 15,000,000",
        sale15to30M: "ETB 15,000,000 – 30,000,000",
        saleOver30M: "Over ETB 30,000,000",
        rentUnder25K: "Under ETB 25,000 / month",
        rent25to60K: "ETB 25,000 – 60,000 / month",
        rent60to120K: "ETB 60,000 – 120,000 / month",
        rentOver120K: "Over ETB 120,000 / month",
      },
      bedroomsLabel: "Bedrooms / details",
      bedroomsPlaceholder: "Write your details here...",
      bedroomOptions: {
        one: "1",
        two: "2",
        three: "3",
        four: "4",
        fivePlus: "5+ bedrooms",
        notImportant: "Not important",
        other: "Other",
      },
      step1Question: "What type are you looking for?",
      step2Question: "Sale or Rent?",
      step3Question: "Where?",
      step4Question: "What is your budget (ETB)?",
      step4CustomAmountLabel: "Or type a custom amount in ETB",
      step4CustomAmountPlaceholder: "e.g. 12500000",
      step5Question: "Bedrooms / details?",
      step5NotImportantHint:
        'Tap "Not important" if bedrooms do not apply to what you are looking for.',
      step6Question: "By when do you need it?",
      step6DateLabel: "Pick a target date",
      step6ClearDateBtn: "Clear date",
      step6QuickLabel: "Or choose a timeframe",
      deadlineOptions: {
        asap: "As soon as possible",
        oneMonth: "Within 1 month",
        threeMonths: "Within 3 months",
        noRush: "No rush / no deadline",
        other: "Other",
      },
      step7Question: "Any extra message for Mengistu?",
      step7OptionalHint:
        "Optional — you can leave this blank and go straight to Review.",
      messageLabel: "Short message",
      messagePlaceholder:
        "Add preferred neighborhood, features, condition, or anything else (optional)...",
      reviewHeading: "Review your choices",
      reviewSubtitle:
        "Check everything below before sending your request to Mengistu.",
      reviewNone: "None / Skipped",
      reviewLabels: {
        type: "Type",
        purpose: "Sale or Rent",
        place: "Place",
        budget: "Budget",
        details: "Bedrooms / details",
        deadline: "By when needed",
        message: "Short message",
      },
      submitBtn: "Send",
      submittingBtn: "Sending...",
      cancelBtn: "Cancel",
      sendAnotherBtn: "Send another request",
      validationSelectOption: "Please choose an option to continue.",
      validationOtherRequired: "Please write your answer before continuing.",
      validationBudgetInvalid: "Please enter a valid budget amount in ETB.",
      validationDeadlineRequired:
        "Please pick a date, choose a timeframe, or write your own deadline.",
      validationDeadlineDateInvalid: "Please pick a valid date.",
      validationPlaceTooLong: "Place must be 120 characters or fewer.",
      validationMessageTooLong: "Message must be 2000 characters or fewer.",
      confirmationMessage:
        "Thank you. Mangistu will review this and contact you. If this property is listed in the future, we will send you a notification.",
      adminSectionEyebrow: "Wanted requests",
      adminSectionTitle: "What clients are looking for",
      adminSectionSubtitle:
        "Requests submitted when clients could not find a matching property or car on the site.",
      adminEmpty: "No wanted requests have been submitted yet.",
      adminCountSingle: "wanted request",
      adminCountPlural: "wanted requests",
      adminColType: "Type",
      adminColPurpose: "Sale / Rent",
      adminColPlace: "Place",
      adminColBudget: "Budget",
      adminColBedrooms: "Bedrooms / Details",
      adminColDeadline: "Deadline",
      adminColMessage: "Message",
      adminColUser: "User",
      adminColDate: "Date",
      adminAnyBudget: "Not specified",
      adminNoPlace: "Any location",
      adminNoDeadline: "Not specified",
      adminStatusOpen: "Open",
      adminStatusMatched: "Matched",
      adminStatusClosed: "Closed",
    },
    chat: {
      fabLabel: "Chat with Mengistu",
      panelTitle: "Help & Contact Chat",
      panelSubtitle: "Ask Mengistu a question anytime",
      closeBtn: "Close",
      signInPromptTitle: "Sign in to chat with Mengistu",
      signInPromptBody:
        "Please sign in or create an account first so Mengistu can reply to your messages here.",
      signInBtn: "Sign In",
      createAccountBtn: "Create Account",
      emptyState:
        "Have a question about a house, apartment, land, car, or viewing? Send a message below.",
      weWillReplySoon: "We will reply soon.",
      inputPlaceholder: "Write a message...",
      sendBtn: "Send",
      sendingBtn: "Sending...",
      youLabel: "You",
      dealerLabel: "Mengistu",
      validationEmpty: "Please write a message before sending.",
      validationTooLong: "Message must be 2000 characters or fewer.",
      adminLinkLabel: "Open Admin Chat Messages",
      adminSectionEyebrow: "Direct help chat",
      adminSectionTitle: "Chat messages",
      adminSectionSubtitle:
        "Questions sent by signed-in clients from the floating chat button, newest conversations first.",
      adminEmpty: "No client chat messages yet.",
      adminCountSingle: "conversation",
      adminCountPlural: "conversations",
      adminAwaitingReplyBadge: "Needs reply",
      adminRepliedBadge: "Replied",
      adminReplyPlaceholder: "Write a reply to this client...",
      adminReplyBtn: "Send reply",
      adminSendingReplyBtn: "Sending...",
      adminPickClientTitle: "Start a chat with any client",
      adminPickClientSubtitle:
        "Choose a client below to view messages or send the first message.",
      adminSearchClientsPlaceholder: "Search clients by name, email, or phone...",
      adminNoClientsYet: "No clients registered yet.",
      adminNoClientsMatch: "No clients match your search.",
      adminBackToClientsBtn: "All clients",
      adminEmptyThreadForClient:
        "No messages yet. Send the first message to this client below.",
      adminStartChatLabel: "Start chat",
      adminSelectClientLabel: "Start chat with any client",
      adminSelectClientPlaceholder: "— Choose a client to message —",
      adminOpenChatBtn: "Open chat",
      clientPageEyebrow: "Direct Messaging",
      clientPageTitle: "Chat with Mengistu",
      clientPageSubtitle:
        "Read all replies from Mengistu and continue your conversation anytime.",
      conversationsHeading: "Conversations",
      unreadBadgeLabel: "unread",
      noPreviewMessage: "No messages yet — start the conversation",
      adminPageEyebrow: "Client Messaging",
      adminPageTitle: "Admin Chat",
      adminPageSubtitle:
        "All client conversations in one place. Select a client to read messages and reply.",
      adminTabConversations: "Conversations",
      adminTabAllClients: "All Clients",
      adminSelectConversationPrompt:
        "Select a conversation or client on the left to read messages and send a reply.",
      adminViewClientProfile: "Client profile",
      backToListBtn: "Conversations",
      messagesCountLabel: "messages",
      onlineLabel: "Online",
      offlineLabel: "Offline",
      appearOnlineLabel: "Appear online",
      appearOnlineOnHint: "Clients see you as Online",
      appearOnlineOffHint: "Clients see you as Offline",
      typingIndicator: "Typing…",
      statusSent: "Sent",
      statusDelivered: "Delivered",
      statusSeen: "Seen",
      seenAtPrefix: "Seen",
      photoLabel: "Photo",
      videoLabel: "Video",
      voiceLabel: "Voice message",
      attachImageBtn: "Send photo",
      attachVideoBtn: "Send video",
      recordVoiceBtn: "Record voice",
      stopRecordingBtn: "Stop",
      cancelRecordingBtn: "Cancel",
      sendVoiceBtn: "Send voice",
      recordingLabel: "Recording",
      uploadingMedia: "Uploading…",
      imageTooLarge: "Image is too large (max 5 MB).",
      videoTooLarge:
        "Video is too large (max 15 MB). Please choose a shorter video.",
      voiceTooLarge: "Voice recording is too large (max 5 MB / 3 min).",
      unsupportedMedia:
        "Unsupported file type. Choose an image (JPG, PNG, WebP) or short video (MP4, WebM, MOV).",
      micPermissionError:
        "Microphone permission was denied or is unavailable on this device.",
      tapToEnlarge: "Tap to view full size",
      playVideoLabel: "Play video",
      playVoiceLabel: "Play voice message",
      pauseVoiceLabel: "Pause",
      locationLabel: "Location",
      shareLocationBtn: "Share location",
      locationModalTitle: "Share a location",
      locationModalSubtitle:
        "Tap anywhere on the map, search a place, or use your current location.",
      locationSearchPlaceholder:
        "Search a place or address (e.g. Bole, Addis Ababa)...",
      locationSearchBtn: "Search",
      locationSearching: "Searching…",
      locationNoResults:
        "No matching places found. You can tap any spot on the map.",
      locationUseCurrentBtn: "Use my current location",
      locationLocating: "Getting location…",
      locationGeoError:
        "Could not read your device location. You can still pick a point on the map.",
      locationPlaceNameLabel: "Place name / note (optional)",
      locationPlaceNamePlaceholder:
        "e.g. Meeting point near Bole Medhanialem",
      locationTapMapHint:
        "Tap anywhere on the map or drag the red pin to pick a spot.",
      locationSendBtn: "Send location",
      locationOpenOsmBtn: "Open in OpenStreetMap",
    },
    clientGuide: {
      eyebrow: "Quick Guide",
      stepOf: "{current} of {total}",
      backBtn: "Back",
      nextBtn: "Next",
      finishBtn: "Done",
      skipBtn: "Skip",
      closeAria: "Close guide",
      steps: [
        "Explore — find a house or car",
        "Open a listing — photos and details",
        "Save — tap to save it",
        "Request — ask for a viewing",
        "Notifications — admin answers here",
        "Chat — need help? Tap here",
        "Language — English / Amharic / Afaan Oromo",
      ],
    },
    passwordReset: {
      forgotLink: "Forgot password?",
      resetSuccessBanner: "Password changed, please log in.",
      forgotEyebrow: "Account Recovery",
      forgotTitle: "Forgot your password?",
      forgotSubtitle:
        "Enter the email address on your account and we will send you a one-time reset link valid for 1 hour.",
      emailLabel: "Account Email",
      emailPlaceholder: "you@example.com",
      emailInvalid: "Please enter a valid email address.",
      sendLinkBtn: "Send reset link",
      sendingLinkBtn: "Sending...",
      genericSentTitle: "Check your email",
      genericSentBody:
        "If that email has an account, a reset link was sent.",
      emailNotConfiguredTitle: "Email delivery not set up yet",
      emailNotConfiguredBody:
        "Live reset emails are not configured on this server yet, so no email was sent. Please contact Mengistu directly for help.",
      demoEmailNotConfiguredBody:
        "Demo Preview Mode is active and live email is not configured here, so no email was sent.",
      backToLogin: "Back to Sign In",
      resetEyebrow: "New Password",
      resetTitle: "Choose a new password",
      resetSubtitle:
        "Enter your new password twice below. This reset link can only be used once.",
      newPasswordLabel: "New Password",
      newPasswordPlaceholder: "At least 8 characters",
      confirmPasswordLabel: "Confirm New Password",
      confirmPasswordPlaceholder: "Type your new password again",
      passwordShort: "Password must be at least 8 characters.",
      passwordLong: "Password cannot exceed 72 characters.",
      passwordMismatch: "Passwords do not match. Please type the same password twice.",
      resetBtn: "Reset password",
      resettingBtn: "Updating password...",
      invalidLinkTitle: "Reset link invalid or expired",
      invalidLinkBody:
        "This password reset link is invalid, already used, or has expired (links expire after 1 hour). Please request a new link.",
      requestNewLinkBtn: "Request a new reset link",
      tooManyAttempts:
        "Too many attempts right now. Please wait a few minutes and try again.",
      demoResetNote:
        "Password reset requires the live server connection and is not active in Demo Preview Mode.",
      loadingPage: "Loading password reset...",
      showPassword: "Show password",
      hidePassword: "Hide password",
    },
    themePicker: {
      heading: "Theme",
      subtitle: "Choose your colour palette",
      defaultTag: "Default",
      lightTag: "Light",
    },
  },
  "Afaan Oromo": {
    guards: {
      verifyingClientSession: "Seensa Maamilaa Mirkaneessaa Jira...",
      redirectingSignIn: "Gara Seensaatti Ce'aa Jira...",
      clientAreaRequiresAuth:
        "Iddoo maamilaa banuuf maaloo jalqaba seenaa.",
      demoPreviewMode: "Haala Agarsiisa Yaalii",
      demoPreviewClientNote:
        "Haalli agarsiisa yaalii banaadha. Daataan fakkeenyaa mul'ataa jira.",
      exitDemo: "Yaalii Keessaa Ba'i",
      loadingClientArea: "Iddoo maamilaa fe'aa jira...",
      verifyingAdminAccess: "Hayyama Bulchaa Mirkaneessaa Jira...",
      adminRoleNote:
        "Paanaaliin too'annoo osoo hin banamin hayyamni bulchaa keessanii ni mirkanaa'a.",
      verificationRequired: "Mirkaneessuun Barbaachisaadha",
      couldNotVerifyAdmin: "Hayyama keessan mirkaneessuun hin danda'amne.",
      adminVerifyFallbackError:
        "Amma hayyama bulchaa keessan mirkaneessuun hin danda'amne. Maaloo walqunnamtii intarneetii keessan mirkaneeffadhaatii irra deebi'aa yaalaa.",
      retryVerification: "Mirkaneessuu Irra Deebi'i",
      signOut: "Ba'i",
      adminOnlyBadge: "Bulchaa Qofaaf",
      adminPrivilegesRequired: "Hayyamni bulchaa barbaachisaadha.",
      signedInAsPrefix: "Akka kanaatti seentetta:",
      withRoleMiddle: "gahee",
      restrictedToAdminsSuffix:
        "Iddoon kun bulchitoota Mengistu qofaaf daangeffameera.",
      goToClientDashboard: "Gara Daashboordii Maamilaa Deemi",
      browsePublicListings: "Tarreeffamoota Uummataa Sakatta'i",
      adminDemoPreviewMode: "Haala Yaalii Bulchaa",
      demoPreviewAdminNote:
        "Haalli agarsiisa yaalii banaadha. Daataa fakkeenyaatu mul'ata — jijjiiramni biraawuzara keessan qofa keessatti hafa.",
      loadingAdminPanel: "Paanaalii bulchaa fe'aa jira...",
    },
    loginExtra: {
      demoHeading: "Haala Agarsiisa Yaalii",
      demoBodySuffix:
        "Haalli agarsiisa yaalii asitti banaadha. Daataa fakkeenyaa ifatti mallatteeffameen daashboordii maamilaa ykn bulchaa ilaaluu dandeessa.",
      clientDemoButton: "Agarsiisa Maamilaa",
      adminDemoButton: "Agarsiisa Bulchaa",
      apiUnconfiguredError:
        "Seensi kallattii agarsiisa kana keessatti hin banamne. Ilaaluuf qabduu Haala Agarsiisa Yaalii gadii fayyadami.",
      serviceUnavailable503:
        "Seenuun amma hin danda'amu. Maaloo yeroo muraasa booda irra deebi'ii yaali.",
      networkError:
        "Amma walqunnamuun hin danda'amne. Maaloo walqunnamtii intarneetii keessan mirkaneeffadhaatii irra deebi'aa yaalaa.",
      loadingSignIn: "Fuula seensaa fe'aa jira...",
    },
    book: {
      eyebrow: "Beellama / Gaaffii",
      heading: "Waan barbaaddu Mengistuutti himi.",
      intro:
        "Fuula kana fayyadamuun daawwannaa gaafadhu, waliigaltee addaa gaafadhu, yeroo dhumaa kaa'i, akkasumas kallattiin Mengistu waliin walgahii qabadhu.",
      importantHeading: "Barbaachisaa",
      importantBody:
        "Gatii waliin haasa'uun toora interneetii irra hin jiru. Fuulli kun gaaffii kee qofa walitti qaba. Mariin xumuraa kallattiin Mengistu waliin raawwatama.",
      cards: [
        { title: "Daawwannaa Gaafadhu", text: "Tarreeffama duraan mul'ateef." },
        { title: "Walgahii Qabadhu", text: "Yeroo walgahii siif mijatu filadhu." },
        { title: "Gaaffii Addaa", text: "Waan amma hin tarreeffamne gaafadhu." },
        { title: "Gaaffii Yeroo Dhumaa", text: "Yoom akka si barbaachisu ibsi." },
      ],
      formEyebrow: "Unka Gaaffii",
      formHeading: "Gaaffii waliigaltee kee ergi",
      formIntro:
        "Gaaffii erguuf, beeksisa haala isaa argachuuf, fi Mengistu waliin walgahii qabachuuf seeni ykn herrega maamilaa uumi.",
      lookingForLabel: "Maal barbaadaa jirta?",
      requestTypes: {
        House: "Mana",
        Apartment: "Appaartaamaa",
        Car: "Konkolaataa",
        Land: "Lafa",
        Hall: "Galma",
        "Guest House": "Mana Keessummootaa",
        Other: "Kan Biraa",
      },
      fullNameLabel: "Maqaa Guutuu",
      fullNamePlaceholder: "Maqaa guutuu maamilaa",
      phoneLabel: "Bilbila / WhatsApp",
      locationLabel: "Iddoo Filatamu",
      locationPlaceholder: "Fakkeenya: Boolee, CMC, Adaamaa...",
      budgetLabel: "Baajata",
      budgetPlaceholder: "Fakkeenya: $700/ji'aatti",
      deadlineLabel: "Guyyaa Dhumaa / Barbaachisu",
      messageLabel: "Ergaa",
      messagePlaceholder: "Waan barbaaddu ibsi...",
      submitCta: "Gaaffii Erguuf Herrega Uumi",
    },
    client: {
      overviewEyebrow: "Daashboordii Maamilaa",
      welcomeBackPrefix: "Baga nagaan deebite,",
      overviewSubtitle:
        "Tarreeffamoota olkaawwatte, gaaffilee daawwannaa, walgahiiwwan beellamaman, fi odeeffannoo haaraa Mengistu irraa iddoo tokkotti hordofi.",
      exploreListings: "Tarreeffamoota Sakatta'i",
      newRequest: "Gaaffii Haaraa",
      loadErrorTitle: "Daataa daashboordii kallattii fe'uun hin danda'amne",
      kpiSaved: "Kan Olkaa'aman",
      kpiSavedHint: "Qabeenyaafi konkolaattota filannoo keetti olkaawwatte",
      kpiSavedCta: "Kan Olkaa'aman Ilaali",
      kpiRequests: "Gaaffilee Koo",
      kpiRequestsHint: "Daawwannaa, bittaa, kiraa fi gaaffilee waliigalaa",
      kpiRequestsCta: "Gaaffilee Bulchi",
      kpiMeetings: "Walgahiiwwan",
      kpiMeetingsHint: "Daawwannaa beellamameefi walgahiiwwan daldalaa",
      kpiMeetingsCta: "Walgahiiwwan Ilaali",
      kpiUnread: "Beeksisoota Hin Dubbifamne",
      kpiUnreadHint: "Jijjiirama haalaa fi mirkaneessa beellamaa",
      kpiUnreadCta: "Sanduuqa Bani",
      recentRequests: "Gaaffilee Dhiyoo",
      viewAll: "Hunda ilaali",
      noRequestsYet: "Ammatti gaaffii tokkollee hin ergine.",
      createFirstRequest: "Gaaffii kee jalqabaa uumi",
      typeLabel: "Gosa",
      preferredLabel: "Filatamaa",
      upcomingMeetings: "Walgahiiwwan Dhufan",
      noMeetingsRightNow: "Yeroo ammaa walgahiin beellamame hin jiru.",
      noMeetingsHint:
        "Gaaffii daawwannaa ergi, Mengistu siif beellama ni qopheessa.",
      atTime: "sa'aatii",
      latestNotifications: "Beeksisoota Haaraa",
      openInbox: "Sanduuqa bani",
      allCaughtUp: "Hunda dubbisteetta — beeksisni haaraan hin jiru.",
      savedEyebrow: "Kan Olkaa'aman",
      savedHeading: "Tarree filannoo kee.",
      savedSubtitle:
        "Qabeenyaafi konkolaattota olkaawwatte gamaaggami, bal'ina guutuu bani, ykn kallattiin Mengistuuf gaaffii daawwannaa ergi.",
      backToDashboard: "Gara Dashboard Deebi'i",
      exploreMoreListings: "Tarreeffamoota Dabalataa Sakatta'i",
      noSavedYet: "Ammatti tarreeffamni olkaa'ame hin jiru.",
      noSavedBody:
        "Sakatta'i keessa seenii qabeenya ykn konkolaataa barbaaddu filannoo keetti olkaawwadhu.",
      browseListings: "Tarreeffamoota Sakatta'i",
      detailsBtn: "Bal'ina",
      requestBtn: "Gaafadhu",
      unsaveBtn: "Haqi",
      requestsEyebrow: "Gaaffilee Maamilaa",
      requestsHeading: "Gaaffilee daawwannaa, bittaa fi kiraa.",
      requestsSubtitle:
        "Tarreeffama murtaa'eef gaaffii ergii haala isaa hordofi. Mariin gatii xumuraa kallattiin Mengistu waliin ta'a — caalbaasii toora interneetii hin qabu.",
      sendRequestEyebrow: "Gaaffii Haaraa",
      sendRequestHeading: "Mengistuuf gaaffii ergi",
      listingFieldLabel: "Tarreeffama",
      selectListingPlaceholder: "— Tarreeffama maxxanfame filadhu —",
      viewShort: "Ilaali",
      requestTypeLabel: "Gosa Gaaffii",
      vehiclesSaleOnly: "Konkolaattonni gurgurtaaf qofa",
      requestTypeOptions: {
        viewing: {
          label: "Daawwannaa",
          desc: "Sakatta'iinsa mana ykn konkolaataa beellami",
        },
        purchase: {
          label: "Bittaa",
          desc: "Fedhii bittaa kallattii ibsi",
        },
        rent: {
          label: "Kiraa",
          desc: "Kiraa qabeenyaa gaafadhu",
        },
        enquiry: {
          label: "Gaaffii Waliigalaa",
          desc: "Waa'ee tarreeffama kanaa gaafadhu",
        },
        wanted: {
          label: "Gaaffii Barbaachaa",
          desc: "Gaaffii barbaacha qabeenya ykn konkolaataa addaa",
        },
      },
      contactMethods: {
        phone: "Bilbila",
        whatsapp: "WhatsApp",
        email: "Imeelii",
        telegram: "Telegram",
      },
      requestStatuses: {
        all: "Hunda",
        pending: "Eeggataa",
        approved: "Mirkanaa'e",
        declined: "Didame",
        completed: "Xumurame",
      },
      preferredDateLabel: "Guyyaa Filatamu",
      preferredTimeLabel: "Sa'aatii Filatamu",
      contactMethodLabel: "Mala Quunnamtii Filatamu",
      phoneLabel: "Bilbila / WhatsApp",
      areaNotesLabel: "Naannoo / Yaadannoo",
      optionalTag: "(dirqama miti)",
      areaPlaceholder: "fakkeenyaaf: Boolee, CMC",
      budgetLabel: "Baajata",
      budgetPlaceholder: "fakkeenyaaf: Kaffaltii harkaa / ji'aan",
      locationLabel: "Iddoo",
      deadlineLabel: "Guyyaa Xumuraa",
      messageLabel: "Ergaa",
      messagePlaceholder:
        "Yeroo siif mijatu, gaaffilee kee, ykn karoora kee tarreeffama kanaaf qoodi...",
      submittingRequest: "Gaaffii Ergaa Jira...",
      submitRequest: "Gaaffii Ergi",
      myHistoryEyebrow: "Seenaa Koo",
      submittedRequestsHeading: "Gaaffilee ergite",
      noRequestsFilter: "Gaaffiin argame hin jiru.",
      contactShort: "Quunnamtii",
      sentLabel: "Ergame",
      listingShort: "Tarreeffama",
      viewDetails: "Bal'ina Ilaali",
      requestDetailsHeading: "Bal'ina Gaaffii",
      loadingDetails: "Bal'ina gaaffii fe'aa jira...",
      statusLabel: "Haala",
      flexibleLabel: "Mijataa",
      openLinkedListing: "Tarreeffama Walqabate Bani",
      loadingRequests: "Gaaffilee fe'aa jira...",
      notificationsEyebrow: "Beeksisoota",
      notificationsHeading: "Odeeffannoo fi akeekkachiisa.",
      notificationsSubtitle:
        "Yeroo Mengistu gaaffilee kee haaromsu ykn walgahii daawwannaa beellamu beeksisa argadhu.",
      unreadLabel: "Hin Dubbifamne",
      marking: "Mallatteessaa jira...",
      markAllRead: "Hunda Dubbifame Jedhi",
      allNotifications: "Beeksisoota Hunda",
      unreadOnly: "Hin Dubbifamne Qofa",
      noUnreadNotifications: "Beeksisni hin dubbifamne hin jiru.",
      noNotificationsYet: "Ammatti beeksisni hin jiru.",
      notificationsEmptyHint:
        "Odeeffannoon waa'ee gaaffilee daawwannaa fi walgahiiwwan beellamamanii ofumaan asitti mul'ata.",
      markRead: "Dubbifame Jedhi",
      saving: "Olkaa'aa jira...",
      clearAll: "Hunda Haqi",
      clearing: "Haqaa jira...",
      clearAllConfirmTitle: "Beeksisoota hunda haquu?",
      clearAllConfirmBody:
        "Mirkaneeffatteettaa? Kun beeksisoota hunda sanduuqa kee keessaa dhaabbataan haqa.",
      confirmClearAll: "Eeyyee, Hunda Haqi",
      deleteNotificationLabel: "Beeksisa haqi",
      deleting: "Haqaa jira...",
      priorityLabels: { low: "Gadi aanaa", medium: "Giddugaleessa", high: "Ol'aanaa" },
      profileEyebrow: "Piroofaayilii Herregaa",
      profileSubtitle:
        "Eenyummaa maamilaa kee mirkanaa'e kan gaaffilee daawwannaa, walgahiiwwanii fi hordoffii kallattii Mengistu waliiniif tajaajilu.",
      accountRole: "Gahee Herregaa",
      requestsSent: "Gaaffilee Ergaman",
      verifiedDetailsEyebrow: "Odeeffannoo Mirkanaa'e",
      accountInfoHeading: "Odeeffannoo herregaa",
      fullNameLabel: "Maqaa Guutuu",
      emailLabel: "Teessoo Imeelii",
      memberSinceLabel: "Miseensa Erga Ta'ee",
      notProvidedReg: "Yeroo galmee hin kennamne",
      profileUpdatePrefix:
        "Lakkoofsa bilbilaa ykn imeelii galmaa'e jijjiiruu barbaaddaa? Yeroo gaaffii ergitu lakkoofsa filattu dabali, ykn kallattiin Mengistu qunnami fuula",
      contactPageLink: "Nu Quunnamaa irratti",
      directProcessEyebrow: "Adeemsa Daldalaa Kallattii",
      directProcessHeading: "Quunnamtii ifa ta'e, caalbaasii toora interneetii hin qabu.",
      directProcessBody:
        "Odeeffannoon quunnamtii kee icciitiin Mengistuuf qoodama akka inni tarreeffamoota olkaawwatte, gaaffilee daawwannaa fi beellamoota kee hordofuuf.",
      submitViewingOrPurchase: "Gaaffii Daawwannaa ykn Bittaa Ergi",
      checkScheduledMeetings: "Walgahiiwwan Beellamaman Ilaali",
    },
    admin: {
      overviewEyebrow: "Giddugala Too'annoo Bulchaa",
      overviewHeading: "Hojii Daldalaa Mengistu.",
      signedInAsPrefix: "Akka kanaatti seentetta:",
      manageListingsBtn: "+ Tarreeffamoota Bulchi",
      contactSettingsBtn: "Qindaa'ina Quunnamtii",
      auditLogsBtn: "Galmee Hordoffii",
      kpiTotalListings: "Tarreeffamoota Waliigalaa",
      kpiPublishedOnPage: "maxxanfaman",
      kpiAllStatuses: "Haala hunda",
      kpiManageListings: "Tarreeffamoota Bulchi",
      kpiPendingRequests: "Gaaffilee Eeggatan",
      kpiTotalClientRequests: "gaaffilee maamilaa waliigalaa",
      kpiAwaitingReview: "Gamaaggama eegaa jiru",
      kpiReviewInbox: "Sanduuqa Gamaaggami",
      kpiScheduledMeetings: "Walgahiiwwan Beellamaman",
      kpiTotalAppointments: "beellamoota waliigalaa",
      kpiUpcomingViewings: "Daawwannaa dhufan",
      kpiOpenMeetings: "Walgahiiwwan Bani",
      kpiUnreadAlerts: "Beeksisoota Hin Dubbifamne",
      kpiAdminInbox: "Sanduuqa beeksisa bulchaa",
      kpiViewAlerts: "Beeksisoota Ilaali",
      pendingRequestsHeading: "Gaaffilee Eeggatan",
      openInbox: "Sanduuqa bani",
      noPendingRequests: "Yeroo ammaa gaaffiin maamilaa eeggatu hin jiru.",
      upcomingMeetingsHeading: "Walgahiiwwan Dhufan",
      scheduleLink: "Beellami",
      noUpcomingMeetings: "Walgahiin beellamame dhufu hin jiru.",
      recentActivityHeading: "Sochii Dhiyoo",
      allLogsLink: "Galmee hunda",
      noAuditYet: "Ammatti sochiin galmee hordoffii bulchaa hin jiru.",
      byActor: "kan raawwate",
      listingsEyebrow: "Bulchiinsa Tarreeffamoota Bulchaa",
      listingsHeading: "Too'annoo tarreeffamootaa fi miidiyaa.",
      listingsSubtitle:
        "Tarreeffamoota uumi, gulaali, maxxansi, qabadhu, kuusi, akkasumas suuraawwanii fi viidiyoowwan bulchi. Konkolaattonni gurgurtaaf qofa; kiraan qabeenya qofaaf.",
      createListingBtn: "+ Tarreeffama Uumi",
      editListingHeading: "Tarreeffama Gulaali",
      createDraftHeading: "Wixinee Tarreeffama Haaraa Uumi",
      closeBtn: "Cufi",
      titleLabel: "Mata Duree",
      categoryLabel: "Ramaddii",
      realEstate: "Qabeenya (Mana/Lafa)",
      vehicle: "Konkolaataa",
      listingTypeLabel: "Gosa Tarreeffamaa",
      sale: "Gurgurtaa",
      rent: "Kiraa",
      vehiclePolicyTitle: "Imaammata Gurgurtaa Konkolaataa Qofa:",
      vehiclePolicyBody:
        "Konkolaattonni Gurgurtaaf qofa tarreeffamu. Haalli kiraa tarreeffama konkolaataatiif cufameera.",
      priceLabel: "Gatii",
      currencyLabel: "Maallaqa",
      cityLabel: "Magaalaa",
      regionLabel: "Kutaa Magaalaa / Naannoo",
      addressLabel: "Teessoo Daandii / Mallattoo (dirqama miti)",
      descriptionLabel: "Ibsa (yoo xiqqaate qubee 10)",
      realEstateDetails: "Bal'ina Qabeenyaa",
      propertyTypeLabel: "Gosa Qabeenyaa",
      bedroomsLabel: "Kutaa Ciisichaa",
      bathroomsLabel: "Mana Fincaanii",
      areaLabel: "Bal'ina (sqm)",
      furnishedLabel: "Meeshaa Guutuu Qaba",
      vehicleDetails: "Bal'ina Konkolaataa (Gurgurtaa Qofa)",
      makeLabel: "Oomishtuu",
      modelLabel: "Moodeela",
      yearLabel: "Bara",
      mileageLabel: "Fageenya Deeme (km)",
      markFeatured: "Akka Tarreeffama Filatamaatti Mallatteessi",
      saveChanges: "Jijjiirama Olkaa'i",
      createDraftBtn: "Wixinee Tarreeffamaa Uumi",
      mediaManagerEyebrow: "Bulchaa Miidiyaa",
      closeMediaPanel: "Paanaalii Miidiyaa Cufi",
      altTextLabel: "Barreeffama Ibsaa (dirqama miti)",
      altTextPlaceholder: "fakkeenyaaf: Mul'ata fuulduraa",
      uploadMediaBtn: "+ Suuraa / Viidiyoo Olkaa'i",
      workingBtn: "Hojjechaa jira...",
      loadingMedia: "Miidiyaa fe'aa jira...",
      noMediaYet: "Tarreeffama kanaaf ammatti miidiyaan hin fe'amne.",
      coverBadge: "Fuuldura",
      moveLeft: "← Bitaa",
      moveRight: "Mirga →",
      setCover: "Suuraa Fuulduraa Godhi",
      deleteBtn: "Haqi",
      totalListingsLabel: "Waliigala",
      noListingsFound: "Tarreeffamni argame hin jiru.",
      featuredBadge: "Filatamaa",
      perMonth: "/ ji'aatti",
      mediaItemsLabel: "miidiyaa",
      publicViewBtn: "Mul'ata Uummataa",
      editBtn: "Gulaali",
      mediaBtn: "Miidiyaa",
      changeStatusLabel: "Haala Jijjiiri:",
      listingStatuses: {
        all: "Hunda",
        draft: "Wixinee",
        published: "Maxxanfame",
        reserved: "Qabame",
        sold: "Gurgurame",
        rented: "Kireeffame",
        archived: "Kuufame",
      },
      pageOf: "Fuula",
      requestsEyebrow: "Sanduuqa Gaaffilee Bulchaa",
      requestsHeading: "Gaaffilee daawwannaa fi bittaa maamilootaa.",
      requestsSubtitle:
        "Gaaffilee mirkaneessi, didi, ykn xumuri. Jijjiiramni haalaa ofumaan maamila beeksisa akkasumas galmee hordoffii keessatti galmaa'a.",
      showingPrefix: "Mul'achaa kan jiru",
      ofWord: "keessaa",
      viewListingBtn: "Tarreeffama Ilaali",
      openDetailsBtn: "Bal'ina Bani",
      backToRequests: "Gara Gaaffileetti Deebi'i",
      requestDetailEyebrow: "Bal'ina Gaaffii",
      requestNotFoundTitle: "Gaaffiin hin argamne",
      requestNotFoundBody:
        "Gaaffiin kun hin argamne ykn amma hin jiru.",
      requestMessageHeading: "Bal'inaa fi Ergaa Gaaffii",
      clientNameLabel: "Maqaa Maamilaa",
      wantedSpecsLabel: "Waan Barbaadan",
      directChatHeading: "Haasawa Kallattii Maamila Waliin",
      directChatSubtitle:
        "Ergaan asitti ergame paanaalii haasawa maamilaa keessatti mul'atee battalumatti beeksisa.",
      openFloatingChatBtn: "Haasawa Bani",
      noLinkedClientChat:
        "Gaaffiin kun herrega maamilaa galmaa'e waliin hin walqabanne, kanaaf haasawni appii keessaa hin jiru. Deebii qajeelfamaa, bilbila ykn imeelii fayyadami.",
      directChatEmpty:
        "Maamila kana waliin ammatti ergaan haasawaa hin jiru. Jalqabuuf armaan gaditti ergaa barreessi.",
      scheduleMeetingBtn: "Walgahii Beellami",
      internalNotesLabel: "Yaadannoo Keessaa Bulchaa (dirqama miti)",
      internalNotesPlaceholder: "Haala osoo hin jijjiirin yaadannoo dabali...",
      updatingBtn: "Haaromsuu irratti...",
      approveBtn: "Mirkaneessi",
      declineBtn: "Didi",
      markCompletedBtn: "Xumurame Jedhi",
      adminNotePrefix: "Yaadannoo bulchaa:",
      phonePrefix: "Bilbila:",
      emailPrefix: "Imeelii:",
      preferredPrefix: "Filatamaa:",
      requestedDatePrefix: "Guyyaa Gaafatame:",
      meetingsLinkedRequest: "Gaaffii Walqabate (gorfamaa)",
      meetingsLinkedRequestPlaceholder: "— Dirqama miti: gaaffii maamilaa waliin walqabsiisi —",
      meetingsLinkedListing: "Tarreeffama Walqabate",
      meetingsLinkedListingPlaceholder:
        "— Tarreeffama filadhu (yoo gaaffiin hin filatamne dirqama) —",
      meetingsClientName: "Maqaa Maamilaa",
      meetingsClientNamePlaceholder: "Gaaffii irraa ofumaan guutama",
      meetingsClientPhone: "Bilbila Maamilaa",
      meetingsTypeLabel: "Gosa Walgahii",
      meetingsOptional: "(dirqama miti)",
      meetingsMapLink: "Geessituu Kaartaa (https://)",
      meetingsDealDeadline: "Guyyaa Dhumaa Waliigaltee (dirqama miti)",
      meetingsNotePlaceholder: "Qophii ykn qajeelfama dabalataa...",
      loadingMeetings: "Walgahiiwwan fe'aa jira...",
      settingsEyebrow: "Qindaa'ina Quunnamtii Bulchaa",
      settingsHeading: "Odeeffannoo quunnamtii daldalaa uummataa.",
      settingsSubtitlePrefix:
        "Dirreewwan quunnamtii daawwattootaaf fuula kana irratti mul'atan too'adhu:",
      settingsSubtitleSuffix:
        "Dirreewwan hin filatamne daawwattoota jalaa dhokfamu.",
      reloadBtn: "Irra Deebi'ii Fe'i",
      publishedEditorHeading: "Gulaalaa Dirreewwan Maxxanfamanii",
      publishedEditorHint:
        'Dirree kam iyyuu fuula quunnamtii uummataa irratti dabaluuf "Maxxanfame" bani. Dirreewwan banaman qofatu gulaalama.',
      publishedLabel: "Maxxanfame",
      hiddenLabel: "Dhokfame",
      savingSettings: "Qindaa'ina Olkaa'aa jira...",
      saveSettingsBtn: "Qindaa'ina Quunnamtii Maxxanfame Olkaa'i",
      publicPreviewEyebrow: "Agarsiisa Uummataa",
      publicPreviewHeading: "Waan daawwattoonni /about/contact irratti argan",
      publicPreviewHint:
        "Dirreewwan akka Maxxanfamaatti filatamanii gatii qaban qofatu uummataaf mul'ata.",
      noPublishedPreview: "Ammatti odeeffannoon quunnamtii maxxanfame hin jiru.",
      openPublicContactBtn: "Fuula Quunnamtii Uummataa Bani",
      contactFieldLabels: {
        phone: "Lakkoofsa Bilbilaa",
        whatsapp: "WhatsApp",
        email: "Imeelii Uummataa",
        telegram: "Telegram",
        office_location: "Teessoo Biiroo",
        working_hours: "Sa'aatii Hojii",
        facebook: "Geessituu Facebook",
        instagram: "Geessituu Instagram",
        tiktok: "Geessituu TikTok",
        youtube: "Geessituu YouTube",
        short_note: "Yaadannoo Quunnamtii Uummataa",
      },
      auditEyebrow: "Nageenyaa fi Hordoffii",
      auditHeading: "Galmee hordoffii bulchaa.",
      auditSubtitle:
        "Tarreeffama gochaawwan bulchaa kan tarreeffamoota, gaaffilee, walgahiiwwanii fi qindaa'ina quunnamtii irratti raawwatamanii. Odeeffannoon icciitii hin kuufamu hin mul'atus.",
      filterByAction: "Gochaan Calali",
      allActions: "Gochaawwan hunda",
      filterByEntity: "Qaamaan Calali",
      allEntities: "Qaamolee hunda",
      logEntriesLabel: "galmeewwan",
      clearBtn: "Haqi",
      noAuditMatch: "Galmeen hordoffii calallii kee wajjin wal simu hin jiru.",
      actorLabel: "Raawwataa:",
      systemLabel: "Sirna",
      alertsEyebrow: "Beeksisoota Bulchaa",
      alertsHeading: "Beeksisoota bulchiinsaa.",
      alertsSubtitle:
        "Gaaffileen maamilaa haaraan fi jijjiiramni walgahiiwwanii waltajjii irraa asitti mul'atu.",
      allAlerts: "Beeksisoota Hunda",
      noUnreadAlerts: "Beeksisni bulchaa hin dubbifamne hin jiru.",
      noAlertsYet: "Ammatti beeksisni bulchaa hin jiru.",
      backToDashboard: "Gara Daashboordiitti Deebi'i",
      clientsEyebrow: "Galmee Maamilootaa",
      clientsHeading: "Maamiloota galmaa'an.",
      clientsSubtitle:
        "Odeeffannoo quunnamtii maamilootaa, haala herregaa fi guyyaa itti makaman waltajjii Mengistu irratti ilaali.",
      clientsSearchLabel: "Maamiloota barbaadi",
      clientsSearchPlaceholder: "Maqaa, imeelii, ykn bilbilaan barbaadi...",
      clientsStatusLabel: "Haala",
      clientsAllStatuses: "Haala Hunda",
      clientsStatusActive: "Hojii Irra",
      clientsStatusInactive: "Dhaabbataa",
      clientsTotalLabel: "maamiloota",
      clientsColName: "Maqaa",
      clientsColEmail: "Imeelii",
      clientsColPhone: "Bilbila",
      clientsColStatus: "Haala",
      clientsColJoined: "Guyyaa Itti Makame",
      clientsEmptyTitle: "Ammatti maamilli hin jiru",
      clientsEmptyBody:
        "Maamiloonni galmaa'anii fi gaaffii daawwannaa ykn bittaa ergan asitti mul'atu.",
      clientsNoMatchTitle: "Maamilli barbaacha keetiin walsimu hin jiru.",
      clientDetailsHeading: "Bal'ina Maamilaa",
      backToClients: "Gara Maamilootaatti Deebi'i",
      accountDetailsHeading: "Odeeffannoo Herregaa",
      historyHeading: "Seenaa",
      savedListingsHeading: "Tarreeffamoota Olkaa'aman",
      requestsHeadingShort: "Gaaffilee",
      meetingsHeadingShort: "Walgahiiwwan",
      notificationsHeadingShort: "Beeksisoota",
      clientRoleLabel: "Gahee",
      clientRoleValue: "Maamila",
      clientNotFoundTitle: "Maamilli hin argamne",
      clientNotFoundBody:
        "Galmeen maamilaa kun tarree keessatti hin argamne.",
      noSavedListingsForClient: "Maamila kanaaf tarreeffamni olkaa'ame hin jiru.",
      noRequestsForClient: "Maamilli kun ammaatti gaaffii hin ergine.",
      noMeetingsForClient: "Maamila kanaaf walgahiin qabame hin jiru.",
      noNotificationsForClient: "Maamila kanaaf beeksisni hin jiru.",
      unreadBadge: "Hin Dubbifamne",
      readBadge: "Dubbifameera",
      viewClientDetailsLabel: "Bal'ina maamilaa ilaali",
      chatClientBtn: "Haasawa",
      loadMoreAlertsBtn: "Beeksisoota durii fe'i",
      lastBusinessEyebrow: "Hojii Dhumaa",
      lastBusinessHeading: "Hojii dhumaa maamila kana waliin",
      noBusinessYetTitle: "Ammatti hojiin hin jiru",
      noBusinessYetBody:
        "Maamila kanaaf ammaatti gaaffiin, walgahiin ykn tarreeffamni olkaa'ame hin galmoofne.",
      lastBusinessDateLabel: "Guyyaa",
      lastBusinessPlaceLabel: "Iddoo",
      lastBusinessTypeLabel: "Gosa",
      lastBusinessListingLabel: "Tarreeffama",
      lastBusinessStatusLabel: "Haala",
      lastBusinessAmountLabel: "Gatii",
      lastBusinessDetailsLabel: "Bal'ina",
      lastBusinessViewDetails: "Bal'ina ilaali",
      lastBusinessHideDetails: "Bal'ina dhoksi",
      lastBusinessOpenListing: "Tarreeffama bani",
      lastBusinessDealDeadline: "Guyyaa xumuraa walii galtee",
      lastBusinessAdminNote: "Yaada bulchaa",
      lastBusinessPreferredTime: "Yeroo filatame",
      lastBusinessScheduledFor: "Kan qabame",
      lastBusinessSavedStatus: "Olkaa'ameera",
      lastBusinessTypes: {
        propertySale: "Gurgurtaa Qabeenyaa",
        propertyRent: "Kiraa Qabeenyaa",
        vehicleSale: "Gurgurtaa Konkolaataa",
        vehicleRent: "Kiraa Konkolaataa",
        meeting: "Walgahii / Sakatta'iinsa",
        request: "Gaaffii Maamilaa",
        savedListing: "Tarreeffama Olkaa'ame",
      },
    },
    pwa: {
      installApp: "Appicha fe'i",
      iosModalTitle: "Mengistu iPhone / iPad irratti fe'i",
      iosModalSubtitle:
        "Mengistu Dealer saffisaan banuuf gara iskiriinii jalqabaatti dabali:",
      iosStep1: "Marsariitii kana Safari keessatti bani.",
      iosStep2: "Qabduu Share (Qoodi) tarree meeshaa Safari irraa cuqaasi.",
      iosStep3: 'Gadi bu\'iitii "Add to Home Screen" kan jedhu cuqaasi.',
      androidModalTitle: "Mengistu Android irratti fe'i",
      androidModalSubtitle:
        "Mengistu Dealer gara iskiriinii jalqabaatti dabaluuf baafata biraawuzarii fayyadami:",
      androidStep1: "Marsariitii kana Chrome bilbila Android kee irratti bani.",
      androidStep2: "Baafata biraawuzarii (tuqaalee sadii ⋮) gara mirgaa gubbaa cuqaasi.",
      androidStep3:
        '"Install app" ykn "Add to Home screen" kan jedhu cuqaasiitii mirkaneessi.',
      desktopModalTitle: "Mengistu Dealer fe'i",
      desktopModalSubtitle:
        "Mengistu Dealer akka appii of danda'etti biraawuzarii kee irraa fe'i:",
      desktopStep1:
        "Chrome ykn Edge keessatti baafata biraawuzarii (tuqaalee sadii ⋮) gara mirgaa gubbaa bani.",
      desktopStep2:
        '"Install Mengistu Dealer", "Apps > Install", ykn "Add to Home screen" filadhu.',
      desktopStep3:
        "Install cuqaasuun Mengistu Dealer foddaa ofii keessatti bani.",
      close: "Cufi",
    },
    adminReply: {
      replyButton: "Maamilaaf deebisi",
      modalEyebrow: "Deebii Maamilaa Qajeelfamaa",
      modalTitlePrefix: "Deebii gara",
      stepLabel: "Tarkaanfii",
      step1Short: "Murtii",
      step2Short: "Sababa",
      step3Short: "Afaan",
      step4Short: "Ergaa",
      step5Short: "Agarsiisa",
      step1Question: "Maamila kanaaf murtiin kee maali?",
      approveChoice: "Mirkaneessi",
      approveChoiceHint: "Jiraachuu mirkaneessi ykn maamila waliin itti fufi.",
      rejectChoice: "Kuffisi",
      rejectChoiceHint: "Haqi ykn guyyaa/filannoo biraa gaafadhu.",
      step2Question: "Sababa filadhu (tuqaatii tokko — barreessuun hin barbaachisu):",
      optionalNoteLabel: "Yaadannoo gabaabaa (dirqama miti)",
      optionalNotePlaceholder: "Yoo barbaadde yaadannoo gabaabaa dabali...",
      step3Question: "Imeeliin kun afaan kamiin ergamuu qaba?",
      step3Hint: "Imeeliin fi beeksisni appii keessaa maamilaa lachuu afaan kana fayyadamu.",
      step4Question: "Ergaa akkamiin qopheessuu barbaadda?",
      autoMessageTitle: "Ergaa ofumaan qophaa'e fayyadami",
      autoMessageDesc: "Gorfamaa — filannoo kee irraa afaan filatameen ofumaan qophaa'a.",
      customMessageTitle: "Ergaa koo ofiin barreessa",
      customMessageDesc: "Jecha keetiin deebii barreessi. Maqaan maamilaa, tarreeffamni fi murtiin ofumaan itti dabalamu.",
      customMessageLabel: "Ergaa kee",
      customMessagePlaceholder: "Ergaa maamilaaf ergitu asitti barreessi...",
      customMessageHint: "Nagaa maqaa maamilaa, maqaa tarreeffamaa fi sararri murtii ofumaan barreeffama kee naannootti dabalamu.",
      customMessageRequired: "Maaloo ergaa gabaabaa barreessi ykn ergaa ofumaan qophaa'e filadhu.",
      step5Heading: "Osoo hin ergin dura ilaali",
      previewToLabel: "Gara",
      previewNoEmail: "Imeeliin hin galmoofne (beeksisa qofa)",
      previewLanguageLabel: "Afaan imeelii",
      previewSubjectLabel: "Mata-duree",
      previewBodyLabel: "Ergaa",
      backBtn: "Duuba",
      nextBtn: "Itti aanu",
      sendBtn: "Ergi",
      sendingBtn: "Ergaa jira...",
      doneBtn: "Xumurame",
      cancelBtn: "Haqi",
      sentLiveTitle: "Imeeliin maamilaaf ergameera",
      sentLiveBody: "Imeeliin deebii teessoo imeelii maamilaa galmaa'etti ergameera.",
      previewModeTitle: "Agarsiisa imeelii — imeeliin osoo hin ergamin olkaa'ame",
      previewModeBody: "Agarsiisni olkaa'ameera. Ergaan imeelii ammaaf haala agarsiisaa keessa waan jiruuf imeeliin kallattii hin ergamne.",
      notifCreatedNote: "Beeksisni appii keessaa afaanuma sanaan maamilaaf uumameera.",
      statusUpdatedNote: "Haalli murtii keetiin walsimuun haaromfameera.",
      repliedBadge: "Deebiin ergameera",
      previewRecordedBadge: "Agarsiisni imeelii olkaa'ameera",
    },
    adminWorkday: {
      pageEyebrow: "Guyyaa Hojii",
      pageTitle: "Hojii Har'aa — Mengistu.",
      todayWorkTitle: "Hojii Har'aa",
      todayWorkSubtitle: "Wal-argii, daawwannaa, sakatta'iinsa fi yeroo xumuraa kalandarii kee irratti.",
      rangeToday: "Har'a",
      rangeWeek: "Torban Kana",
      rangeMonth: "Ji'a Kana",
      emptyToday: "Har'aaf hojiin qabame hin jiru.",
      emptyWeek: "Torban kanaaf hojiin qabame hin jiru.",
      emptyMonth: "Ji'a kanaaf hojiin qabame hin jiru.",
      jobTypeMeeting: "Wal-argii",
      jobTypeViewing: "Daawwannaa",
      jobTypeInspection: "Sakatta'iinsa",
      jobTypeDeadline: "Yeroo Xumuraa",
      allDayLabel: "Guyyaa Xumuraa",
      openSchedule: "Wal-argii Bani",
      wantedTitle: "Namoota Meeqatu Na Barbaade",
      wantedSubtitle: "Gaaffilee haaraan jalqaba irratti — ariifachiisoon diimaan mul'atu.",
      peopleWaitingSingle: "nama tokko deebii kee eegaa jira",
      peopleWaitingPlural: "namoonni deebii kee eegaa jiru",
      noNewRequests: "Yeroo ammaatti gaaffiin haaraan hin jiru.",
      badgeNew: "HAARAA",
      badgeUrgent: "ARIIFACHIISAA",
      urgentWaitingOverDay: "Guyyaa 1 ol eegaa jira",
      urgentMeetingToday: "Wal-argii har'aa",
      urgentDeadlineSoon: "Yeroon xumuraa dhiyaateera",
      openRequests: "Gaaffilee Bani",
      notesTitle: "Yaadannoo",
      notesSubtitle: "Yaadannoo gabaabaa har'aaf ofiif barreessitu.",
      notePlaceholder: "Yaadannoo gabaabaa har'aaf ofiif barreessi...",
      saveNoteBtn: "Yaadannoo Olkaa'i",
      savingNoteBtn: "Olkaa'amaa jira...",
      deleteNoteBtn: "Haqi",
      noNotesYet: "Yaadannoon ammaaf hin jiru. Olitti barreessi.",
      noteSavedLocalHint: "Demo Preview keessatti kuufameera.",
      noteSavedDbHint: "Akkaawuntii kee irratti olkaa'ameera.",
      noteErrorSave: "Yaadannoo olkaa'uu hin dandeenye.",
      noteErrorDelete: "Yaadannoo haquu hin dandeenye.",
      placeLabel: "Iddoo",
      listingLabel: "Tarreeffama",
    },
    adminStats: {
      pageEyebrow: "Xiinxala",
      pageTitle: "Istaatistiksii Hojii.",
      pageSubtitle: "Cuunfaa tarreeffamootaa, maamiloota socho'oo, gaaffilee torbanii fi wal-argiiwwanii.",
      demoNote: "Admin Demo Preview keessatti daataa fakkeenyaa agarsiisaa jira.",
      kpiTotalListings: "Tarreeffama Waliigalaa",
      kpiPublishedSuffix: "maxxanfaman",
      kpiActiveClients: "Maamiloota Socho'oo",
      kpiTotalClientsSuffix: "maamiloota waliigalaa",
      kpiRequestsWeek: "Gaaffilee Haaraa Torban Kanaa",
      kpiPendingSuffix: "eegaa jiran",
      kpiMeetingsWeek: "Wal-argii Torban Kanaa",
      kpiScheduledSuffix: "qabaman",
      chartRequestsTitle: "Qoodinsa Haala Gaaffilee",
      chartRequestsSubtitle: "Mirkanaa'an, eegaa jiran, xumuraman fi kan kufan.",
      chartListingsTitle: "Qoodinsa Tarreeffamootaa",
      chartListingsSubtitle: "Gosa qabeenyaa fi haala maxxansaa.",
      chartTrendTitle: "Adeemsa Hojii Torbanii",
      chartTrendSubtitle: "Gaaffilee fi wal-argiiwwan torban 4 darban keessatti.",
      seriesRequests: "Gaaffilee",
      seriesMeetings: "Wal-argii",
      categoryRealEstate: "Manaa fi Lafa",
      categoryVehicles: "Konkolaataa",
      statusApproved: "Mirkanaa'e",
      statusPending: "Eegaa jira",
      statusCompleted: "Xumurame",
      statusDeclined: "Kufe",
      statusPublished: "Maxxanfame",
      statusDraft: "Wixinee",
      statusReserved: "Qabame",
      statusClosed: "Gurgurame / Kireeffame",
      totalLabel: "Waliigala",
      noDataYet: "Daataan galmaa'e ammaaf hin jiru.",
      backToWorkday: "Gara Cuunfaatti Deebi'i",
    },
    messages: {
      selectListingRequired: "Maaloo gaaffii keessaniif tarree tokko filadhaa.",
      vehiclesSaleOnlyError:
        "Konkolaattonni Mengistu irratti gurgurtaa qofaaf dhiyaatu. Daawwannaa, Bittaa, ykn Gaaffii filadhaa.",
      messageTooShort:
        "Maaloo ergaa gabaabaa barreessaa (yoo xiqqaate qubee 5).",
      messageTooLong: "Maaloo ergaa keessan qubee 2,000 gadi godhaa.",
      pastDateNotAllowed: "Maaloo har'a ykn guyyaa gara fuulduraa filadhaa.",
      requestSavedDemo:
        "Gaaffiin Haala Agarsiisaa keessatti olkaa'ameera. Gaaffii dhugaa erguuf herrega dhugaatiin seenaa.",
      requestSentSuccess:
        "Gaaffiin keessan Mengistuuf ergameera. Yeroo ilaalamu beeksisni isiniif dhufa.",
      requestNotFoundDemo: "Gaaffiin kun argamuu hin dandeenye.",
      invalidMeetingLocation: "Maaloo bakka wal-argii sirrii galchaa.",
      meetingRescheduledDemo:
        "Wal-argiin Haala Agarsiisaa keessatti yeroo biraatti jijjiirameera.",
      meetingRescheduledSuccess: "Wal-argiin keessan yeroo biraatti jijjiirameera.",
      meetingCancelledDemo:
        "Wal-argiin Haala Agarsiisaa keessatti haqameera.",
      meetingCancelledSuccess: "Wal-argiin keessan haqameera.",
      listingTitleRange: "Mata-dureen qubee 3 hanga 150 gidduutti ta'uu qaba.",
      listingDescTooShort: "Ibsi yoo xiqqaate qubee 10 ta'uu qaba.",
      listingPriceInvalid: "Maaloo gatii sirrii galchaa.",
      listingCityRequired: "Maaloo magaalaa galchaa.",
      listingVehiclesSaleOnly:
        "Konkolaattonni gurgurtaa qofaaf tarreeffamuu danda'u. Kiraan manaa fi lafa qofaaf.",
      listingPropertyTypeRequired: "Maaloo gosa qabeenyaa galchaa.",
      listingVehicleMakeModelRequired:
        "Maaloo maqaa fi moodeela konkolaataa galchaa.",
      listingUpdatedDemo: "Tarreen Haala Agarsiisaa keessatti haaromfameera.",
      listingCreatedDemo:
        "Wixineen tarree Haala Agarsiisaa keessatti olkaa'ameera.",
      listingUpdatedSuccess: "Tarreen haaromfameera.",
      listingCreatedSuccess:
        "Tarreen akka wixineetti olkaa'ameera. Yeroo qophaa'u maxxansaa.",
      unsupportedFileType:
        "Maaloo suuraa JPEG, PNG, ykn WebP, ykn viidiyoo MP4, WebM, ykn MOV filadhaa.",
      mediaUploadPreviewOnly:
        "Suuraa ykn viidiyoo fe'uun herrega dhugaa barbaada; Haala Agarsiisaa keessatti hin hojjetu.",
      mediaUploadedSuccess: "Suuraan ykn viidiyoon fe'ameera.",
      coverUpdatedDemo:
        "Suuraan qolaa Haala Agarsiisaa keessatti haaromfameera.",
      coverUpdatedSuccess: "Suuraan qolaa haaromfameera.",
      mediaOrderSaved: "Tartiibni suuraa olkaa'ameera.",
      mediaRemovedDemo:
        "Suuraan ykn viidiyoon Haala Agarsiisaa keessatti haqameera.",
      mediaDeletedSuccess: "Suuraan ykn viidiyoon haqameera.",
      meetingSelectRequestOrListing:
        "Maaloo dura gaaffii maamilaa ykn tarree filadhaa.",
      meetingLocationRequired:
        "Wal-argii qaamaatiif bakki wal-argii barbaachisaadha.",
      meetingMapLinkInvalid:
        "Liinkiin kaartaa http:// ykn https:// tiin jalqabuu qaba.",
      meetingDeadlinePast: "Guyyaan dhumaa darbee ta'uu hin danda'u.",
      meetingScheduledDemo:
        "Wal-argiin Haala Agarsiisaa keessatti qophaa'eera.",
      meetingScheduledSuccess:
        "Wal-argiin qophaa'ee maamilatti himameera.",
      meetingRescheduledAdmin:
        "Wal-argiin yeroo biraatti jijjiiramee maamilatti himameera.",
      listingStatusUpdatedDemo:
        "Haalli tarree Haala Agarsiisaa keessatti haaromfameera.",
      listingStatusUpdatedSuccess: "Haalli tarree haaromfameera.",
      imageTooLarge:
        "Suuraan kun baay'ee guddaadha. Maaloo suuraa hanga 5 MB ta'u filadhaa.",
      videoTooLarge:
        "Viidiyoon kun baay'ee guddaadha. Maaloo viidiyoo hanga 50 MB ta'u filadhaa.",
      maxImagesReached:
        "Tarree tokkoof suuraa hanga 20 ol fe'uu dandeessu.",
      maxVideosReached:
        "Tarree tokkoof viidiyoo hanga 5 ol fe'uu dandeessu.",
      requestStatusDemo:
        "Haalli gaaffichaa Haala Agarsiisaa keessatti haaromfameera.",
      requestStatusSuccess: "Gaaffiin haaromfamee maamilatti himameera.",
      meetingStatusDemo:
        "Haalli wal-argii Haala Agarsiisaa keessatti haaromfameera.",
      meetingStatusSuccess: "Wal-argiin haaromfamee maamilatti himameera.",
      settingsUpdatedDemo:
        "Qindaa'inni quunnamtii Haala Agarsiisaa keessatti haaromfameera.",
      settingsUpdatedSuccess:
        "Qindaa'inni quunnamtii ol-kaa'amee fuula Quunnamtii irratti maxxanfameera.",
      demoClientFallback: "Maamila Yaalii",
    },
    wanted: {
      ctaHeading: "Waan barbaaddan hin argannee?",
      ctaSubtitle:
        "Mana, apaartaamaa, lafa ykn konkolaataa barbaaddan Mengistutti himaa. Yoo tarreeffamni walsimu maxxanfame beeksisni isiniif ergama.",
      openFormBtn: "Waan barbaaddan hin argannee?",
      signInTitle: "Gaaffii keessan erguuf seenaa",
      signInBody:
        "Maaloo seenaa ykn herrega haaraa banaa; yeroo qabeenyi walsimu maxxanfamu Mengistuun isin quunnamuu fi beeksisa isiniif erguu danda'a.",
      signInBtn: "Seeni",
      createAccountBtn: "Herrega Bani",
      modalEyebrow: "Gaaffii Addaa Qabeenyaa fi Konkolaataa",
      modalTitle: "Waan barbaaddan hin argannee?",
      closeBtn: "Cufi",
      stepWord: "Tarkaanfii",
      ofWord: "keessaa",
      reviewBadge: "Irra deebi'ii ilaali & Ergi",
      backBtn: "Duubatti",
      nextBtn: "Itti aanu",
      reviewBtn: "Irra deebi'ii ilaali",
      otherOption: "Kan biraa",
      otherInputPlaceholder: "Deebii keessan asitti barreessaa...",
      typeLabel: "Gosa",
      types: {
        house: "Mana",
        apartment: "Apaartaamaa",
        land: "Lafa",
        car: "Konkolaataa",
        other: "Kan biraa",
      },
      listingTypeLabel: "Gurgurtaa ykn Kiraa",
      saleLabel: "Gurgurtaaf",
      buySaleLabel: "Bittaa / Gurgurtaa",
      rentLabel: "Kiraa",
      placeLabel: "Bakka",
      placePlaceholder: "Magaalaa ykn naannoo barbaaddan barreessaa...",
      places: {
        addisAbaba: "Finfinnee (Addis Ababa)",
        harar: "Harar",
        direDawa: "Dirree Dhawaa",
        adama: "Adaamaa",
        hawassa: "Hawaasaa",
        otherPlace: "Bakka biraa",
      },
      budgetLabel: "Baajata (ETB)",
      budgetPlaceholder: "Fkn: 15000000",
      budgetRanges: {
        saleUnder5M: "ETB 5,000,000 gadi",
        sale5to15M: "ETB 5,000,000 – 15,000,000",
        sale15to30M: "ETB 15,000,000 – 30,000,000",
        saleOver30M: "ETB 30,000,000 ol",
        rentUnder25K: "Ji'atti ETB 25,000 gadi",
        rent25to60K: "Ji'atti ETB 25,000 – 60,000",
        rent60to120K: "Ji'atti ETB 60,000 – 120,000",
        rentOver120K: "Ji'atti ETB 120,000 ol",
      },
      bedroomsLabel: "Kutaa ciisichaa / ibsa",
      bedroomsPlaceholder: "Ibsa keessan asitti barreessaa...",
      bedroomOptions: {
        one: "1",
        two: "2",
        three: "3",
        four: "4",
        fivePlus: "Kutaa ciisichaa 5+",
        notImportant: "Barbaachisaa miti",
        other: "Kan biraa",
      },
      step1Question: "Gosa akkamii barbaaddu?",
      step2Question: "Gurgurtaa moo Kiraa?",
      step3Question: "Eessatti?",
      step4Question: "Baajatni keessan meeqa (ETB)?",
      step4CustomAmountLabel: "Ykn maallaqa barbaaddan ETB dhaan barreessaa",
      step4CustomAmountPlaceholder: "Fkn: 12500000",
      step5Question: "Kutaa ciisichaa / ibsa dabalataa?",
      step5NotImportantHint:
        'Yoo lakkoofsi kutaa ciisichaa hin barbaachisne "Barbaachisaa miti" tuqaa.',
      step6Question: "Yoomitti isin barbaachisa?",
      step6DateLabel: "Guyyaa barbaaddan filadhaa",
      step6ClearDateBtn: "Guyyaa haqi",
      step6QuickLabel: "Ykn yeroo gabaabaa keessaa filadhaa",
      deadlineOptions: {
        asap: "Akkuma danda'ametti dafee",
        oneMonth: "Ji'a 1 keessatti",
        threeMonths: "Ji'a 3 keessatti",
        noRush: "Ariifachiisaa miti / yeroon hin daangeffamne",
        other: "Kan biraa",
      },
      step7Question: "Mengistuuf ergaa dabalataa qabduu?",
      step7OptionalHint:
        "Dirqama miti — duwwaa dhiistanii gara Irra deebi'ii ilaaluutti darbuu dandeessu.",
      messageLabel: "Ergaa gabaabaa",
      messagePlaceholder:
        "Naannoo filatamaa, haala ykn wanta biraa dabaluu barbaaddan barreessaa (dirqama miti)...",
      reviewHeading: "Filannoo keessan irra deebi'aa ilaalaa",
      reviewSubtitle:
        "Osoo Mengistutti hin ergiin dura qabxiilee armaan gadii mirkaneeffadhaa.",
      reviewNone: "Hin jiru / Darbameera",
      reviewLabels: {
        type: "Gosa",
        purpose: "Gurgurtaa / Kiraa",
        place: "Bakka",
        budget: "Baajata",
        details: "Kutaa ciisichaa / ibsa",
        deadline: "Yoomitti barbaachisa",
        message: "Ergaa gabaabaa",
      },
      submitBtn: "Ergi",
      submittingBtn: "Ergaa jira...",
      cancelBtn: "Haqi",
      sendAnotherBtn: "Gaaffii biraa ergi",
      validationSelectOption: "Itti fufuuf maaloo filannoo tokko filadhaa.",
      validationOtherRequired: "Itti fufuuf maaloo deebii keessan barreessaa.",
      validationBudgetInvalid: "Maaloo baajata sirrii ETB dhaan galchaa.",
      validationDeadlineRequired:
        "Maaloo guyyaa filadhaa, yeroo filadhaa, ykn yeroo keessan barreessaa.",
      validationDeadlineDateInvalid: "Maaloo guyyaa sirrii filadhaa.",
      validationPlaceTooLong: "Bakki qubee 120 caaluu hin qabu.",
      validationMessageTooLong: "Ergaan qubee 2000 caaluu hin qabu.",
      confirmationMessage:
        "Galatoomaa. Mangistuun kana ilaalee isin quunnama. Yoo qabeenyi kun gara fuulduraatti tarreeffame, beeksisa isiniif ergina.",
      adminSectionEyebrow: "Gaaffilee Fedhii",
      adminSectionTitle: "Waan maamiltoonni barbaadaa jiran",
      adminSectionSubtitle:
        "Gaaffilee maamiltoonni yeroo tarreeffamni walsimu hin argamnetti ergan.",
      adminEmpty: "Hanga ammaatti gaaffiin fedhii hin ergamne.",
      adminCountSingle: "gaaffii fedhii",
      adminCountPlural: "gaaffilee fedhii",
      adminColType: "Gosa",
      adminColPurpose: "Gurgurtaa / Kiraa",
      adminColPlace: "Bakka",
      adminColBudget: "Baajata",
      adminColBedrooms: "Kutaa ciisichaa / Ibsa",
      adminColDeadline: "Yeroo dhumaa",
      adminColMessage: "Ergaa",
      adminColUser: "Fayyadamaa",
      adminColDate: "Guyyaa",
      adminAnyBudget: "Hin ibsamne",
      adminNoPlace: "Bakka kamiyyuu",
      adminNoDeadline: "Hin ibsamne",
      adminStatusOpen: "Banaa",
      adminStatusMatched: "Walsime",
      adminStatusClosed: "Cufame",
    },
    chat: {
      fabLabel: "Mengistu waliin haasa'i",
      panelTitle: "Haasaa Gargaarsaa fi Quunnamtii",
      panelSubtitle: "Yeroo kamiyyuu Mengistutti gaaffii gaafadhaa",
      closeBtn: "Cufi",
      signInPromptTitle: "Mengistu waliin haasa'uuf seenaa",
      signInPromptBody:
        "Maaloo jalqaba seenaa ykn herrega haaraa banaa; Mengistuun ergaa keessaniif asitti deebii isiniif kennuu danda'a.",
      signInBtn: "Seeni",
      createAccountBtn: "Herrega Bani",
      emptyState:
        "Waa'ee manaa, apaartaamaa, lafaa, konkolaataa ykn daawwannaa gaaffii qabduu? Gadiitti ergaa barreessaa.",
      weWillReplySoon: "Yeroo dhiyootti deebii isiniif kennina.",
      inputPlaceholder: "Ergaa barreessaa...",
      sendBtn: "Ergi",
      sendingBtn: "Ergaa jira...",
      youLabel: "Isin",
      dealerLabel: "Mengistu",
      validationEmpty: "Osoo hin ergiin dura maaloo ergaa barreessaa.",
      validationTooLong: "Ergaan qubee 2000 caaluu hin qabu.",
      adminLinkLabel: "Ergaalee Haasaa Bulchaa Bani",
      adminSectionEyebrow: "Haasaa gargaarsaa kallattii",
      adminSectionTitle: "Ergaalee haasaa",
      adminSectionSubtitle:
        "Gaaffilee maamiltoonni qabduu haasaa irraa ergan, kan dhihoo jalqabee.",
      adminEmpty: "Hanga ammaatti ergaan haasaa maamilaa hin jiru.",
      adminCountSingle: "haasaa",
      adminCountPlural: "haasaalee",
      adminAwaitingReplyBadge: "Deebii eega",
      adminRepliedBadge: "Deebifameera",
      adminReplyPlaceholder: "Maamila kanaaf deebii barreessaa...",
      adminReplyBtn: "Deebii ergi",
      adminSendingReplyBtn: "Ergaa jira...",
      adminPickClientTitle: "Maamila kamiyyuu waliin haasawa jalqabi",
      adminPickClientSubtitle:
        "Ergaa ilaaluuf ykn ergaa jalqabaa erguuf maamila gadiitti filadhu.",
      adminSearchClientsPlaceholder: "Maqaa, imeelii, ykn bilbilaan barbaadi...",
      adminNoClientsYet: "Ammatti maamilli galmaa'e hin jiru.",
      adminNoClientsMatch: "Maamilli barbaacha keetiin walsimu hin jiru.",
      adminBackToClientsBtn: "Maamiloota hunda",
      adminEmptyThreadForClient:
        "Ammatti ergaan hin jiru. Ergaa jalqabaa maamila kanaaf gadiitti ergaa.",
      adminStartChatLabel: "Haasawa jalqabi",
      adminSelectClientLabel: "Maamila kamiyyuu waliin haasawa jalqabi",
      adminSelectClientPlaceholder: "— Erguuf maamila filadhu —",
      adminOpenChatBtn: "Haasawa bani",
      clientPageEyebrow: "Ergaa Kallattii",
      clientPageTitle: "Mengistu waliin haasa'i",
      clientPageSubtitle:
        "Deebiiwwan Mengistu hunda dubbisaa; yeroo kamiyyuu haasaa keessan itti fufaa.",
      conversationsHeading: "Haasaalee",
      unreadBadgeLabel: "hin dubbifamne",
      noPreviewMessage: "Ammatti ergaan hin jiru — haasaa jalqabaa",
      adminPageEyebrow: "Ergaa Maamilootaa",
      adminPageTitle: "Haasaa Bulchaa",
      adminPageSubtitle:
        "Haasaalee maamilootaa hunda bakka tokkotti. Ergaa dubbisuu fi deebisuuf maamila filadhu.",
      adminTabConversations: "Haasaalee",
      adminTabAllClients: "Maamiloota Hunda",
      adminSelectConversationPrompt:
        "Ergaa dubbisuu fi deebii erguuf bitaa irraa haasaa ykn maamila filadhu.",
      adminViewClientProfile: "Eenyummaa maamilaa",
      backToListBtn: "Haasaalee",
      messagesCountLabel: "ergaalee",
      onlineLabel: "Toora irratti",
      offlineLabel: "Toora irraa ala",
      appearOnlineLabel: "Toora irratti mul'adhu",
      appearOnlineOnHint: "Maamiltoonni Toora irratti si argu",
      appearOnlineOffHint: "Maamiltoonni Toora irraa ala si argu",
      typingIndicator: "Barreessaa jira…",
      statusSent: "Ergameera",
      statusDelivered: "Gaheera",
      statusSeen: "Ilaalameera",
      seenAtPrefix: "Ilaalame",
      photoLabel: "Suuraa",
      videoLabel: "Viidiyoo",
      voiceLabel: "Ergaa sagalee",
      attachImageBtn: "Suuraa ergi",
      attachVideoBtn: "Viidiyoo ergi",
      recordVoiceBtn: "Sagalee waraabi",
      stopRecordingBtn: "Dhaabi",
      cancelRecordingBtn: "Haqi",
      sendVoiceBtn: "Sagalee ergi",
      recordingLabel: "Waraabaa jira",
      uploadingMedia: "Ol-fe'aa jira…",
      imageTooLarge: "Suuraan baay'ee guddaadha (ol'aanaan 5 MB).",
      videoTooLarge:
        "Viidiyoon baay'ee guddaadha (ol'aanaan 15 MB). Maaloo viidiyoo gabaabaa filadhaa.",
      voiceTooLarge:
        "Waraabbiin sagalee baay'ee guddaadha (ol'aanaan 5 MB / daq 3).",
      unsupportedMedia:
        "Gosti faayilii hin deeggaramu. Suuraa (JPG, PNG, WebP) ykn viidiyoo gabaabaa (MP4, WebM, MOV) filadhaa.",
      micPermissionError:
        "Hayyamni maaykiroofoonii dhorkameera ykn meeshaa kana irratti hin argamu.",
      tapToEnlarge: "Guutuu ilaaluuf cuqaasi",
      playVideoLabel: "Viidiyoo taphachiisi",
      playVoiceLabel: "Ergaa sagalee dhaggeeffadhu",
      pauseVoiceLabel: "Yeroof dhaabi",
      locationLabel: "Bakka",
      shareLocationBtn: "Bakka qoodi",
      locationModalTitle: "Bakka qoodi",
      locationModalSubtitle:
        "Kaartaa irratti bakka barbaadde cuqaasi, maqaa bakkaa barbaadi, ykn bakka amma jirtu fayyadami.",
      locationSearchPlaceholder:
        "Bakka ykn teessoo barbaadi (fkn Boolee, Finfinnee)...",
      locationSearchBtn: "Barbaadi",
      locationSearching: "Barbaadaa jira…",
      locationNoResults:
        "Bakki walsimu hin argamne. Kaartaa irratti bakka feete cuqaasuu dandeessa.",
      locationUseCurrentBtn: "Bakka amma jiru fayyadami",
      locationLocating: "Bakka argachaa jira…",
      locationGeoError:
        "Bakka meeshaa keetii argachuun hin danda'amne. Ammas kaartaa irratti bakka filachuu dandeessa.",
      locationPlaceNameLabel: "Maqaa bakkaa / yaadannoo (dirqama miti)",
      locationPlaceNamePlaceholder:
        "fkn Bakka wal-argii Boolee Madhaniyaalem bira",
      locationTapMapHint:
        "Bakka kamiyyuu filachuuf kaartaa irratti cuqaasi ykn qabduu diimaa harkisi.",
      locationSendBtn: "Bakka ergi",
      locationOpenOsmBtn: "OpenStreetMap irratti bani",
    },
    clientGuide: {
      eyebrow: "Qajeelfama",
      stepOf: "{current} / {total}",
      backBtn: "Duubatti",
      nextBtn: "Itti fufi",
      finishBtn: "Xumuri",
      skipBtn: "Irra darbi",
      closeAria: "Qajeelfama cufi",
      steps: [
        "Sakatta'i — mana ykn konkolaataa barbaadi",
        "Tarreeffama bani — suuraalee fi bal'ina",
        "Olkaa'i — olkaa'uuf cuqaasi",
        "Gaaffii — daawwannaa gaafadhu",
        "Beeksisoota — deebiin bulchaa asitti",
        "Haasaa — gargaarsa barbaaddaa? As cuqaasi",
        "Afaan — English / Afaan Oromo / አማርኛ",
      ],
    },
    passwordReset: {
      forgotLink: "Jecha icciitii dagattee?",
      resetSuccessBanner: "Jechi icciitii jijjiirameera, maaloo seeni.",
      forgotEyebrow: "Herrega Deebisuu",
      forgotTitle: "Jecha icciitii kee dagattee?",
      forgotSubtitle:
        "Imeelii herrega keetii galchi; liinkii haaromsaa si'a tokko qofa fayyadamu fi sa'aatii 1 turu siif ergina.",
      emailLabel: "Imeelii Herregaa",
      emailPlaceholder: "you@example.com",
      emailInvalid: "Maaloo imeelii sirrii galchi.",
      sendLinkBtn: "Liinkii haaromsaa ergi",
      sendingLinkBtn: "Ergaa jira...",
      genericSentTitle: "Imeelii kee ilaali",
      genericSentBody:
        "Yoo imeeliin sun herrega qabaate, liinkiin haaromsaa ergameera.",
      emailNotConfiguredTitle: "Ergaan imeelii amma hin qophoofne",
      emailNotConfiguredBody:
        "Ergaan imeelii kallattii sarvara kana irratti amma hin qophoofne, kanaaf imeeliin hin ergamne. Gargaarsaaf kallattiin Mengistu quunnami.",
      demoEmailNotConfiguredBody:
        "Haalli Agarsiisa Yaalii banaadha; imeeliin kallattii asitti hin qophoofne, kanaaf imeeliin hin ergamne.",
      backToLogin: "Gara Seensaatti Deebi'i",
      resetEyebrow: "Jecha Icciitii Haaraa",
      resetTitle: "Jecha icciitii haaraa filadhu",
      resetSubtitle:
        "Jecha icciitii haaraa kee gadiitti si'a lama barreessi. Liinkiin kun si'a tokko qofa fayyadama.",
      newPasswordLabel: "Jecha Icciitii Haaraa",
      newPasswordPlaceholder: "Yoo xiqqaate arfiiwwan 8",
      confirmPasswordLabel: "Jecha Icciitii Haaraa Mirkaneessi",
      confirmPasswordPlaceholder: "Jecha icciitii haaraa kee irra deebi'ii barreessi",
      passwordShort: "Jechi icciitii yoo xiqqaate arfiiwwan 8 qabaachuu qaba.",
      passwordLong: "Jechi icciitii arfiiwwan 72 caaluu hin danda'u.",
      passwordMismatch:
        "Jechoonni icciitii wal hin simne. Maaloo jecha icciitii tokko si'a lama barreessi.",
      resetBtn: "Jecha icciitii haaromsi",
      resettingBtn: "Haaromsaa jira...",
      invalidLinkTitle: "Liinkiin sirrii miti ykn yeroon isaa darbeera",
      invalidLinkBody:
        "Liinkiin haaromsaa kun sirrii miti, duraan fayyadamameera, ykn yeroon isaa darbeera (liinkiin sa'aatii 1 booda ni xumurama). Maaloo liinkii haaraa gaafadhu.",
      requestNewLinkBtn: "Liinkii haaromsaa haaraa gaafadhu",
      tooManyAttempts:
        "Yaaliin baay'ateera. Maaloo daqiiqaa muraasa eegii irra deebi'ii yaali.",
      demoResetNote:
        "Jecha icciitii haaromsuun sarvara kallattii barbaada; Haala Agarsiisa Yaalii keessatti hin hojjetu.",
      loadingPage: "Fuula haaromsa jecha icciitii fe'aa jira...",
      showPassword: "Jecha icciitii agarsiisi",
      hidePassword: "Jecha icciitii dhoksi",
    },
    themePicker: {
      heading: "Bifa",
      subtitle: "Halluu fuulaa filadhu",
      defaultTag: "Durtii",
      lightTag: "Ifaa",
    },
  },
  አማርኛ: {
    guards: {
      verifyingClientSession: "የደንበኛ መግቢያ በማረጋገጥ ላይ...",
      redirectingSignIn: "ወደ መግቢያ ገጽ በመውሰድ ላይ...",
      clientAreaRequiresAuth: "የደንበኛ ቦታውን ለመክፈት እባክዎ ይግቡ።",
      demoPreviewMode: "የሙከራ ቅድመ-እይታ ሁነታ",
      demoPreviewClientNote:
        "የቅድመ-እይታ ሁነታ ነቅቷል። የናሙና መረጃ እየታየ ነው።",
      exitDemo: "ከሙከራ ውጣ",
      loadingClientArea: "የደንበኛ ቦታ በመጫን ላይ...",
      verifyingAdminAccess: "የአስተዳዳሪ ፈቃድ በማረጋገጥ ላይ...",
      adminRoleNote:
        "የመቆጣጠሪያ ገጹ ከመከፈቱ በፊት የአስተዳዳሪ ፈቃድዎ ይረጋገጣል።",
      verificationRequired: "ማረጋገጫ ያስፈልጋል",
      couldNotVerifyAdmin: "ፈቃድዎን ማረጋገጥ አልተቻለም።",
      adminVerifyFallbackError:
        "የአስተዳዳሪ ፈቃድዎን አሁን ማረጋገጥ አልተቻለም። እባክዎ የኢንተርኔት ግንኙነትዎን ያረጋግጡና እንደገና ይሞክሩ።",
      retryVerification: "ማረጋገጫ ዳግም ሞክር",
      signOut: "ውጣ",
      adminOnlyBadge: "ለአስተዳዳሪዎች ብቻ",
      adminPrivilegesRequired: "የአስተዳዳሪ ፈቃድ ያስፈልጋል።",
      signedInAsPrefix: "የገቡት በ",
      withRoleMiddle: "ሚና",
      restrictedToAdminsSuffix:
        "ይህ ቦታ ለMengistu አስተዳዳሪዎች ብቻ የተገደበ ነው።",
      goToClientDashboard: "ወደ ደንበኛ ዳሽቦርድ ሂድ",
      browsePublicListings: "የሕዝብ ዝርዝሮችን አስስ",
      adminDemoPreviewMode: "የአስተዳዳሪ ሙከራ ቅድመ-እይታ",
      demoPreviewAdminNote:
        "የቅድመ-እይታ ሁነታ ነቅቷል። የናሙና መረጃ እየታየ ነው — ለውጦች በብራውዘርዎ ውስጥ ብቻ ይቀመጣሉ።",
      loadingAdminPanel: "የአስተዳዳሪ ፓነል በመጫን ላይ...",
    },
    loginExtra: {
      demoHeading: "የቅድመ-እይታ ሁነታ",
      demoBodySuffix:
        "የቅድመ-እይታ ሁነታ እዚህ ነቅቷል። በግልጽ በተሰየመ የናሙና ዳታ የደንበኛውን ወይም የአስተዳዳሪውን ዳሽቦርድ መመልከት ይችላሉ።",
      clientDemoButton: "የደንበኛ ሙከራ እይታ",
      adminDemoButton: "የአስተዳዳሪ ሙከራ እይታ",
      apiUnconfiguredError:
        "ቀጥታ መግቢያ በዚህ ቅድመ-እይታ ውስጥ አልነቃም። ለመመልከት ከታች ያለውን የሙከራ ቅድመ-እይታ ይጠቀሙ።",
      serviceUnavailable503:
        "መግባት አሁን አይቻልም። እባክዎ ከጥቂት ጊዜ በኋላ እንደገና ይሞክሩ።",
      networkError:
        "አሁን መገናኘት አልተቻለም። እባክዎ የኢንተርኔት ግንኙነትዎን ያረጋግጡና እንደገና ይሞክሩ።",
      loadingSignIn: "የመግቢያ ገጽ በመጫን ላይ...",
    },
    book: {
      eyebrow: "ቀጠሮ / ጥያቄ",
      heading: "የሚፈልጉትን ለMengistu ይንገሩ።",
      intro:
        "ጉብኝት ለመጠየቅ፣ የተለየ ስምምነት ለመጠየቅ፣ የመጨረሻ ቀን ለማስቀመጥ እና ከMengistu ጋር ቀጠሮ ለመያዝ ይህን ገጽ ይጠቀሙ።",
      importantHeading: "አስፈላጊ",
      importantBody:
        "እዚህ ምንም ዓይነት የመስመር ላይ የዋጋ ድርድር አይካሄድም። ይህ ገጽ ጥያቄዎን ብቻ ይሰበስባል። የመጨረሻ ውይይት በቀጥታ ከMengistu ጋር ይካሄዳል።",
      cards: [
        { title: "ጉብኝት ጠይቅ", text: "አስቀድሞ ለታየ ዝርዝር።" },
        { title: "ቀጠሮ ያዝ", text: "የሚመችዎትን የቀጠሮ ጊዜ ይምረጡ።" },
        { title: "ልዩ ጥያቄ", text: "ገና ያልተዘረዘረ ነገር ይጠይቁ።" },
        { title: "የጊዜ ገደብ ጥያቄ", text: "መቼ እንደሚፈልጉት ይግለጹ።" },
      ],
      formEyebrow: "የጥያቄ ቅጽ",
      formHeading: "የስምምነት ጥያቄዎን ይላኩ",
      formIntro:
        "ጥያቄዎችን ለመላክ፣ የሁኔታ ማሳወቂያዎችን ለመቀበል እና ከMengistu ጋር ቀጠሮ ለመያዝ ይግቡ ወይም የደንበኛ መለያ ይፍጠሩ።",
      lookingForLabel: "ምን እየፈለጉ ነው?",
      requestTypes: {
        House: "ቤት",
        Apartment: "አፓርታማ",
        Car: "መኪና",
        Land: "መሬት",
        Hall: "አዳራሽ",
        "Guest House": "የእንግዳ ማረፊያ",
        Other: "ሌላ",
      },
      fullNameLabel: "ሙሉ ስም",
      fullNamePlaceholder: "የደንበኛ ሙሉ ስም",
      phoneLabel: "ስልክ / WhatsApp",
      locationLabel: "የሚመረጥ አካባቢ",
      locationPlaceholder: "ምሳሌ: ቦሌ፣ CMC፣ አዳማ...",
      budgetLabel: "በጀት",
      budgetPlaceholder: "ምሳሌ: $700/በወር",
      deadlineLabel: "የመጨረሻ ቀን / የሚፈለግበት ቀን",
      messageLabel: "መልዕክት",
      messagePlaceholder: "የሚፈልጉትን ይግለጹ...",
      submitCta: "ጥያቄ ለመላክ መለያ ይፍጠሩ",
    },
    client: {
      overviewEyebrow: "የደንበኛ ዳሽቦርድ",
      welcomeBackPrefix: "እንኳን ደህና መጡ፣",
      overviewSubtitle:
        "የተቀመጡ ዝርዝሮችዎን፣ ንቁ የጉብኝት ጥያቄዎችን፣ የተያዙ ቀጠሮዎችን እና ከMengistu የሚመጡ ማሳወቂያዎችን በአንድ ቦታ ይከታተሉ።",
      exploreListings: "ዝርዝሮችን አስስ",
      newRequest: "አዲስ ጥያቄ",
      loadErrorTitle: "የቀጥታ ዳሽቦርድ ዳታ መጫን አልተቻለም",
      kpiSaved: "የተቀመጡ ዝርዝሮች",
      kpiSavedHint: "በዝርዝርዎ ውስጥ ያስቀመጧቸው ንብረቶች እና ተሽከርካሪዎች",
      kpiSavedCta: "የተቀመጡትን ይመልከቱ",
      kpiRequests: "ጥያቄዎቼ",
      kpiRequestsHint: "የጉብኝት፣ የግዢ፣ የኪራይ እና አጠቃላይ ጥያቄዎች",
      kpiRequestsCta: "ጥያቄዎችን ያስተዳድሩ",
      kpiMeetings: "ቀጠሮዎች",
      kpiMeetingsHint: "የተያዙ ጉብኝቶች እና የአከፋፋይ ቀጠሮዎች",
      kpiMeetingsCta: "ቀጠሮዎችን ይመልከቱ",
      kpiUnread: "ያልተነበቡ ማሳወቂያዎች",
      kpiUnreadHint: "የሁኔታ ለውጦች እና የቀጠሮ ማረጋገጫዎች",
      kpiUnreadCta: "ሳጥኑን ክፈት",
      recentRequests: "የቅርብ ጊዜ ጥያቄዎች",
      viewAll: "ሁሉንም ይመልከቱ",
      noRequestsYet: "እስካሁን ምንም ጥያቄ አላስገቡም።",
      createFirstRequest: "የመጀመሪያ ጥያቄዎን ይፍጠሩ",
      typeLabel: "ዓይነት",
      preferredLabel: "ተመራጭ",
      upcomingMeetings: "መጪ ቀጠሮዎች",
      noMeetingsRightNow: "በአሁኑ ጊዜ የተያዘ ቀጠሮ የለም።",
      noMeetingsHint:
        "የጉብኝት ጥያቄ ይላኩ፤ Mengistu ቀጠሮ ያዘጋጅልዎታል።",
      atTime: "በ",
      latestNotifications: "የቅርብ ጊዜ ማሳወቂያዎች",
      openInbox: "ሳጥኑን ክፈት",
      allCaughtUp: "ሁሉንም አንብበዋል — አዲስ ማሳወቂያ የለም።",
      savedEyebrow: "የተቀመጡ ዝርዝሮች",
      savedHeading: "የተመረጡ ዝርዝሮችዎ።",
      savedSubtitle:
        "ያስቀመጧቸውን ንብረቶች እና ተሽከርካሪዎች ይገምግሙ፣ ሙሉ ዝርዝር ይክፈቱ ወይም በቀጥታ ለMengistu የጉብኝት ጥያቄ ይላኩ።",
      backToDashboard: "ወደ ዳሽቦርድ ተመለስ",
      exploreMoreListings: "ተጨማሪ ዝርዝሮችን አስስ",
      noSavedYet: "እስካሁን የተቀመጠ ዝርዝር የለም።",
      noSavedBody:
        "ዝርዝሮችን ይጎብኙ እና በምርጫ ዝርዝርዎ ውስጥ ማቆየት የሚፈልጉትን ማንኛውንም ንብረት ወይም ተሽከርካሪ ያስቀምጡ።",
      browseListings: "ዝርዝሮችን አስስ",
      detailsBtn: "ዝርዝር",
      requestBtn: "ጠይቅ",
      unsaveBtn: "አስወግድ",
      requestsEyebrow: "የደንበኛ ጥያቄዎች",
      requestsHeading: "የጉብኝት፣ የግዢ እና የኪራይ ጥያቄዎች።",
      requestsSubtitle:
        "ለተወሰነ ዝርዝር ጥያቄ ያስገቡ እና ሁኔታውን ይከታተሉ። የመጨረሻ የዋጋ ውይይት በቀጥታ ከMengistu ጋር ይካሄዳል — በመስመር ላይ ጨረታ የለም።",
      sendRequestEyebrow: "አዲስ ጥያቄ",
      sendRequestHeading: "ለMengistu ጥያቄ ይላኩ",
      listingFieldLabel: "ዝርዝር",
      selectListingPlaceholder: "— የታተመ ዝርዝር ይምረጡ —",
      viewShort: "ይመልከቱ",
      requestTypeLabel: "የጥያቄ ዓይነት",
      vehiclesSaleOnly: "ተሽከርካሪዎች ለሽያጭ ብቻ ናቸው",
      requestTypeOptions: {
        viewing: {
          label: "ጉብኝት",
          desc: "የንብረት ወይም የተሽከርካሪ ምርመራ ቀጠሮ ይያዙ",
        },
        purchase: {
          label: "ግዢ",
          desc: "ቀጥተኛ የመግዛት ፍላጎት ይግለጹ",
        },
        rent: {
          label: "ኪራይ",
          desc: "የሪል እስቴት ኪራይ ይጠይቁ",
        },
        enquiry: {
          label: "አጠቃላይ ጥያቄ",
          desc: "ስለዚህ ዝርዝር ጥያቄ ይጠይቁ",
        },
        wanted: {
          label: "የፍለጋ ጥያቄ",
          desc: "ልዩ የንብረት ወይም የተሽከርካሪ ፍለጋ ጥያቄ",
        },
      },
      contactMethods: {
        phone: "የስልክ ጥሪ",
        whatsapp: "WhatsApp",
        email: "ኢሜይል",
        telegram: "Telegram",
      },
      requestStatuses: {
        all: "ሁሉም",
        pending: "በመጠባበቅ ላይ",
        approved: "ጸድቋል",
        declined: "ተቀባይነት አላገኘም",
        completed: "ተጠናቅቋል",
      },
      preferredDateLabel: "የሚመረጥ ቀን",
      preferredTimeLabel: "የሚመረጥ ሰዓት",
      contactMethodLabel: "የሚመረጥ የመገናኛ ዘዴ",
      phoneLabel: "ስልክ / WhatsApp",
      areaNotesLabel: "አካባቢ / ማስታወሻ",
      optionalTag: "(አማራጭ)",
      areaPlaceholder: "ምሳሌ: ቦሌ፣ CMC",
      budgetLabel: "በጀት",
      budgetPlaceholder: "ምሳሌ: ጥሬ ገንዘብ / በወር",
      locationLabel: "ቦታ / አካባቢ",
      deadlineLabel: "የመጨረሻ ቀን",
      messageLabel: "መልዕክት",
      messagePlaceholder:
        "የሚመችዎትን ጊዜ፣ ጥያቄዎችዎን ወይም የጊዜ ሰሌዳዎን ለዚህ ዝርዝር ያጋሩ...",
      submittingRequest: "ጥያቄ በመላክ ላይ...",
      submitRequest: "ጥያቄ ላክ",
      myHistoryEyebrow: "ታሪኬ",
      submittedRequestsHeading: "የላኳቸው ጥያቄዎች",
      noRequestsFilter: "ምንም ጥያቄ አልተገኘም።",
      contactShort: "መገናኛ",
      sentLabel: "ተልኳል",
      listingShort: "ዝርዝር",
      viewDetails: "ዝርዝር ይመልከቱ",
      requestDetailsHeading: "የጥያቄ ዝርዝሮች",
      loadingDetails: "የጥያቄ ዝርዝሮችን በመጫን ላይ...",
      statusLabel: "ሁኔታ",
      flexibleLabel: "ተለዋዋጭ",
      openLinkedListing: "የተገናኘውን ዝርዝር ክፈት",
      loadingRequests: "ጥያቄዎችን በመጫን ላይ...",
      notificationsEyebrow: "ማሳወቂያዎች",
      notificationsHeading: "ዝማኔዎች እና ማንቂያዎች።",
      notificationsSubtitle:
        "Mengistu ጥያቄዎችዎን ሲያዘምን ወይም የጉብኝት ቀጠሮ ሲያዘጋጅ መረጃ ያግኙ።",
      unreadLabel: "ያልተነበቡ",
      marking: "በማስቀመጥ ላይ...",
      markAllRead: "ሁሉንም እንደተነበበ ምልክት አድርግ",
      allNotifications: "ሁሉም ማሳወቂያዎች",
      unreadOnly: "ያልተነበቡ ብቻ",
      noUnreadNotifications: "ያልተነበበ ማሳወቂያ የለም።",
      noNotificationsYet: "እስካሁን ምንም ማሳወቂያ የለም።",
      notificationsEmptyHint:
        "ስለ ጉብኝት ጥያቄዎችዎ እና የተያዙ ቀጠሮዎች መረጃ በራስ-ሰር እዚህ ይታያል።",
      markRead: "ተነቧል በል",
      saving: "በማስቀመጥ ላይ...",
      clearAll: "ሁሉንም አጽዳ",
      clearing: "በማጽዳት ላይ...",
      clearAllConfirmTitle: "ሁሉንም ማሳወቂያዎች ይጥፉ?",
      clearAllConfirmBody:
        "እርግጠኛ ነዎት? ይህ በመልዕክት ሳጥንዎ ውስጥ ያሉትን ሁሉንም ማሳወቂያዎች በቋሚነት ያጠፋል።",
      confirmClearAll: "አዎ፣ ሁሉንም አጽዳ",
      deleteNotificationLabel: "ማሳወቂያ ሰርዝ",
      deleting: "በመሰረዝ ላይ...",
      priorityLabels: { low: "ዝቅተኛ", medium: "መካከለኛ", high: "ከፍተኛ" },
      profileEyebrow: "የመለያ መገለጫ",
      profileSubtitle:
        "ለጉብኝት ጥያቄዎች፣ ቀጠሮዎች እና ከMengistu ጋር ቀጥታ ክትትል የሚያገለግል የተረጋገጠ የደንበኛ መታወቂያዎ።",
      accountRole: "የመለያ ሚና",
      requestsSent: "የተላኩ ጥያቄዎች",
      verifiedDetailsEyebrow: "የተረጋገጡ ዝርዝሮች",
      accountInfoHeading: "የመለያ መረጃ",
      fullNameLabel: "ሙሉ ስም",
      emailLabel: "የኢሜይል አድራሻ",
      memberSinceLabel: "አባል የሆኑበት ቀን",
      notProvidedReg: "በምዝገባ ወቅት አልተሰጠም",
      profileUpdatePrefix:
        "የተመዘገበውን ስልክዎን ወይም ኢሜይልዎን ማዘመን ይፈልጋሉ? ጥያቄ ሲያስገቡ የሚመርጡትን ቁጥር ያካትቱ ወይም Mengistuን በቀጥታ ያግኙ በ",
      contactPageLink: "የመገናኛ ገጽ",
      directProcessEyebrow: "ቀጥተኛ የአከፋፋይ ሂደት",
      directProcessHeading: "ግልጽ ግንኙነት፣ የመስመር ላይ ጨረታ የለም።",
      directProcessBody:
        "የመገናኛ መረጃዎ በግል ከMengistu ጋር ይጋራል፤ ይህም የተቀመጡ ዝርዝሮችዎን፣ የጉብኝት ጥያቄዎችን እና ቀጠሮዎችን ለመከታተል ይረዳል።",
      submitViewingOrPurchase: "የጉብኝት ወይም የግዢ ጥያቄ ያስገቡ",
      checkScheduledMeetings: "የተያዙ ቀጠሮዎችን ይመልከቱ",
    },
    admin: {
      overviewEyebrow: "የአስተዳዳሪ መቆጣጠሪያ ማዕከል",
      overviewHeading: "የMengistu አከፋፋይ ስራዎች።",
      signedInAsPrefix: "የገቡት እንደ",
      manageListingsBtn: "+ ዝርዝሮችን ያስተዳድሩ",
      contactSettingsBtn: "የመገናኛ ቅንብሮች",
      auditLogsBtn: "የኦዲት መዝገቦች",
      kpiTotalListings: "ጠቅላላ ዝርዝሮች",
      kpiPublishedOnPage: "የታተሙ",
      kpiAllStatuses: "ሁሉም ሁኔታዎች",
      kpiManageListings: "ዝርዝሮችን ያስተዳድሩ",
      kpiPendingRequests: "በመጠባበቅ ላይ ያሉ ጥያቄዎች",
      kpiTotalClientRequests: "ጠቅላላ የደንበኛ ጥያቄዎች",
      kpiAwaitingReview: "ግምገማ በመጠባበቅ ላይ",
      kpiReviewInbox: "ሳጥኑን ገምግም",
      kpiScheduledMeetings: "የተያዙ ቀጠሮዎች",
      kpiTotalAppointments: "ጠቅላላ ቀጠሮዎች",
      kpiUpcomingViewings: "መጪ ጉብኝቶች",
      kpiOpenMeetings: "ቀጠሮዎችን ክፈት",
      kpiUnreadAlerts: "ያልተነበቡ ማንቂያዎች",
      kpiAdminInbox: "የአስተዳዳሪ ማሳወቂያ ሳጥን",
      kpiViewAlerts: "ማንቂያዎችን ይመልከቱ",
      pendingRequestsHeading: "በመጠባበቅ ላይ ያሉ ጥያቄዎች",
      openInbox: "ሳጥኑን ክፈት",
      noPendingRequests: "በአሁኑ ጊዜ በመጠባበቅ ላይ ያለ የደንበኛ ጥያቄ የለም።",
      upcomingMeetingsHeading: "መጪ ቀጠሮዎች",
      scheduleLink: "ቀጠሮ ያዝ",
      noUpcomingMeetings: "መጪ የተያዘ ቀጠሮ የለም።",
      recentActivityHeading: "የቅርብ ጊዜ እንቅስቃሴ",
      allLogsLink: "ሁሉም መዝገቦች",
      noAuditYet: "እስካሁን የተመዘገበ የአስተዳዳሪ ኦዲት እንቅስቃሴ የለም።",
      byActor: "በ",
      listingsEyebrow: "የአስተዳዳሪ ዝርዝሮች አስተዳዳሪ",
      listingsHeading: "የዝርዝሮች እና ሚዲያ ቁጥጥር።",
      listingsSubtitle:
        "ዝርዝሮችን ይፍጠሩ፣ ያርትዑ፣ ያትሙ፣ ያስይዙ፣ ይሰብስቡ እና ፎቶዎችንና ቪዲዮዎችን ያስተዳድሩ። ተሽከርካሪዎች ለሽያጭ ብቻ ናቸው፤ ኪራይ ለሪል እስቴት ብቻ ነው።",
      createListingBtn: "+ ዝርዝር ፍጠር",
      editListingHeading: "ዝርዝር አርትዕ",
      createDraftHeading: "አዲስ ረቂቅ ዝርዝር ፍጠር",
      closeBtn: "ዝጋ",
      titleLabel: "ርዕስ",
      categoryLabel: "ምድብ",
      realEstate: "ሪል እስቴት",
      vehicle: "ተሽከርካሪ",
      listingTypeLabel: "የዝርዝር ዓይነት",
      sale: "ሽያጭ",
      rent: "ኪራይ",
      vehiclePolicyTitle: "የተሽከርካሪ ሽያጭ ብቻ ፖሊሲ:",
      vehiclePolicyBody:
        "ተሽከርካሪዎች ለሽያጭ ብቻ መዘርዘር ይችላሉ። ለተሽከርካሪ ዝርዝሮች የኪራይ ሁነታ ታግዷል።",
      priceLabel: "ዋጋ",
      currencyLabel: "ምንዛሬ",
      cityLabel: "ከተማ",
      regionLabel: "ክፍለ ከተማ / ክልል",
      addressLabel: "የመንገድ / ምልክት አድራሻ (አማራጭ)",
      descriptionLabel: "መግለጫ (ቢያንስ 10 ፊደላት)",
      realEstateDetails: "የሪል እስቴት ዝርዝሮች",
      propertyTypeLabel: "የንብረት ዓይነት",
      bedroomsLabel: "መኝታ ቤቶች",
      bathroomsLabel: "መታጠቢያ ቤቶች",
      areaLabel: "ስፋት (ካ.ሜ)",
      furnishedLabel: "የቤት ዕቃ ያለው",
      vehicleDetails: "የተሽከርካሪ ዝርዝሮች (ለሽያጭ ብቻ)",
      makeLabel: "አምራች",
      modelLabel: "ሞዴል",
      yearLabel: "ዓመት",
      mileageLabel: "የተጓዘው ርቀት (ኪ.ሜ)",
      markFeatured: "እንደ ተመራጭ ዝርዝር ምልክት አድርግ",
      saveChanges: "ለውጦችን አስቀምጥ",
      createDraftBtn: "ረቂቅ ዝርዝር ፍጠር",
      mediaManagerEyebrow: "የሚዲያ አስተዳዳሪ",
      closeMediaPanel: "የሚዲያ ፓነል ዝጋ",
      altTextLabel: "አማራጭ መግለጫ ጽሑፍ",
      altTextPlaceholder: "ምሳሌ: የፊት ውጫዊ ገጽታ",
      uploadMediaBtn: "+ ፎቶ / ቪዲዮ ጫን",
      workingBtn: "በመስራት ላይ...",
      loadingMedia: "ሚዲያ በመጫን ላይ...",
      noMediaYet: "ለዚህ ዝርዝር እስካሁን ምንም ሚዲያ አልተጫነም።",
      coverBadge: "ሽፋን",
      moveLeft: "← ግራ",
      moveRight: "ቀኝ →",
      setCover: "ሽፋን አድርግ",
      deleteBtn: "ሰርዝ",
      totalListingsLabel: "ጠቅላላ",
      noListingsFound: "ምንም ዝርዝር አልተገኘም።",
      featuredBadge: "ተመራጭ",
      perMonth: "/ በወር",
      mediaItemsLabel: "ሚዲያ",
      publicViewBtn: "የሕዝብ እይታ",
      editBtn: "አርትዕ",
      mediaBtn: "ሚዲያ",
      changeStatusLabel: "ሁኔታ ቀይር:",
      listingStatuses: {
        all: "ሁሉም",
        draft: "ረቂቅ",
        published: "የታተመ",
        reserved: "የተያዘ",
        sold: "የተሸጠ",
        rented: "የተከራየ",
        archived: "በማህደር የተቀመጠ",
      },
      pageOf: "ገጽ",
      requestsEyebrow: "የአስተዳዳሪ ጥያቄዎች ሳጥን",
      requestsHeading: "የደንበኛ የጉብኝት እና የግዢ ጥያቄዎች።",
      requestsSubtitle:
        "ጥያቄዎችን ያጽድቁ፣ ይከልክሉ ወይም ያጠናቅቁ። የሁኔታ ለውጦች በራስ-ሰር ለደንበኛው ያሳውቃሉ እና የኦዲት መዝገብ ይጽፋሉ።",
      showingPrefix: "በማሳየት ላይ",
      ofWord: "ከ",
      viewListingBtn: "ዝርዝር ይመልከቱ",
      openDetailsBtn: "ዝርዝር ክፈት",
      backToRequests: "ወደ ጥያቄዎች ተመለስ",
      requestDetailEyebrow: "የጥያቄ ዝርዝር",
      requestNotFoundTitle: "ጥያቄው አልተገኘም",
      requestNotFoundBody:
        "ይህ ጥያቄ አልተገኘም ወይም ከአሁን በኋላ አይገኝም።",
      requestMessageHeading: "የጥያቄ ዝርዝር እና መልዕክት",
      clientNameLabel: "የደንበኛ ስም",
      wantedSpecsLabel: "የሚፈልጉት",
      directChatHeading: "ከደንበኛ ጋር ቀጥታ ውይይት",
      directChatSubtitle:
        "እዚህ የተላኩ መልዕክቶች በደንበኛው የውይይት ሳጥን ውስጥ ይታያሉ እና ወዲያውኑ ያሳውቃሉ።",
      openFloatingChatBtn: "ተንሳፋፊ ውይይት ክፈት",
      noLinkedClientChat:
        "ይህ ጥያቄ ከተመዘገበ የደንበኛ መለያ ጋር ስላልተገናኘ የመተግበሪያ ውይይት አይገኝም። ከላይ ያለውን የተመራ መልስ፣ ስልክ ወይም ኢሜይል ይጠቀሙ።",
      directChatEmpty:
        "ከዚህ ደንበኛ ጋር እስካሁን ምንም የውይይት መልዕክት የለም። ለመጀመር ከታች መልዕክት ይላኩ።",
      scheduleMeetingBtn: "ቀጠሮ ያዝ",
      internalNotesLabel: "የውስጥ አስተዳዳሪ ማስታወሻ (አማራጭ)",
      internalNotesPlaceholder: "ሁኔታ ከመቀየርዎ በፊት የክትትል ማስታወሻ ያክሉ...",
      updatingBtn: "በማዘመን ላይ...",
      approveBtn: "አጽድቅ",
      declineBtn: "ከልክል",
      markCompletedBtn: "ተጠናቅቋል በል",
      adminNotePrefix: "የአስተዳዳሪ ማስታወሻ:",
      phonePrefix: "ስልክ:",
      emailPrefix: "ኢሜይል:",
      preferredPrefix: "ተመራጭ:",
      requestedDatePrefix: "የተጠየቀ ቀን:",
      meetingsLinkedRequest: "የተገናኘ ጥያቄ (የሚመከር)",
      meetingsLinkedRequestPlaceholder: "— አማራጭ: ከደንበኛ ጥያቄ ጋር ያገናኙ —",
      meetingsLinkedListing: "የተገናኘ ዝርዝር",
      meetingsLinkedListingPlaceholder:
        "— ዝርዝር ይምረጡ (ጥያቄ ካልተመረጠ የግድ ነው) —",
      meetingsClientName: "የደንበኛ ስም",
      meetingsClientNamePlaceholder: "ከጥያቄው በራስ-ሰር ይሞላል",
      meetingsClientPhone: "የደንበኛ ስልክ",
      meetingsTypeLabel: "የቀጠሮ ዓይነት",
      meetingsOptional: "(አማራጭ)",
      meetingsMapLink: "የካርታ አገናኝ (https://)",
      meetingsDealDeadline: "የስምምነት የመጨረሻ ቀን (አማራጭ)",
      meetingsNotePlaceholder: "የዝግጅት ዝርዝሮች ወይም መመሪያዎች...",
      loadingMeetings: "ቀጠሮዎችን በመጫን ላይ...",
      settingsEyebrow: "የአስተዳዳሪ የመገናኛ ቅንብሮች",
      settingsHeading: "የሕዝብ አከፋፋይ የመገናኛ ዝርዝሮች።",
      settingsSubtitlePrefix:
        "ለጎብኚዎች የሚታተሙትን የመገናኛ መስኮች በትክክል ይቆጣጠሩ በ",
      settingsSubtitleSuffix:
        "ያልተመረጡ መስኮች ከጎብኚዎች ይደበቃሉ።",
      reloadBtn: "ዳግም ጫን",
      publishedEditorHeading: "የታተሙ መስኮች አርታዒ",
      publishedEditorHint:
        'በሕዝብ የመገናኛ ገጽ ላይ ለማካተት በማንኛውም መስክ ላይ "የታተመ" ይቀያይሩ። የነቁ መስኮች ብቻ ይስተካከላሉ።',
      publishedLabel: "የታተመ",
      hiddenLabel: "የተደበቀ",
      savingSettings: "ቅንብሮችን በማስቀመጥ ላይ...",
      saveSettingsBtn: "የታተሙ የመገናኛ ቅንብሮችን አስቀምጥ",
      publicPreviewEyebrow: "የሕዝብ ቅድመ-እይታ",
      publicPreviewHeading: "ጎብኚዎች በ /about/contact ላይ የሚያዩት",
      publicPreviewHint:
        "እንደ የታተመ የተመረጡ እና ዋጋ ያላቸው መስኮች ብቻ ለሕዝብ ይታያሉ።",
      noPublishedPreview: "እስካሁን የታተመ የመገናኛ ዝርዝር አልተዋቀረም።",
      openPublicContactBtn: "የሕዝብ የመገናኛ ገጽ ክፈት",
      contactFieldLabels: {
        phone: "ስልክ ቁጥር",
        whatsapp: "WhatsApp",
        email: "የሕዝብ ኢሜይል",
        telegram: "Telegram",
        office_location: "የቢሮ አድራሻ",
        working_hours: "የስራ ሰዓታት",
        facebook: "የFacebook አገናኝ",
        instagram: "የInstagram አገናኝ",
        tiktok: "የTikTok አገናኝ",
        youtube: "የYouTube አገናኝ",
        short_note: "የሕዝብ የመገናኛ ማስታወሻ",
      },
      auditEyebrow: "ደህንነት እና ተገዢነት",
      auditHeading: "የአስተዳዳሪ ኦዲት መዝገቦች።",
      auditSubtitle:
        "በዝርዝሮች፣ ጥያቄዎች፣ ቀጠሮዎች እና የመገናኛ ቅንብሮች ላይ የተከናወኑ የአስተዳዳሪ እርምጃዎች ታሪክ። ሚስጥራዊ መስኮች እና ቶከኖች በፍጹም አይቀመጡም ወይም አይታዩም።",
      filterByAction: "በድርጊት አጣራ",
      allActions: "ሁሉም ድርጊቶች",
      filterByEntity: "በአካል አጣራ",
      allEntities: "ሁሉም አካላት",
      logEntriesLabel: "የመዝገብ ግቤቶች",
      clearBtn: "አጽዳ",
      noAuditMatch: "ከማጣሪያዎ ጋር የሚዛመድ የኦዲት መዝገብ የለም።",
      actorLabel: "ፈጻሚ:",
      systemLabel: "ሲስተም",
      alertsEyebrow: "የአስተዳዳሪ ማንቂያዎች",
      alertsHeading: "የአስተዳዳሪ ማሳወቂያዎች።",
      alertsSubtitle:
        "በመድረኩ ላይ የተቀሰቀሱ አዳዲስ የደንበኛ ጥያቄዎች እና የቀጠሮ ለውጦች እዚህ ይታያሉ።",
      allAlerts: "ሁሉም ማንቂያዎች",
      noUnreadAlerts: "ያልተነበበ የአስተዳዳሪ ማንቂያ የለም።",
      noAlertsYet: "እስካሁን ምንም የአስተዳዳሪ ማንቂያ የለም።",
      backToDashboard: "ወደ ዳሽቦርድ ተመለስ",
      clientsEyebrow: "የደንበኞች ማውጫ",
      clientsHeading: "የተመዘገቡ ደንበኞች።",
      clientsSubtitle:
        "በMengistu መድረክ ላይ የደንበኞችን የመገናኛ ዝርዝሮች፣ የመለያ ሁኔታ እና የተቀላቀሉበትን ቀን ይመልከቱ።",
      clientsSearchLabel: "ደንበኞችን ይፈልጉ",
      clientsSearchPlaceholder: "በስም፣ ኢሜይል ወይም ስልክ ይፈልጉ...",
      clientsStatusLabel: "ሁኔታ",
      clientsAllStatuses: "ሁሉም ሁኔታዎች",
      clientsStatusActive: "ንቁ",
      clientsStatusInactive: "ያልነቃ",
      clientsTotalLabel: "ደንበኞች",
      clientsColName: "ስም",
      clientsColEmail: "ኢሜይል",
      clientsColPhone: "ስልክ",
      clientsColStatus: "ሁኔታ",
      clientsColJoined: "የተቀላቀሉበት ቀን",
      clientsEmptyTitle: "እስካሁን ምንም ደንበኞች የሉም",
      clientsEmptyBody:
        "የተመዘገቡ ደንበኞች እና የጉብኝት ወይም የግዢ ጥያቄ የላኩ ደንበኞች እዚህ ይታያሉ።",
      clientsNoMatchTitle: "ከፍለጋዎ ጋር የሚዛመድ ደንበኛ የለም።",
      clientDetailsHeading: "የደንበኛ ዝርዝሮች",
      backToClients: "ወደ ደንበኞች ተመለስ",
      accountDetailsHeading: "የመለያ ዝርዝሮች",
      historyHeading: "ታሪክ",
      savedListingsHeading: "የተቀመጡ ዝርዝሮች",
      requestsHeadingShort: "ጥያቄዎች",
      meetingsHeadingShort: "ቀጠሮዎች",
      notificationsHeadingShort: "ማሳወቂያዎች",
      clientRoleLabel: "ሚና",
      clientRoleValue: "ደንበኛ",
      clientNotFoundTitle: "ደንበኛ አልተገኘም",
      clientNotFoundBody: "የተጠየቀው የደንበኛ መዝገብ በማውጫው ውስጥ አልተገኘም።",
      noSavedListingsForClient: "ለዚህ ደንበኛ የተቀመጡ ዝርዝሮች የሉም።",
      noRequestsForClient: "ይህ ደንበኛ እስካሁን ምንም ጥያቄ አልላከም።",
      noMeetingsForClient: "ለዚህ ደንበኛ የተያዘ ቀጠሮ የለም።",
      noNotificationsForClient: "ለዚህ ደንበኛ ምንም ማሳወቂያ የለም።",
      unreadBadge: "ያልተነበበ",
      readBadge: "ተነቧል",
      viewClientDetailsLabel: "የደንበኛ ዝርዝር ይመልከቱ",
      chatClientBtn: "መልዕክት",
      loadMoreAlertsBtn: "የቀድሞ ማንቂያዎችን አሳይ",
      lastBusinessEyebrow: "የመጨረሻ ንግድ",
      lastBusinessHeading: "ከዚህ ደንበኛ ጋር የነበረ የመጨረሻ ንግድ",
      noBusinessYetTitle: "እስካሁን ምንም ንግድ የለም",
      noBusinessYetBody:
        "ለዚህ ደንበኛ እስካሁን ምንም ጥያቄ፣ ቀጠሮ ወይም የተቀመጠ ዝርዝር አልተመዘገበም።",
      lastBusinessDateLabel: "ቀን",
      lastBusinessPlaceLabel: "ቦታ",
      lastBusinessTypeLabel: "ዓይነት",
      lastBusinessListingLabel: "ዝርዝር",
      lastBusinessStatusLabel: "ሁኔታ",
      lastBusinessAmountLabel: "መጠን",
      lastBusinessDetailsLabel: "ዝርዝር",
      lastBusinessViewDetails: "ዝርዝር ይመልከቱ",
      lastBusinessHideDetails: "ዝርዝር ደብቅ",
      lastBusinessOpenListing: "ዝርዝር ክፈት",
      lastBusinessDealDeadline: "የስምምነት የመጨረሻ ቀን",
      lastBusinessAdminNote: "የአስተዳዳሪ ማስታወሻ",
      lastBusinessPreferredTime: "የተመረጠ ጊዜ",
      lastBusinessScheduledFor: "የተያዘበት ጊዜ",
      lastBusinessSavedStatus: "ተቀምጧል",
      lastBusinessTypes: {
        propertySale: "የንብረት ሽያጭ",
        propertyRent: "የንብረት ኪራይ",
        vehicleSale: "የተሽከርካሪ ሽያጭ",
        vehicleRent: "የተሽከርካሪ ኪራይ",
        meeting: "ቀጠሮ / ምርመራ",
        request: "የደንበኛ ጥያቄ",
        savedListing: "የተቀመጠ ዝርዝር",
      },
    },
    pwa: {
      installApp: "አፕሊኬሽኑን ጫን",
      iosModalTitle: "Mengistu በiPhone / iPad ላይ ይጫኑ",
      iosModalSubtitle:
        "Mengistu Dealer በፍጥነት እና በሙሉ ስክሪን ለመክፈት ወደ መነሻ ስክሪንዎ ያክሉ:",
      iosStep1: "ይህን ድረ-ገጽ በSafari ይክፈቱ።",
      iosStep2: "በSafari መሳሪያ አሞሌ ላይ ያለውን የShare (አጋራ) አዝራር ይንኩ።",
      iosStep3: 'ወደ ታች ይውረዱና "Add to Home Screen" የሚለውን ይንኩ።',
      androidModalTitle: "Mengistu በAndroid ላይ ይጫኑ",
      androidModalSubtitle:
        "Mengistu Dealer ወደ መነሻ ስክሪንዎ ለማከል የብራውዘር ምናሌውን ይጠቀሙ:",
      androidStep1: "ይህን ድረ-ገጽ በAndroid ስልክዎ ላይ በChrome ይክፈቱ።",
      androidStep2: "ከላይ በቀኝ በኩል ያለውን የብራውዘር ምናሌ (ሶስት ነጥቦች ⋮) ይንኩ።",
      androidStep3:
        '"Install app" ወይም "Add to Home screen" የሚለውን ይንኩና ያረጋግጡ።',
      desktopModalTitle: "Mengistu Dealer ጫን",
      desktopModalSubtitle:
        "Mengistu Dealer እንደ ራሱን የቻለ አፕሊኬሽን ከብራውዘርዎ ይጫኑ:",
      desktopStep1:
        "በChrome ወይም Edge ላይ ከላይ በቀኝ ያለውን የብራውዘር ምናሌ (ሶስት ነጥቦች ⋮) ይክፈቱ።",
      desktopStep2:
        '"Install Mengistu Dealer"፣ "Apps > Install" ወይም "Add to Home screen" የሚለውን ይምረጡ።',
      desktopStep3: "Mengistu Dealer በራሱ መስኮት ለመክፈት Install የሚለውን ይጫኑ።",
      close: "ዝጋ",
    },
    adminReply: {
      replyButton: "ለደንበኛው መልስ ስጥ",
      modalEyebrow: "የተመራ የደንበኛ መልስ",
      modalTitlePrefix: "መልስ ለ",
      stepLabel: "ደረጃ",
      step1Short: "ውሳኔ",
      step2Short: "ምክንያት",
      step3Short: "ቋንቋ",
      step4Short: "መልእክት",
      step5Short: "ቅድመ-እይታ",
      step1Question: "ለዚህ ደንበኛ ውሳኔዎ ምንድነው?",
      approveChoice: "አጽድቅ",
      approveChoiceHint: "መገኘቱን ያረጋግጡ ወይም ከደንበኛው ጋር ይቀጥሉ።",
      rejectChoice: "አትቀበል",
      rejectChoiceHint: "ውድቅ ያድርጉ ወይም ሌላ ቀን/አማራጭ ይጠይቁ።",
      step2Question: "ምክንያት ይምረጡ (በአንድ መንካት — መጻፍ አያስፈልግም):",
      optionalNoteLabel: "አማራጭ አጭር ማስታወሻ",
      optionalNotePlaceholder: "ከፈለጉ አጭር ማስታወሻ ያክሉ (አማራጭ)...",
      step3Question: "ኢሜይሉ በየትኛው ቋንቋ ይላክ?",
      step3Hint: "ኢሜይሉም ሆነ የደንበኛው የአፕሊኬሽን ማሳወቂያ ይህን ቋንቋ ይጠቀማሉ።",
      step4Question: "መልእክቱ እንዴት ይዘጋጅ?",
      autoMessageTitle: "ራስ-ሰር መልእክቱን ተጠቀም",
      autoMessageDesc: "የሚመከር — ከምርጫዎችዎ በተመረጠው ቋንቋ በራስ-ሰር ይዘጋጃል።",
      customMessageTitle: "የራሴን መልእክት እጽፋለሁ",
      customMessageDesc: "በራስዎ ቃላት መልስ ይጻፉ። የደንበኛው ስም፣ ዝርዝር እና ውሳኔ በራስ-ሰር ይካተታሉ።",
      customMessageLabel: "መልእክትዎ",
      customMessagePlaceholder: "ለደንበኛው የሚላከውን መልእክት እዚህ ይጻፉ...",
      customMessageHint: "የደንበኛው ስም ሰላምታ፣ የዝርዝሩ ስም እና የውሳኔው መስመር በጽሁፍዎ ዙሪያ በራስ-ሰር ይጨመራሉ።",
      customMessageRequired: "እባክዎ አጭር መልእክት ይጻፉ ወይም ራስ-ሰር መልእክቱን ይምረጡ።",
      step5Heading: "ከመላክዎ በፊት ቅድመ-እይታ",
      previewToLabel: "ለ",
      previewNoEmail: "የተመዘገበ ኢሜይል የለም (ማሳወቂያ ብቻ)",
      previewLanguageLabel: "የኢሜይል ቋንቋ",
      previewSubjectLabel: "ርዕስ",
      previewBodyLabel: "መልእክት",
      backBtn: "ተመለስ",
      nextBtn: "ቀጣይ",
      sendBtn: "ላክ",
      sendingBtn: "በመላክ ላይ...",
      doneBtn: "ተጠናቋል",
      cancelBtn: "ሰርዝ",
      sentLiveTitle: "ኢሜይሉ ለደንበኛው ተልኳል",
      sentLiveBody: "የመልስ ኢሜይሉ ወደ ተመዘገበው የደንበኛው ኢሜይል አድራሻ ደርሷል።",
      previewModeTitle: "የኢሜይል ቅድመ-እይታ — ኢሜይል ሳይላክ ተቀምጧል",
      previewModeBody: "ቅድመ-እይታው ተቀምጧል። የኢሜይል መላክ አሁን በቅድመ-እይታ ሁነታ ላይ ስለሆነ ቀጥታ ኢሜይል አልተላከም።",
      notifCreatedNote: "ለደንበኛው በተመሳሳይ ቋንቋ የአፕሊኬሽን ማሳወቂያ ተፈጥሯል።",
      statusUpdatedNote: "ሁኔታው ከውሳኔዎ ጋር እንዲዛመድ ተዘምኗል።",
      repliedBadge: "መልስ ተልኳል",
      previewRecordedBadge: "የኢሜይል ቅድመ-እይታ ተቀምጧል",
    },
    adminWorkday: {
      pageEyebrow: "የስራ ቀን",
      pageTitle: "የዛሬ ስራ — Mengistu.",
      todayWorkTitle: "የዛሬ ስራ",
      todayWorkSubtitle: "ቀጠሮዎች፣ ጉብኝቶች፣ ፍተሻዎች እና የመጨረሻ ቀኖች በቀን መቁጠሪያዎ ላይ።",
      rangeToday: "ዛሬ",
      rangeWeek: "በዚህ ሳምንት",
      rangeMonth: "በዚህ ወር",
      emptyToday: "ለዛሬ የተያዘ ስራ የለም።",
      emptyWeek: "ለዚህ ሳምንት የተያዘ ስራ የለም።",
      emptyMonth: "ለዚህ ወር የተያዘ ስራ የለም።",
      jobTypeMeeting: "ቀጠሮ",
      jobTypeViewing: "ጉብኝት",
      jobTypeInspection: "ፍተሻ",
      jobTypeDeadline: "የመጨረሻ ቀን",
      allDayLabel: "ቀነ ገደብ",
      openSchedule: "ቀጠሮዎችን ክፈት",
      wantedTitle: "ስንት ሰዎች ፈለጉኝ",
      wantedSubtitle: "አዳዲስ የደንበኛ ጥያቄዎች ቀድመው ይታያሉ — አስቸኳይ ጉዳዮች በቀይ ተለይተዋል።",
      peopleWaitingSingle: "ሰው መልስዎን እየጠበቀ ነው",
      peopleWaitingPlural: "ሰዎች መልስዎን እየጠበቁ ነው",
      noNewRequests: "በአሁኑ ጊዜ አዲስ የደንበኛ ጥያቄ የለም።",
      badgeNew: "አዲስ",
      badgeUrgent: "አስቸኳይ",
      urgentWaitingOverDay: "ከ1 ቀን በላይ ጠብቋል",
      urgentMeetingToday: "የዛሬ ቀጠሮ",
      urgentDeadlineSoon: "ቀነ ገደብ ቀርቧል",
      openRequests: "ጥያቄዎችን ክፈት",
      notesTitle: "ማስታወሻዎች",
      notesSubtitle: "ለዛሬ ለራስዎ የሚጽፏቸው አጫጭር ማስታወሻዎች።",
      notePlaceholder: "ለዛሬ ለራስዎ አጭር ማስታወሻ ይጻፉ...",
      saveNoteBtn: "ማስታወሻ አስቀምጥ",
      savingNoteBtn: "በማስቀመጥ ላይ...",
      deleteNoteBtn: "ሰርዝ",
      noNotesYet: "ገና ማስታወሻ የለም። ከላይ አጭር ማስታወሻ ይጻፉ።",
      noteSavedLocalHint: "በDemo Preview ውስጥ ተቀምጧል።",
      noteSavedDbHint: "በመለያዎ ውስጥ በደህንነት ተቀምጧል።",
      noteErrorSave: "ማስታወሻውን ማስቀመጥ አልተቻለም።",
      noteErrorDelete: "ማስታወሻውን መሰረዝ አልተቻለም።",
      placeLabel: "ቦታ",
      listingLabel: "ዝርዝር",
    },
    adminStats: {
      pageEyebrow: "ትንታኔ",
      pageTitle: "የስራ ስታቲስቲክስ.",
      pageSubtitle: "የዝርዝሮች፣ ንቁ ደንበኞች፣ የሳምንቱ ጥያቄዎች እና ቀጠሮዎች አጠቃላይ እይታ።",
      demoNote: "በAdmin Demo Preview ሁነታ የናሙና መረጃ እየታየ ነው።",
      kpiTotalListings: "ጠቅላላ ዝርዝሮች",
      kpiPublishedSuffix: "የታተሙ",
      kpiActiveClients: "ንቁ ደንበኞች",
      kpiTotalClientsSuffix: "ጠቅላላ ደንበኞች",
      kpiRequestsWeek: "የዚህ ሳምንት አዳዲስ ጥያቄዎች",
      kpiPendingSuffix: "በመጠባበቅ ላይ",
      kpiMeetingsWeek: "የዚህ ሳምንት ቀጠሮዎች",
      kpiScheduledSuffix: "የተያዙ",
      chartRequestsTitle: "የጥያቄዎች ሁኔታ ክፍፍል",
      chartRequestsSubtitle: "የጸደቁ፣ በመጠባበቅ ላይ ያሉ፣ የተጠናቀቁ እና ያልጸደቁ ጥያቄዎች።",
      chartListingsTitle: "የዝርዝሮች ክፍፍል",
      chartListingsSubtitle: "በምድብ እና በህትመት ሁኔታ የተከፋፈሉ ዝርዝሮች።",
      chartTrendTitle: "የሳምንታዊ እንቅስቃሴ አዝማሚያ",
      chartTrendSubtitle: "ባለፉት 4 ሳምንታት የነበሩ ጥያቄዎች እና ቀጠሮዎች።",
      seriesRequests: "ጥያቄዎች",
      seriesMeetings: "ቀጠሮዎች",
      categoryRealEstate: "ሪል እስቴት",
      categoryVehicles: "ተሽከርካሪዎች",
      statusApproved: "ጸድቋል",
      statusPending: "በመጠባበቅ ላይ",
      statusCompleted: "ተጠናቋል",
      statusDeclined: "አልጸደቀም",
      statusPublished: "የታተመ",
      statusDraft: "ረቂቅ",
      statusReserved: "የተያዘ",
      statusClosed: "የተሸጠ / የተከራየ",
      totalLabel: "ጠቅላላ",
      noDataYet: "ገና የተመዘገበ መረጃ የለም።",
      backToWorkday: "ወደ ዋናው ገጽ ተመለስ",
    },
    messages: {
      selectListingRequired: "እባክዎ ለጥያቄዎ ዝርዝር ይምረጡ።",
      vehiclesSaleOnlyError:
        "በMengistu ላይ ተሽከርካሪዎች ለሽያጭ ብቻ ናቸው። እባክዎ ጉብኝት፣ ግዢ ወይም አጠቃላይ ጥያቄ ይምረጡ።",
      messageTooShort: "እባክዎ አጭር መልዕክት ይጻፉ (ቢያንስ 5 ፊደላት)።",
      messageTooLong: "እባክዎ መልዕክትዎን ከ2,000 ፊደላት በታች ያድርጉ።",
      pastDateNotAllowed: "እባክዎ ዛሬን ወይም ወደፊት ያለ ቀን ይምረጡ።",
      requestSavedDemo:
        "ጥያቄው በቅድመ-እይታ ሁነታ ተቀምጧል። እውነተኛ ጥያቄ ለመላክ በቀጥታ መለያ ይግቡ።",
      requestSentSuccess:
        "ጥያቄዎ ለMengistu ተልኳል። ሲታይ ማሳወቂያ ይደርስዎታል።",
      requestNotFoundDemo: "ይህ ጥያቄ ሊገኝ አልቻለም።",
      invalidMeetingLocation: "እባክዎ ትክክለኛ የቀጠሮ ቦታ ያስገቡ።",
      meetingRescheduledDemo: "ቀጠሮው በቅድመ-እይታ ሁነታ ተላልፏል።",
      meetingRescheduledSuccess: "ቀጠሮዎ ተላልፏል።",
      meetingCancelledDemo: "ቀጠሮው በቅድመ-እይታ ሁነታ ተሰርዟል።",
      meetingCancelledSuccess: "ቀጠሮዎ ተሰርዟል።",
      listingTitleRange: "ርዕሱ ከ3 እስከ 150 ፊደላት መሆን አለበት።",
      listingDescTooShort: "መግለጫው ቢያንስ 10 ፊደላት መሆን አለበት።",
      listingPriceInvalid: "እባክዎ ትክክለኛ ዋጋ ያስገቡ።",
      listingCityRequired: "እባክዎ ከተማ ያስገቡ።",
      listingVehiclesSaleOnly:
        "ተሽከርካሪዎች ለሽያጭ ብቻ ሊዘረዘሩ ይችላሉ። ኪራይ ለሪል እስቴት ብቻ ነው።",
      listingPropertyTypeRequired: "እባክዎ የንብረት ዓይነት ያስገቡ።",
      listingVehicleMakeModelRequired: "እባክዎ የተሽከርካሪውን ዓይነት እና ሞዴል ያስገቡ።",
      listingUpdatedDemo: "ዝርዝሩ በቅድመ-እይታ ሁነታ ተዘምኗል።",
      listingCreatedDemo: "ረቂቅ ዝርዝር በቅድመ-እይታ ሁነታ ተቀምጧል።",
      listingUpdatedSuccess: "ዝርዝሩ ተዘምኗል።",
      listingCreatedSuccess: "ዝርዝሩ እንደ ረቂቅ ተቀምጧል። ሲዘጋጁ ያትሙት።",
      unsupportedFileType:
        "እባክዎ JPEG፣ PNG ወይም WebP ፎቶ፣ ወይም MP4፣ WebM ወይም MOV ቪዲዮ ይምረጡ።",
      mediaUploadPreviewOnly:
        "ፎቶ ወይም ቪዲዮ መጫን ቀጥታ መለያ ይፈልጋል እና በቅድመ-እይታ ሁነታ አይገኝም።",
      mediaUploadedSuccess: "ፎቶው ወይም ቪዲዮው ተጭኗል።",
      coverUpdatedDemo: "የሽፋን ፎቶው በቅድመ-እይታ ሁነታ ተዘምኗል።",
      coverUpdatedSuccess: "የሽፋን ፎቶው ተዘምኗል።",
      mediaOrderSaved: "የፎቶ ቅደም ተከተል ተቀምጧል።",
      mediaRemovedDemo: "ፎቶው ወይም ቪዲዮው በቅድመ-እይታ ሁነታ ተወግዷል።",
      mediaDeletedSuccess: "ፎቶው ወይም ቪዲዮው ተወግዷል።",
      meetingSelectRequestOrListing: "እባክዎ መጀመሪያ የደንበኛ ጥያቄ ወይም ዝርዝር ይምረጡ።",
      meetingLocationRequired: "በአካል ለሚደረግ ቀጠሮ ቦታ ማስገባት ያስፈልጋል።",
      meetingMapLinkInvalid: "የካርታ አገናኝ በhttp:// ወይም https:// መጀመር አለበት።",
      meetingDeadlinePast: "የስምምነት የመጨረሻ ቀን ያለፈ ሊሆን አይችልም።",
      meetingScheduledDemo: "ቀጠሮው በቅድመ-እይታ ሁነታ ተይዟል።",
      meetingScheduledSuccess: "ቀጠሮው ተይዞ ለደንበኛው ማሳወቂያ ተልኳል።",
      meetingRescheduledAdmin: "ቀጠሮው ተላልፎ ለደንበኛው ማሳወቂያ ተልኳል።",
      listingStatusUpdatedDemo: "የዝርዝሩ ሁኔታ በቅድመ-እይታ ሁነታ ተዘምኗል።",
      listingStatusUpdatedSuccess: "የዝርዝሩ ሁኔታ ተዘምኗል።",
      imageTooLarge: "ይህ ፎቶ በጣም ትልቅ ነው። እባክዎ እስከ 5 MB የሚሆን ፎቶ ይምረጡ።",
      videoTooLarge: "ይህ ቪዲዮ በጣም ትልቅ ነው። እባክዎ እስከ 50 MB የሚሆን ቪዲዮ ይምረጡ።",
      maxImagesReached: "ለአንድ ዝርዝር እስከ 20 ፎቶዎች መጫን ይችላሉ።",
      maxVideosReached: "ለአንድ ዝርዝር እስከ 5 ቪዲዮዎች መጫን ይችላሉ።",
      requestStatusDemo: "የጥያቄው ሁኔታ በቅድመ-እይታ ሁነታ ተዘምኗል።",
      requestStatusSuccess: "ጥያቄው ተዘምኖ ለደንበኛው ማሳወቂያ ተልኳል።",
      meetingStatusDemo: "የቀጠሮው ሁኔታ በቅድመ-እይታ ሁነታ ተዘምኗል።",
      meetingStatusSuccess: "ቀጠሮው ተዘምኖ ለደንበኛው ማሳወቂያ ተልኳል።",
      settingsUpdatedDemo: "የመገኛ መረጃ በቅድመ-እይታ ሁነታ ተዘምኗል።",
      settingsUpdatedSuccess: "የመገኛ መረጃ ተቀምጦ በመገኛ ገጹ ላይ ታትሟል።",
      demoClientFallback: "የሙከራ ደንበኛ",
    },
    wanted: {
      ctaHeading: "የሚፈልጉትን አላገኙም?",
      ctaSubtitle:
        "የሚፈልጉትን ቤት፣ አፓርታማ፣ መሬት ወይም መኪና ለMengistu ይንገሩ። ተመሳሳይ ዝርዝር ሲወጣ ማሳወቂያ ይደርስዎታል።",
      openFormBtn: "የሚፈልጉትን አላገኙም?",
      signInTitle: "ጥያቄዎን ለመላክ ይግቡ",
      signInBody:
        "Mengistu እርስዎን እንዲያገኝዎት እና ተመሳሳይ ንብረት ሲዘረዘር ማሳወቂያ እንዲልክልዎ እባክዎ ይግቡ ወይም መለያ ይፍጠሩ።",
      signInBtn: "ይግቡ",
      createAccountBtn: "መለያ ይፍጠሩ",
      modalEyebrow: "ልዩ የንብረት እና የተሽከርካሪ ጥያቄ",
      modalTitle: "የሚፈልጉትን አላገኙም?",
      closeBtn: "ዝጋ",
      stepWord: "ደረጃ",
      ofWord: "ከ",
      reviewBadge: "ክለሳ እና መላክ",
      backBtn: "ተመለስ",
      nextBtn: "ቀጣይ",
      reviewBtn: "ክለሳ",
      otherOption: "ሌላ",
      otherInputPlaceholder: "መልስዎን እዚህ ይጻፉ...",
      typeLabel: "ዓይነት",
      types: {
        house: "ቤት",
        apartment: "አፓርታማ",
        land: "መሬት",
        car: "መኪና",
        other: "ሌላ",
      },
      listingTypeLabel: "ሽያጭ ወይም ኪራይ",
      saleLabel: "ለሽያጭ",
      buySaleLabel: "ግዢ / ሽያጭ",
      rentLabel: "ኪራይ",
      placeLabel: "ቦታ",
      placePlaceholder: "የሚፈልጉትን ከተማ ወይም አካባቢ ይጻፉ...",
      places: {
        addisAbaba: "አዲስ አበባ",
        harar: "ሀረር",
        direDawa: "ድሬዳዋ",
        adama: "አዳማ",
        hawassa: "ሀዋሳ",
        otherPlace: "ሌላ ቦታ",
      },
      budgetLabel: "በጀት (ETB)",
      budgetPlaceholder: "ምሳሌ: 15000000",
      budgetRanges: {
        saleUnder5M: "ከETB 5,000,000 በታች",
        sale5to15M: "ETB 5,000,000 – 15,000,000",
        sale15to30M: "ETB 15,000,000 – 30,000,000",
        saleOver30M: "ከETB 30,000,000 በላይ",
        rentUnder25K: "በወር ከETB 25,000 በታች",
        rent25to60K: "በወር ETB 25,000 – 60,000",
        rent60to120K: "በወር ETB 60,000 – 120,000",
        rentOver120K: "በወር ከETB 120,000 በላይ",
      },
      bedroomsLabel: "መኝታ ቤቶች / ዝርዝሮች",
      bedroomsPlaceholder: "ዝርዝሩን እዚህ ይጻፉ...",
      bedroomOptions: {
        one: "1",
        two: "2",
        three: "3",
        four: "4",
        fivePlus: "5+ መኝታ ቤቶች",
        notImportant: "አስፈላጊ አይደለም",
        other: "ሌላ",
      },
      step1Question: "ምን ዓይነት ነገር እየፈለጉ ነው?",
      step2Question: "ሽያጭ ወይም ኪራይ?",
      step3Question: "የት አካባቢ?",
      step4Question: "በጀትዎ ስንት ነው (ETB)?",
      step4CustomAmountLabel: "ወይም የሚፈልጉትን መጠን በETB ይጻፉ",
      step4CustomAmountPlaceholder: "ምሳሌ: 12500000",
      step5Question: "መኝታ ቤቶች / ዝርዝሮች?",
      step5NotImportantHint:
        'የመኝታ ቤት ቁጥር ካላስፈለገ «አስፈላጊ አይደለም» የሚለውን ይንኩ።',
      step6Question: "እስከ መቼ ይፈልጉታል?",
      step6DateLabel: "ቀን ይምረጡ",
      step6ClearDateBtn: "ቀኑን አጽዳ",
      step6QuickLabel: "ወይም ፈጣን አማራጭ ይምረጡ",
      deadlineOptions: {
        asap: "በተቻለ ፍጥነት",
        oneMonth: "በ1 ወር ውስጥ",
        threeMonths: "በ3 ወራት ውስጥ",
        noRush: "ችግር የለም / የጊዜ ገደብ የለውም",
        other: "ሌላ",
      },
      step7Question: "ለMengistu ተጨማሪ መልዕክት አለዎት?",
      step7OptionalHint:
        "አማራጭ — ባዶ ትተው በቀጥታ ወደ ክለሳ መሄድ ይችላሉ።",
      messageLabel: "አጭር መልዕክት",
      messagePlaceholder:
        "የሚመርጡትን ሰፈር፣ ሁኔታ ወይም ሌላ መረጃ ይጻፉ (አማራጭ)...",
      reviewHeading: "ምርጫዎችዎን ይከልሱ",
      reviewSubtitle:
        "ወደ Mengistu ከመላክዎ በፊት ከታች ያሉትን መረጃዎች ያረጋግጡ።",
      reviewNone: "የለም / ታልፏል",
      reviewLabels: {
        type: "ዓይነት",
        purpose: "ሽያጭ ወይም ኪራይ",
        place: "ቦታ",
        budget: "በጀት",
        details: "መኝታ ቤቶች / ዝርዝሮች",
        deadline: "የሚፈለግበት ጊዜ",
        message: "አጭር መልዕክት",
      },
      submitBtn: "ላክ",
      submittingBtn: "በመላክ ላይ...",
      cancelBtn: "ሰርዝ",
      sendAnotherBtn: "ሌላ ጥያቄ ላክ",
      validationSelectOption: "ለመቀጠል እባክዎ አንድ አማራጭ ይምረጡ።",
      validationOtherRequired: "ለመቀጠል እባክዎ መልስዎን ይጻፉ።",
      validationBudgetInvalid: "እባክዎ ትክክለኛ የበጀት መጠን በETB ያስገቡ።",
      validationDeadlineRequired:
        "እባክዎ ቀን ይምረጡ፣ አማራጭ ይምረጡ ወይም የራስዎን ጊዜ ይጻፉ።",
      validationDeadlineDateInvalid: "እባክዎ ትክክለኛ ቀን ይምረጡ።",
      validationPlaceTooLong: "የቦታ ስም ከ120 ፊደላት መብለጥ የለበትም።",
      validationMessageTooLong: "መልዕክቱ ከ2000 ፊደላት መብለጥ የለበትም።",
      confirmationMessage:
        "እናመሰግናለን። ማንግስቱ ይህንን አይቶ ያገኝዎታል። ይህ ንብረት ወደፊት ከተዘረዘረ ማሳወቂያ እንልክልዎታለን።",
      adminSectionEyebrow: "የደንበኞች ፍላጎት",
      adminSectionTitle: "ደንበኞች የሚፈልጉት",
      adminSectionSubtitle:
        "ደንበኞች የሚፈልጉትን ንብረት ወይም መኪና ሳያገኙ ሲቀሩ የላኳቸው ጥያቄዎች።",
      adminEmpty: "እስካሁን ምንም የፍላጎት ጥያቄ አልተላከም።",
      adminCountSingle: "የፍላጎት ጥያቄ",
      adminCountPlural: "የፍላጎት ጥያቄዎች",
      adminColType: "ዓይነት",
      adminColPurpose: "ሽያጭ / ኪራይ",
      adminColPlace: "ቦታ",
      adminColBudget: "በጀት",
      adminColBedrooms: "መኝታ ቤቶች / ዝርዝሮች",
      adminColDeadline: "የጊዜ ገደብ",
      adminColMessage: "መልዕክት",
      adminColUser: "ተጠቃሚ",
      adminColDate: "ቀን",
      adminAnyBudget: "አልተገለጸም",
      adminNoPlace: "ማንኛውም ቦታ",
      adminNoDeadline: "አልተገለጸም",
      adminStatusOpen: "ክፍት",
      adminStatusMatched: "ተዛምዷል",
      adminStatusClosed: "ተዘግቷል",
    },
    chat: {
      fabLabel: "ከMengistu ጋር ይነጋገሩ",
      panelTitle: "የእርዳታ እና የመገኛ ውይይት",
      panelSubtitle: "በማንኛውም ጊዜ ለMengistu ጥያቄ ይላኩ",
      closeBtn: "ዝጋ",
      signInPromptTitle: "ከMengistu ጋር ለመነጋገር ይግቡ",
      signInPromptBody:
        "Mengistu እዚህ መልስ እንዲሰጥዎት እባክዎ መጀመሪያ ይግቡ ወይም መለያ ይፍጠሩ።",
      signInBtn: "ይግቡ",
      createAccountBtn: "መለያ ይፍጠሩ",
      emptyState:
        "ስለ ቤት፣ አፓርታማ፣ መሬት፣ መኪና ወይም ጉብኝት ጥያቄ አለዎት? ከታች መልዕክት ይጻፉ።",
      weWillReplySoon: "በቅርቡ መልስ እንሰጥዎታለን።",
      inputPlaceholder: "መልዕክት ይጻፉ...",
      sendBtn: "ላክ",
      sendingBtn: "በመላክ ላይ...",
      youLabel: "እርስዎ",
      dealerLabel: "Mengistu",
      validationEmpty: "ከመላክዎ በፊት እባክዎ መልዕክት ይጻፉ።",
      validationTooLong: "መልዕክቱ ከ2000 ፊደላት መብለጥ የለበትም።",
      adminLinkLabel: "የአስተዳዳሪ የውይይት መልዕክቶችን ክፈት",
      adminSectionEyebrow: "ቀጥተኛ የእርዳታ ውይይት",
      adminSectionTitle: "የውይይት መልዕክቶች",
      adminSectionSubtitle:
        "የገቡ ደንበኞች ከተንሳፋፊው የውይይት ቁልፍ የላኳቸው ጥያቄዎች፣ አዲሶቹ መጀመሪያ።",
      adminEmpty: "እስካሁን ምንም የደንበኛ የውይይት መልዕክት የለም።",
      adminCountSingle: "ውይይት",
      adminCountPlural: "ውይይቶች",
      adminAwaitingReplyBadge: "መልስ ይጠብቃል",
      adminRepliedBadge: "መልስ ተሰጥቷል",
      adminReplyPlaceholder: "ለዚህ ደንበኛ መልስ ይጻፉ...",
      adminReplyBtn: "መልስ ላክ",
      adminSendingReplyBtn: "በመላክ ላይ...",
      adminPickClientTitle: "ከማንኛውም ደንበኛ ጋር ውይይት ጀምር",
      adminPickClientSubtitle:
        "መልዕክቶችን ለማየት ወይም የመጀመሪያውን መልዕክት ለመላክ ከታች ደንበኛ ይምረጡ።",
      adminSearchClientsPlaceholder: "በስም፣ ኢሜይል ወይም ስልክ ይፈልጉ...",
      adminNoClientsYet: "እስካሁን የተመዘገበ ደንበኛ የለም።",
      adminNoClientsMatch: "ከፍለጋዎ ጋር የሚዛመድ ደንበኛ የለም።",
      adminBackToClientsBtn: "ሁሉም ደንበኞች",
      adminEmptyThreadForClient:
        "እስካሁን ምንም መልዕክት የለም። የመጀመሪያውን መልዕክት ከታች ይላኩ።",
      adminStartChatLabel: "ውይይት ጀምር",
      adminSelectClientLabel: "ከማንኛውም ደንበኛ ጋር ውይይት ጀምር",
      adminSelectClientPlaceholder: "— መልዕክት ለመላክ ደንበኛ ይምረጡ —",
      adminOpenChatBtn: "ውይይቱን ክፈት",
      clientPageEyebrow: "ቀጥተኛ መልዕክት",
      clientPageTitle: "ከMengistu ጋር ውይይት",
      clientPageSubtitle:
        "የMengistuን መልሶች ሁሉ ያንብቡ እና በማንኛውም ጊዜ ውይይትዎን ይቀጥሉ።",
      conversationsHeading: "ውይይቶች",
      unreadBadgeLabel: "ያልተነበበ",
      noPreviewMessage: "እስካሁን መልዕክት የለም — ውይይቱን ይጀምሩ",
      adminPageEyebrow: "የደንበኛ መልዕክቶች",
      adminPageTitle: "የአስተዳዳሪ ውይይት",
      adminPageSubtitle:
        "ሁሉም የደንበኛ ውይይቶች በአንድ ቦታ። መልዕክቶችን ለማንበብና መልስ ለመላክ ደንበኛ ይምረጡ።",
      adminTabConversations: "ውይይቶች",
      adminTabAllClients: "ሁሉም ደንበኞች",
      adminSelectConversationPrompt:
        "መልዕክቶችን ለማንበብ እና መልስ ለመላክ በግራ በኩል ውይይት ወይም ደንበኛ ይምረጡ።",
      adminViewClientProfile: "የደንበኛ መገለጫ",
      backToListBtn: "ውይይቶች",
      messagesCountLabel: "መልዕክቶች",
      onlineLabel: "መስመር ላይ",
      offlineLabel: "ከመስመር ውጭ",
      appearOnlineLabel: "መስመር ላይ ታይ",
      appearOnlineOnHint: "ደንበኞች መስመር ላይ እንደሆኑ ያዩዎታል",
      appearOnlineOffHint: "ደንበኞች ከመስመር ውጭ እንደሆኑ ያዩዎታል",
      typingIndicator: "በመጻፍ ላይ…",
      statusSent: "ተልኳል",
      statusDelivered: "ደርሷል",
      statusSeen: "ታይቷል",
      seenAtPrefix: "ታይቷል",
      photoLabel: "ፎቶ",
      videoLabel: "ቪዲዮ",
      voiceLabel: "የድምፅ መልዕክት",
      attachImageBtn: "ፎቶ ላክ",
      attachVideoBtn: "ቪዲዮ ላክ",
      recordVoiceBtn: "ድምፅ ቅዳ",
      stopRecordingBtn: "አቁም",
      cancelRecordingBtn: "ሰርዝ",
      sendVoiceBtn: "ድምፅ ላክ",
      recordingLabel: "በመቅዳት ላይ",
      uploadingMedia: "በመጫን ላይ…",
      imageTooLarge: "ፎቶው በጣም ትልቅ ነው (ከፍተኛው 5 MB)።",
      videoTooLarge:
        "ቪዲዮው በጣም ትልቅ ነው (ከፍተኛው 15 MB)። እባክዎ አጭር ቪዲዮ ይምረጡ።",
      voiceTooLarge: "የድምፅ ቅጂው በጣም ትልቅ ነው (ከፍተኛው 5 MB / 3 ደቂቃ)።",
      unsupportedMedia:
        "የማይደገፍ የፋይል ዓይነት። ፎቶ (JPG, PNG, WebP) ወይም አጭር ቪዲዮ (MP4, WebM, MOV) ይምረጡ።",
      micPermissionError:
        "የማይክሮፎን ፈቃድ ተከልክሏል ወይም በዚህ መሣሪያ ላይ አይገኝም።",
      tapToEnlarge: "ሙሉ ለማየት ይንኩ",
      playVideoLabel: "ቪዲዮ አጫውት",
      playVoiceLabel: "የድምፅ መልዕክት አጫውት",
      pauseVoiceLabel: "አቁም",
      locationLabel: "ቦታ",
      shareLocationBtn: "ቦታ አጋራ",
      locationModalTitle: "ቦታ ያጋሩ",
      locationModalSubtitle:
        "በካርታው ላይ ማንኛውንም ቦታ ይንኩ፣ ቦታ ይፈልጉ ወይም አሁን ያሉበትን ቦታ ይጠቀሙ።",
      locationSearchPlaceholder:
        "ቦታ ወይም አድራሻ ይፈልጉ (ለምሳሌ ቦሌ፣ አዲስ አበባ)...",
      locationSearchBtn: "ፈልግ",
      locationSearching: "በመፈለግ ላይ…",
      locationNoResults:
        "የሚዛመድ ቦታ አልተገኘም። በካርታው ላይ የፈለጉትን ቦታ መንካት ይችላሉ።",
      locationUseCurrentBtn: "አሁን ያለሁበትን ቦታ ተጠቀም",
      locationLocating: "ቦታ በማግኘት ላይ…",
      locationGeoError:
        "የመሣሪያዎን ቦታ ማግኘት አልተቻለም። አሁንም በካርታው ላይ ቦታ መምረጥ ይችላሉ።",
      locationPlaceNameLabel: "የቦታ ስም / ማስታወሻ (አማራጭ)",
      locationPlaceNamePlaceholder:
        "ለምሳሌ ቦሌ መድኃኔዓለም አጠገብ መገናኛ",
      locationTapMapHint:
        "ማንኛውንም ቦታ ለመምረጥ ካርታውን ይንኩ ወይም ቀዩን ምልክት ይጎትቱ።",
      locationSendBtn: "ቦታ ላክ",
      locationOpenOsmBtn: "በOpenStreetMap ክፈት",
    },
    clientGuide: {
      eyebrow: "ፈጣን መመሪያ",
      stepOf: "{current} ከ {total}",
      backBtn: "ተመለስ",
      nextBtn: "ቀጣይ",
      finishBtn: "ጨርስ",
      skipBtn: "ዝለል",
      closeAria: "መመሪያውን ዝጋ",
      steps: [
        "ዝርዝሮችን አስስ — ቤት ወይም መኪና አግኝ",
        "ዝርዝር ክፈት — ፎቶዎች እና ዝርዝር መረጃ",
        "አስቀምጥ — ለማስቀመጥ ይንኩ",
        "ጥያቄ — ጉብኝት ይጠይቁ",
        "ማሳወቂያዎች — የአስተዳዳሪው መልስ እዚህ",
        "ውይይት — እርዳታ ይፈልጋሉ? እዚህ ይንኩ",
        "ቋንቋ — English / አማርኛ / Afaan Oromo",
      ],
    },
    passwordReset: {
      forgotLink: "የይለፍ ቃል ረሱ?",
      resetSuccessBanner: "የይለፍ ቃል ተቀይሯል፣ እባክዎ ይግቡ።",
      forgotEyebrow: "የመለያ መመለሻ",
      forgotTitle: "የይለፍ ቃልዎን ረሱ?",
      forgotSubtitle:
        "የመለያዎን ኢሜይል ያስገቡና ለ1 ሰዓት የሚያገለግል የአንድ ጊዜ የመቀየሪያ ሊንክ እንልክልዎታለን።",
      emailLabel: "የመለያ ኢሜይል",
      emailPlaceholder: "you@example.com",
      emailInvalid: "እባክዎ ትክክለኛ የኢሜይል አድራሻ ያስገቡ።",
      sendLinkBtn: "የመቀየሪያ ሊንክ ላክ",
      sendingLinkBtn: "በመላክ ላይ...",
      genericSentTitle: "ኢሜይልዎን ይመልከቱ",
      genericSentBody:
        "ያ ኢሜይል መለያ ካለው፣ የይለፍ ቃል መቀየሪያ ሊንክ ተልኳል።",
      emailNotConfiguredTitle: "የኢሜይል መላኪያ ገና አልተዋቀረም",
      emailNotConfiguredBody:
        "በዚህ ሰርቨር ላይ የቀጥታ ኢሜይል መላኪያ ገና ስላልተዋቀረ ምንም ኢሜይል አልተላከም። ለእርዳታ እባክዎ መንግስቱን በቀጥታ ያግኙ።",
      demoEmailNotConfiguredBody:
        "የሙከራ ቅድመ-እይታ ሁነታ ላይ ስለሆኑ እና የቀጥታ ኢሜይል እዚህ ስላልተዋቀረ ምንም ኢሜይል አልተላከም።",
      backToLogin: "ወደ መግቢያ ተመለስ",
      resetEyebrow: "አዲስ የይለፍ ቃል",
      resetTitle: "አዲስ የይለፍ ቃል ይምረጡ",
      resetSubtitle:
        "አዲሱን የይለፍ ቃልዎን ከታች ሁለት ጊዜ ያስገቡ። ይህ ሊንክ አንድ ጊዜ ብቻ ያገለግላል።",
      newPasswordLabel: "አዲስ የይለፍ ቃል",
      newPasswordPlaceholder: "ቢያንስ 8 ፊደላት/ቁጥሮች",
      confirmPasswordLabel: "አዲሱን የይለፍ ቃል ያረጋግጡ",
      confirmPasswordPlaceholder: "አዲሱን የይለፍ ቃልዎን እንደገና ይጻፉ",
      passwordShort: "የይለፍ ቃል ቢያንስ 8 ቁምፊዎች መሆን አለበት።",
      passwordLong: "የይለፍ ቃል ከ72 ቁምፊዎች መብለጥ የለበትም።",
      passwordMismatch:
        "የይለፍ ቃሎቹ አይመሳሰሉም። እባክዎ ተመሳሳይ የይለፍ ቃል ሁለት ጊዜ ይጻፉ።",
      resetBtn: "የይለፍ ቃል ቀይር",
      resettingBtn: "በማዘመን ላይ...",
      invalidLinkTitle: "ሊንኩ ትክክል አይደለም ወይም ጊዜው አልፏል",
      invalidLinkBody:
        "ይህ የይለፍ ቃል መቀየሪያ ሊንክ ትክክል አይደለም፣ ቀደም ብሎ ጥቅም ላይ ውሏል፣ ወይም ጊዜው አልፏል (ሊንኮች ከ1 ሰዓት በኋላ ጊዜያቸው ያልፋል)። እባክዎ አዲስ ሊንክ ይጠይቁ።",
      requestNewLinkBtn: "አዲስ የመቀየሪያ ሊንክ ጠይቅ",
      tooManyAttempts:
        "በጣም ብዙ ሙከራዎች ተደርገዋል። እባክዎ ጥቂት ደቂቃዎች ይጠብቁና እንደገና ይሞክሩ።",
      demoResetNote:
        "የይለፍ ቃል መቀየር የቀጥታ ሰርቨር ግንኙነት ይፈልጋል፤ በሙከራ ቅድመ-እይታ ሁነታ ውስጥ አይሰራም።",
      loadingPage: "የይለፍ ቃል መቀየሪያ ገጽ በመጫን ላይ...",
      showPassword: "የይለፍ ቃል አሳይ",
      hidePassword: "የይለፍ ቃል ደብቅ",
    },
    themePicker: {
      heading: "ገጽታ",
      subtitle: "የቀለም ምርጫ ይምረጡ",
      defaultTag: "መደበኛ",
      lightTag: "ብሩህ",
    },
  },
};

export function useExtraTranslations() {
  const [language, setLanguage] = useLanguage();
  return {
    language,
    setLanguage,
    extra: extraTranslations[language],
  };
}

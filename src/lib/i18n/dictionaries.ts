export type Locale = "uz" | "ru" | "en";

export interface Dictionary {
  brand: {
    name: string;
    tagline: string;
  };
  nav: {
    discover: string;
    forBusiness: string;
    login: string;
    register: string;
    dashboard: string;
    signOut: string;
    myBookings: string;
    businessPortal: string;
    roleOwner: string;
    roleCustomer: string;
    signingOut: string;
    switchToLight: string;
    switchToDark: string;
  };
  home: {
    badge: string;
    heroTitle: string;
    heroSubtitle: string;
    searchPlaceholder: string;
    cityPlaceholder: string;
    searchButton: string;
    popularCities: string;
    featuredTitle: string;
    featuredSubtitle: string;
    nextSlot: string;
    fromPrice: string;
    bookNow: string;
    tashkentTimeLabel: string;
    ownerCtaTitle: string;
    ownerCtaSubtitle: string;
    ownerCtaButton: string;
    allCities: string;
    clearFilters: string;
    noShopsTitle: string;
    noShopsDesc: string;
    reviewsWord: string;
    noReviewsYet: string;
    loadingShops: string;
    shopsFound: string;
  };
  auth: {
    loginTitle: string;
    loginSubtitle: string;
    registerTitle: string;
    registerSubtitle: string;
    emailLabel: string;
    emailPlaceholder: string;
    passwordLabel: string;
    passwordPlaceholder: string;
    fullNameLabel: string;
    fullNamePlaceholder: string;
    phoneLabel: string;
    phonePlaceholder: string;
    phoneInvalid: string;
    roleLabel: string;
    roleCustomer: string;
    roleCustomerDesc: string;
    roleOwner: string;
    roleOwnerDesc: string;
    loginButton: string;
    registerButton: string;
    submitting: string;
    noAccount: string;
    haveAccount: string;
    registerLink: string;
    loginLink: string;
    checkEmailNotice: string;
    genericError: string;
    profileSaveError: string;
  };
  biz: {
    portalLabel: string;
    overview: string;
    calendar: string;
    services: string;
    barbers: string;
    clients: string;
    billing: string;
    settings: string;
    welcomeTitle: string;
    welcomeSubtitle: string;
    todayBookings: string;
    todayRevenue: string;
    activeBarbers: string;
    totalServices: string;
    avgRating: string;
    upcomingTitle: string;
    upcomingSubtitle: string;
    noUpcomingBookings: string;
    noUpcomingBookingsDesc: string;
    timezoneNote: string;
    backToMarketplace: string;
    statusConfirmed: string;
    statusPending: string;
    statusCompleted: string;
    statusCancelled: string;
    statusNoShow: string;
    statusBlocked: string;
    bioLink: {
      title: string;
      helper: string;
      copyButton: string;
      copied: string;
      openPreview: string;
    };
    common: {
      loading: string;
      save: string;
      saving: string;
      saved: string;
      cancel: string;
      edit: string;
      delete: string;
      add: string;
      active: string;
      inactive: string;
      signInRequired: string;
      signInRequiredDesc: string;
      signInButton: string;
      registerAsOwnerButton: string;
      createShopFirst: string;
      createShopFirstDesc: string;
      goToSettings: string;
      genericError: string;
    };
    cities: Record<
      | "Tashkent"
      | "Tashkent Region"
      | "Samarkand"
      | "Bukhara"
      | "Namangan"
      | "Andijan"
      | "Fergana",
      string
    >;
    settingsPage: {
      title: string;
      subtitle: string;
      onboardingBadge: string;
      createTitle: string;
      editTitle: string;
      nameLabel: string;
      namePlaceholder: string;
      slugLabel: string;
      slugPrefix: string;
      slugHint: string;
      regenerateSlug: string;
      cityLabel: string;
      districtLabel: string;
      districtPlaceholder: string;
      addressLabel: string;
      addressPlaceholder: string;
      phoneLabel: string;
      descriptionUzLabel: string;
      descriptionUzPlaceholder: string;
      descriptionRuLabel: string;
      descriptionRuPlaceholder: string;
      saveButton: string;
      createButton: string;
      savedMessage: string;
      createdMessage: string;
      nameRequired: string;
      slugRequired: string;
      galleryTitle: string;
      gallerySubtitle: string;
      uploadPhotos: string;
      uploading: string;
      setAsCover: string;
      coverBadge: string;
      deletePhoto: string;
      emptyGallery: string;
      gallerySaved: string;
      photoDeleted: string;
      uploadError: string;
      saveShopFirstForGallery: string;
      coverTitle: string;
      coverSubtitle: string;
      uploadCover: string;
      replaceCover: string;
      removeCover: string;
      noCoverYet: string;
      coverUpdated: string;
      coverRemoved: string;
      verificationSectionTitle: string;
      verificationSectionDesc: string;
      socialLinkLabel: string;
      socialLinkPlaceholder: string;
      socialLinkHint: string;
      socialLinkRequired: string;
      proofPhotoLabel: string;
      proofPhotoHint: string;
      uploadProofPhoto: string;
      replaceProofPhoto: string;
      proofPhotoRequired: string;
      addressRequired: string;
      phoneRequired: string;
      pendingBannerTitle: string;
      pendingBannerDesc: string;
      rejectedBannerTitle: string;
      rejectedBannerDesc: string;
      verifiedBadge: string;
      pendingBadge: string;
      rejectedBadge: string;
      telegramSectionTitle: string;
      telegramSectionDesc: string;
      telegramChatIdLabel: string;
      telegramChatIdPlaceholder: string;
      telegramStep1: string;
      telegramStep2: string;
      telegramStep3: string;
    };
    billingPage: {
      title: string;
      subtitle: string;
      currentPlanTitle: string;
      planTrial: string;
      planActive: string;
      planExpired: string;
      daysRemaining: string;
      expiresOn: string;
      noExpiryYet: string;
      pricingTitle: string;
      monthlyPrice: string;
      perMonth: string;
      planFeature1: string;
      planFeature2: string;
      planFeature3: string;
      paymentMethodsTitle: string;
      cardTransferTitle: string;
      cardTransferDesc: string;
      copyCard: string;
      copied: string;
      telegramRenewTitle: string;
      telegramRenewDesc: string;
      sendReceiptBtn: string;
      shopIdLabel: string;
    };
    barbersPage: {
      title: string;
      subtitle: string;
      addBarber: string;
      editBarber: string;
      emptyTitle: string;
      emptyDesc: string;
      nameLabel: string;
      namePlaceholder: string;
      levelLabel: string;
      levels: {
        junior: string;
        senior: string;
        top: string;
      };
      bioUzLabel: string;
      bioUzPlaceholder: string;
      bioRuLabel: string;
      bioRuPlaceholder: string;
      activeToggle: string;
      deactivate: string;
      activate: string;
      scheduleTitle: string;
      scheduleSubtitle: string;
      dayOff: string;
      working: string;
      startTime: string;
      endTime: string;
      days: Record<number, string>;
      shortDays: Record<number, string>;
      scheduleBreaksTitle: string;
      weeklyDaysOffLabel: string;
      dailyBreakLabel: string;
      breakStartLabel: string;
      breakEndLabel: string;
      clearBreak: string;
      offBadgePrefix: string;
      breakBadgePrefix: string;
      breakInvalidError: string;
      saveButton: string;
      savedMessage: string;
      nameRequired: string;
      workingDaysCount: string;
    };
    servicesPage: {
      title: string;
      subtitle: string;
      addService: string;
      editService: string;
      emptyTitle: string;
      emptyDesc: string;
      nameUzLabel: string;
      nameUzPlaceholder: string;
      nameRuLabel: string;
      nameRuPlaceholder: string;
      durationLabel: string;
      minutesShort: string;
      priceLabel: string;
      priceHint: string;
      saveButton: string;
      deleteConfirm: string;
      savedMessage: string;
      deletedMessage: string;
      nameRequired: string;
      priceInvalid: string;
    };
    calendarPage: {
      title: string;
      subtitle: string;
      emptyTitle: string;
      emptyDesc: string;
      allBookings: string;
      today: string;
      prevDay: string;
      nextDay: string;
      newBooking: string;
      selectShop: string;
      noBarbersTitle: string;
      noBarbersDesc: string;
      goToBarbers: string;
      clickToBook: string;
      dayOff: string;
      blockedSlot: string;
      walkInClient: string;
      appointmentsCount: string;
      modalTitle: string;
      tabCustomer: string;
      tabBlock: string;
      barberLabel: string;
      startTimeLabel: string;
      endTimeLabel: string;
      durationLabel: string;
      customerNameLabel: string;
      customerNamePlaceholder: string;
      customerPhoneLabel: string;
      servicesLabel: string;
      noServicesHint: string;
      selectServicesHint: string;
      totalDuration: string;
      totalPrice: string;
      initialStatusLabel: string;
      blockReasonLabel: string;
      blockReasonPlaceholder: string;
      quickReasons: {
        lunch: string;
        errand: string;
        break: string;
      };
      createBookingBtn: string;
      blockTimeBtn: string;
      creating: string;
      barberRequired: string;
      customerNameRequired: string;
      phoneInvalid: string;
      servicesRequired: string;
      endTimeInvalid: string;
      drawerTitle: string;
      blockDrawerTitle: string;
      customerSection: string;
      appointmentSection: string;
      servicesSection: string;
      totalLabel: string;
      noServicesListed: string;
      actionsTitle: string;
      actionConfirm: string;
      actionComplete: string;
      actionNoShow: string;
      actionCancel: string;
      actionUnblock: string;
      updatingStatus: string;
      overlapError: string;
      bookingCreated: string;
      timeBlocked: string;
      statusUpdated: string;
      loadError: string;
      updateError: string;
      barberOffWarning: string;
      barberBreakWarning: string;
    };
  };
  shopProfile: {
    backToMarketplace: string;
    notFoundTitle: string;
    notFoundDesc: string;
    tabServices: string;
    tabBarbers: string;
    tabReviews: string;
    galleryTitle: string;
    aboutTitle: string;
    bookNowCta: string;
    noServices: string;
    noBarbers: string;
    wizardTitle: string;
    step1Title: string;
    step2Title: string;
    step3Title: string;
    step4Title: string;
    anyBarber: string;
    anyBarberDesc: string;
    chooseDate: string;
    availableSlots: string;
    noSlotsForDate: string;
    barberOffOnDate: string;
    loadingSlots: string;
    customerName: string;
    customerNamePlaceholder: string;
    customerPhone: string;
    summaryTitle: string;
    confirmBooking: string;
    confirming: string;
    nextStep: string;
    prevStep: string;
    bookingConfirmedTitle: string;
    bookingConfirmedDesc: string;
    verifyTelegramTitle: string;
    verifyTelegramDesc: string;
    openTelegramVerifyBtn: string;
    waitingForVerification: string;
    bookAnother: string;
    viewMyBookings: string;
    doubleBookingError: string;
    selectServiceFirst: string;
    selectSlotFirst: string;
    nameAndPhoneRequired: string;
    reviewsTitle: string;
    noReviewsYet: string;
    writeReviewTitle: string;
    yourRating: string;
    yourName: string;
    yourNamePlaceholder: string;
    yourComment: string;
    yourCommentPlaceholder: string;
    submitReview: string;
    submittingReview: string;
    reviewSubmitted: string;
    reviewCommentRequired: string;
    guestReviewer: string;
    basedOnReviews: string;
    bookingUnavailableTitle: string;
    bookingUnavailableDesc: string;
  };
  myBookingsPage: {
    title: string;
    subtitle: string;
    signInPrompt: string;
    signInDesc: string;
    emptyTitle: string;
    emptyDesc: string;
    browseShops: string;
    upcoming: string;
    past: string;
    phoneLookupTitle: string;
    phoneLookupDesc: string;
    phoneLookupBtn: string;
    searching: string;
    phoneInvalid: string;
    showingForPhone: string;
    clearLookup: string;
    cancelBooking: string;
    confirmCancelPrompt: string;
    confirmCancelYes: string;
    confirmCancelNo: string;
    cancelling: string;
    cancelledSuccess: string;
    cancelError: string;
    noUpcoming: string;
    noPast: string;
    orSignIn: string;
  };
  legal: {
    privacyLinkLabel: string;
    bookingConsentPrefix: string;
    onboardingConsentPrefix: string;
    pageBadge: string;
    pageTitle: string;
    pageSubtitle: string;
    lastUpdatedLabel: string;
    lastUpdatedDate: string;
    backHome: string;
    contactTelegramLabel: string;
    sections: {
      customer: {
        title: string;
        summary: string;
        bullets: string[];
      };
      partner: {
        title: string;
        summary: string;
        bullets: string[];
      };
      platform: {
        title: string;
        summary: string;
        bullets: string[];
      };
      security: {
        title: string;
        summary: string;
        bullets: string[];
      };
    };
  };
  reputation: {
    markNoShow: string;
    markComplete: string;
    oneNoShowBadge: string;
    multiNoShowSuffix: string;
    blockedTitle: string;
    blockedDescPrefix: string;
    twoStrikeWarning: string;
    maxOneActiveError: string;
    lateCancelWarning: string;
  };
}

export const dictionaries: Record<Locale, Dictionary> = {
  uz: {
    brand: {
      name: "BRONIM",
      tagline: "O'zbekiston bo'ylab barbershoplarga onlayn yozilish",
    },
    nav: {
      discover: "Barbershoplar",
      forBusiness: "Biznes uchun",
      login: "Kirish",
      register: "Ro'yxatdan o'tish",
      dashboard: "Boshqaruv paneli",
      signOut: "Chiqish",
      myBookings: "Mening bronlarim",
      businessPortal: "Biznes kabineti",
      roleOwner: "Egasi",
      roleCustomer: "Mijoz",
      signingOut: "Chiqilmoqda...",
      switchToLight: "Yorug' mavzuga o'tish",
      switchToDark: "Tungi mavzuga o'tish",
    },
    home: {
      badge: "Toshkent, Samarqand, Buxoro va butun O'zbekiston",
      heroTitle: "O'zingizga mos ustani soniyalar ichida toping",
      heroSubtitle:
        "Eng yaxshi barbershoplarni ko'ring, aniq UZS narxlarni solishtiring va Toshkent vaqti bo'yicha qulay soatni bron qiling.",
      searchPlaceholder: "Soch olish, soqol, fade yoki barbershop nomi...",
      cityPlaceholder: "Toshkent",
      searchButton: "Qidirish",
      popularCities: "Mashhur shaharlar",
      featuredTitle: "Tavsiya etilgan barbershoplar",
      featuredSubtitle:
        "Tasdiqlangan ustalar, shaffof narxlar va tezkor onlayn bron.",
      nextSlot: "Keyingi bo'sh vaqt",
      fromPrice: "dan",
      bookNow: "Bron qilish",
      tashkentTimeLabel: "Toshkent vaqti (UTC+5)",
      ownerCtaTitle: "Barbershop egasimisiz?",
      ownerCtaSubtitle:
        "Jadval, ustalar, xizmat narxlari va mijozlarni bitta qulay boshqaruv panelidan boshqaring.",
      ownerCtaButton: "Biznes kabinetini ochish",
      allCities: "Barcha shaharlar",
      clearFilters: "Filtrlarni tozalash",
      noShopsTitle: "Barbershoplar topilmadi",
      noShopsDesc: "Qidiruv so'zini o'zgartiring yoki boshqa shaharni tanlang.",
      reviewsWord: "ta sharh",
      noReviewsYet: "Yangi",
      loadingShops: "Barbershoplar yuklanmoqda...",
      shopsFound: "ta barbershop topildi",
    },
    auth: {
      loginTitle: "Hisobingizga kiring",
      loginSubtitle: "Bronlaringiz yoki barbershop kabinetingizga tezkor kirish",
      registerTitle: "Yangi hisob yarating",
      registerSubtitle:
        "Mijoz sifatida yoziling yoki barbershopingizni ro'yxatdan o'tkazing",
      emailLabel: "Elektron pochta",
      emailPlaceholder: "aziz@example.uz",
      passwordLabel: "Parol",
      passwordPlaceholder: "Kamida 6 ta belgi",
      fullNameLabel: "To'liq ism",
      fullNamePlaceholder: "Azizbek Karimov",
      phoneLabel: "Telefon raqam",
      phonePlaceholder: "90 123 45 67",
      phoneInvalid: "To'liq va to'g'ri telefon raqamini kiriting.",
      roleLabel: "Hisob turi",
      roleCustomer: "Mijoz",
      roleCustomerDesc: "Barbershop topish va onlayn yozilish",
      roleOwner: "Barbershop egasi",
      roleOwnerDesc: "Salon, ustalar va bronlarni boshqarish",
      loginButton: "Kirish",
      registerButton: "Ro'yxatdan o'tish",
      submitting: "Yuklanmoqda...",
      noAccount: "Hisobingiz yo'qmi?",
      haveAccount: "Allaqachon hisobingiz bormi?",
      registerLink: "Ro'yxatdan o'tish",
      loginLink: "Kirish",
      checkEmailNotice:
        "Hisob yaratildi! Davom etish uchun elektron pochtangizni tasdiqlang yoki tizimga kiring.",
      genericError: "Xatolik yuz berdi. Ma'lumotlarni tekshirib qayta urinib ko'ring.",
      profileSaveError:
        "Hisob yaratildi, lekin profilni saqlashda muammo bo'ldi. Keyinroq qayta urinib ko'ring.",
    },
    biz: {
      portalLabel: "Biznes kabineti",
      overview: "Umumiy",
      calendar: "Jadval",
      services: "Xizmatlar",
      barbers: "Ustalar",
      clients: "Mijozlar",
      billing: "Obuna va to'lov",
      settings: "Profil",
      welcomeTitle: "Barbershop boshqaruv paneli",
      welcomeSubtitle:
        "Bugungi bronlar, tushum va ustalar bandligini real vaqtda kuzating.",
      todayBookings: "Bugungi bronlar",
      todayRevenue: "Bugungi tushum",
      activeBarbers: "Faol ustalar",
      totalServices: "Xizmatlar soni",
      avgRating: "O'rtacha reyting",
      upcomingTitle: "Yaqinlashayotgan bronlar",
      upcomingSubtitle: "Barcha vaqtlar Asia/Tashkent (UTC+5) bo'yicha ko'rsatiladi.",
      noUpcomingBookings: "Hozircha bronlar yo'q",
      noUpcomingBookingsDesc:
        "Mijozlar onlayn yozilganda, barcha bronlar shu yerda ko'rinadi.",
      timezoneNote: "Vaqt mintaqasi: Asia/Tashkent (UTC+5)",
      backToMarketplace: "Asosiy sahifaga qaytish",
      statusConfirmed: "Tasdiqlangan",
      statusPending: "Kutilmoqda",
      statusCompleted: "Yakunlangan",
      statusCancelled: "Bekor qilingan",
      statusNoShow: "Kelmadi",
      statusBlocked: "Band qilingan",
      bioLink: {
        title: "To'g'ridan-to'g'ri bron havolasi (Instagram / Telegram)",
        helper:
          "Ushbu qisqa havolani Instagram Bio (Veb-sayt) qismiga yoki Telegram kanalingizga joylashtiring — mijozlar darhol onlayn bron oynasiga tushadi.",
        copyButton: "Havolani nusxalash",
        copied: "Nusxalandi!",
        openPreview: "Ko'rish",
      },
      common: {
        loading: "Yuklanmoqda...",
        save: "Saqlash",
        saving: "Saqlanmoqda...",
        saved: "Saqlandi",
        cancel: "Bekor qilish",
        edit: "Tahrirlash",
        delete: "O'chirish",
        add: "Qo'shish",
        active: "Faol",
        inactive: "Nofaol",
        signInRequired: "Avval hisobingizga kiring",
        signInRequiredDesc:
          "Barbershopingizni boshqarish uchun egasi sifatida tizimga kiring.",
        signInButton: "Kirish sahifasiga o'tish",
        registerAsOwnerButton: "Barbershop egasi sifatida ro'yxatdan o'tish",
        createShopFirst: "Avval barbershopingizni yarating",
        createShopFirstDesc:
          "Ustalar va xizmatlarni qo'shishdan oldin salon ma'lumotlarini to'ldiring.",
        goToSettings: "Salon profilini ochish",
        genericError: "Xatolik yuz berdi. Qayta urinib ko'ring.",
      },
      cities: {
        Tashkent: "Toshkent",
        "Tashkent Region": "Toshkent viloyati",
        Samarkand: "Samarqand",
        Bukhara: "Buxoro",
        Namangan: "Namangan",
        Andijan: "Andijon",
        Fergana: "Farg'ona",
      },
      settingsPage: {
        title: "Salon profili",
        subtitle: "Barbershop nomi, manzili va ikki tilli tavsifini boshqaring.",
        onboardingBadge: "Yangi salonni ishga tushirish",
        createTitle: "Barbershopingizni ro'yxatdan o'tkazing",
        editTitle: "Barbershop ma'lumotlari",
        nameLabel: "Barbershop nomi",
        namePlaceholder: "Masalan: Qoraqosh Barber Club",
        slugLabel: "URL manzil (Slug)",
        slugPrefix: "bronim.uz/",
        slugHint: "Avtomatik yaratiladi, faqat lotin harflari, raqamlar va tire.",
        regenerateSlug: "Qayta yaratish",
        cityLabel: "Shahar",
        districtLabel: "Tuman",
        districtPlaceholder: "Masalan: Mirzo Ulug'bek tumani",
        addressLabel: "To'liq manzil",
        addressPlaceholder: "Amir Temur shoh ko'chasi, 45-uy",
        phoneLabel: "Telefon raqam",
        descriptionUzLabel: "Tavsif (O'zbekcha)",
        descriptionUzPlaceholder:
          "Barbershopingiz, ustalar tajribasi va qulayliklar haqida qisqacha yozing...",
        descriptionRuLabel: "Tavsif (Ruscha)",
        descriptionRuPlaceholder:
          "Кратко расскажите о барбершопе, опыте мастеров и атмосфере...",
        saveButton: "O'zgarishlarni saqlash",
        createButton: "Barbershop yaratish",
        savedMessage: "Salon profili muvaffaqiyatli yangilandi.",
        createdMessage: "Barbershop muvaffaqiyatli yaratildi!",
        nameRequired: "Barbershop nomini kiriting.",
        slugRequired: "URL slug kiriting.",
        galleryTitle: "Salon galereyasi va promo rasmlar",
        gallerySubtitle:
          "Interyer, soch turmaklari va salon muhitini ko'rsatuvchi rasmlarni yuklang.",
        uploadPhotos: "Rasmlar yuklash",
        uploading: "Yuklanmoqda...",
        setAsCover: "Asosiy rasm qilish",
        coverBadge: "Asosiy rasm",
        deletePhoto: "O'chirish",
        emptyGallery: "Hozircha rasmlar yuklanmagan. Mijozlarni jalb qilish uchun salon rasmlarini qo'shing.",
        gallerySaved: "Rasmlar muvaffaqiyatli yuklandi.",
        photoDeleted: "Rasm o'chirildi.",
        uploadError: "Rasmni yuklashda xatolik yuz berdi.",
        saveShopFirstForGallery: "Rasm yuklash uchun avval barbershop profilini saqlang.",
        coverTitle: "Salon asosiy rasmi (Cover)",
        coverSubtitle: "Ushbu rasm bosh sahifadagi barbershop kartochkasida ko'rinadi.",
        uploadCover: "Asosiy rasm yuklash",
        replaceCover: "Rasmni almashtirish",
        removeCover: "Olib tashlash",
        noCoverYet: "Asosiy rasm hali tanlanmagan",
        coverUpdated: "Asosiy rasm muvaffaqiyatli yangilandi.",
        coverRemoved: "Asosiy rasm olib tashlandi.",
        verificationSectionTitle: "Biznesni tasdiqlash (Verifikatsiya)",
        verificationSectionDesc:
          "Haqiqiy barbershop ekanligini tasdiqlash uchun Instagram/xarita havolasi va salon fasadi yoki guvohnoma rasmini yuklang.",
        socialLinkLabel: "Instagram yoki Yandex Maps / 2GIS havolasi",
        socialLinkPlaceholder: "https://instagram.com/barbershop yoki Yandex Maps / 2GIS havola",
        socialLinkHint: "Instagram profili, Yandex Maps yoki 2GIS manzil havolasini kiriting.",
        socialLinkRequired: "Instagram, Yandex Maps yoki 2GIS havolasini kiriting.",
        proofPhotoLabel: "Salon fasadi yoki Guvohnoma rasmi",
        proofPhotoHint: "Barbershop tashqi ko'rinishi (fasad) yoki davlat ro'yxatidan o'tganlik guvohnomasi rasmini yuklang.",
        uploadProofPhoto: "Tasdiqlovchi rasm yuklash",
        replaceProofPhoto: "Rasmni almashtirish",
        proofPhotoRequired: "Salon fasadi yoki guvohnoma rasmini yuklang.",
        addressRequired: "Ko'cha manzilini kiriting.",
        phoneRequired: "To'liq va to'g'ri telefon raqamini kiriting.",
        pendingBannerTitle: "Barbershopingiz tekshiruvda",
        pendingBannerDesc:
          "Barbershopingiz ko'rib chiqilmoqda. BRONIM Admin tomonidan tasdiqlangach, 30 kunlik bepul sinov muddati boshlanadi va saloningiz asosiy sahifada ko'rinadi.",
        rejectedBannerTitle: "Verifikatsiya rad etildi",
        rejectedBannerDesc:
          "Arizangiz tasdiqlanmadi. Ma'lumotlarni tekshirib yangilang yoki BRONIM qo'llab-quvvatlash xizmati bilan bog'laning.",
        verifiedBadge: "Tasdiqlangan",
        pendingBadge: "Tekshiruvda",
        rejectedBadge: "Rad etilgan",
        telegramSectionTitle: "Telegram bildirishnomalari",
        telegramSectionDesc:
          "Yangi bronlar, bekor qilishlar va tasdiqlash haqida Telegram orqali tezkor xabar oling.",
        telegramChatIdLabel: "Telegram Chat ID",
        telegramChatIdPlaceholder: "Masalan: 123456789",
        telegramStep1: "1. Telegramda BRONIM botini oching va /start bosing.",
        telegramStep2: "2. @userinfobot ga yozib o'zingizning raqamli Chat ID raqamingizni oling.",
        telegramStep3: "3. Chat ID ni yuqoriga kiriting va o'zgarishlarni saqlang.",
      },
      billingPage: {
        title: "Obuna va to'lov",
        subtitle: "Barbershop obuna holatini kuzating va 30 kunlik tarifni osongina uzaytiring.",
        currentPlanTitle: "Joriy tarif holati",
        planTrial: "30 kunlik bepul sinov",
        planActive: "Faol oylik tarif",
        planExpired: "Muddati tugagan",
        daysRemaining: "kun qoldi",
        expiresOn: "Tugash sanasi",
        noExpiryYet: "Admin tasdiqlagandan so'ng boshlanadi",
        pricingTitle: "BRONIM Pro oylik tarifi",
        monthlyPrice: "200 000 UZS",
        perMonth: "/ oy",
        planFeature1: "Cheksiz ustalar, xizmatlar va kunlik onlayn bronlar",
        planFeature2: "Ommaviy katalogda ko'rinish, foto galereya va mijoz sharhlari",
        planFeature3: "Yangi bron va bekor qilishlar haqida tezkor Telegram xabarlari",
        paymentMethodsTitle: "To'lov va uzaytirish usullari",
        cardTransferTitle: "Payme / Click o'tkazmasi (Uzcard / Humo)",
        cardTransferDesc: "Quyidagi karta raqamiga 200 000 UZS o'tkazing va chekni Telegram orqali yuboring.",
        copyCard: "Nusxalash",
        copied: "Nusxalandi!",
        telegramRenewTitle: "Telegram orqali tezkor faollashtirish",
        telegramRenewDesc: "To'lov cheki (skrinshot) bilan quyidagi tugmani bosing — saloningiz 30 kunga darhol uzaytiriladi.",
        sendReceiptBtn: "To'lov chekini Telegram orqali yuborish",
        shopIdLabel: "Salon ID",
      },
      barbersPage: {
        title: "Ustalar va ish jadvali",
        subtitle: "Jamoangizni boshqaring va har bir usta uchun 7 kunlik ish vaqtini belgilang.",
        addBarber: "Usta qo'shish",
        editBarber: "Ustani tahrirlash",
        emptyTitle: "Hozircha ustalar qo'shilmagan",
        emptyDesc:
          "Birinchi ustangizni qo'shing va uning haftalik ish jadvalini sozlang.",
        nameLabel: "Usta ismi",
        namePlaceholder: "Masalan: Jasur Toshmatov",
        levelLabel: "Daraja",
        levels: {
          junior: "Junior",
          senior: "Senior",
          top: "Top Barber",
        },
        bioUzLabel: "Qisqacha ma'lumot (UZ)",
        bioUzPlaceholder: "5 yillik tajriba, skin fade va klassik soch olish ustasi...",
        bioRuLabel: "Qisqacha ma'lumot (RU)",
        bioRuPlaceholder: "Опыт 5 лет, мастер skin fade и классических стрижек...",
        activeToggle: "Usta faol (onlayn bron uchun ochiq)",
        deactivate: "Faolsizlantirish",
        activate: "Faollashtirish",
        scheduleTitle: "Haftalik ish jadvali",
        scheduleSubtitle: "Har bir kun uchun dam olish holati va ish soatlarini belgilang.",
        dayOff: "Dam olish",
        working: "Ish kuni",
        startTime: "Boshlanish",
        endTime: "Tugash",
        days: {
          0: "Yakshanba",
          1: "Dushanba",
          2: "Seshanba",
          3: "Chorshanba",
          4: "Payshanba",
          5: "Juma",
          6: "Shanba",
        },
        shortDays: {
          0: "Ya",
          1: "Du",
          2: "Se",
          3: "Ch",
          4: "Pa",
          5: "Ju",
          6: "Sh",
        },
        scheduleBreaksTitle: "Dam olish kunlari va tanaffus (ixtiyoriy)",
        weeklyDaysOffLabel: "Haftalik dam olish kunlari",
        dailyBreakLabel: "Kunlik tanaffus vaqti",
        breakStartLabel: "Tanaffus boshlanishi",
        breakEndLabel: "Tanaffus tugashi",
        clearBreak: "Tozalash",
        offBadgePrefix: "Dam:",
        breakBadgePrefix: "Tanaffus:",
        breakInvalidError: "Tanaffus tugash vaqti boshlanish vaqtidan keyin bo'lishi kerak.",
        saveButton: "Ustani saqlash",
        savedMessage: "Usta ma'lumotlari va ish jadvali saqlandi.",
        nameRequired: "Usta ismini kiriting.",
        workingDaysCount: "ish kuni / hafta",
      },
      servicesPage: {
        title: "Xizmatlar va narxlar",
        subtitle: "Barbershop menyusini o'zbek va rus tillarida aniq UZS narxlari bilan yarating.",
        addService: "Xizmat qo'shish",
        editService: "Xizmatni tahrirlash",
        emptyTitle: "Xizmatlar ro'yxati bo'sh",
        emptyDesc:
          "Mijozlar bron qila olishi uchun soch olish, soqol va boshqa xizmatlarni qo'shing.",
        nameUzLabel: "Xizmat nomi (O'zbekcha)",
        nameUzPlaceholder: "Masalan: Skin Fade + Soqol",
        nameRuLabel: "Xizmat nomi (Ruscha)",
        nameRuPlaceholder: "Например: Skin Fade + Борода",
        durationLabel: "Davomiyligi (daqiqa)",
        minutesShort: "daq",
        priceLabel: "Narxi (UZS)",
        priceHint: "Ko'rinishi:",
        saveButton: "Xizmatni saqlash",
        deleteConfirm: "Ushbu xizmatni o'chirishni tasdiqlaysizmi?",
        savedMessage: "Xizmat muvaffaqiyatli saqlandi.",
        deletedMessage: "Xizmat o'chirildi.",
        nameRequired: "Xizmat nomini kamida bitta tilda kiriting.",
        priceInvalid: "To'g'ri narx (UZS) kiriting.",
      },
      calendarPage: {
        title: "Bronlar jadvali",
        subtitle: "Asia/Tashkent (UTC+5) vaqti bo'yicha kunlik ustalar jadvali.",
        emptyTitle: "Jadvalda bronlar yo'q",
        emptyDesc: "Bo'sh vaqt katagini bosing yoki yangi bron yarating.",
        allBookings: "Barcha bronlar",
        today: "Bugun",
        prevDay: "Oldingi kun",
        nextDay: "Keyingi kun",
        newBooking: "+ Yangi bron",
        selectShop: "Filialni tanlang",
        noBarbersTitle: "Faol ustalar topilmadi",
        noBarbersDesc:
          "Kunlik jadvaldan foydalanish uchun avval kamida bitta faol usta qo'shing.",
        goToBarbers: "Ustalar bo'limiga o'tish",
        clickToBook: "Bron qilish uchun bosing",
        dayOff: "Dam olish",
        blockedSlot: "Vaqt yopilgan",
        walkInClient: "Mijoz",
        appointmentsCount: "ta bron",
        modalTitle: "Yangi yozuv",
        tabCustomer: "Mijoz broni",
        tabBlock: "Vaqtni yopish",
        barberLabel: "Usta",
        startTimeLabel: "Boshlanish vaqti",
        endTimeLabel: "Tugash vaqti",
        durationLabel: "Davomiyligi",
        customerNameLabel: "Mijoz ismi",
        customerNamePlaceholder: "Masalan: Sardor Alimov",
        customerPhoneLabel: "Telefon raqam",
        servicesLabel: "Xizmatlar",
        noServicesHint: "Hozircha xizmatlar yo'q. Avval Xizmatlar bo'limida qo'shing.",
        selectServicesHint: "Bir yoki bir nechta xizmatni tanlang",
        totalDuration: "Umumiy vaqt",
        totalPrice: "Jami narx",
        initialStatusLabel: "Holati",
        blockReasonLabel: "Sabab / izoh",
        blockReasonPlaceholder: "Masalan: Tushlik tanaffusi yoki shaxsiy ish",
        quickReasons: {
          lunch: "Tushlik",
          errand: "Shaxsiy ish",
          break: "Tanaffus",
        },
        createBookingBtn: "Bronni saqlash",
        blockTimeBtn: "Vaqtni yopish",
        creating: "Saqlanmoqda...",
        barberRequired: "Ustani tanlang.",
        customerNameRequired: "Mijoz ismini kiriting.",
        phoneInvalid: "To'liq va to'g'ri telefon raqamini kiriting.",
        servicesRequired: "Kamida bitta xizmatni tanlang.",
        endTimeInvalid: "Tugash vaqti boshlanish vaqtidan keyin bo'lishi kerak.",
        drawerTitle: "Bron tafsilotlari",
        blockDrawerTitle: "Yopilgan vaqt",
        customerSection: "Mijoz ma'lumotlari",
        appointmentSection: "Vaqt va usta",
        servicesSection: "Tanlangan xizmatlar",
        totalLabel: "Jami summa",
        noServicesListed: "Xizmatlar ko'rsatilmagan",
        actionsTitle: "Holatni o'zgartirish",
        actionConfirm: "Tasdiqlash",
        actionComplete: "Yakunlash",
        actionNoShow: "Kelmadi",
        actionCancel: "Bekor qilish",
        actionUnblock: "Vaqtni ochish",
        updatingStatus: "Yangilanmoqda...",
        overlapError: "Bu vaqt oralig'i mavjud bron bilan ustma-ust tushmoqda",
        bookingCreated: "Yangi bron muvaffaqiyatli yaratildi.",
        timeBlocked: "Tanlangan vaqt muvaffaqiyatli yopildi.",
        statusUpdated: "Bron holati yangilandi.",
        loadError: "Jadvalni yuklashda xatolik yuz berdi.",
        updateError: "Holatni yangilashda xatolik yuz berdi.",
        barberOffWarning: "Eslatma: bu usta ushbu kunda dam olish kunida.",
        barberBreakWarning: "Eslatma: tanlangan vaqt ustaning kunlik tanaffus vaqtiga to'g'ri kelmoqda.",
      },
    },
    shopProfile: {
      backToMarketplace: "Barcha barbershoplar",
      notFoundTitle: "Barbershop topilmadi",
      notFoundDesc: "Ushbu manzil bo'yicha barbershop mavjud emas yoki o'chirilgan.",
      tabServices: "Xizmatlar",
      tabBarbers: "Ustalar",
      tabReviews: "Sharhlar",
      galleryTitle: "Salon rasmlari",
      aboutTitle: "Barbershop haqida",
      bookNowCta: "Onlayn bron qilish",
      noServices: "Hozircha xizmatlar qo'shilmagan.",
      noBarbers: "Hozircha faol ustalar mavjud emas.",
      wizardTitle: "Onlayn yozilish",
      step1Title: "1. Xizmatlarni tanlang",
      step2Title: "2. Usta va sana",
      step3Title: "3. Bo'sh vaqtni tanlang",
      step4Title: "4. Tasdiqlash",
      anyBarber: "Istalgan bo'sh usta",
      anyBarberDesc: "Eng qulay vaqtdagi bo'sh usta avtomatik tanlanadi",
      chooseDate: "Sanani tanlang",
      availableSlots: "Bo'sh vaqtlar (Asia/Tashkent)",
      noSlotsForDate: "Ushbu sana uchun bo'sh vaqt topilmadi. Boshqa kunni tanlang.",
      barberOffOnDate:
        "Bu usta ushbu kunda dam oladi. Iltimos, boshqa sanani tanlang yoki «Istalgan bo'sh usta» ni belgilang.",
      loadingSlots: "Bo'sh vaqtlar hisoblanmoqda...",
      customerName: "Ismingiz",
      customerNamePlaceholder: "Masalan: Azizbek Karimov",
      customerPhone: "Telefon raqamingiz",
      summaryTitle: "Bron tafsilotlari",
      confirmBooking: "Bronni tasdiqlash",
      confirming: "Bron qilinmoqda...",
      nextStep: "Keyingi",
      prevStep: "Orqaga",
      bookingConfirmedTitle: "Broningiz tasdiqlandi!",
      bookingConfirmedDesc: "Sizni belgilangan vaqtda barbershopda kutamiz.",
      verifyTelegramTitle: "Telegram orqali raqamni tasdiqlang",
      verifyTelegramDesc:
        "Vaqt oralig'ingiz band qilindi. Bronni yakuniy tasdiqlash uchun quyidagi tugmani bosing va Telegram botida «Start» tugmasini bosing.",
      openTelegramVerifyBtn: "Tasdiqlash uchun Telegramni ochish",
      waitingForVerification: "Telegram tasdiqlashi kutilmoqda...",
      bookAnother: "Yana bron qilish",
      viewMyBookings: "Mening bronlarim",
      doubleBookingError: "Bu vaqt oralig'i hozirgina band qilindi. Iltimos, boshqa vaqt tanlang.",
      selectServiceFirst: "Kamida bitta xizmatni tanlang.",
      selectSlotFirst: "Bo'sh vaqtni tanlang.",
      nameAndPhoneRequired: "Ismingiz va to'g'ri telefon raqamingizni kiriting.",
      reviewsTitle: "Mijozlar sharhlari",
      noReviewsYet: "Hozircha sharhlar yo'q. Birinchi bo'lib fikr qoldiring!",
      writeReviewTitle: "Sharh qoldirish",
      yourRating: "Bahoyingiz",
      yourName: "Ismingiz",
      yourNamePlaceholder: "Masalan: Jasur",
      yourComment: "Fikringiz",
      yourCommentPlaceholder: "Xizmat sifati, usta mahorati va salon muhiti haqida yozing...",
      submitReview: "Sharhni yuborish",
      submittingReview: "Yuborilmoqda...",
      reviewSubmitted: "Sharhingiz muvaffaqiyatli qo'shildi!",
      reviewCommentRequired: "Iltimos, sharh matnini yozing.",
      guestReviewer: "Mijoz",
      basedOnReviews: "ta sharh asosida",
      bookingUnavailableTitle: "Onlayn bron qilish vaqtincha mavjud emas",
      bookingUnavailableDesc:
        "Ushbu barbershopda onlayn yozilish hozircha faol emas. Iltimos, keyinroq urinib ko'ring yoki telefon orqali bog'laning.",
    },
    myBookingsPage: {
      title: "Mening bronlarim",
      subtitle: "Asia/Tashkent (UTC+5) vaqti bo'yicha barcha yozilishlaringiz.",
      signInPrompt: "Bronlaringizni ko'rish uchun tizimga kiring",
      signInDesc: "Onlayn yozilishlaringiz tarixi va kelgusi tashriflarni kuzatish uchun hisobingizga kiring.",
      emptyTitle: "Hozircha bronlaringiz yo'q",
      emptyDesc: "Barbershoplarni ko'rib chiqing va o'zingizga qulay vaqtga yoziling.",
      browseShops: "Barbershoplarni ko'rish",
      upcoming: "Kelgusi bronlar",
      past: "O'tgan bronlar",
      phoneLookupTitle: "Telefon raqam orqali qidirish",
      phoneLookupDesc: "Mehmon sifatida qilingan bronlarni ko'rish uchun telefon raqamingizni kiriting.",
      phoneLookupBtn: "Bronlarni topish",
      searching: "Qidirilmoqda...",
      phoneInvalid: "To'liq va to'g'ri telefon raqamini kiriting.",
      showingForPhone: "Ushbu raqam bo'yicha bronlar:",
      clearLookup: "Tozalash",
      cancelBooking: "Bronni bekor qilish",
      confirmCancelPrompt: "Haqiqatan ham ushbu bronni bekor qilmoqchimisiz?",
      confirmCancelYes: "Ha, bekor qilish",
      confirmCancelNo: "Yo'q",
      cancelling: "Bekor qilinmoqda...",
      cancelledSuccess: "Bron bekor qilindi va vaqt bo'shatildi.",
      cancelError: "Bronni bekor qilishda xatolik yuz berdi.",
      noUpcoming: "Kelgusi bronlar yo'q.",
      noPast: "O'tgan bronlar yo'q.",
      orSignIn: "yoki hisobingizga kiring",
    },
    legal: {
      privacyLinkLabel: "Maxfiylik siyosati va shartlar",
      bookingConsentPrefix: "Bronni tasdiqlash orqali siz BRONIM",
      onboardingConsentPrefix: "Barbershopni ro'yxatdan o'tkazish orqali siz BRONIM",
      pageBadge: "Huquqiy ma'lumotlar",
      pageTitle: "Maxfiylik siyosati va foydalanish shartlari",
      pageSubtitle:
        "Mijozlar, hamkor barbershoplar va BRONIM platformasi o'rtasidagi ma'lumotlarni himoya qilish va hamkorlik qoidalari.",
      lastUpdatedLabel: "Oxirgi yangilanish:",
      lastUpdatedDate: "2026-yil 2-dekabr",
      backHome: "Asosiy sahifaga qaytish",
      contactTelegramLabel: "Telegram qo'llab-quvvatlash",
      sections: {
        customer: {
          title: "1. Mijozlar maxfiyligi va ma'lumotlarni himoya qilish",
          summary:
            "Biz faqat navbat band qilish va tashrifni tasdiqlash uchun zarur bo'lgan minimal ma'lumotlarni yig'amiz.",
          bullets: [
            "Faqat sizning ismingiz, telefon raqamingiz va tanlangan uchrashuv tafsilotlari (usta, xizmatlar, sana va vaqt) yig'iladi.",
            "Ma'lumotlaringiz faqat siz tanlagan barbershopga taqdim etiladi; ular hech qachon uchinchi tomon reklama kompaniyalariga sotilmaydi yoki ijaraga berilmaydi.",
            "Ma'lumotlarni qayta ishlash O'zbekiston Respublikasining «Shaxsga doir ma'lumotlar to'g'risida»gi Qonuniga (O'RQ-547) to'liq mos keladi. Siz istalgan vaqtda ma'lumotlaringizni o'chirishni so'rashingiz mumkin.",
          ],
        },
        partner: {
          title: "2. Barbershop hamkorlari huquqlari va ma'lumotlar egaligi",
          summary:
            "Hamkor barbershoplar o'z biznes ma'lumotlari ustidan to'liq nazorat va mulkchilik huquqini saqlab qoladi.",
          bullets: [
            "Barbershoplar o'z salon profili, xizmat narxlari, ustalar ish jadvali va mijozlar bron yozuvlariga to'liq egalik qiladi.",
            "Kiritilgan Telegram Chat ID faqat yangi bronlar, bekor qilishlar, tasdiqlash va obuna eslatmalarini yuborish uchun ishlatiladi.",
            "Shaffof SaaS shartlari: 30 kunlik bepul sinov muddati, har bir bron uchun 0% komissiya bilan qat'iy oylik obuna va istalgan vaqtda obunani to'xtatish erkinligi.",
          ],
        },
        platform: {
          title: "3. Platformaning roli va javobgarlikni cheklash",
          summary:
            "BRONIM mustaqil onlayn jadval dasturi va katalog vositachisi sifatida faoliyat yuritadi.",
          bullets: [
            "BRONIM mustaqil onlayn yozilish dasturiy ta'minoti va marketplace vositachisidir.",
            "BRONIM soch olish yoki xizmat sifati, salondagi gigiyena, narx bo'yicha nizolar, mijoz va barbershop o'rtasidagi bevosita to'lovlar yoki barbershop tomonidan jadvalning kutilmaganda o'zgartirilishi uchun javobgar emas.",
            "Mijozlar to'g'ri telefon raqamini kiritishga va kela olmasalar oldindan bronni bekor qilishga rozilik bildiradi. BRONIM spam/soxta bronlarni bloklash hamda qoidalarni buzgan yoki obunasi tugagan hisoblarni vaqtincha to'xtatish huquqini o'zida saqlab qoladi.",
          ],
        },
        security: {
          title: "4. Xavfsizlik choralari va aloqa ma'lumotlari",
          summary:
            "Ma'lumotlaringiz zamonaviy shifrlash va qat'iy kirish nazorati ostida himoyalanadi.",
          bullets: [
            "Barcha ulanishlar shifrlangan HTTPS protokoli orqali amalga oshiriladi, ma'lumotlar bazasida esa qator darajasidagi xavfsizlik (RLS) siyosatlari qo'llaniladi.",
            "Maxfiylik bo'yicha savollar, hamkorlik murojaatlari yoki shaxsiy ma'lumotlarni o'chirish so'rovlari uchun quyidagi Telegram orqali bog'laning.",
          ],
        },
      },
    },
    reputation: {
      markNoShow: "Kelmadi",
      markComplete: "Yakunlash",
      oneNoShowBadge: "⚠️ 1 marta kelmagan",
      multiNoShowSuffix: "marta kelmagan",
      blockedTitle: "Onlayn bron qilish vaqtincha cheklangan",
      blockedDescPrefix:
        "Bir necha marta kelmaslik yoki kech bekor qilish sababli ushbu raqam vaqtincha bloklangan. Cheklov tugash sanasi:",
      twoStrikeWarning:
        "Diqqat: ushbu raqamda 2 ta ogohlantirish (kelmaslik) bor. Bir vaqtning o'zida faqat 1 ta faol bron qilish mumkin; 3-ogohlantirish 30 kunlik blokirovka keltirib chiqaradi.",
      maxOneActiveError:
        "2 ta ogohlantirish sababli bir vaqtda faqat 1 ta faol bron qilishingiz mumkin. Avval mavjud broningizni yakunlang yoki bekor qiling.",
      lateCancelWarning:
        "Diqqat: uchrashuvga 2 soatdan kam vaqt qoldi. Kech bekor qilish hisobingizga +1 ogohlantirish qo'shadi.",
    },
  },
  ru: {
    brand: {
      name: "BRONIM",
      tagline: "Онлайн-запись в барбершопы по всему Узбекистану",
    },
    nav: {
      discover: "Барбершопы",
      forBusiness: "Для бизнеса",
      login: "Войти",
      register: "Регистрация",
      dashboard: "Кабинет владельца",
      signOut: "Выйти",
      myBookings: "Мои записи",
      businessPortal: "Кабинет бизнеса",
      roleOwner: "Владелец",
      roleCustomer: "Клиент",
      signingOut: "Выход...",
      switchToLight: "Переключить на светлую тему",
      switchToDark: "Переключить на тёмную тему",
    },
    home: {
      badge: "Ташкент, Самарканд, Бухара и весь Узбекистан",
      heroTitle: "Найдите своего барбера за пару секунд",
      heroSubtitle:
        "Выбирайте лучшие барбершопы, сравнивайте точные цены в UZS и бронируйте удобное время по Ташкенту.",
      searchPlaceholder: "Стрижка, борода, фейд или название барбершопа...",
      cityPlaceholder: "Ташкент",
      searchButton: "Найти",
      popularCities: "Популярные города",
      featuredTitle: "Рекомендуемые барбершопы",
      featuredSubtitle:
        "Проверенные мастера, прозрачные цены и мгновенная онлайн-запись.",
      nextSlot: "Ближайшее окно",
      fromPrice: "от",
      bookNow: "Записаться",
      tashkentTimeLabel: "Время в Ташкенте (UTC+5)",
      ownerCtaTitle: "Управляете барбершопом?",
      ownerCtaSubtitle:
        "Ведите расписание, команду барберов, прайс-лист и базу клиентов в одной удобной системе.",
      ownerCtaButton: "Открыть кабинет бизнеса",
      allCities: "Все города",
      clearFilters: "Сбросить фильтры",
      noShopsTitle: "Барбершопы не найдены",
      noShopsDesc: "Измените поисковый запрос или выберите другой город.",
      reviewsWord: "отз.",
      noReviewsYet: "Новый",
      loadingShops: "Загрузка барбершопов...",
      shopsFound: "барбершопов найдено",
    },
    auth: {
      loginTitle: "Вход в аккаунт",
      loginSubtitle: "Доступ к вашим записям или панели управления барбершопом",
      registerTitle: "Создать аккаунт",
      registerSubtitle:
        "Записывайтесь как клиент или подключите свой барбершоп",
      emailLabel: "Электронная почта",
      emailPlaceholder: "aziz@example.uz",
      passwordLabel: "Пароль",
      passwordPlaceholder: "Минимум 6 символов",
      fullNameLabel: "Полное имя",
      fullNamePlaceholder: "Азизбек Каримов",
      phoneLabel: "Номер телефона",
      phonePlaceholder: "90 123 45 67",
      phoneInvalid: "Введите корректный номер телефона.",
      roleLabel: "Тип аккаунта",
      roleCustomer: "Клиент",
      roleCustomerDesc: "Поиск барбершопов и онлайн-запись",
      roleOwner: "Владелец барбершопа",
      roleOwnerDesc: "Управление салоном, мастерами и записями",
      loginButton: "Войти",
      registerButton: "Зарегистрироваться",
      submitting: "Подождите...",
      noAccount: "Нет аккаунта?",
      haveAccount: "Уже есть аккаунт?",
      registerLink: "Зарегистрироваться",
      loginLink: "Войти",
      checkEmailNotice:
        "Аккаунт создан! Подтвердите электронную почту или выполните вход.",
      genericError: "Произошла ошибка. Проверьте данные и попробуйте снова.",
      profileSaveError:
        "Аккаунт создан, но не удалось сохранить профиль. Попробуйте позже.",
    },
    biz: {
      portalLabel: "Кабинет бизнеса",
      overview: "Обзор",
      calendar: "Расписание",
      services: "Услуги",
      barbers: "Барберы",
      clients: "Клиенты",
      billing: "Подписка и оплата",
      settings: "Профиль",
      welcomeTitle: "Панель управления барбершопом",
      welcomeSubtitle:
        "Следите за сегодняшними записями, выручкой и загрузкой мастеров.",
      todayBookings: "Записи сегодня",
      todayRevenue: "Выручка за день",
      activeBarbers: "Активные барберы",
      totalServices: "Услуги в прайсе",
      avgRating: "Средний рейтинг",
      upcomingTitle: "Ближайшие записи",
      upcomingSubtitle: "Все слоты отображаются по времени Asia/Tashkent (UTC+5).",
      noUpcomingBookings: "Пока нет записей",
      noUpcomingBookingsDesc:
        "Когда клиенты запишутся онлайн, все бронирования появятся здесь.",
      timezoneNote: "Часовой пояс: Asia/Tashkent (UTC+5)",
      backToMarketplace: "На главную",
      statusConfirmed: "Подтверждено",
      statusPending: "Ожидает",
      statusCompleted: "Завершено",
      statusCancelled: "Отменено",
      statusNoShow: "Неявка",
      statusBlocked: "Заблокировано",
      bioLink: {
        title: "Прямая ссылка для записи (Instagram / Telegram)",
        helper:
          "Вставьте эту короткую ссылку в шапку профиля Instagram (Bio) или в Telegram-канал, чтобы клиенты сразу попадали на выбор услуги и запись.",
        copyButton: "Копировать ссылку",
        copied: "Скопировано!",
        openPreview: "Открыть",
      },
      common: {
        loading: "Загрузка...",
        save: "Сохранить",
        saving: "Сохранение...",
        saved: "Сохранено",
        cancel: "Отмена",
        edit: "Изменить",
        delete: "Удалить",
        add: "Добавить",
        active: "Активен",
        inactive: "Неактивен",
        signInRequired: "Войдите в аккаунт",
        signInRequiredDesc:
          "Для управления барбершопом войдите в аккаунт владельца.",
        signInButton: "Перейти ко входу",
        registerAsOwnerButton: "Зарегистрироваться как владелец",
        createShopFirst: "Сначала создайте профиль барбершопа",
        createShopFirstDesc:
          "Заполните информацию о салоне перед добавлением барберов и услуг.",
        goToSettings: "Открыть профиль салона",
        genericError: "Произошла ошибка. Попробуйте снова.",
      },
      cities: {
        Tashkent: "Ташкент",
        "Tashkent Region": "Ташкентская область",
        Samarkand: "Самарканд",
        Bukhara: "Бухара",
        Namangan: "Наманган",
        Andijan: "Андижан",
        Fergana: "Фергана",
      },
      settingsPage: {
        title: "Профиль барбершопа",
        subtitle: "Управляйте названием, адресом, контактами и описанием на двух языках.",
        onboardingBadge: "Запуск нового барбершопа",
        createTitle: "Создайте профиль барбершопа",
        editTitle: "Данные барбершопа",
        nameLabel: "Название барбершопа",
        namePlaceholder: "Например: Qoraqosh Barber Club",
        slugLabel: "URL-адрес (Slug)",
        slugPrefix: "bronim.uz/",
        slugHint: "Генерируется автоматически — латиница, цифры и дефис.",
        regenerateSlug: "Сгенерировать",
        cityLabel: "Город",
        districtLabel: "Район",
        districtPlaceholder: "Например: Мирзо-Улугбекский район",
        addressLabel: "Адрес",
        addressPlaceholder: "Проспект Амира Темура, 45",
        phoneLabel: "Телефон",
        descriptionUzLabel: "Описание (Узбекский)",
        descriptionUzPlaceholder:
          "Barbershopingiz, ustalar tajribasi va qulayliklar haqida yozing...",
        descriptionRuLabel: "Описание (Русский)",
        descriptionRuPlaceholder:
          "Расскажите о вашем барбершопе, опыте мастеров и атмосфере...",
        saveButton: "Сохранить изменения",
        createButton: "Создать барбершоп",
        savedMessage: "Профиль барбершопа успешно обновлён.",
        createdMessage: "Барбершоп успешно создан!",
        nameRequired: "Введите название барбершопа.",
        slugRequired: "Введите URL-адрес (slug).",
        galleryTitle: "Галерея и промо-фото салона",
        gallerySubtitle:
          "Загрузите фотографии интерьера, стрижек и атмосферы вашего барбершопа.",
        uploadPhotos: "Загрузить фото",
        uploading: "Загрузка...",
        setAsCover: "Сделать обложкой",
        coverBadge: "Обложка",
        deletePhoto: "Удалить",
        emptyGallery: "Фотографии ещё не загружены. Добавьте снимки салона, чтобы привлечь клиентов.",
        gallerySaved: "Фотографии успешно загружены.",
        photoDeleted: "Фотография удалена.",
        uploadError: "Не удалось загрузить фото.",
        saveShopFirstForGallery: "Сначала сохраните профиль барбершопа, чтобы загрузить фотографии.",
        coverTitle: "Обложка барбершопа (Cover)",
        coverSubtitle: "Это фото отображается на карточке вашего салона на главной странице.",
        uploadCover: "Загрузить обложку",
        replaceCover: "Заменить обложку",
        removeCover: "Удалить",
        noCoverYet: "Обложка ещё не выбрана",
        coverUpdated: "Обложка успешно обновлена.",
        coverRemoved: "Обложка удалена.",
        verificationSectionTitle: "Верификация барбершопа",
        verificationSectionDesc:
          "Укажите ссылку на Instagram или карту и загрузите фото фасада / свидетельства (Guvohnoma) для подтверждения бизнеса.",
        socialLinkLabel: "Ссылка на Instagram или Yandex Maps / 2GIS",
        socialLinkPlaceholder: "https://instagram.com/barbershop или ссылка на Yandex Maps / 2GIS",
        socialLinkHint: "Ссылка на страницу в Instagram, точку на Yandex Maps или 2GIS.",
        socialLinkRequired: "Укажите ссылку на Instagram, Yandex Maps или 2GIS.",
        proofPhotoLabel: "Фото фасада или свидетельства (Guvohnoma)",
        proofPhotoHint: "Загрузите фото вывески/входа барбершопа или свидетельства о регистрации.",
        uploadProofPhoto: "Загрузить фото для проверки",
        replaceProofPhoto: "Заменить фото",
        proofPhotoRequired: "Загрузите фото фасада или свидетельства (Guvohnoma).",
        addressRequired: "Введите адрес барбершопа.",
        phoneRequired: "Введите корректный номер телефона.",
        pendingBannerTitle: "Ваш барбершоп на проверке",
        pendingBannerDesc:
          "Ваш барбершоп находится на рассмотрении. После подтверждения администратором BRONIM запустится 30-дневный бесплатный пробный период, и салон появится в каталоге.",
        rejectedBannerTitle: "Верификация отклонена",
        rejectedBannerDesc:
          "Заявка была отклонена. Проверьте данные и обновите профиль или свяжитесь с поддержкой BRONIM.",
        verifiedBadge: "Проверен",
        pendingBadge: "На проверке",
        rejectedBadge: "Отклонён",
        telegramSectionTitle: "Уведомления в Telegram",
        telegramSectionDesc:
          "Получайте мгновенные уведомления в Telegram о новых записях, отменах и одобрении салона.",
        telegramChatIdLabel: "Telegram Chat ID",
        telegramChatIdPlaceholder: "Например: 123456789",
        telegramStep1: "1. Откройте бота BRONIM в Telegram и нажмите /start.",
        telegramStep2: "2. Напишите @userinfobot, чтобы узнать свой числовой Chat ID.",
        telegramStep3: "3. Вставьте Chat ID выше и сохраните профиль.",
      },
      billingPage: {
        title: "Подписка и оплата",
        subtitle: "Следите за сроком действия тарифа и продлевайте подписку на 30 дней.",
        currentPlanTitle: "Текущий тариф",
        planTrial: "30-дневный бесплатный пробный",
        planActive: "Активный месячный тариф",
        planExpired: "Срок истёк",
        daysRemaining: "дн. осталось",
        expiresOn: "Действует до",
        noExpiryYet: "Запустится после одобрения администратором",
        pricingTitle: "Месячный тариф BRONIM Pro",
        monthlyPrice: "200 000 UZS",
        perMonth: "/ мес",
        planFeature1: "Неограниченное число барберов, услуг и онлайн-записей",
        planFeature2: "Размещение в каталоге, фотогалерея и отзывы клиентов",
        planFeature3: "Мгновенные Telegram-уведомления о записях и отменах",
        paymentMethodsTitle: "Способы оплаты и продления",
        cardTransferTitle: "Перевод Payme / Click (Uzcard / Humo)",
        cardTransferDesc: "Переведите 200 000 UZS на карту ниже и отправьте чек в Telegram.",
        copyCard: "Копировать",
        copied: "Скопировано!",
        telegramRenewTitle: "Быстрая активация через Telegram",
        telegramRenewDesc: "Нажмите кнопку ниже, чтобы отправить скриншот чека с ID вашего салона для мгновенного продления.",
        sendReceiptBtn: "Отправить чек оплаты в Telegram",
        shopIdLabel: "ID салона",
      },
      barbersPage: {
        title: "Барберы и график работы",
        subtitle: "Управляйте командой и настраивайте 7-дневный график каждого мастера.",
        addBarber: "Добавить барбера",
        editBarber: "Редактировать барбера",
        emptyTitle: "Барберы ещё не добавлены",
        emptyDesc:
          "Добавьте первого мастера и укажите его рабочие часы по дням недели.",
        nameLabel: "Имя барбера",
        namePlaceholder: "Например: Жасур Тошматов",
        levelLabel: "Уровень",
        levels: {
          junior: "Junior",
          senior: "Senior",
          top: "Top Барбер",
        },
        bioUzLabel: "О мастере (UZ)",
        bioUzPlaceholder: "5 yillik tajriba, skin fade va klassik soch olish...",
        bioRuLabel: "О мастере (RU)",
        bioRuPlaceholder: "Опыт 5 лет, специалист по skin fade и классическим стрижкам...",
        activeToggle: "Барбер активен (доступен для записи)",
        deactivate: "Деактивировать",
        activate: "Активировать",
        scheduleTitle: "График работы на неделю",
        scheduleSubtitle: "Отметьте выходные дни и рабочее время для каждого дня.",
        dayOff: "Выходной",
        working: "Рабочий",
        startTime: "Начало",
        endTime: "Конец",
        days: {
          0: "Воскресенье",
          1: "Понедельник",
          2: "Вторник",
          3: "Среда",
          4: "Четверг",
          5: "Пятница",
          6: "Суббота",
        },
        shortDays: {
          0: "Вс",
          1: "Пн",
          2: "Вт",
          3: "Ср",
          4: "Чт",
          5: "Пт",
          6: "Сб",
        },
        scheduleBreaksTitle: "Выходные и перерывы (необязательно)",
        weeklyDaysOffLabel: "Еженедельные выходные",
        dailyBreakLabel: "Ежедневный перерыв",
        breakStartLabel: "Начало перерыва",
        breakEndLabel: "Конец перерыва",
        clearBreak: "Очистить",
        offBadgePrefix: "Вых:",
        breakBadgePrefix: "Перерыв:",
        breakInvalidError: "Время окончания перерыва должно быть позже начала.",
        saveButton: "Сохранить барбера",
        savedMessage: "Данные барбера и график работы сохранены.",
        nameRequired: "Введите имя барбера.",
        workingDaysCount: "раб. дн. / нед.",
      },
      servicesPage: {
        title: "Услуги и прайс-лист",
        subtitle: "Добавляйте услуги на узбекском и русском языках с ценами в UZS.",
        addService: "Добавить услугу",
        editService: "Редактировать услугу",
        emptyTitle: "Список услуг пуст",
        emptyDesc:
          "Добавьте стрижки, бритьё и комплексы, чтобы клиенты могли записаться.",
        nameUzLabel: "Название услуги (UZ)",
        nameUzPlaceholder: "Masalan: Skin Fade + Soqol",
        nameRuLabel: "Название услуги (RU)",
        nameRuPlaceholder: "Например: Skin Fade + Борода",
        durationLabel: "Длительность (минуты)",
        minutesShort: "мин",
        priceLabel: "Цена (UZS)",
        priceHint: "Отображение:",
        saveButton: "Сохранить услугу",
        deleteConfirm: "Вы уверены, что хотите удалить эту услугу?",
        savedMessage: "Услуга успешно сохранена.",
        deletedMessage: "Услуга удалена.",
        nameRequired: "Введите название услуги хотя бы на одном языке.",
        priceInvalid: "Введите корректную цену в UZS.",
      },
      calendarPage: {
        title: "Расписание записей",
        subtitle: "Ежедневная сетка мастеров по времени Asia/Tashkent (UTC+5).",
        emptyTitle: "Записей пока нет",
        emptyDesc: "Нажмите на свободный слот или создайте новую запись.",
        allBookings: "Все записи",
        today: "Сегодня",
        prevDay: "Предыдущий день",
        nextDay: "Следующий день",
        newBooking: "+ Новая запись",
        selectShop: "Выберите филиал",
        noBarbersTitle: "Нет активных барберов",
        noBarbersDesc:
          "Добавьте хотя бы одного активного мастера, чтобы пользоваться календарём.",
        goToBarbers: "Перейти к барберам",
        clickToBook: "Нажмите для записи",
        dayOff: "Выходной",
        blockedSlot: "Время закрыто",
        walkInClient: "Клиент",
        appointmentsCount: "зап.",
        modalTitle: "Новая запись",
        tabCustomer: "Запись клиента",
        tabBlock: "Закрыть время",
        barberLabel: "Барбер",
        startTimeLabel: "Время начала",
        endTimeLabel: "Время окончания",
        durationLabel: "Длительность",
        customerNameLabel: "Имя клиента",
        customerNamePlaceholder: "Например: Сардор Алимов",
        customerPhoneLabel: "Телефон",
        servicesLabel: "Услуги",
        noServicesHint: "Услуги не добавлены. Сначала добавьте их в разделе «Услуги».",
        selectServicesHint: "Выберите одну или несколько услуг",
        totalDuration: "Общее время",
        totalPrice: "Итого",
        initialStatusLabel: "Статус",
        blockReasonLabel: "Причина / комментарий",
        blockReasonPlaceholder: "Например: Обеденный перерыв или личные дела",
        quickReasons: {
          lunch: "Обед",
          errand: "Личные дела",
          break: "Перерыв",
        },
        createBookingBtn: "Сохранить запись",
        blockTimeBtn: "Закрыть слот",
        creating: "Сохранение...",
        barberRequired: "Выберите барбера.",
        customerNameRequired: "Введите имя клиента.",
        phoneInvalid: "Введите корректный номер телефона.",
        servicesRequired: "Выберите хотя бы одну услугу.",
        endTimeInvalid: "Время окончания должно быть позже начала.",
        drawerTitle: "Детали записи",
        blockDrawerTitle: "Закрытый слот",
        customerSection: "Клиент",
        appointmentSection: "Время и мастер",
        servicesSection: "Выбранные услуги",
        totalLabel: "Итоговая сумма",
        noServicesListed: "Услуги не указаны",
        actionsTitle: "Изменить статус",
        actionConfirm: "Подтвердить",
        actionComplete: "Завершить",
        actionNoShow: "Не пришёл",
        actionCancel: "Отменить",
        actionUnblock: "Открыть слот",
        updatingStatus: "Обновление...",
        overlapError: "Этот временной слот пересекается с существующей записью",
        bookingCreated: "Запись успешно создана.",
        timeBlocked: "Временной слот успешно закрыт.",
        statusUpdated: "Статус записи обновлён.",
        loadError: "Не удалось загрузить расписание.",
        updateError: "Не удалось обновить статус.",
        barberOffWarning: "Внимание: у этого барбера выходной в выбранный день.",
        barberBreakWarning: "Внимание: выбранное время пересекается с перерывом барбера.",
      },
    },
    shopProfile: {
      backToMarketplace: "Все барбершопы",
      notFoundTitle: "Барбершоп не найден",
      notFoundDesc: "Барбершоп по этому адресу не существует или был удалён.",
      tabServices: "Услуги",
      tabBarbers: "Барберы",
      tabReviews: "Отзывы",
      galleryTitle: "Фотогалерея салона",
      aboutTitle: "О барбершопе",
      bookNowCta: "Записаться онлайн",
      noServices: "Услуги пока не добавлены.",
      noBarbers: "Активные барберы пока не добавлены.",
      wizardTitle: "Онлайн-запись",
      step1Title: "1. Выберите услуги",
      step2Title: "2. Барбер и дата",
      step3Title: "3. Выберите время",
      step4Title: "4. Подтверждение",
      anyBarber: "Любой свободный барбер",
      anyBarberDesc: "Мы автоматически подберём свободного мастера на выбранное время",
      chooseDate: "Выберите дату",
      availableSlots: "Свободные слоты (Asia/Tashkent)",
      noSlotsForDate: "На эту дату свободных слотов нет. Выберите другой день.",
      barberOffOnDate:
        "У этого барбера выходной в выбранный день. Выберите другую дату или «Любой свободный барбер».",
      loadingSlots: "Подбираем свободные слоты...",
      customerName: "Ваше имя",
      customerNamePlaceholder: "Например: Азизбек Каримов",
      customerPhone: "Ваш телефон",
      summaryTitle: "Детали записи",
      confirmBooking: "Подтвердить запись",
      confirming: "Оформляем...",
      nextStep: "Далее",
      prevStep: "Назад",
      bookingConfirmedTitle: "Запись подтверждена!",
      bookingConfirmedDesc: "Ждём вас в барбершопе в выбранное время.",
      verifyTelegramTitle: "Подтвердите номер в Telegram",
      verifyTelegramDesc:
        "Ваш слот временно забронирован. Нажмите кнопку ниже и отправьте /start боту BRONIM в Telegram, чтобы мгновенно подтвердить запись.",
      openTelegramVerifyBtn: "Открыть Telegram для подтверждения",
      waitingForVerification: "Ожидаем подтверждение из Telegram...",
      bookAnother: "Записаться ещё раз",
      viewMyBookings: "Мои записи",
      doubleBookingError: "Этот слот только что заняли. Пожалуйста, выберите другое время.",
      selectServiceFirst: "Выберите хотя бы одну услугу.",
      selectSlotFirst: "Выберите удобное время.",
      nameAndPhoneRequired: "Введите имя и корректный номер телефона.",
      reviewsTitle: "Отзывы клиентов",
      noReviewsYet: "Отзывов пока нет. Оставьте первый отзыв!",
      writeReviewTitle: "Написать отзыв",
      yourRating: "Ваша оценка",
      yourName: "Ваше имя",
      yourNamePlaceholder: "Например: Жасур",
      yourComment: "Ваш комментарий",
      yourCommentPlaceholder: "Поделитесь впечатлениями о стрижке, мастере и атмосфере...",
      submitReview: "Отправить отзыв",
      submittingReview: "Отправка...",
      reviewSubmitted: "Спасибо! Ваш отзыв опубликован.",
      reviewCommentRequired: "Пожалуйста, напишите текст отзыва.",
      guestReviewer: "Клиент",
      basedOnReviews: "на основе отзывов:",
      bookingUnavailableTitle: "Онлайн-запись временно недоступна",
      bookingUnavailableDesc:
        "Онлайн-бронирование в этот барбершоп временно приостановлено. Пожалуйста, попробуйте позже или свяжитесь по телефону.",
    },
    myBookingsPage: {
      title: "Мои записи",
      subtitle: "Все ваши бронирования по времени Asia/Tashkent (UTC+5).",
      signInPrompt: "Войдите, чтобы увидеть свои записи",
      signInDesc: "Авторизуйтесь, чтобы просматривать предстоящие и прошлые визиты.",
      emptyTitle: "У вас пока нет записей",
      emptyDesc: "Выберите барбершоп и запишитесь онлайн на удобное время.",
      browseShops: "Найти барбершоп",
      upcoming: "Предстоящие",
      past: "Прошедшие",
      phoneLookupTitle: "Поиск записей по номеру телефона",
      phoneLookupDesc: "Введите номер телефона, чтобы найти гостевые бронирования.",
      phoneLookupBtn: "Найти записи",
      searching: "Поиск...",
      phoneInvalid: "Введите корректный номер телефона.",
      showingForPhone: "Записи для номера:",
      clearLookup: "Сбросить",
      cancelBooking: "Отменить запись",
      confirmCancelPrompt: "Вы уверены, что хотите отменить эту запись?",
      confirmCancelYes: "Да, отменить",
      confirmCancelNo: "Нет",
      cancelling: "Отмена...",
      cancelledSuccess: "Запись отменена, временной слот освобождён.",
      cancelError: "Не удалось отменить запись.",
      noUpcoming: "Предстоящих записей нет.",
      noPast: "Прошедших записей нет.",
      orSignIn: "или войдите в аккаунт",
    },
    legal: {
      privacyLinkLabel: "Политика конфиденциальности и условия",
      bookingConsentPrefix: "Подтверждая запись, вы соглашаетесь с документом BRONIM:",
      onboardingConsentPrefix: "Регистрируя барбершоп, вы соглашаетесь с документом BRONIM:",
      pageBadge: "Правовая информация",
      pageTitle: "Политика конфиденциальности и условия использования",
      pageSubtitle:
        "Прозрачные правила защиты данных и взаимодействия между клиентами, барбершопами-партнёрами и платформой BRONIM.",
      lastUpdatedLabel: "Последнее обновление:",
      lastUpdatedDate: "2 декабря 2026 г.",
      backHome: "Вернуться на главную",
      contactTelegramLabel: "Поддержка в Telegram",
      sections: {
        customer: {
          title: "1. Конфиденциальность и защита данных клиентов",
          summary:
            "Мы собираем только минимальные данные, необходимые для бронирования кресла и подтверждения визита.",
          bullets: [
            "Собираются только ваше имя, номер телефона и детали записи (барбер, услуги, дата и время).",
            "Данные передаются исключительно выбранному вами барбершопу; они никогда не продаются и не передаются сторонним рекламным сетям.",
            "Обработка данных соответствует Закону Республики Узбекистан «О персональных данных» (ЗРУ-547 / O'RQ-547). Вы можете в любой момент запросить удаление своих данных.",
          ],
        },
        partner: {
          title: "2. Права барбершопов-партнёров и владение данными",
          summary:
            "Барбершопы сохраняют полное право собственности на свои профили, графики и базу записей.",
          bullets: [
            "Барбершопы полностью владеют своим профилем салона, прайс-листом, расписанием мастеров и историей записей клиентов.",
            "Telegram Chat ID используется исключительно для мгновенных уведомлений о новых записях, отменах, одобрении и продлении подписки.",
            "Прозрачные условия SaaS: 30-дневный бесплатный пробный период, фиксированная ежемесячная подписка с 0% комиссии с каждой записи и возможность отмены в любой момент.",
          ],
        },
        platform: {
          title: "3. Роль платформы и ограничение ответственности",
          summary:
            "BRONIM выступает исключительно как независимый поставщик программного обеспечения для онлайн-записи.",
          bullets: [
            "BRONIM является независимой SaaS-платформой онлайн-записи и информационным посредником.",
            "BRONIM не несёт ответственности за качество стрижки или услуг, санитарное состояние в салоне, ценовые споры, прямые расчёты между клиентом и барбершопом или внезапные изменения графика со стороны салона.",
            "Клиенты обязуются указывать корректный номер телефона и заранее отменять запись при невозможности визита. BRONIM оставляет за собой право блокировать спам/ложные бронирования и приостанавливать аккаунты за нарушение правил или при истечении подписки.",
          ],
        },
        security: {
          title: "4. Меры безопасности и контакты",
          summary:
            "Мы защищаем данные с помощью шифрования и строгого контроля доступа к базе данных.",
          bullets: [
            "Все соединения защищены шифрованием HTTPS, а в базе данных применяются политики безопасности на уровне строк (RLS).",
            "По вопросам конфиденциальности, сотрудничества или для запроса на удаление персональных данных свяжитесь с нами в Telegram ниже.",
          ],
        },
      },
    },
    reputation: {
      markNoShow: "Неявка",
      markComplete: "Завершить",
      oneNoShowBadge: "⚠️ 1 неявка",
      multiNoShowSuffix: "неявки",
      blockedTitle: "Онлайн-запись временно ограничена",
      blockedDescPrefix:
        "Из-за неоднократных неявок или поздних отмен этот номер временно ограничен. Ограничение действует до:",
      twoStrikeWarning:
        "Внимание: у этого номера уже 2 предупреждения (неявки). Доступна максимум 1 активная запись одновременно; 3-е нарушение приведёт к блокировке на 30 дней.",
      maxOneActiveError:
        "Из-за 2 предупреждений вы можете иметь только 1 активную запись одновременно. Завершите или отмените текущую запись.",
      lateCancelWarning:
        "Внимание: до визита осталось менее 2 часов. Поздняя отмена добавит +1 предупреждение к вашему номеру.",
    },
  },
  en: {
    brand: {
      name: "BRONIM",
      tagline: "Online barbershop booking across Uzbekistan",
    },
    nav: {
      discover: "Barbershops",
      forBusiness: "For Business",
      login: "Sign In",
      register: "Sign Up",
      dashboard: "Owner Dashboard",
      signOut: "Log out",
      myBookings: "My Bookings",
      businessPortal: "Business Portal",
      roleOwner: "Owner",
      roleCustomer: "Customer",
      signingOut: "Signing out...",
      switchToLight: "Switch to light theme",
      switchToDark: "Switch to dark theme",
    },
    home: {
      badge: "Tashkent, Samarkand, Bukhara & all of Uzbekistan",
      heroTitle: "Book your next barber in seconds",
      heroSubtitle:
        "Discover top-rated barbershops, compare transparent UZS pricing, and reserve convenient slots in Tashkent time.",
      searchPlaceholder: "Haircut, beard trim, skin fade, or barbershop...",
      cityPlaceholder: "Tashkent",
      searchButton: "Search",
      popularCities: "Popular cities",
      featuredTitle: "Featured barbershops",
      featuredSubtitle:
        "Verified barbers, clear UZS prices, and instant online booking.",
      nextSlot: "Next available",
      fromPrice: "from",
      bookNow: "Book now",
      tashkentTimeLabel: "Tashkent time (UTC+5)",
      ownerCtaTitle: "Own a barbershop?",
      ownerCtaSubtitle:
        "Manage your schedule, barbers, service menu, and clients from one clean business dashboard.",
      ownerCtaButton: "Open Business Portal",
      allCities: "All cities",
      clearFilters: "Clear filters",
      noShopsTitle: "No barbershops found",
      noShopsDesc: "Try adjusting your search query or choosing another city.",
      reviewsWord: "reviews",
      noReviewsYet: "New",
      loadingShops: "Loading barbershops...",
      shopsFound: "barbershops found",
    },
    auth: {
      loginTitle: "Sign in to your account",
      loginSubtitle: "Access your bookings or barbershop management dashboard",
      registerTitle: "Create your account",
      registerSubtitle:
        "Book appointments as a customer or register your barbershop",
      emailLabel: "Email address",
      emailPlaceholder: "aziz@example.uz",
      passwordLabel: "Password",
      passwordPlaceholder: "At least 6 characters",
      fullNameLabel: "Full name",
      fullNamePlaceholder: "Azizbek Karimov",
      phoneLabel: "Phone number",
      phonePlaceholder: "90 123 45 67",
      phoneInvalid: "Please enter a valid phone number.",
      roleLabel: "Account type",
      roleCustomer: "Customer",
      roleCustomerDesc: "Find barbershops and book online",
      roleOwner: "Barbershop Owner",
      roleOwnerDesc: "Manage your shop, barbers, and bookings",
      loginButton: "Log in",
      registerButton: "Create account",
      submitting: "Please wait...",
      noAccount: "Don't have an account?",
      haveAccount: "Already have an account?",
      registerLink: "Sign up",
      loginLink: "Log in",
      checkEmailNotice:
        "Account created! Please confirm your email address or sign in to continue.",
      genericError: "Something went wrong. Please check your details and try again.",
      profileSaveError:
        "Account created, but we couldn't save your profile. Please try again later.",
    },
    biz: {
      portalLabel: "Business Portal",
      overview: "Overview",
      calendar: "Calendar",
      services: "Services",
      barbers: "Barbers",
      clients: "Clients",
      billing: "Subscription & Billing",
      settings: "Shop Profile",
      welcomeTitle: "Barbershop Dashboard",
      welcomeSubtitle:
        "Track today's bookings, revenue, and barber availability in real time.",
      todayBookings: "Today's bookings",
      todayRevenue: "Today's revenue",
      activeBarbers: "Active barbers",
      totalServices: "Active services",
      avgRating: "Average rating",
      upcomingTitle: "Upcoming appointments",
      upcomingSubtitle: "All times are displayed in Asia/Tashkent (UTC+5).",
      noUpcomingBookings: "No bookings yet",
      noUpcomingBookingsDesc:
        "Once clients book online, upcoming appointments will appear here.",
      timezoneNote: "Timezone: Asia/Tashkent (UTC+5)",
      backToMarketplace: "Back to marketplace",
      statusConfirmed: "Confirmed",
      statusPending: "Pending",
      statusCompleted: "Completed",
      statusCancelled: "Cancelled",
      statusNoShow: "No-Show",
      statusBlocked: "Blocked",
      bioLink: {
        title: "Your Direct Booking Link (Instagram / Telegram)",
        helper:
          "Paste this short link into your Instagram Bio website field or Telegram channel so clients land directly on Step 1 of booking.",
        copyButton: "Copy Link",
        copied: "Copied!",
        openPreview: "Preview",
      },
      common: {
        loading: "Loading...",
        save: "Save",
        saving: "Saving...",
        saved: "Saved",
        cancel: "Cancel",
        edit: "Edit",
        delete: "Delete",
        add: "Add",
        active: "Active",
        inactive: "Inactive",
        signInRequired: "Sign in required",
        signInRequiredDesc:
          "Please sign in with your owner account to manage your barbershop.",
        signInButton: "Go to sign in",
        registerAsOwnerButton: "Register as Barbershop Owner",
        createShopFirst: "Create your barbershop first",
        createShopFirstDesc:
          "Set up your shop profile before adding barbers and services.",
        goToSettings: "Open Shop Profile",
        genericError: "Something went wrong. Please try again.",
      },
      cities: {
        Tashkent: "Tashkent",
        "Tashkent Region": "Tashkent Region",
        Samarkand: "Samarkand",
        Bukhara: "Bukhara",
        Namangan: "Namangan",
        Andijan: "Andijan",
        Fergana: "Fergana",
      },
      settingsPage: {
        title: "Shop Profile",
        subtitle: "Manage your barbershop name, location, phone, and bilingual descriptions.",
        onboardingBadge: "New Shop Onboarding",
        createTitle: "Set up your barbershop",
        editTitle: "Barbershop details",
        nameLabel: "Barbershop name",
        namePlaceholder: "e.g. Qoraqosh Barber Club",
        slugLabel: "URL Slug",
        slugPrefix: "bronim.uz/",
        slugHint: "Auto-generated from name. Lowercase letters, numbers, and hyphens only.",
        regenerateSlug: "Auto-generate",
        cityLabel: "City",
        districtLabel: "District",
        districtPlaceholder: "e.g. Mirzo Ulugbek district",
        addressLabel: "Street address",
        addressPlaceholder: "45 Amir Temur Avenue",
        phoneLabel: "Phone number",
        descriptionUzLabel: "Description (Uzbek)",
        descriptionUzPlaceholder:
          "Barbershopingiz, ustalar tajribasi va qulayliklar haqida yozing...",
        descriptionRuLabel: "Description (Russian)",
        descriptionRuPlaceholder:
          "Расскажите о вашем барбершопе, опыте мастеров и атмосфере...",
        saveButton: "Save changes",
        createButton: "Create barbershop",
        savedMessage: "Shop profile updated successfully.",
        createdMessage: "Barbershop created successfully!",
        nameRequired: "Please enter your barbershop name.",
        slugRequired: "Please enter a valid URL slug.",
        galleryTitle: "Shop Gallery & Promotional Photos",
        gallerySubtitle:
          "Upload photos of your interior, haircuts, and barbershop atmosphere.",
        uploadPhotos: "Upload photos",
        uploading: "Uploading...",
        setAsCover: "Set as cover",
        coverBadge: "Cover photo",
        deletePhoto: "Delete",
        emptyGallery: "No photos uploaded yet. Add shop photos to stand out in the marketplace.",
        gallerySaved: "Photos uploaded successfully.",
        photoDeleted: "Photo removed.",
        uploadError: "Failed to upload photo.",
        saveShopFirstForGallery: "Save your shop profile first to upload gallery photos.",
        coverTitle: "Shop Cover Image",
        coverSubtitle: "This photo is displayed on your barbershop card in the public marketplace.",
        uploadCover: "Upload Cover",
        replaceCover: "Replace Cover",
        removeCover: "Remove",
        noCoverYet: "No cover image set yet",
        coverUpdated: "Shop cover image updated.",
        coverRemoved: "Shop cover image removed.",
        verificationSectionTitle: "Business Verification",
        verificationSectionDesc:
          "Submit your Instagram or map link and upload a storefront or Guvohnoma certificate photo so BRONIM Admin can verify your shop.",
        socialLinkLabel: "Instagram URL or Yandex Maps / 2GIS Link",
        socialLinkPlaceholder: "https://instagram.com/yourshop or Yandex Maps / 2GIS link",
        socialLinkHint: "Provide a link to your Instagram profile, Yandex Maps, or 2GIS listing.",
        socialLinkRequired: "Please provide your Instagram, Yandex Maps, or 2GIS link.",
        proofPhotoLabel: "Storefront / Guvohnoma Certificate Photo",
        proofPhotoHint: "Upload a clear photo of your shop storefront or business registration certificate (Guvohnoma).",
        uploadProofPhoto: "Upload Verification Photo",
        replaceProofPhoto: "Replace Photo",
        proofPhotoRequired: "Please upload a storefront or Guvohnoma certificate photo.",
        addressRequired: "Please enter your street address.",
        phoneRequired: "Please enter a valid phone number.",
        pendingBannerTitle: "Your barbershop is under review",
        pendingBannerDesc:
          "Your barbershop is under review. Once verified by BRONIM Admin, your 30-day free trial will start and your shop will go live on the marketplace.",
        rejectedBannerTitle: "Verification not approved",
        rejectedBannerDesc:
          "Your verification request was not approved. Please review your shop details or contact BRONIM support.",
        verifiedBadge: "Verified",
        pendingBadge: "Pending Review",
        rejectedBadge: "Rejected",
        telegramSectionTitle: "Telegram Notifications",
        telegramSectionDesc:
          "Receive instant Telegram alerts for new bookings, cancellations, and shop approval.",
        telegramChatIdLabel: "Telegram Chat ID",
        telegramChatIdPlaceholder: "e.g. 123456789",
        telegramStep1: "1. Open the BRONIM Telegram bot and press /start.",
        telegramStep2: "2. Message @userinfobot on Telegram to get your numeric Chat ID.",
        telegramStep3: "3. Paste your Chat ID above and save your shop profile.",
      },
      billingPage: {
        title: "Subscription & Billing",
        subtitle: "Track your plan status, remaining days, and renew your monthly subscription.",
        currentPlanTitle: "Current Plan Status",
        planTrial: "30-Day Free Trial",
        planActive: "Active Monthly Plan",
        planExpired: "Expired",
        daysRemaining: "days remaining",
        expiresOn: "Expires on",
        noExpiryYet: "Starts once verified by BRONIM Admin",
        pricingTitle: "BRONIM Pro Monthly Plan",
        monthlyPrice: "200 000 UZS",
        perMonth: "/ month",
        planFeature1: "Unlimited barbers, services, and daily online bookings",
        planFeature2: "Public marketplace listing, photo gallery, and customer reviews",
        planFeature3: "Instant Telegram notifications for new bookings and cancellations",
        paymentMethodsTitle: "Renewal & Payment Options",
        cardTransferTitle: "Payme / Click Transfer (Uzcard / Humo)",
        cardTransferDesc: "Transfer 200 000 UZS via Payme or Click to the card below, then send your receipt via Telegram.",
        copyCard: "Copy",
        copied: "Copied!",
        telegramRenewTitle: "Direct Telegram Renewal Request",
        telegramRenewDesc: "Send your payment screenshot directly to BRONIM support with your shop name and ID pre-filled for instant activation.",
        sendReceiptBtn: "Send Payment Receipt via Telegram",
        shopIdLabel: "Shop ID",
      },
      barbersPage: {
        title: "Barbers & Working Hours",
        subtitle: "Manage your team and configure each barber's 7-day weekly schedule.",
        addBarber: "Add barber",
        editBarber: "Edit barber",
        emptyTitle: "No barbers yet",
        emptyDesc:
          "Add your first barber and set their weekly working hours.",
        nameLabel: "Barber name",
        namePlaceholder: "e.g. Jasur Toshmatov",
        levelLabel: "Experience level",
        levels: {
          junior: "Junior",
          senior: "Senior",
          top: "Top Barber",
        },
        bioUzLabel: "Bio (Uzbek)",
        bioUzPlaceholder: "5 yillik tajriba, skin fade va klassik soch olish...",
        bioRuLabel: "Bio (Russian)",
        bioRuPlaceholder: "Опыт 5 лет, мастер skin fade и классических стрижек...",
        activeToggle: "Barber is active (available for booking)",
        deactivate: "Deactivate",
        activate: "Activate",
        scheduleTitle: "Weekly working hours",
        scheduleSubtitle: "Toggle days off and set start/end times for each day of the week.",
        dayOff: "Day Off",
        working: "Working",
        startTime: "Start",
        endTime: "End",
        days: {
          0: "Sunday",
          1: "Monday",
          2: "Tuesday",
          3: "Wednesday",
          4: "Thursday",
          5: "Friday",
          6: "Saturday",
        },
        shortDays: {
          0: "Sun",
          1: "Mon",
          2: "Tue",
          3: "Wed",
          4: "Thu",
          5: "Fri",
          6: "Sat",
        },
        scheduleBreaksTitle: "Schedule & Breaks (Optional)",
        weeklyDaysOffLabel: "Weekly Days Off",
        dailyBreakLabel: "Daily Break Time",
        breakStartLabel: "Break Start",
        breakEndLabel: "Break End",
        clearBreak: "Clear",
        offBadgePrefix: "Off:",
        breakBadgePrefix: "Break:",
        breakInvalidError: "Break end time must be after break start time.",
        saveButton: "Save barber",
        savedMessage: "Barber profile and weekly schedule saved.",
        nameRequired: "Please enter the barber's name.",
        workingDaysCount: "working days / week",
      },
      servicesPage: {
        title: "Services & Pricing",
        subtitle: "Create your service menu in Uzbek and Russian with clear UZS prices.",
        addService: "Add service",
        editService: "Edit service",
        emptyTitle: "No services yet",
        emptyDesc:
          "Add haircuts, beard trims, and packages so customers can book online.",
        nameUzLabel: "Service name (Uzbek)",
        nameUzPlaceholder: "e.g. Skin Fade + Soqol",
        nameRuLabel: "Service name (Russian)",
        nameRuPlaceholder: "e.g. Skin Fade + Борода",
        durationLabel: "Duration (minutes)",
        minutesShort: "min",
        priceLabel: "Price (UZS)",
        priceHint: "Display preview:",
        saveButton: "Save service",
        deleteConfirm: "Are you sure you want to delete this service?",
        savedMessage: "Service saved successfully.",
        deletedMessage: "Service deleted.",
        nameRequired: "Please enter a service name in at least one language.",
        priceInvalid: "Please enter a valid price in UZS.",
      },
      calendarPage: {
        title: "Booking Calendar",
        subtitle: "Daily barber schedule in Asia/Tashkent (UTC+5) time.",
        emptyTitle: "No appointments scheduled",
        emptyDesc: "Click any open time slot or create a new booking.",
        allBookings: "All appointments",
        today: "Today",
        prevDay: "Previous day",
        nextDay: "Next day",
        newBooking: "+ New Booking",
        selectShop: "Select shop",
        noBarbersTitle: "No active barbers",
        noBarbersDesc:
          "Add at least one active barber to start managing daily appointments.",
        goToBarbers: "Go to Barbers",
        clickToBook: "Click to book",
        dayOff: "Day off",
        blockedSlot: "Blocked Time",
        walkInClient: "Walk-in Client",
        appointmentsCount: "bookings",
        modalTitle: "New Appointment",
        tabCustomer: "Customer Booking",
        tabBlock: "Block Time",
        barberLabel: "Barber",
        startTimeLabel: "Start time",
        endTimeLabel: "End time",
        durationLabel: "Duration",
        customerNameLabel: "Customer name",
        customerNamePlaceholder: "e.g. Sardor Alimov",
        customerPhoneLabel: "Phone number",
        servicesLabel: "Services",
        noServicesHint: "No services found. Add services in the Services tab first.",
        selectServicesHint: "Select one or more services",
        totalDuration: "Total duration",
        totalPrice: "Total price",
        initialStatusLabel: "Status",
        blockReasonLabel: "Reason / note",
        blockReasonPlaceholder: "e.g. Lunch break or personal errand",
        quickReasons: {
          lunch: "Lunch break",
          errand: "Personal errand",
          break: "Short break",
        },
        createBookingBtn: "Save booking",
        blockTimeBtn: "Block time",
        creating: "Saving...",
        barberRequired: "Please select a barber.",
        customerNameRequired: "Please enter the customer's name.",
        phoneInvalid: "Please enter a valid phone number.",
        servicesRequired: "Please select at least one service.",
        endTimeInvalid: "End time must be after start time.",
        drawerTitle: "Booking Details",
        blockDrawerTitle: "Blocked Time",
        customerSection: "Customer",
        appointmentSection: "Schedule & Barber",
        servicesSection: "Services",
        totalLabel: "Total price",
        noServicesListed: "No services listed",
        actionsTitle: "Update status",
        actionConfirm: "Confirm",
        actionComplete: "Complete",
        actionNoShow: "No-Show",
        actionCancel: "Cancel",
        actionUnblock: "Unblock Slot",
        updatingStatus: "Updating...",
        overlapError: "This time slot overlaps with an existing booking",
        bookingCreated: "Booking created successfully.",
        timeBlocked: "Time slot blocked successfully.",
        statusUpdated: "Booking status updated.",
        loadError: "Failed to load calendar data.",
        updateError: "Failed to update booking status.",
        barberOffWarning: "Note: this barber is marked off on this day.",
        barberBreakWarning: "Note: this time overlaps with the barber's daily break.",
      },
    },
    shopProfile: {
      backToMarketplace: "All barbershops",
      notFoundTitle: "Barbershop not found",
      notFoundDesc: "We couldn't find a barbershop at this link.",
      tabServices: "Services",
      tabBarbers: "Barbers",
      tabReviews: "Reviews",
      galleryTitle: "Shop Gallery",
      aboutTitle: "About this shop",
      bookNowCta: "Book Appointment",
      noServices: "No services listed yet.",
      noBarbers: "No active barbers listed yet.",
      wizardTitle: "Book an Appointment",
      step1Title: "1. Select Services",
      step2Title: "2. Barber & Date",
      step3Title: "3. Pick a Time",
      step4Title: "4. Confirm Booking",
      anyBarber: "Any Available Barber",
      anyBarberDesc: "We'll automatically match you with an available barber",
      chooseDate: "Choose date",
      availableSlots: "Available slots (Asia/Tashkent)",
      noSlotsForDate: "No available time slots for this date. Please try another day.",
      barberOffOnDate:
        "This barber is off on this day. Please choose another date or select Any Available Barber.",
      loadingSlots: "Checking available slots...",
      customerName: "Your name",
      customerNamePlaceholder: "e.g. Azizbek Karimov",
      customerPhone: "Phone number",
      summaryTitle: "Booking Summary",
      confirmBooking: "Confirm Booking",
      confirming: "Confirming...",
      nextStep: "Continue",
      prevStep: "Back",
      bookingConfirmedTitle: "Booking Confirmed!",
      bookingConfirmedDesc: "Your appointment is locked in. See you at the shop!",
      verifyTelegramTitle: "Verify your phone via Telegram",
      verifyTelegramDesc:
        "Your time slot is temporarily held. Tap the button below and press Start in our Telegram bot to verify your number and confirm your booking.",
      openTelegramVerifyBtn: "Open Telegram to Verify",
      waitingForVerification: "Waiting for Telegram verification...",
      bookAnother: "Book another appointment",
      viewMyBookings: "View My Bookings",
      doubleBookingError: "This time slot was just taken. Please pick another slot.",
      selectServiceFirst: "Please select at least one service.",
      selectSlotFirst: "Please select an available time slot.",
      nameAndPhoneRequired: "Please enter your name and a valid phone number.",
      reviewsTitle: "Customer Reviews",
      noReviewsYet: "No reviews yet. Be the first to share your experience!",
      writeReviewTitle: "Write a Review",
      yourRating: "Your rating",
      yourName: "Your name",
      yourNamePlaceholder: "e.g. Jasur",
      yourComment: "Your comment",
      yourCommentPlaceholder: "Tell others about the haircut, barber, and atmosphere...",
      submitReview: "Submit Review",
      submittingReview: "Submitting...",
      reviewSubmitted: "Thank you! Your review has been posted.",
      reviewCommentRequired: "Please write a short comment for your review.",
      guestReviewer: "Customer",
      basedOnReviews: "based on reviews:",
      bookingUnavailableTitle: "Online booking temporarily unavailable",
      bookingUnavailableDesc:
        "Online appointments for this barbershop are currently paused. Please try again later or call the shop directly.",
    },
    myBookingsPage: {
      title: "My Bookings",
      subtitle: "All your appointments in Asia/Tashkent (UTC+5) time.",
      signInPrompt: "Sign in to view your bookings",
      signInDesc: "Log in to see your upcoming and past barbershop appointments.",
      emptyTitle: "No bookings yet",
      emptyDesc: "Explore barbershops near you and book your first appointment.",
      browseShops: "Browse Barbershops",
      upcoming: "Upcoming",
      past: "Past",
      phoneLookupTitle: "Look up bookings by phone",
      phoneLookupDesc: "Enter your phone number to view or cancel guest appointments.",
      phoneLookupBtn: "Find Bookings",
      searching: "Searching...",
      phoneInvalid: "Please enter a valid phone number.",
      showingForPhone: "Showing bookings for:",
      clearLookup: "Clear",
      cancelBooking: "Cancel Booking",
      confirmCancelPrompt: "Are you sure you want to cancel this appointment?",
      confirmCancelYes: "Yes, cancel",
      confirmCancelNo: "Keep",
      cancelling: "Cancelling...",
      cancelledSuccess: "Appointment cancelled and time slot released.",
      cancelError: "Failed to cancel appointment.",
      noUpcoming: "No upcoming appointments.",
      noPast: "No past appointments.",
      orSignIn: "or sign in to your account",
    },
    legal: {
      privacyLinkLabel: "Privacy Policy & Terms",
      bookingConsentPrefix: "By confirming this booking, you agree to BRONIM's",
      onboardingConsentPrefix: "By registering your barbershop, you agree to BRONIM's",
      pageBadge: "Legal & Compliance",
      pageTitle: "Privacy Policy & Terms of Use",
      pageSubtitle:
        "Clear rules designed to protect customers, partner barbershops, and the BRONIM platform.",
      lastUpdatedLabel: "Last updated:",
      lastUpdatedDate: "December 2, 2026",
      backHome: "Back to marketplace",
      contactTelegramLabel: "Telegram Support",
      sections: {
        customer: {
          title: "1. Customer Privacy & Data Protection",
          summary:
            "We collect only the essential details needed to reserve your chair and manage your appointment.",
          bullets: [
            "We collect only your name, phone number, and appointment details (selected barbershop, barber, services, date, and time).",
            "Your information is shared strictly with the barbershop you choose; we never sell or rent your data to third-party advertisers.",
            "Compliant with Uzbekistan's Law on Personal Data (O'RQ-547). You may request deletion of your personal data at any time.",
          ],
        },
        partner: {
          title: "2. Barbershop Partner Rights & Data Ownership",
          summary:
            "Partner barbershops retain full ownership and control over their business records on BRONIM.",
          bullets: [
            "Barbershops retain full ownership of their shop profile, service pricing, staff schedules, and client booking records.",
            "Telegram Chat IDs are used exclusively to deliver instant booking, cancellation, verification, and subscription alerts.",
            "Transparent SaaS terms: 30-day free trial, flat monthly subscription with zero per-booking commission, and freedom to cancel anytime.",
          ],
        },
        platform: {
          title: "3. Platform Role & Limitation of Liability",
          summary:
            "BRONIM operates strictly as an independent online scheduling software provider and marketplace intermediary.",
          bullets: [
            "BRONIM provides online appointment scheduling tools and directory discovery as an independent software intermediary.",
            "BRONIM is not responsible for haircut or service quality, on-site hygiene, pricing disputes, direct payments between client and shop, or sudden schedule changes made by a barbershop.",
            "Clients agree to provide accurate phone numbers and cancel in advance if unable to attend. BRONIM reserves the right to block spam or fake bookings and suspend accounts that violate platform rules or have expired subscriptions.",
          ],
        },
        security: {
          title: "4. Security Measures & Contact Information",
          summary:
            "Your data is safeguarded with encrypted transport and strict database access policies.",
          bullets: [
            "All traffic is protected via encrypted HTTPS connections, backed by row-level database security (RLS) access controls.",
            "For privacy inquiries, partner questions, or personal data removal requests, please reach out via Telegram below.",
          ],
        },
      },
    },
    reputation: {
      markNoShow: "Mark No-Show",
      markComplete: "Complete",
      oneNoShowBadge: "⚠️ 1 No-Show",
      multiNoShowSuffix: "No-Shows",
      blockedTitle: "Online booking temporarily restricted",
      blockedDescPrefix:
        "Due to repeated missed appointments or late cancellations, online booking for this phone number is temporarily restricted until:",
      twoStrikeWarning:
        "Heads up: this phone number has 2 strikes. You are limited to 1 active booking at a time, and a 3rd strike will trigger a 30-day restriction.",
      maxOneActiveError:
        "Because this number has 2 strikes, only 1 active booking is allowed at a time. Please complete or cancel your existing appointment first.",
      lateCancelWarning:
        "Note: this appointment starts in less than 2 hours. Cancelling late will add 1 strike to your phone number.",
    },
  },
};

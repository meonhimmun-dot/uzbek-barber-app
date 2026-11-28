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
      createShopFirst: string;
      createShopFirstDesc: string;
      goToSettings: string;
      genericError: string;
    };
    cities: Record<
      "Tashkent" | "Samarkand" | "Bukhara" | "Namangan" | "Andijan" | "Fergana",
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
    };
  };
}

export const dictionaries: Record<Locale, Dictionary> = {
  uz: {
    brand: {
      name: "UstaBook",
      tagline: "O'zbekiston bo'ylab barbershoplarga onlayn yozilish",
    },
    nav: {
      discover: "Barbershoplar",
      forBusiness: "Biznes uchun",
      login: "Kirish",
      register: "Ro'yxatdan o'tish",
      dashboard: "Boshqaruv paneli",
      signOut: "Chiqish",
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
      phonePlaceholder: "+998 90 123 45 67",
      phoneInvalid: "To'liq O'zbekiston telefon raqamini kiriting (+998 XX XXX XX XX).",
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
        createShopFirst: "Avval barbershopingizni yarating",
        createShopFirstDesc:
          "Ustalar va xizmatlarni qo'shishdan oldin salon ma'lumotlarini to'ldiring.",
        goToSettings: "Salon profilini ochish",
        genericError: "Xatolik yuz berdi. Qayta urinib ko'ring.",
      },
      cities: {
        Tashkent: "Toshkent",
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
        slugPrefix: "ustabook.uz/",
        slugHint: "Avtomatik yaratiladi, faqat lotin harflari, raqamlar va tire.",
        regenerateSlug: "Qayta yaratish",
        cityLabel: "Shahar",
        districtLabel: "Tuman",
        districtPlaceholder: "Masalan: Mirzo Ulug'bek tumani",
        addressLabel: "To'liq manzil",
        addressPlaceholder: "Amir Temur shoh ko'chasi, 45-uy",
        phoneLabel: "Telefon raqam (+998)",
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
        subtitle: "Asia/Tashkent (UTC+5) vaqti bo'yicha barcha yozilishlar.",
        emptyTitle: "Jadvalda bronlar yo'q",
        emptyDesc: "Yangi mijoz yozilishlari paydo bo'lganda bu yerda ko'rinadi.",
        allBookings: "Barcha bronlar",
      },
    },
  },
  ru: {
    brand: {
      name: "UstaBook",
      tagline: "Онлайн-запись в барбершопы по всему Узбекистану",
    },
    nav: {
      discover: "Барбершопы",
      forBusiness: "Для бизнеса",
      login: "Войти",
      register: "Регистрация",
      dashboard: "Кабинет владельца",
      signOut: "Выйти",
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
      phonePlaceholder: "+998 90 123 45 67",
      phoneInvalid: "Введите полный номер Узбекистана (+998 XX XXX XX XX).",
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
        createShopFirst: "Сначала создайте профиль барбершопа",
        createShopFirstDesc:
          "Заполните информацию о салоне перед добавлением барберов и услуг.",
        goToSettings: "Открыть профиль салона",
        genericError: "Произошла ошибка. Попробуйте снова.",
      },
      cities: {
        Tashkent: "Ташкент",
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
        slugPrefix: "ustabook.uz/",
        slugHint: "Генерируется автоматически — латиница, цифры и дефис.",
        regenerateSlug: "Сгенерировать",
        cityLabel: "Город",
        districtLabel: "Район",
        districtPlaceholder: "Например: Мирзо-Улугбекский район",
        addressLabel: "Адрес",
        addressPlaceholder: "Проспект Амира Темура, 45",
        phoneLabel: "Телефон (+998)",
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
        subtitle: "Все бронирования по времени Asia/Tashkent (UTC+5).",
        emptyTitle: "Записей пока нет",
        emptyDesc: "Новые онлайн-записи клиентов появятся в этом расписании.",
        allBookings: "Все записи",
      },
    },
  },
  en: {
    brand: {
      name: "UstaBook",
      tagline: "Online barbershop booking across Uzbekistan",
    },
    nav: {
      discover: "Barbershops",
      forBusiness: "For Business",
      login: "Log in",
      register: "Sign up",
      dashboard: "Owner Dashboard",
      signOut: "Sign out",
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
      phonePlaceholder: "+998 90 123 45 67",
      phoneInvalid: "Please enter a valid Uzbekistan phone number (+998 XX XXX XX XX).",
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
        createShopFirst: "Create your barbershop first",
        createShopFirstDesc:
          "Set up your shop profile before adding barbers and services.",
        goToSettings: "Open Shop Profile",
        genericError: "Something went wrong. Please try again.",
      },
      cities: {
        Tashkent: "Tashkent",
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
        slugPrefix: "ustabook.uz/",
        slugHint: "Auto-generated from name. Lowercase letters, numbers, and hyphens only.",
        regenerateSlug: "Auto-generate",
        cityLabel: "City",
        districtLabel: "District",
        districtPlaceholder: "e.g. Mirzo Ulugbek district",
        addressLabel: "Street address",
        addressPlaceholder: "45 Amir Temur Avenue",
        phoneLabel: "Phone number (+998)",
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
        subtitle: "All scheduled appointments in Asia/Tashkent (UTC+5) time.",
        emptyTitle: "No appointments scheduled",
        emptyDesc: "New client bookings will appear in your calendar here.",
        allBookings: "All appointments",
      },
    },
  },
};

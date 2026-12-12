const SUPABASE_URL = "https://ryhygtvpyndpoljkoyss.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_DV026EC3iUd3twcANC_Nvw_G6zSWVxX";

const supabaseClient = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_ANON_KEY
);

const bookingForm = document.getElementById("bookingForm");
const bookingMessage = document.getElementById("bookingMessage");

// 1. حفظ المواعيد في Supabase
if (bookingForm) {
    bookingForm.addEventListener("submit", async function (event) {
        event.preventDefault();

        const name = document.getElementById("name").value.trim();
        const phone = document.getElementById("phone").value.trim();
        const service = document.getElementById("service").value;
        const date = document.getElementById("date").value;

        const { error } = await supabaseClient
            .from("appointments")
            .insert([
                {
                    customer_name: name,
                    customer_phone: phone,
                    service: service,
                    appointment_date: date,
                    status: "pending"
                }
            ]);

        if (error) {
            bookingMessage.textContent =
                "Sorry, there was an error sending your request. Please try again.";
            console.error(error);
            return;
        }

        bookingMessage.textContent =
            "Thank you, " + name +
            "! Your appointment request for " +
            service + " on " + date +
            " has been saved. Please contact the salon to confirm.";

        bookingForm.reset();
    });
}

// 2. نظام الولاء المرتبط بـ Supabase
let currentCustomer = null;

async function registerCustomer() {
    const name = document.getElementById("customerName").value.trim();
    const phone = document.getElementById("customerPhone").value.trim();
    const message = document.getElementById("loyaltyMessage");

    message.textContent = "";

    if (!name || !phone) {
        message.textContent = "Please enter your name and phone number.";
        return;
    }

    if (!/^\+?[0-9\s-]{8,20}$/.test(phone)) {
        message.textContent = "Please enter a valid phone number.";
        return;
    }

    // التحقق إن كان رقم الهاتف مسجلاً مسبقاً
    const { data: existing, error: selectError } = await supabaseClient
        .from("customers")
        .select("*")
        .eq("phone", phone)
        .maybeSingle();

    if (selectError) {
        message.textContent = "Error checking membership. Please try again.";
        console.error(selectError);
        return;
    }

    if (existing) {
        currentCustomer = existing;
        showCustomer();
        return;
    }

    // إنشاء حساب ولاء جديد في قاعدة البيانات
    const { data: created, error: insertError } = await supabaseClient
        .from("customers")
        .insert([
            {
                name: name,
                phone: phone,
                visits: 0,
                reward_available: false
            }
        ])
        .select()
        .single();

    if (insertError) {
        message.textContent = "Could not register loyalty account.";
        console.error(insertError);
        return;
    }

    currentCustomer = created;
    showCustomer();
}

function showCustomer() {
    if (!currentCustomer) return;

    document.getElementById("registerArea").hidden = true;
    document.getElementById("customerArea").hidden = false;

    document.getElementById("welcomeCustomer").textContent =
        "Welcome, " + currentCustomer.name + "!";

    document.getElementById("visitCount").textContent =
        currentCustomer.visits + " / 10";

    document.getElementById("progressBar").style.width =
        (currentCustomer.visits / 10 * 100) + "%";

    document.getElementById("rewardStatus").textContent =
        currentCustomer.reward_available
            ? "Congratulations! You have unlocked your free service!"
            : "You need " + (10 - currentCustomer.visits) +
              " more visits to unlock your reward.";
}

function logoutCustomer() {
    currentCustomer = null;

    document.getElementById("registerArea").hidden = false;
    document.getElementById("customerArea").hidden = true;

    document.getElementById("customerName").value = "";
    document.getElementById("customerPhone").value = "";
    document.getElementById("loyaltyMessage").textContent = "";
}
const translations = {
    en: {
        dir: "ltr",
        nav: ["Home", "About", "Services", "Gallery", "Reviews", "Loyalty", "Contact"],
        bookBtn: "Book Now",
        heroSmall: "WELCOME TO LAS CHICAS",
        heroTitle: "Beauty is an art.<br><span>Make it yours.</span>",
        heroDesc: "Discover your beauty and enjoy a relaxing experience with our professional beauty services.",
        heroCta: "Book Your Appointment",
        aboutSmall: "ABOUT US",
        aboutTitle: "Welcome to <span>Las Chicas</span>",
        aboutDesc: "At Las Chicas, we believe every woman deserves to feel beautiful, confident and special. Enjoy a peaceful atmosphere and discover our beauty services.",
        aboutCta: "Discover More",
        servicesSmall: "WHAT WE OFFER",
        servicesTitle: "Our Beauty Services",
        servicesDesc: "Everything you need to feel beautiful.",
        srvTitles: ["Hair Beauty", "Nail Care", "Makeup", "Beauty Care"],
        srvDescs: [
            "Enjoy our hair care and styling services.",
            "Beautiful nails and professional care.",
            "Feel special for every occasion.",
            "Relax and enjoy your beauty experience."
        ],
        gallerySmall: "OUR WORK",
        galleryTitle: "Our Gallery",
        bookingSmall: "YOUR BEAUTY MOMENT",
        bookingTitle: "Book Your Appointment",
        bookingDesc: "Fill in the form to request your appointment.",
        namePlaceholder: "Your full name",
        phonePlaceholder: "Your phone number",
        selectService: "Choose a service",
        bookingSubmit: "Request Appointment",
        loyaltySmall: "LAS CHICAS REWARDS",
        loyaltyTitle: "Your Beauty, Your Rewards",
        loyaltyDesc: "Join our loyalty program and enjoy a free service after 10 visits.",
        loyaltySub: "LOYALTY MEMBERSHIP",
        joinLoyalty: "Join Loyalty Program",
        visitsLabel: "Your visits",
        logoutBtn: "Log Out",
        contactSmall: "GET IN TOUCH",
        contactTitle: "Visit Las Chicas",
        contactAddress: "Ain Nadja - Alger, Algeria",
        contactPhone: "Phone: +213562552877",
        footerSub: "Beauty Salon",
        footerRights: "© 2026 Las Chicas. All rights reserved."
    },
    fr: {
        dir: "ltr",
        nav: ["Accueil", "À propos", "Services", "Galerie", "Avis", "Fidélité", "Contact"],
        bookBtn: "Réserver",
        heroSmall: "BIENVENUE CHEZ LAS CHICAS",
        heroTitle: "La beauté est un art.<br><span>Faites-la vôtre.</span>",
        heroDesc: "Révélez votre beauté et profitez d'un moment de détente avec nos soins professionnels.",
        heroCta: "Prendre Rendez-vous",
        aboutSmall: "À PROPOS DE NOUS",
        aboutTitle: "Bienvenue chez <span>Las Chicas</span>",
        aboutDesc: "Chez Las Chicas, nous croyons que chaque femme mérite de se sentir belle, confiante et unique. Profitez d'une atmosphère paisible et découvrez nos soins.",
        aboutCta: "Découvrir Plus",
        servicesSmall: "NOS PRESTATIONS",
        servicesTitle: "Nos Services Beauté",
        servicesDesc: "Tout ce qu'il faut pour vous sublimer.",
        srvTitles: ["Coiffure", "Onglerie", "Maquillage", "Soins Beauté"],
        srvDescs: [
            "Profitez de nos soins capillaires et coiffages.",
            "De beaux ongles et un soin professionnel.",
            "Soyez rayonnante pour chaque occasion.",
            "Détendez-vous et savourez votre moment beauté."
        ],
        gallerySmall: "NOS RÉALISATIONS",
        galleryTitle: "Notre Galerie",
        bookingSmall: "VOTRE INSTANT BEAUTÉ",
        bookingTitle: "Réserver Votre Rendez-vous",
        bookingDesc: "Remplissez le formulaire pour demander votre rendez-vous.",
        namePlaceholder: "Votre nom complet",
        phonePlaceholder: "Votre numéro de téléphone",
        selectService: "Choisir un service",
        bookingSubmit: "Demander un Rendez-vous",
        loyaltySmall: "RÉCOMPENSES LAS CHICAS",
        loyaltyTitle: "Votre Beauté, Vos Récompenses",
        loyaltyDesc: "Rejoignez notre programme fidélité et profitez d'un service offert après 10 visites.",
        loyaltySub: "CARTE FIDÉLITÉ",
        joinLoyalty: "Rejoindre le Programme Fidélité",
        visitsLabel: "Vos visites",
        logoutBtn: "Se déconnecter",
        contactSmall: "CONTACTEZ-NOUS",
        contactTitle: "Visiter Las Chicas",
        contactAddress: "Aïn Naâdja - Alger, Algérie",
        contactPhone: "Téléphone : +213562552877",
        footerSub: "Institut de Beauté",
        footerRights: "© 2026 Las Chicas. Tous droits réservés."
    },
    ar: {
        dir: "rtl",
        nav: ["الرئيسية", "من نحن", "خدماتنا", "المعرض", "آراء الزبونات", "الولاء", "تواصلي معنا"],
        bookBtn: "احجزي الآن",
        heroSmall: "أهلاً بكِ في لاس شيكاس",
        heroTitle: "الجمال فن.<br><span>اجعليه لكِ.</span>",
        heroDesc: "اكتشفي جمالكِ واستمتعي بتجربة مريحة وهادئة مع خدماتنا الاحترافية للجمال.",
        heroCta: "احجزي موعدكِ",
        aboutSmall: "من نحن",
        aboutTitle: "أهلاً بكِ في <span>LAS CHICAS</span>",
        aboutDesc: "في لاس شيكاس، نؤمن بأن كل امرأة تستحق أن تشعر بالجمال والثقة والتميز. استمتعي بأجواء هادئة واكتشفي خدماتنا.",
        aboutCta: "اكتشفي المزيد",
        servicesSmall: "ماذا نقدم",
        servicesTitle: "خدمات الجمال لدينا",
        servicesDesc: "كل ما تحتاجينه لتشعري بجمالكِ.",
        srvTitles: ["جمال الشعر", "العناية بالأظافر", "المكياج", "العناية بالجمال"],
        srvDescs: [
            "استمتعي بخدمات العناية بالشعر وتصفيفه.",
            "أظافر جذابة وعناية احترافية.",
            "تألقي في كل مناسبة.",
            "استرخي واستمتعي بتجربة جمالية مميزة."
        ],
        gallerySmall: "أعمالنا",
        galleryTitle: "معرض أعمالنا",
        bookingSmall: "لحظتكِ الجمالية",
        bookingTitle: "احجزي موعدكِ",
        bookingDesc: "املئي الاستمارة لطلب حجز موعدكِ.",
        namePlaceholder: "الاسم الكامل",
        phonePlaceholder: "رقم الهاتف",
        selectService: "اختاري خدمة",
        bookingSubmit: "طلب حجز الموعد",
        loyaltySmall: "مكافآت لاس شيكاس",
        loyaltyTitle: "جمالكِ، ومكافآتكِ",
        loyaltyDesc: "انضمي إلى برنامج الولاء واحصلي على خدمة مجانية بعد 10 زيارات.",
        loyaltySub: "عضوية الولاء",
        joinLoyalty: "انضمي إلى برنامج الولاء",
        visitsLabel: "عدد زياراتكِ",
        logoutBtn: "تسجيل الخروج",
        contactSmall: "تواصلي معنا",
        contactTitle: "زوري LAS CHICAS",
        contactAddress: "عين النعجة - الجزائر العاصمة، الجزائر",
        contactPhone: "الهاتف: +213562552877",
        footerSub: "صالون تجميل",
        footerRights: "© 2026 LAS CHICAS. جميع الحقوق محفوظة."
    }
};

function setLanguage(lang) {
    const t = translations[lang] || translations.en;
    localStorage.setItem("lasChicasLang", lang);
    document.documentElement.lang = lang;
    document.documentElement.dir = t.dir;

    document.querySelectorAll(".lang-switch-btn").forEach((btn) => {
        btn.classList.toggle("active", btn.dataset.lang === lang);
    });

    document.querySelectorAll("header nav a").forEach((a, i) => {
        if (t.nav[i]) a.textContent = t.nav[i];
    });
    const navBtn = document.querySelector(".nav-btn");
    if (navBtn) navBtn.textContent = t.bookBtn;

    const setTxt = (sel, val) => { const el = document.querySelector(sel); if (el) el.textContent = val; };
    const setHtml = (sel, val) => { const el = document.querySelector(sel); if (el) el.innerHTML = val; };

    setTxt(".hero .small-title", t.heroSmall);
    setHtml(".hero h1", t.heroTitle);
    setTxt(".hero .description", t.heroDesc);
    setTxt(".hero .main-btn", t.heroCta);

    setTxt(".about .small-title", t.aboutSmall);
    setHtml(".about h2", t.aboutTitle);
    setTxt(".about-text > p:not(.small-title)", t.aboutDesc);
    setTxt(".about .main-btn", t.aboutCta);

    setTxt(".services .small-title", t.servicesSmall);
    setTxt(".services > h2", t.servicesTitle);
    setTxt(".services .section-description", t.servicesDesc);
    document.querySelectorAll(".service-card h3").forEach((el, i) => { if (t.srvTitles[i]) el.textContent = t.srvTitles[i]; });
    document.querySelectorAll(".service-card p").forEach((el, i) => { if (t.srvDescs[i]) el.textContent = t.srvDescs[i]; });

    setTxt(".gallery .small-title", t.gallerySmall);
    setTxt(".gallery > h2", t.galleryTitle);

    setTxt(".booking .small-title", t.bookingSmall);
    setTxt(".booking > h2", t.bookingTitle);
    setTxt(".booking .section-description", t.bookingDesc);
    setTxt("#bookingForm button", t.bookingSubmit);

    const opt0 = document.querySelector("#service option[value='']");
    if (opt0) opt0.textContent = t.selectService;
    document.querySelectorAll("#service option:not([value=''])").forEach((opt, i) => {
        if (t.srvTitles[i]) opt.textContent = t.srvTitles[i];
    });

    setTxt(".loyalty .small-title", t.loyaltySmall);
    setTxt(".loyalty > h2", t.loyaltyTitle);
    setTxt(".loyalty .section-description", t.loyaltyDesc);
    setTxt(".card-subtitle", t.loyaltySub);
    setTxt("#registerArea button", t.joinLoyalty);
    setTxt("#customerArea > p:first-of-type", t.visitsLabel);
    setTxt("#customerArea button", t.logoutBtn);

    setTxt(".contact .small-title", t.contactSmall);
    setTxt(".contact > h2", t.contactTitle);
    const contactPs = document.querySelectorAll(".contact > p:not(.small-title)");
    if (contactPs[0]) contactPs[0].textContent = t.contactAddress;
    if (contactPs[2]) contactPs[2].textContent = t.contactPhone;

    const footerPs = document.querySelectorAll("footer > p");
    if (footerPs[0]) footerPs[0].textContent = t.footerSub;
    if (footerPs[1]) footerPs[1].textContent = t.footerRights;

    ["name", "customerName"].forEach((id) => { const el = document.getElementById(id); if (el) el.placeholder = t.namePlaceholder; });
    ["phone", "customerPhone"].forEach((id) => { const el = document.getElementById(id); if (el) el.placeholder = t.phonePlaceholder; });
}

document.addEventListener("DOMContentLoaded", () => {
    setLanguage(localStorage.getItem("lasChicasLang") || "en");
});
let galleryImages = [];
let currentLightboxIndex = 0;

document.addEventListener("DOMContentLoaded", () => {
    galleryImages = Array.from(document.querySelectorAll(".gallery-grid img"));
    galleryImages.forEach((img, index) => {
        img.addEventListener("click", () => openLightbox(index));
    });
});

function openLightbox(index) {
    currentLightboxIndex = index;
    const lightbox = document.getElementById("lightbox");
    const lightboxImg = document.getElementById("lightbox-img");
    if (!lightbox || !lightboxImg || !galleryImages[index]) return;

    lightboxImg.src = galleryImages[index].src;
    lightbox.classList.add("open");
}

function closeLightbox(event) {
    if (event.target.id === "lightbox" || event.target.classList.contains("lightbox-close")) {
        document.getElementById("lightbox").classList.remove("open");
    }
}

function changeLightboxImage(step, event) {
    event.stopPropagation();
    if (!galleryImages.length) return;
    currentLightboxIndex = (currentLightboxIndex + step + galleryImages.length) % galleryImages.length;
    document.getElementById("lightbox-img").src = galleryImages[currentLightboxIndex].src;
}

document.addEventListener("keydown", (e) => {
    const lightbox = document.getElementById("lightbox");
    if (!lightbox || !lightbox.classList.contains("open")) return;
    if (e.key === "Escape") lightbox.classList.remove("open");
    if (e.key === "ArrowRight") changeLightboxImage(1, e);
    if (e.key === "ArrowLeft") changeLightboxImage(-1, e);
});

// LAS CHICAS REVIEWS TRANSLATIONS

const reviewTranslations = {
    en: {
        small: "CLIENT REVIEWS",
        title: "What Our Clients Say",
        desc: "Share your beauty experience with us.",
        formTitle: "Share Your Experience",
        name: "Your name",
        choose: "Choose a service",
        rating: "Your Rating",
        photo: "Upload a photo of your result",
        submit: "Submit Review",
        placeholder: "Write your review...",
        pending: "Thank you! Your review is waiting for approval.",
        error: "Something went wrong. Please try again.",
        empty: "No reviews yet. Be the first!",
        services: ["Hair Beauty", "Nail Care", "Makeup", "Beauty Care"]
    },

    fr: {
        small: "AVIS CLIENTES",
        title: "Ce que nos clientes disent",
        desc: "Partagez votre expérience beauté.",
        formTitle: "Partagez votre expérience",
        name: "Votre nom",
        choose: "Choisir une prestation",
        rating: "Votre note",
        photo: "Ajouter une photo de votre résultat",
        submit: "Publier mon avis",
        placeholder: "Écrivez votre avis...",
        pending: "Merci ! Votre avis attend une validation.",
        error: "Une erreur est survenue. Réessayez.",
        empty: "Aucun avis pour le moment.",
        services: ["Coiffure", "Onglerie", "Maquillage", "Soins Beauté"]
    },

    ar: {
        small: "آراء الزبونات",
        title: "ماذا تقول زبوناتنا؟",
        desc: "شاركي تجربتكِ الجمالية معنا.",
        formTitle: "شاركي تجربتكِ",
        name: "اسمكِ",
        choose: "اختاري الخدمة",
        rating: "تقييمكِ",
        photo: "أضيفي صورة لنتيجة الخدمة",
        submit: "إرسال التقييم",
        placeholder: "اكتبي رأيكِ هنا...",
        pending: "شكراً لكِ! تقييمكِ ينتظر موافقة الإدارة.",
        error: "حدث خطأ، يرجى المحاولة مجدداً.",
        empty: "لا توجد تقييمات بعد. كوني أول من يشارك!",
        services: ["جمال الشعر", "العناية بالأظافر", "المكياج", "العناية بالجمال"]
    }
};

let selectedReviewRating = 0;

function updateReviewsLanguage(lang) {
    const t = reviewTranslations[lang] || reviewTranslations.en;

    document.querySelectorAll("[data-review]").forEach(el => {
        const key = el.dataset.review;
        if (t[key]) el.textContent = t[key];
    });

    document.getElementById("reviewName").placeholder = t.name;
    document.getElementById("reviewText").placeholder = t.placeholder;

    const serviceSelect = document.getElementById("reviewService");

    t.services.forEach((service, index) => {
        serviceSelect.options[index + 1].textContent = service;
    });

    loadReviews();
}

// CONNECT TO EXISTING LANGUAGE SELECTOR
const originalSetLanguage = setLanguage;

setLanguage = function(lang) {
    originalSetLanguage(lang);
    updateReviewsLanguage(lang);
};

// STAR RATING

document.querySelectorAll("#reviewStars button").forEach(button => {
    button.addEventListener("click", () => {
        selectedReviewRating = Number(button.dataset.rating);

        document.querySelectorAll("#reviewStars button").forEach(star => {
            const active = Number(star.dataset.rating) <= selectedReviewRating;
            star.textContent = active ? "★" : "☆";
            star.classList.toggle("active", active);
        });
    });
});

// ESCAPE TEXT BEFORE DISPLAYING CUSTOMER REVIEWS

function escapeReviewText(value) {
    return String(value).replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}

// LOAD APPROVED REVIEWS

async function loadReviews() {
    const list = document.getElementById("reviewsList");
    if (!list) return;

    const lang = localStorage.getItem("lasChicasLang") || "en";
    const t = reviewTranslations[lang] || reviewTranslations.en;

    const { data, error } = await supabaseClient
        .from("reviews")
        .select("*")
        .eq("status", "approved")
        .order("created_at", { ascending: false });

    if (error) {
        console.error(error);
        return;
    }

    list.replaceChildren();

    if (!data || data.length === 0) {
        const empty = document.createElement("p");
        empty.textContent = t.empty;
        list.appendChild(empty);
        return;
    }

    const serviceNames = {
        "Hair Beauty": 0,
        "Nail Care": 1,
        "Makeup": 2,
        "Beauty Care": 3
    };

    data.forEach(review => {
        const card = document.createElement("article");
        card.className = "review-card";

        const name = document.createElement("h3");
        name.textContent = review.customer_name;

        const stars = document.createElement("div");
        stars.className = "stars";
        stars.textContent = "★".repeat(review.rating) +
                            "☆".repeat(5 - review.rating);

        const service = document.createElement("p");
        const index = serviceNames[review.service];
        service.textContent = index === undefined
            ? review.service
            : t.services[index];

        const comment = document.createElement("p");
        comment.textContent = review.review_text;

        card.append(name, stars, service, comment);

        if (review.photo_url) {
            const photo = document.createElement("img");
            photo.src = review.photo_url;
            photo.alt = "Customer beauty result";
            photo.loading = "lazy";
            card.appendChild(photo);
        }

        list.appendChild(card);
    });
}

// SUBMIT REVIEW

document.getElementById("submitReview").addEventListener("click", async () => {
    const lang = localStorage.getItem("lasChicasLang") || "en";
    const t = reviewTranslations[lang] || reviewTranslations.en;

    const message = document.getElementById("reviewMessage");
    const button = document.getElementById("submitReview");

    const name = document.getElementById("reviewName").value.trim();
    const service = document.getElementById("reviewService").value;
    const comment = document.getElementById("reviewText").value.trim();
    const photo = document.getElementById("reviewPhoto").files[0];

    message.textContent = "";

    if (!name || !service || !comment || !selectedReviewRating) {
        message.textContent = t.error;
        return;
    }

    if (name.length > 80 || comment.length > 1500) {
        message.textContent = t.error;
        return;
    }

    if (photo && (!["image/jpeg", "image/png", "image/webp"].includes(photo.type) || photo.size > 5 * 1024 * 1024)) {
        message.textContent = t.error;
        return;
    }

    button.disabled = true;

    try {
        let photoUrl = null;

        if (photo) {
            const filePath = crypto.randomUUID() + "-" +
                photo.name.replace(/[^a-zA-Z0-9._-]/g, "_");

            const { error: uploadError } = await supabaseClient
                .storage
                .from("review-photos")
                .upload(filePath, photo);

            if (uploadError) throw uploadError;

            const { data: imageData } = supabaseClient
                .storage
                .from("review-photos")
                .getPublicUrl(filePath);

            photoUrl = imageData.publicUrl;
        }

        const { error } = await supabaseClient
            .from("reviews")
            .insert([{
                customer_name: name,
                service: service,
                rating: selectedReviewRating,
                review_text: comment,
                photo_url: photoUrl,
                status: "pending"
            }]);

        if (error) throw error;

        message.textContent = t.pending;

        document.getElementById("reviewName").value = "";
        document.getElementById("reviewService").selectedIndex = 0;
        document.getElementById("reviewText").value = "";
        document.getElementById("reviewPhoto").value = "";

        selectedReviewRating = 0;

        document.querySelectorAll("#reviewStars button").forEach(star => {
            star.textContent = "☆";
            star.classList.remove("active");
        });

    } catch (error) {
        console.error(error);
        message.textContent = t.error;
    } finally {
        button.disabled = false;
    }
});

// LOAD REVIEWS WHEN PAGE OPENS

document.addEventListener("DOMContentLoaded", loadReviews);

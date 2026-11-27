(() => {
  "use strict";

  /* --------------------------------------------------------------------------
     1. Scroll-responsieve header (scroll up / scroll down + voortgangslijn)
     -------------------------------------------------------------------------- */
  const header = document.querySelector("[data-header]");
  const progressBar = document.querySelector("[data-scroll-progress]");
  const heroSection = document.querySelector("[data-hero-carousel]");

  if (header) {
    let lastScrollY = window.scrollY;
    const hideThreshold = 130;

    const handleScroll = () => {
      const currentY = Math.max(0, window.scrollY);
      const heroBottom = heroSection ? heroSection.offsetHeight - 90 : 520;
      const overHero = currentY < Math.min(heroBottom, 180);

      header.classList.toggle("is-over-hero", overHero);
      header.classList.toggle("is-scrolled", !overHero);

      const menuOpen = document.body.classList.contains("menu-open");
      const scrollingDown = currentY > lastScrollY + 4;
      const scrollingUp = currentY < lastScrollY - 4;

      if (menuOpen || currentY <= hideThreshold) {
        header.classList.remove("is-hidden");
      } else if (scrollingDown) {
        header.classList.add("is-hidden");
      } else if (scrollingUp) {
        header.classList.remove("is-hidden");
      }

      if (progressBar) {
        const docHeight = document.documentElement.scrollHeight - window.innerHeight;
        const pct = docHeight > 0 ? Math.min(100, (currentY / docHeight) * 100) : 0;
        progressBar.style.width = `${pct.toFixed(2)}%`;
      }

      lastScrollY = currentY;
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
  }

  /* --------------------------------------------------------------------------
     2. Full-bleed paginated Ken Burns Hero Carousel (dots-only pagination)
     -------------------------------------------------------------------------- */
  const carousel = document.querySelector("[data-hero-carousel]");
  if (carousel) {
    const slides = Array.from(carousel.querySelectorAll("[data-slide]"));
    const dotsWrap = carousel.querySelector("[data-hero-dots]");
    const SLIDE_INTERVAL_MS = 6500;
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let activeIdx = 0;
    let timerId = null;

    const dots = slides.map((_, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "hero-dot";
      btn.setAttribute("role", "tab");
      btn.setAttribute("aria-label", `Ga naar projectfoto ${idx + 1} van ${slides.length}`);
      btn.addEventListener("click", () => {
        goToSlide(idx);
        restartAutoPlay();
      });
      dotsWrap?.appendChild(btn);
      return btn;
    });

    const resetAnimation = (slide) => {
      const img = slide.querySelector("img");
      if (!img) return;
      img.style.animation = "none";
      void img.offsetWidth;
      img.style.animation = "";
    };

    const goToSlide = (nextIdx) => {
      activeIdx = (nextIdx + slides.length) % slides.length;

      slides.forEach((slide, idx) => {
        const active = idx === activeIdx;
        slide.classList.toggle("is-active", active);
        if (active) resetAnimation(slide);
      });

      dots.forEach((dot, idx) => {
        const active = idx === activeIdx;
        dot.classList.toggle("is-active", active);
        dot.setAttribute("aria-selected", String(active));
      });
    };

    const stopAutoPlay = () => {
      if (timerId) {
        clearInterval(timerId);
        timerId = null;
      }
    };

    const startAutoPlay = () => {
      stopAutoPlay();
      if (prefersReducedMotion) return;
      timerId = setInterval(() => {
        goToSlide(activeIdx + 1);
      }, SLIDE_INTERVAL_MS);
    };

    const restartAutoPlay = () => {
      startAutoPlay();
    };

    let touchStartX = 0;
    carousel.addEventListener(
      "touchstart",
      (e) => {
        touchStartX = e.changedTouches[0].clientX;
      },
      { passive: true }
    );
    carousel.addEventListener(
      "touchend",
      (e) => {
        const deltaX = e.changedTouches[0].clientX - touchStartX;
        if (Math.abs(deltaX) > 48) {
          goToSlide(deltaX < 0 ? activeIdx + 1 : activeIdx - 1);
          restartAutoPlay();
        }
      },
      { passive: true }
    );

    goToSlide(0);
    startAutoPlay();
  }

  /* --------------------------------------------------------------------------
     3. Mobiele navigatielade
     -------------------------------------------------------------------------- */
  const menuToggle = document.querySelector("[data-menu-toggle]");
  const menuClose = document.querySelector("[data-menu-close]");
  const mobileDrawer = document.querySelector("[data-mobile-drawer]");
  const mobileBackdrop = document.querySelector("[data-menu-backdrop]");
  const mobileLinks = document.querySelectorAll("[data-mobile-link]");

  const setMenuOpen = (isOpen) => {
    if (!mobileDrawer || !menuToggle || !mobileBackdrop) return;
    mobileDrawer.classList.toggle("is-open", isOpen);
    mobileDrawer.setAttribute("aria-hidden", String(!isOpen));
    menuToggle.setAttribute("aria-expanded", String(isOpen));
    mobileBackdrop.classList.toggle("is-visible", isOpen);
    document.body.classList.toggle("menu-open", isOpen);
    header?.classList.remove("is-hidden");

    if (isOpen) {
      menuClose?.focus();
    } else {
      menuToggle.focus();
    }
  };

  menuToggle?.addEventListener("click", () => setMenuOpen(true));
  menuClose?.addEventListener("click", () => setMenuOpen(false));
  mobileBackdrop?.addEventListener("click", () => setMenuOpen(false));
  mobileLinks.forEach((link) => {
    link.addEventListener("click", () => setMenuOpen(false));
  });

  /* --------------------------------------------------------------------------
     4. Portfolio filter
     -------------------------------------------------------------------------- */
  const filterButtons = document.querySelectorAll("[data-filter]");
  const projectCards = document.querySelectorAll("[data-projects-grid] .project-card");

  filterButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const selected = button.dataset.filter || "alle";

      filterButtons.forEach((btn) => {
        const active = btn === button;
        btn.classList.toggle("is-active", active);
        btn.setAttribute("aria-pressed", String(active));
      });

      projectCards.forEach((card) => {
        const matches = selected === "alle" || card.dataset.category === selected;
        card.classList.toggle("is-hidden", !matches);
        if (matches) card.classList.add("is-visible");
      });
    });
  });

  /* --------------------------------------------------------------------------
     5. Project Detail Modal (originele portfolioverhalen & foto's)
     -------------------------------------------------------------------------- */
  const projectDetails = {
    rijen: {
      meta: "Benedenverdieping \u2022 Jaren '30 woning \u2022 Rijen",
      title: "Volledige verbouwing benedenverdieping \u2014 Rijen",
      images: [
        "images/projects/rijen-01.jpg",
        "images/projects/rijen-02.jpg",
        "images/projects/rijen-03.jpg",
        "images/projects/rijen-04.jpg",
        "images/projects/rijen-05.jpg"
      ],
      paragraphs: [
        "Deze prachtige, ruime jaren '30 woning was een beetje onhandig ingedeeld en er was totaal geen connectie tussen woonkamer, eetkamer en keuken. Daar wilden de bewoners graag verandering in zien!",
        "In eerste instantie hadden de bewoners het idee om met name een nieuwe vloer te laten leggen en wat te verven, maar om de ruimtes beter met elkaar te verbinden, heb ik besloten dat het veel beter zou zijn om enkele muren door te breken zodat er prachtige zichtlijnen ontstonden vanuit de keuken naar de eetkamer. Ook looplijnen en lichtinval werden volledig meegenomen.",
        "Door muren te verplaatsen ontstond in de hal ineens ruimte voor een prachtige inbouwkast. Daarnaast hebben we het toilet verplaatst en de bijkeuken voorzien van een maatwerkkast voor o.a. de wasmachine en droger. Alles 'klopt' nu volgens de bewoners!"
      ]
    },
    "breda-uitbouw": {
      meta: "Uitbouw & Keuken \u2022 Jaren '30 woning \u2022 Breda",
      images: [
        "images/projects/breda-uitbouw-01.jpg",
        "images/projects/breda-uitbouw-02.jpg",
        "images/projects/breda-uitbouw-03.jpg",
        "images/projects/breda-uitbouw-04.jpg",
        "images/projects/breda-uitbouw-05.jpg",
        "images/projects/breda-uitbouw-06.jpg"
      ],
      paragraphs: [
        "Deze prachtige jaren '30 woning begon net iets te klein te worden voor het gezin met een kleine baby. Een grote uitbouw was niet mogelijk vanwege een schuurtje in de tuin, maar een kleine uitbouw van slechts 2 meter had een GROOTS effect!",
        "De wens was veel opbergruimte in zowel de keuken als de woonkamer voor meer rust, plus een ruime keuken m\u00e9t kookeiland waarin geleefd, gewerkt en gegeten kan worden. De eettafel kreeg aan \u00e9\u00e9n zijde een bankje en aan de andere zijde 3 stoelen, waardoor een fijnere doorloop naar buiten ontstond.",
        "De bank kreeg een nieuwe plek voor een lang tv-meubel en een knussere zithoek. Tot slot zijn ook de hal en het toilet aangepakt met nieuw stucwerk, verlichting en karakteristieke tegeltjes."
      ]
    },
    teteringen: {
      meta: "Badkamerverbouwing \u2022 Jaren '60 villa \u2022 Teteringen",
      images: [
        "images/projects/teteringen-badkamer-01.jpg",
        "images/projects/teteringen-badkamer-02.jpg"
      ],
      paragraphs: [
        "Een fantastische villa uit de jaren '60 met weids uitzicht over de landerijen \u00e9n met twee gedateerde badkamers naast elkaar: tijd om van die twee ruimtes \u00e9\u00e9n fijne badkamer te maken!",
        "Na bouwkundig onderzoek bleek de tussenmuur niet dragend te zijn en kon \u00e9\u00e9n royaal vertrek ontstaan (inclusief vroege signalering van asbest voor de aannemer). Dankzij een slimme schuifdeur in plaats van een draaideur bleef de smalle gang optimaal bruikbaar.",
        "Het resultaat is verbluffend en de bewoners hebben iedere dag opnieuw het gevoel dat ze in een luxe hotelbadkamer staan."
      ]
    },
    "breda-smal": {
      meta: "Indelingsplan & Uitbouw \u2022 Breda",
      images: ["images/projects/breda-smal-01.jpg"],
      paragraphs: [
        "Deze woning heeft enorm veel potentie, maar doordat hij aan de voorkant vrij smal is, was het voor de bewoners lastig om zelf een nieuwe indeling te bedenken.",
        "De wens was een enorme leefkeuken, bij voorkeur in de nieuwe aanbouw. Na 'out of the box' te hebben gedacht, verhuisde de keuken juist naar het smalle gedeelte en komt de zithoek veel beter tot zijn recht in de aanbouw.",
        "Volgens de bewoners waren ze 'erg onder de indruk en hadden dit absoluut niet zelf kunnen bedenken!'"
      ]
    },
    heerenveen: {
      meta: "Uitbouw & Leefkeuken \u2022 Jaren '30 \u2022 Heerenveen",
      images: ["images/projects/heerenveen-01.jpg"],
      paragraphs: [
        "Opnieuw een prachtige jaren '30 woning met veel authentieke details, maar met al enkele doorgebroken muren en een keuken in een oudere aanbouw met laag plafond waardoor de eenheid verloren was gegaan.",
        "De wens was om opnieuw uit te bouwen en ervoor te zorgen dat alle ruimtes \u00e9\u00e9n geheel vormen en naadloos in elkaar overlopen \u2014 inclusief een grote leefkeuken met kookeiland, van alle gemakken voorzien."
      ]
    },
    "breda-garage": {
      meta: "Garage & Studio verbouwing \u2022 Breda",
      images: ["images/projects/breda-garage-01.jpg"],
      paragraphs: [
        "De woning van deze bewoners beschikt over een enorme garage die eigenlijk alleen nog dienstdeed als opslag. Dat kon slimmer en mooier!",
        "Naast het stallen van de motor en fietsen cre\u00eberden we volop bergruimte voor onder andere een skikoffer, kerstspullen en gereedschap, plus een nette plek voor wasmachine en droger \u00e9n een volwaardige, lichte studio."
      ]
    },
    "breda-zolder": {
      meta: "Zolderverbouwing \u2022 Monumentaal pand \u2022 Breda",
      images: ["images/projects/breda-zolder-01.jpg"],
      paragraphs: [
        "De immens grote zolder van een prachtig monumentaal pand was nog helemaal leeg en werd alleen gebruikt als opslag.",
        "In het nieuwe ontwerp kwamen een kinderslaapkamer, een logeer- en speelkamer, een compacte pantry voor logees \u00e9n heel veel slimme opbergruimte onder het dakbeschot samen."
      ]
    }
  };

  const modalBackdrop = document.querySelector("[data-modal-backdrop]");
  const modalMainImg = document.querySelector("[data-modal-main-img]");
  const modalThumbs = document.querySelector("[data-modal-thumbs]");
  const modalMeta = document.querySelector("[data-modal-meta]");
  const modalTitle = document.querySelector("[data-modal-title]");
  const modalStory = document.querySelector("[data-modal-story]");
  const modalClose = document.querySelector("[data-modal-close]");
  const modalCta = document.querySelector("[data-modal-cta]");
  let lastTrigger = null;

  const openProjectModal = (id, triggerEl) => {
    const data = projectDetails[id];
    if (!data || !modalBackdrop) return;
    lastTrigger = triggerEl || null;

    if (modalMeta) modalMeta.textContent = data.meta;
    if (modalTitle) modalTitle.textContent = data.title;
    if (modalStory) {
      modalStory.innerHTML = data.paragraphs.map((p) => `<p>${p}</p>`).join("");
    }
    if (modalMainImg) {
      modalMainImg.src = data.images[0];
      modalMainImg.alt = data.title;
    }

    if (modalThumbs) {
      modalThumbs.innerHTML = "";
      if (data.images.length > 1) {
        data.images.forEach((src, index) => {
          const btn = document.createElement("button");
          btn.type = "button";
          btn.className = `modal-thumb-btn${index === 0 ? " is-active" : ""}`;
          btn.setAttribute("aria-label", `Bekijk foto ${index + 1}`);
          const img = document.createElement("img");
          img.src = src;
          img.alt = `${data.title} - foto ${index + 1}`;
          btn.appendChild(img);
          btn.addEventListener("click", () => {
            if (modalMainImg) modalMainImg.src = src;
            modalThumbs
              .querySelectorAll(".modal-thumb-btn")
              .forEach((b) => b.classList.remove("is-active"));
            btn.classList.add("is-active");
          });
          modalThumbs.appendChild(btn);
        });
      }
    }

    modalBackdrop.hidden = false;
    document.body.classList.add("modal-open");
    modalClose?.focus();
  };

  const closeProjectModal = () => {
    if (!modalBackdrop || modalBackdrop.hidden) return;
    modalBackdrop.hidden = true;
    document.body.classList.remove("modal-open");
    lastTrigger?.focus();
  };

  document.querySelectorAll("[data-open-project]").forEach((btn) => {
    btn.addEventListener("click", () => {
      openProjectModal(btn.dataset.openProject, btn);
    });
  });

  modalClose?.addEventListener("click", closeProjectModal);
  modalCta?.addEventListener("click", closeProjectModal);
  modalBackdrop?.addEventListener("click", (e) => {
    if (e.target === modalBackdrop) closeProjectModal();
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      if (mobileDrawer?.classList.contains("is-open")) setMenuOpen(false);
      if (modalBackdrop && !modalBackdrop.hidden) closeProjectModal();
    }
  });

  /* --------------------------------------------------------------------------
     6. Werkwijze accordion (animatie via max-height)
     -------------------------------------------------------------------------- */
  const accordion = document.querySelector("[data-accordion]");
  if (accordion) {
    const items = accordion.querySelectorAll(".accordion-item");
    // Initialise: close all panels (max-height: 0 handled in CSS)
    items.forEach((item) => {
      const trigger = item.querySelector(".accordion-trigger");
      const panel = item.querySelector(".accordion-panel");
      if (!trigger || !panel) return;

      trigger.addEventListener("click", () => {
        const willOpen = !item.classList.contains("is-open");
        // Close all
        items.forEach((other) => {
          other.classList.remove("is-open");
          other.querySelector(".accordion-trigger")?.setAttribute("aria-expanded", "false");
        });
        // Open clicked if needed
        if (willOpen) {
          item.classList.add("is-open");
          trigger.setAttribute("aria-expanded", "true");
        }
      });
    });
  }

  /* --------------------------------------------------------------------------
     6b. Visie — mobiele 'lees meer' toggle
     -------------------------------------------------------------------------- */
  document.querySelectorAll("[data-vision-toggle]").forEach((btn) => {
    const targetId = btn.getAttribute("aria-controls");
    const prose = targetId ? document.getElementById(targetId) : null;
    if (!prose) return;

    btn.addEventListener("click", () => {
      const expanded = btn.getAttribute("aria-expanded") === "true";
      btn.setAttribute("aria-expanded", String(!expanded));
      prose.classList.toggle("is-expanded", !expanded);
      btn.textContent = expanded ? "Lees meer over mijn aanpak ↓" : "Lees minder ↑";
    });
  });

  /* --------------------------------------------------------------------------
     7. Pakketkeuze knoppen -> scroll naar contact + selecteer pakket
     -------------------------------------------------------------------------- */
  const packageSelect = document.querySelector("[data-package-select]");
  const contactSection = document.querySelector("#contact");

  document.querySelectorAll("[data-select-package]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const val = btn.dataset.selectPackage;
      if (packageSelect && val) {
        packageSelect.value = val;
      }
      contactSection?.scrollIntoView({ behavior: "smooth" });
      setTimeout(() => {
        document.querySelector("#naam")?.focus({ preventScroll: true });
      }, 500);
    });
  });

  /* --------------------------------------------------------------------------
     8. Originele klantreviews switcher
     -------------------------------------------------------------------------- */
  const reviews = [
    {
      quote:
        "\u201cAls je ooit twijfelt, zoals wij, over het inhuren van interieuradvies\u2026 niet meer doen! Sigrid heeft ons heel goed geholpen met de indeling van onze benedenverdieping. Toen Sigrid met ons meedacht zijn er nieuwe idee\u00ebn ontstaan die een grote positieve impact hadden. Dankzij haar contacten met diverse leveranciers hebben wij een prachtig eindresultaat! Aanrader!\u201d",
      author: "Joep Lugtenberg"
    },
    {
      quote:
        "\u201cSigrid maakt niet alleen mooie plannen, ze gaf ons een goed ontwerp voor het samenvoegen van 2 badkamers met een geheel nieuwe indeling. Ook weet ze te vertellen wat praktisch haalbaar en handig is in de uitvoering, zoals haar idee voor een schuifdeur vanwege onze smalle gang. Kortom, een hele fijne ervaring!\u201d",
      author: "Kelly Sinterniklaas"
    },
    {
      quote:
        "\u201cSigrid denkt verder waar anderen, en wij zelf, stoppen. Ze komt met passende en creatieve maatwerkoplossingen en heeft aan een half woord genoeg. Voor onze aanbouw maakte ze 2 concepten \u2014 uiteindelijk zijn we gegaan voor haar eigen verrassende indeling. Ze maakt sferische moodboards en duidelijke tekeningen, waardoor het meteen leeft!\u201d",
      author: "Niels Damen"
    }
  ];

  const quoteEl = document.querySelector("[data-testimonial-quote]");
  const authorEl = document.querySelector("[data-testimonial-author]");
  const counterEl = document.querySelector("[data-testimonial-counter]");
  const prevRevBtn = document.querySelector("[data-testimonial-prev]");
  const nextRevBtn = document.querySelector("[data-testimonial-next]");

  if (quoteEl && authorEl && counterEl) {
    let revIdx = 0;

    const renderReview = () => {
      const current = reviews[revIdx];
      quoteEl.textContent = current.quote;
      authorEl.textContent = current.author;
      counterEl.textContent = `${String(revIdx + 1).padStart(2, "0")} / ${String(
        reviews.length
      ).padStart(2, "0")}`;
    };

    prevRevBtn?.addEventListener("click", () => {
      revIdx = (revIdx - 1 + reviews.length) % reviews.length;
      renderReview();
    });

    nextRevBtn?.addEventListener("click", () => {
      revIdx = (revIdx + 1) % reviews.length;
      renderReview();
    });

    renderReview();
  }

  /* --------------------------------------------------------------------------
     9. Contactformulier validatie
     -------------------------------------------------------------------------- */
  const contactForm = document.querySelector("[data-contact-form]");
  const feedbackEl = document.querySelector("[data-form-feedback]");

  contactForm?.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!feedbackEl) return;

    const formData = new FormData(contactForm);
    const naam = String(formData.get("naam") || "").trim();
    const email = String(formData.get("email") || "").trim();
    const bericht = String(formData.get("bericht") || "").trim();
    const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

    if (!naam || !emailValid || !bericht) {
      feedbackEl.classList.add("is-error");
      feedbackEl.textContent =
        "Vul alstublieft uw naam, een geldig e-mailadres en een korte toelichting in.";
      return;
    }

    feedbackEl.classList.remove("is-error");
    feedbackEl.textContent =
      "Bedankt voor uw bericht! Voor directe verzending kunt u ook mailen naar info@studiosigridinterieurontwerp.nl of bellen naar 06 - 20499023.";
    contactForm.reset();
  });

  /* --------------------------------------------------------------------------
     10. Choreographed scroll animations (slide, roll, zoom, fade, stagger)
     -------------------------------------------------------------------------- */
  document.querySelectorAll("[data-stagger]").forEach((group) => {
    const children = group.querySelectorAll("[data-anim]");
    children.forEach((child, idx) => {
      child.style.setProperty("--stagger-i", String(idx % 6));
    });
  });

  const animNodes = document.querySelectorAll("[data-anim]");
  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (prefersReduced || !("IntersectionObserver" in window)) {
    animNodes.forEach((node) => node.classList.add("is-visible"));
  } else {
    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1, rootMargin: "0px 0px -40px 0px" }
    );
    animNodes.forEach((node) => observer.observe(node));
  }

  /* --------------------------------------------------------------------------
     11. Jaartal in footer
     -------------------------------------------------------------------------- */
  const yearEl = document.querySelector("[data-year]");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());
})();

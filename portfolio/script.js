const siteOpenStorageKey = "cares-site-open";
const viewIds = ["home", "about", "philosophy", "characters", "memories", "ratings", "contact"];
const initialHashViewId = window.location.hash.slice(1);
const hasInitialView = viewIds.includes(initialHashViewId);
const siteWasOpened = sessionStorage.getItem(siteOpenStorageKey) === "true";
const shouldOpenSite = siteWasOpened || hasInitialView;
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

document.querySelectorAll("[data-policy-dialog]").forEach((trigger) => {
  const dialogId = trigger.dataset.policyDialog;
  const policyDialog = document.getElementById(dialogId);
  if (!policyDialog || typeof policyDialog.showModal !== "function") {
    console.error(`Unable to open policy dialog: ${dialogId}`);
    return;
  }

  const closeButton = policyDialog.querySelector("[data-policy-close]");
  if (!(closeButton instanceof HTMLButtonElement)) {
    console.error(`Unable to find the close button for policy dialog: ${dialogId}`);
    return;
  }

  trigger.addEventListener("click", (event) => {
    if (trigger instanceof HTMLAnchorElement) {
      event.preventDefault();
    }

    const targetId = trigger.dataset.policyTarget;
    const target = targetId ? policyDialog.querySelector(`#${targetId}`) : null;
    if (targetId && !target) {
      console.error(`Unable to find the Terms and Conditions section: ${targetId}`);
      return;
    }

    const dialogPanel = policyDialog.querySelector(".policy-dialog-panel");
    if (!target && dialogPanel) {
      dialogPanel.scrollTop = 0;
    }

    policyDialog.showModal();

    if (target) {
      window.requestAnimationFrame(() => target.scrollIntoView({ block: "start" }));
    }
  });
  closeButton.addEventListener("click", () => policyDialog.close());
});



const contactForm = document.querySelector("#contact-form");
const contactFormStatus = document.querySelector("#contact-form-status");
let contactFormStatusTimer = null;

document.addEventListener("keydown", (event) => {
  if (event.key !== "Tab") {
    return;
  }

  if (!(event.target instanceof Element) || !contactForm?.contains(event.target)) {
    event.preventDefault();
    return;
  }

  const formControls = Array.from(
    contactForm.querySelectorAll("input:not(:disabled), textarea:not(:disabled), button:not(:disabled)"),
  ).filter((control) => control.getClientRects().length > 0);
  const firstControl = formControls[0];
  const lastControl = formControls[formControls.length - 1];

  if (event.shiftKey && event.target === firstControl) {
    event.preventDefault();
    lastControl?.focus();
  } else if (!event.shiftKey && event.target === lastControl) {
    event.preventDefault();
    firstControl?.focus();
  }
}, true);

contactForm?.addEventListener("submit", (event) => {
  event.preventDefault();

  const formData = new FormData(contactForm);
  const name = String(formData.get("name") || "").trim();
  const email = String(formData.get("email") || "").trim();
  const message = String(formData.get("message") || "").trim();
  const subject = `Website message from ${name}`;
  const body = [
    `Name: ${name}`,
    `Email: ${email}`,
    "",
    message,
  ].join("\n");

  if (contactFormStatus) {
    contactFormStatus.textContent = "Your message is ready in your email app. Send it there to complete delivery.";
    contactFormStatus.hidden = false;
    window.clearTimeout(contactFormStatusTimer);
    contactFormStatusTimer = window.setTimeout(() => {
      contactFormStatus.hidden = true;
      contactFormStatus.textContent = "";
    }, 4000);
  }

  window.location.href = `mailto:nursescares@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  contactForm.reset();
});




if (!shouldOpenSite && window.location.hash) {
  const cleanUrl = new URL(window.location.href);
  cleanUrl.hash = "";
  window.history.replaceState(null, "", cleanUrl);
}




if (shouldOpenSite) {
  document.body.classList.add("site-open");
}




const siteHeader = document.querySelector(".site-header");
const bannerSection = document.querySelector("#home");
const welcomeBlock = document.querySelector(".welcome");




function setBannerBackground() {
  bannerSection.style.setProperty(
    "--hero-background-image",
    `url("${bannerSection.dataset.openBackground}")`
  );
}




function updateHeaderDocking() {
  const isSiteOpen = document.body.classList.contains("site-open");
  const activeView = document.body.dataset.activeView;
  const shouldDock = isSiteOpen && (
    (activeView && activeView !== "home") ||
    window.scrollY >= bannerSection.offsetTop + bannerSection.offsetHeight
  );




  siteHeader.classList.toggle("scrolled", shouldDock);
}




window.addEventListener("scroll", updateHeaderDocking, { passive: true });
window.addEventListener("resize", updateHeaderDocking);
window.addEventListener("orientationchange", updateHeaderDocking);
updateHeaderDocking();




function openSite() {
  if (!reducedMotion.matches) {
    document.body.classList.add("site-opening");
  }

  navigateToView("home", "replace");

  if (!reducedMotion.matches) {
    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => {
        document.body.classList.remove("site-opening");
      });
    });
  }
}




document.querySelector(".welcome-button").addEventListener("click", (event) => {
  event.preventDefault();


  if (document.body.classList.contains("site-open")) {
    return;
  }


  welcomeBlock.classList.add("is-fading-out");


  if (reducedMotion.matches) {
    openSite();
    return;
  }


  let transitionTimeout;
  const finishOpening = () => {
    window.clearTimeout(transitionTimeout);
    welcomeBlock.removeEventListener("transitionend", handleTransitionEnd);
    openSite();
  };
  const handleTransitionEnd = (transitionEvent) => {
    if (transitionEvent.target === welcomeBlock && transitionEvent.propertyName === "opacity") {
      finishOpening();
    }
  };


  welcomeBlock.addEventListener("transitionend", handleTransitionEnd);
  transitionTimeout = window.setTimeout(finishOpening, 600);
});




const navigationLinks = Array.from(document.querySelectorAll(".site-nav a"));
const siteBrand = document.querySelector(".site-brand");
const siteNavigation = document.querySelector(".site-nav");
const pageSections = Array.from(document.querySelectorAll("main > .story-section"));
let pendingActiveView = null;
let pendingActiveViewTimeout = null;




function setActiveSection(sectionId) {
  let activeLink = null;

  navigationLinks.forEach((link) => {
    if (link.getAttribute("href") === `#${sectionId}`) {
      link.setAttribute("aria-current", "location");
      activeLink = link;
    } else {
      link.removeAttribute("aria-current");
    }
  });

  if (!activeLink) {
    return;
  }

  const navigationBounds = siteNavigation.getBoundingClientRect();
  const linkBounds = activeLink.getBoundingClientRect();

  if (linkBounds.left < navigationBounds.left || linkBounds.right > navigationBounds.right) {
    const targetScrollLeft = siteNavigation.scrollLeft +
      linkBounds.left -
      navigationBounds.left -
      (siteNavigation.clientWidth - linkBounds.width) / 2;

    siteNavigation.scrollTo({
      left: Math.max(0, targetScrollLeft),
      behavior: reducedMotion.matches ? "instant" : "smooth"
    });
  }
}




function navigateToView(viewId, historyMode = "none") {
  if (!viewIds.includes(viewId)) {
    return;
  }

  document.body.classList.add("site-open");
  document.body.dataset.activeView = viewId;
  sessionStorage.setItem(siteOpenStorageKey, "true");
  setBannerBackground();

  bannerSection.hidden = false;
  pageSections.forEach((section) => {
    section.hidden = false;
  });

  if (window.location.hash !== `#${viewId}`) {
    if (historyMode === "push") {
      window.history.pushState(null, "", `#${viewId}`);
    } else if (historyMode === "replace") {
      window.history.replaceState(null, "", `#${viewId}`);
    }
  }

  setActiveSection(viewId);
  pendingActiveView = viewId;
  window.clearTimeout(pendingActiveViewTimeout);
  pendingActiveViewTimeout = window.setTimeout(finishPendingActiveView, 3000);

  if (viewId === "home") {
    window.scrollTo({
      top: 0,
      behavior: reducedMotion.matches ? "instant" : "smooth"
    });
  } else {
    const targetSection = pageSections.find((section) => section.id === viewId);
    const targetTop = targetSection.getBoundingClientRect().top +
      window.scrollY -
      siteHeader.offsetHeight;

    window.scrollTo({
      top: targetTop,
      behavior: reducedMotion.matches ? "instant" : "smooth"
    });
  }
  updateHeaderDocking();
}




function updateActiveNavigation() {
  if (!document.body.classList.contains("site-open")) {
    return;
  }

  if (pendingActiveView) {
    setActiveSection(pendingActiveView);
    return;
  }

  const headerBottom = siteHeader.getBoundingClientRect().bottom;
  const activeSection = pageSections.find((section) => {
    const bounds = section.getBoundingClientRect();
    return bounds.top <= headerBottom && bounds.bottom > headerBottom;
  });
  const isAtPageEnd =
    window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 1;

  if (isAtPageEnd && pageSections.length > 0) {
    setActiveSection(pageSections[pageSections.length - 1].id);
  } else if (activeSection) {
    setActiveSection(activeSection.id);
  } else if (window.scrollY <= bannerSection.offsetTop + bannerSection.offsetHeight) {
    setActiveSection("home");
  }
}

function finishPendingActiveView() {
  if (!pendingActiveView) {
    return;
  }

  const completedView = pendingActiveView;
  pendingActiveView = null;
  window.clearTimeout(pendingActiveViewTimeout);
  setActiveSection(completedView);
}

window.addEventListener("scroll", updateActiveNavigation, { passive: true });
window.addEventListener("resize", updateActiveNavigation);
document.addEventListener("scrollend", finishPendingActiveView, { passive: true });




const episodeImageExtensions = ["jpg", "jpeg", "png", "webp", "avif", "gif", "svg", "bmp", "ico"];




document.querySelectorAll("[data-episode-image]").forEach((image) => {
  let extensionIndex = 0;




  function tryNextEpisodeImage() {
    if (extensionIndex >= episodeImageExtensions.length) {
      image.removeEventListener("error", tryNextEpisodeImage);
      console.error(`No supported image file found for episode ${image.dataset.episodeImage} in episodes/.`);
      return;
    }




    image.src = `episodes/${image.dataset.episodeImage}.${episodeImageExtensions[extensionIndex]}`;
    extensionIndex += 1;
  }




  image.addEventListener("error", tryNextEpisodeImage);
  tryNextEpisodeImage();
});




const characterMarquee = document.querySelector(".character-marquee");
const characterViewport = document.querySelector(".character-marquee-viewport");
const characterTrack = document.querySelector(".character-track");
const characterSet = characterTrack.querySelector(".character-set");
const characterCards = Array.from(characterSet.querySelectorAll(".character-card"));
const characterDetailPreloads = new Map();
const characterDetail = document.querySelector("#character-detail");
const characterDetailBack = characterDetail.querySelector(".character-detail-back");
const characterDetailImage = characterDetail.querySelector(".character-detail-image");
const characterDetailQuote = characterDetail.querySelector(".character-detail-quote");
const characterDetailProfile = characterDetail.querySelector(".character-detail-profile");
const characterDetailProfileHeading = characterDetail.querySelector(".character-detail-profile-heading");
const characterDetailProfileBody = characterDetail.querySelector(".character-detail-profile-body");
const characterDetailProfileButtons = Array.from(
  characterDetail.querySelectorAll("[data-profile-section]"),
);
const characterProfileSections = {
  goals: {
    heading: "Student Goals",
    contentKey: "goals",
  },
  communication: {
    heading: "Daily Communication Reflection",
    contentKey: "communication",
  },
  professional: {
    heading: "Professional Development Reflection",
    contentKey: "professional",
  },
};
const characterProfiles = {
  "1": {
    name: "Nina Alejandro",
    aliases: ["Nina", "Niña", "Nina D. Alejandro"],
    heading: "Hobbies/Talents",
    hobbies: `My hobbies are simple joys that help me stay balanced amid my busy life as a nursing student. I love sleeping because it gives me the rest I need to recharge after long days of studying and clinical duties. When I want to stay active and energized, I play badminton and go jogging — they keep me fit, clear my mind, and teach me discipline. I also find happiness in the little things: enjoying good food with loved ones, and going on rides to see beautiful views and breathe in fresh air. These simple pleasures remind me to pause, appreciate life, and take care of myself so I can always do my best in my journey toward becoming a nurse.`,
    goals: `As a nursing student, my primary long-term goal is to become a competent, compassionate, and licensed professional nurse who is fully equipped with the knowledge, skills, and right attitude to deliver safe and quality patient care. I am committed to finishing my studies, passing the board examination with integrity, and building a strong foundation that will guide me throughout my nursing career. I want to be a nurse who is not only skilled in clinical procedures but also someone who truly values the dignity and well-being of every person entrusted to my care. Most importantly, my deepest goal is to serve with genuine empathy, kindness, and dedication. I want to be remembered not just for what I do, but for how I make my patients feel cared for, respected, and valued. To me, nursing is more than a profession; it is a calling to serve with a heart, and I hope to inspire others to do the same as I fulfill my lifelong mission of making a meaningful difference in the lives of those I serve. PHILOSOPHY: Nursing is not just about treating illnesses — it is about caring for the whole person with kindness, respect, and genuine compassion. I believe that every patient deserves to be heard, valued, and treated with dignity, no matter who they are or what their situation may be. To me, knowledge and skills are important, but empathy and a sincere heart are what truly make a difference in someone's healing journey. I also live by the belief that care begins with how I treat others with patience, understanding, and integrity. I will always strive to serve not just because it is my duty, but because it is my calling. I may not be perfect, but I promise to give my best in everything I do, because in nursing, even the smallest act of care can bring hope and comfort to those who need it most.`,
    communication: `Every day, I learn that good communication is more than just speaking — it is also about listening, understanding, and showing respect to others. It helps me build better relationships with my classmates, teachers, and everyone around me. I will continue to practice expressing myself clearly and confidently. I've also learned that communication goes hand in hand with patience and empathy — understanding others first helps me express myself better. Even when I feel nervous or unsure, I remind myself that every conversation is a chance to grow and learn from one another.`,
    professional: `Becoming a nurse has been my dream since I was a child. I know this journey will not be easy, but I am willing to learn, work hard, and grow every single day. I want to be a nurse who is not just skilled, but also kind, compassionate, and truly dedicated to serving others. I am excited to learn and grow toward becoming the professional I dream to be. Moreover, I aspire to be a nurse who treats every patient with dignity and genuine care. I know that kindness and empathy are just as important as medical knowledge. My goal is not only to heal illnesses but also to bring comfort and hope to every person I will serve in the future.`,
  },
  "2": {
    name: "Camille France Baldoza",
    aliases: ["Camille", "Camille France", "Camille France Z. Baldoza"],
    heading: "Hobbies/Talents",
    hobbies: `My curiosity goes deeper, and I absolutely love diving into both academic and fiction books; there's just something about getting lost in a story that pulls me in. I've even dabbled in writing. Although I don't write as much now, I still enjoy it from time to time. When it comes to movies, I can't get enough of sci-fi and action flicks, especially those that explore the beauty of friendship only to see the characters part ways. And I'm a sucker for those romances where one of the leads meets a heartbreaking end. Weird. I also enjoy listening to music, from soft melodies to energetic beats. Then, stargazing is also my thing; it's my go-to remedy whenever I'm feeling blue. What's more is I love taking walks peacefully whenever I can, and I'm absolutely obsessed with chasing sunsets.`,
    goals: `As a nursing student, my goal is to nurture my mind and spirit so that I can better serve those in need. I am committed to developing strong critical thinking and problem-solving skills. I strive to enhance my communication skills and foster trust and openness so my patients feel truly safe and cared for. I also aspire to be compassionate, aware, and ready to respond to the diverse needs of others. Moreover, I am dedicated to lifelong learning, as it will allow me to adapt to various situations and strengthen my resilience. With that, I will be able to provide comfort, support, and prioritize the well-being of those I serve. But first and foremost, my primary goal is to care for and provide for my family. They are my bedrock, my foundation. I don't want to see them being sick, much less do nothing, so I have already embedded in myself that I will help them, and in order to do that, I need to choose a profession that is parallel to what I seek to give them. I am looking forward to meeting my own expectations and reaping the rewards of my work. Yet above all else, my goal is to not be burned out during the process. I hope to still carry the light and the ambition I have within me. I hope to travel, broaden my horizons, and meet new people. Be content, fulfilled, and have lots of money I can spend. The goal: best of everything; if not, better. Philosophy: As someone who keeps hitting roadblocks over and over again, it's easy for me to feel like giving up. I know that I've given my best-or maybe not. This self-doubt causes me to sink deeper into the abyss that I'm trying so hard to ascend. It feels as though I'm consumed by the very fire I ignited myself. I burn for what I want only for the flame to devour me. Then again, I recently came across a quote that resonated with me: 'Let the ashes of who you were become the fuel for who you're becoming.' This idea encourages me to use my past mistakes and setbacks as motivation to build a stronger future and grow into something new. This taught me to have the courage, sharpen my will, and emerge as something inevitable. I can either rise and fight or remain buried and not stand eye to eye with the life I was meant to live.`,
    communication: `Communication, according to Peter Shepherd, 'is the solvent of all problems and is the foundation for personal development.' Conflicts arise not from lack of effort but from misunderstandings rooted in poor communication. When we communicate well, it helps break down those walls that keep us stuck—like assumptions and unspoken expectations. This, I think, spirals due to our guesses filling the gaps instead of clarifying them. At the same time, communication is the foundation for personal development because we cannot grow in isolation. In every interaction we have with others, it holds up a mirror to how we think and listen. By clearly expressing ourselves and listening, we gain new perspectives and it also strengthens our relationships with others. Furthermore, mastering communication is not just a social skill—it is also a form of self-awareness. The more we listen and speak, the more capable we become in solving problems and growing into better versions of ourselves. In this era, with the help of the technologies we have, we can communicate easily. It will be just up to us how. So communicate wisely and sensibly.`,
    professional: `Pursuing something big takes a lot of effort, time, and knowledge. You've got to be brave and feel. That's one of the few things I've learned since I started pursuing this dream of mine. What started as a dream is now finally taking its place in reality. Surreal, right? Nursing takes a courageous mind and a determined heart. I guess I have both, since I wouldn't be where I am now if I didn't. But then, you can never really elude something that is part of the process you have to go through. There will be countless nights where doubt constantly looms over you. Where fear of what could have happened. Of what-ifs that are haunting you. So it is important, before you set sail, to anchor yourself to something that will give stability—the present moment, the trusted people, and the reason why you strive for this. As for me, I aspire to be someone who gives holistic, compassionate, and nurturing care to people. I want to serve as someone they can rely on, keenly. Also, with this dream, I can do more things—explore, discover, and dedicate myself to living my life to the fullest. After all, 'You owe it to yourself to dedicate yourself to something.' — Mrs. Crabtree, Bridgerton. With this pursuit in the making, I promise to be committed, steadfast, and dauntless. I know that the path isn't easy but it will definitely be worth it. The only way is through. Padagos!`,
  },
  "3": {
    name: "Hendricks Bondoy",
    aliases: ["Hendricks", "Hendricks T. Bondoy"],
    heading: "Hobbies/Talents",
    hobbies: `My interests are little reflections of who I am and the things that make life meaningful to me. Through music, reading, playing guitar, basketball, art, poetry, singing, and watching videos or documentaries, I find different ways to express myself, explore my creativity, discover new perspectives, and learn beyond the ordinary. It is usually what keeps me living in times of burnt out. Each of these hobbies carries a different part of me and allows me to grow in its own way. This reminds me that life is not only about finding purpose but also about appreciating the little things that make us who we are. I may not excel on each and every one of it, I'm just grateful to enjoy and get the substance of every point of living within it so that I can somehow use it here in my chosen career.`,
    goals: `Student Goals: As a student nurse, my goal is to become more than someone who knows how to provide healthcare. I aspire to become a nurse who understands the importance of compassion, patience, responsibility, and genuine human connection. I want to develop the knowledge and practical skills necessary to provide safe, effective, and quality nursing care. I know that the journey toward becoming a nurse requires dedication, discipline, and continuous learning, and I am willing to embrace every challenge that will help me grow. I also aim to strengthen my ability to communicate with patients, work collaboratively with others, and make thoughtful decisions, especially in situations that require understanding and empathy. Beyond academic achievements and clinical skills, I want to become someone who makes patients feel heard, respected, and valued. My goal is to become a competent, compassionate, and responsible healthcare professional who makes a meaningful difference in the lives of others. Philosophy: 'Dahan-dahan man ang hakbang, basta't ang puso ay laging handang matuto at maglingkod.' Because becoming a nurse is not a race. It is a journey of learning, making mistakes, developing skills, and understanding the value of human life. You may not become the nurse you dream of overnight, but every lesson, every patient interaction, and every experience will shape the person you are becoming. And perhaps that is what makes this philosophy beautiful is that you don't have to be the best today; you just have to keep a heart that is willing to learn and a soul that is willing to serve.`,
    communication: `Communication has always been woven into my everyday life. Through conversations, messages, class discussions, and social media, technology has made it easier to connect with others, bridge distances, and share pieces of ourselves with the world. Yet, through our lessons in Living in the IT Era, I have come to understand that digital communication is more than the exchange of words and information; it is also an expression of responsibility, respect, and awareness. Behind every screen is a person with feelings, thoughts, and boundaries deserving of consideration. This has taught me to be more mindful of my words, the information I share, and the privacy of others. As someone who aspires to enter the healthcare profession, I believe this lesson extends beyond the digital world. Technology may bring people closer through convenience, but it is empathy, patience, and genuine understanding that make communication truly meaningful. Because communication is not simply about making ourselves heard, but about making others feel understood.`,
    professional: `As I continue my journey as a student, I have come to realize that professional growth begins long before one steps into the workplace. It is built through the willingness to learn, the discipline to improve, and the courage to embrace change. Through Living in the IT Era, I gained a deeper appreciation of how technology shapes the way we learn, communicate, and deliver healthcare. By exploring various digital tools and platforms, I have developed skills in organizing information, creating presentations, preparing documents, communicating ideas, and expressing creativity. Although these may seem like simple competencies, I recognize their importance in preparing me for my future profession. In healthcare, technology is more than a convenience and more importantly, I have learned that digital literacy goes beyond knowing how to operate technology. It requires responsibility, discernment, and an understanding of how to use it ethically and effectively, especially when handling information entrusted to us. As I move forward, I aspire to continuously strengthen my digital literacy, critical thinking, communication, and problem-solving skills. I understand that healthcare is an ever-evolving field, and I must be willing to evolve with it. I hope to become a healthcare professional who carries not only the knowledge and compassion to care for others but also the technological skill to make that care better.`,
  },
  "4": {
    name: "Maria Andrea Cas",
    aliases: ["Maria", "Andrea", "Maria Andrea", "Maria Andrea P. Cas"],
    heading: "Hobbies/Talents",
    hobbies: `As a natural kikay at heart, I enjoy journaling, reading books and Substack articles, and getting invested in K-dramas whenever I have time to spare. But beyond the girly side, I have a soft spot for thrillers, crime stories & documentaries, and anything that keeps me on the edge of my seat. I'm also deeply interested in political and social realities, always curious about the issues shaping the world around me. I believe that various forms of media are powerful ways of understanding different perspectives, sparking conversations, and making sense of the world which is something I also carry with me in the way I approach leadership and communication.`,
    goals: `My biggest goal is to build a future where I can grow in my nursing career while still having the freedom to enjoy life beyond the hospital setting. I want to become a nurse who can balance a fulfilling profession with a soft lifestyle filled with new experiences and small things that make life beautiful. I aspire to explore different countries, visit beautiful places, and collect memories that go beyond the pages of my journal. More than anything, I want to become that child with adult money, someone who can finally afford the little luxuries, spontaneous trips, and pretty things I once only wished for. But as much as I want to enjoy the fruits of my hard work, I also want to share my blessings with the people who helped me get to where I am. I dream of giving back to my family and extend help to charities and organizations that make a difference in people's lives. I just want a life filled with comfort, purpose, meaningful experiences, and the kind of happiness that comes from knowing I worked hard not only to live the life I wanted but also to help others live a better one.\n\nPhilosophy: My philosophy in life is to never forget what I am working for and, more importantly, who I am working for. Whenever the journey becomes difficult, I remind myself of the people I hope to serve, the dreams I promised myself I would achieve, and the people who have helped me get this far. Sometimes, remembering my purpose is already enough to give me the strength to keep going even when things do not turn out the way I expected. This reminds me of one of the lessons I hold close from Master Kim of my favorite medical K-drama, Romantic Doctor: believe in the efforts you have put in; it’s your own views that make you. I want to learn to trust the process, acknowledge my progress, and never let difficult moments make me question the value of everything I have worked hard for. At the end of the day, as long as I remember my purpose and continue giving my best, I know I will always have a reason to move forward.`,
    communication: `I have always been the kind of person who loves to talk, share stories and connect with people through conversations. I genuinely enjoy communicating because I see it as one of the most powerful tools we have to express ourselves and spark meaningful connections. Perhaps this is also why I have always been drawn to journalism, particularly broadcasting, where words become instruments for informing and giving people a voice. For me, communication goes beyond simply speaking; it is also about knowing how to listen, understand different perspectives, and make others feel heard. It is something I naturally gravitate toward because I believe that every conversation has the potential to teach us something.\n\nI have also grown to appreciate the different forms of media and how each has its own unique way of communicating a message. Journaling, for instance, has become my way of communicating with myself which allows me to process my thoughts, understand my emotions, and reflect on experiences I may not always express out loud. I also see leadership as a form of communication, where listening, guiding, and speaking up for others become essential in bringing people together toward a common goal. Meanwhile, movies, books, and articles communicate ideas, and realities that can reach wider audiences and encourage people to think beyond their own experiences.\n\nI believe our generation is fortunate to be living in an era where technology has made communication more accessible, convenient, and immediate than ever before. With just a few clicks, we can connect with people across different places, access information and engage in conversations about matters happening around the world. However, I also recognize that having easier access to communication comes with the responsibility to use it wisely, especially when misinformation can spread just as quickly. We must learn not only how to express ourselves but also how to become responsible listeners, readers, and consumers of information.`,
    professional: `Becoming an official student nurse and stepping into my second year made me realize that this is truly it. The concepts that once existed only in textbooks, lectures, and the dreams I had when I first entered nursing school are now slowly unfolding right before my eyes. From witnessing the miracle of life in delivery rooms to experiencing the realities of caring for patients in clinical settings, I have begun to understand the weight and beauty of the profession I chose. These experiences have made nursing feel more real than ever, reminding me that beyond the procedures, assessments, and responsibilities, there are actual lives entrusted to our care. Although I know I still have so much to learn, I am grateful to be taking these first steps toward becoming the nurse I have always envisioned myself to be.\n\nAs I look toward the future, I hope to grow into a nurse who not only possesses the knowledge and skills to provide quality care but also has the compassion to make every patient feel seen, heard, and valued. I dream of becoming someone's favorite nurse someday– the one they remember not only for the care given but also for the comfort, kindness, and reassurance offered during their most vulnerable moments. I also hope to take my aspirations beyond the borders of my home country and build a career in a place where nurses are respected, valued, and given the opportunities they deserve. Perhaps someday, that place will be a city of towering skylines, endless possibilities, and bright lights that never seem to fade. Wherever my journey takes me, I hope to carry with me the same purpose that brought me into nursing: to serve others, make a difference, and become the kind of nurse I once hoped to meet.`,
  },
  "5": {
    name: "Sharlene De Los Santos",
    aliases: ["Sharlene", "Sharlene B. De Los Santos"],
    heading: "Hobbies/Talents",
    hobbies: `My hobbies include playing Mobile Legends, watching anime, and K-dramas, especially stories about people who never give up on someone, probably because I know what it's like to keep holding on without knowing if I'll ever be chosen. I also love sleeping—mas madali pa kasing matulog kaysa humingi ng clarity kung ano nga ba talaga kami. I enjoy listening to music and daydreaming, romanticizing little things and imagining possibilities that reality never promised me. As for my talents, I consider myself a professional yearner. I can wait, hope, and turn the smallest interactions into memories worth keeping, even when nothing is promised and those moments may mean nothing to the other person. Hehe, charot, na medyo true. My actual talents are still waiting to be discovered.`,
    goals: `As a nursing student one of my biggest goals is to achieve my dream of becoming an RN by 2029—one take, no retake, in Jesus' name! I also dream of becoming a rich tita who can spoil my family with everything they deserve. I want to live freely, happily, and peacefully without always feeling the need to rush through life. I also want to travel the whole world, experience different cultures, collect beautiful memories, and continue pursuing the nursing profession I chose. Above all, I want to become someone my younger self would be proud of.\n\nPhilosophy: “Sa bawat pagod, may pangarap na ipinaglalaban; sa bawat hakbang, si Papa God ang aking sandigan”\n\nI love this phrase because it reminds me to keep going, even when the journey gets difficult. Nursing is more than just a title or profession; it is a commitment to caring for people, especially during their most vulnerable moments. I know this journey will come with sleepless nights, sacrifices, and unexpected challenges. There will be times when I feel tired, overwhelmed, or begin to doubt myself. However, I remind myself that I did not come this far just to give up on a dream I have been praying for. I aspire to become a nurse who provides proper care while showing kindness, patience, and compassion to every patient. I may have my own pace, struggles, and imperfections, but I believe that progress is still progress, no matter how slow it may seem. I will continue to trust God's plans, give my best, and remember that I do not have to figure everything out all at once. After all, a calling this meaningful is worth every sacrifice. I may grow tired along the way, but I will never let go of the dream God has placed in my heart.`,
    communication: `Living in the IT era has greatly influenced the way I communicate, especially as a nursing student. Technology has become part of my everyday life, from checking class announcements and group chats to searching for information, preparing presentations, and completing academic requirements. Through different digital platforms, I can easily communicate with my classmates, share ideas, ask questions, and stay updated with school-related activities even when we have different schedules. It has made communication faster, easier, and more convenient.\n\nHowever, I have also realized that using technology comes with responsibility. Not everything we see or read online is accurate, so it is important to be mindful of the information we share and the way we communicate with others. I also believe that despite the convenience of online communication, genuine conversations, active listening, and understanding should never be overlooked. As a future nurse, I know that technology will continue to play an important role in healthcare, from accessing patient information to communicating with other healthcare professionals. Still, no matter how advanced technology becomes, it should never replace the compassion and human connection that nursing requires. For me, living in the IT era means learning how to use technology wisely while remembering that behind every message, interaction, and patient record is a person who deserves respect, understanding, and proper care.`,
    professional: `Being a second-year nursing student has made me realize that becoming a registered nurse is not an easy journey. Every semester brings new lessons, responsibilities, and experiences that challenge me academically, mentally, and personally. From studying different nursing concepts to performing return demonstrations and preparing for future clinical duties, I am slowly learning that nursing requires more than just intelligence and memorization. It takes patience, discipline, confidence, compassion, and the willingness to keep learning even after making mistakes. There are times when I feel pressured by the expectations I set for myself, especially because I genuinely want to do well and make my efforts worth it. However, I am learning to appreciate the process instead of focusing only on the results. I know I still have a lot to improve, and I am not expecting myself to become a perfect nurse overnight. What matters is that I continue showing up, learning from every experience, and becoming more confident in the skills I develop. My goal is to become a competent and compassionate registered nurse who can provide quality care while making patients feel safe and valued. Someday, I also hope to explore opportunities beyond my comfort zone, travel, and experience life while doing something I genuinely love. For now, I will take things one step at a time, trust God's timing, and keep working toward the future I have always prayed for.\n\nRN 2029. One take, no retake. All by God's grace!`,
  },
  "6": {
    name: "Charlotte Hayag",
    aliases: ["Charlotte", "Charlotte A. Hayag"],
    heading: "Hobbies/Talents",
    hobbies: `As a jack of all trades, master of none; i really enjoy playing kind of sports, but my favorites are playing basketball and badminton. When I feel stressed i just play them so that I can forget all my problems and playing my favorite sports makes me happy and complete. Also my other hobbies is sleeping, listening to music, playing cards and cooking sisig and buttered shrimp.`,
    goals: `As a nursing student, my goal is to build a strong bond and communication with everyone around me so that I can communicate with them easily. Especially I want to aim master nursing procedures, balance my lectures and need to develop my critical thinking when it comes to caring for my patients.`,
    communication: `Talking and communicating to my love ones and friends helps me grow not just personally but growing professionally. It helps me became a big version of me that i wouldn’t imagine. a day to day conversation is not just uttering words but learning and growing with the help of elderly people. And I am proud and lucky to have a people to talk to.`,
    professional: `Being a nursing student is an exercise in balancing the head and the heart—learning to master complex clinical skills while never losing sight of the vulnerable human being behind every chart. Today, I will treat every lecture, clinical rotation, and quiet moment of doubt not just as a requirement to pass, but as essential preparation for the privilege of caring for others in their most critical moments.`,
  },
  "7": {
    name: "Jasmine Nicole Maniscan",
    aliases: ["Jasmine", "Jasmine Nicole", "Jasmine Nicole F. Maniscan"],
    heading: "Hobbies/Talents",
    hobbies: `I have always been drawn to creative activities, particularly singing and dancing, which have been part of my interests since childhood. My passion for singing was encouraged when our elementary school principal noticed my potential and gave me the opportunity to attend voice lessons. Dancing became another way for me to express myself, as I used to be the lead dancer in school performances and even joined competitions representing our school. I also still find myself dancing spontaneously whenever I feel like it. Aside from performing arts, I discovered my interest in drawing and recently explored my ability to create portraits, although I know I still have room for improvement. I also enjoy DIY crafting, especially making handmade gifts and personalized creations. During my free time, I love playing online games such as Valorant and Mobile Legends, reading eBooks, particularly novels, and watching movies across different genres, including romcom, action, mystery, thriller, horror, and anime. I can become so invested in a good novel that I sometimes lose track of time reading until early morning, especially during my memorable reading phase in the pandemic.`,
    goals: `My goal is to make my academic journey meaningful by taking every opportunity to expand my clinical knowledge, practical skills, understanding and to develop myself inside and outside my profession. I seek to become more adaptable and confident in facing most of the critical moments or situations by applying what I have learned. I also aim to learn, be patient, dedicated, and I’m willing to embrace the process, including the mistakes and difficulties that come with it as I strive to be a compassionate and competent nurse who can provide positively to healthcare and make a meaningful difference in the lives of others.\n\nPhilosophy: “An pag asa, sa mga may pagtios nagkakarawat”\n\nThis phrase reminds me that hope and meaningful achievements come to those who are willing to endure hardships with patience, perseverance, and faith. Life will not always go according to my plans, and there will be moments when I experience difficulties, failures, uncertainties, and sacrifices. However, I believe that these experiences are not reasons to give up but opportunities to learn, reflect, and become stronger. As I continue my journey, I always remind myself that every challenge has something valuable to teach me. I may feel tired, overwhelmed, or uncertain at times, but I will allow myself to take a moment to breathe, gather my strength, and continue, moving forward. Above all, I hold on to my faith and trust that every sacrifice and hardship will eventually lead me closer to the future I aspire to be.`,
    communication: `Communication has become more accessible in today’s generation through technology and digital platforms. It made communication faster, and more convenient, especially in our studies, personal relationships, and daily responsibilities. Technology shows how it has become part of our everyday lives and how much it changed the way we communicate and interact with one another. It allows us to learn from different sources, become aware of current events, and connect with people beyond our limitations. But despite these advantages, technology can also negatively influence the way we communicate. We tend to become too dependent on virtual interactions that we gradually lose the habit of having genuine, face-to-face conversations. Misunderstandings can easily arise from messages, and the constant exposure to social media can affect our attention, social skills, and even the way we express ourselves.\n\nTechnology should serve as a tool to strengthen communication rather than become a replacement for genuine human interaction. We need to become more mindful of how we use technology, recognizing that while digital connections are convenient, sincerity, empathy, and human understanding remain essential in every form of communication.`,
    professional: `For me, becoming a nurse is not simply about choosing a profession, it is about gradually discovering a purpose in something I did not initially imagine myself doing. At first, I could hardly envision myself belonging to this profession, and I was unsure whether it was something I genuinely wanted. However, as time passed, through my experience, learnings, and exposure to the field, I have come to realize that nursing goes beyond the tasks that can be seen or measured. It requires the ability to listen when words are difficult to express, to offer comfort when there is little that can be done, and to remain present when someone feels most vulnerable rather than judged. Somehow, this realization has gradually shaped my perspective and I know that I still have a long way to go, and there are countless things I need to learn, improve, and experience.`,
  },
  "8": {
    name: "Natalie Palero",
    aliases: ["Natalie", "Natalie C. Palero"],
    heading: "Hobbies/Talents",
    hobbies: `I am a collection of things that I discover for myself. What I love the most is passing the time on its own gentle flow. I want it to be curated in my own way – no strict air to breathe, a grasp for what truly life should be whenever I am doing things that I want to make through for myself. My hobbies include how I present myself to others from reading books, watching movies or series, or just by vibing in music that purifies and connects the jazz in me. These hobbies are not just “mere” for someone that lives to love her life in shuffle, but a testament for what truly makes oneself not found in others. Even on my most busy days, I still want to play with my racket. This sport has been part of me ever since. Mind to tell you all that my first racket has cute little “Hello Kitty” sticker prints, I feel like I am the only kid in our town who owns it first (DIVA ENERGY). Even if this sport can be a little tricky, because most of the time the weather, especially the wind, can control the direction of the feather or plastic shuttlecock – it helps me to feel coordinated with my body and be in touch with my feminine self (I live for my outfits).`,
    goals: `As a nursing student my goal is to be heartily and mentally prepared for my dream profession’s responsibilities. I aim for myself to be fully hands-on in clinical skills and knowledge. This level of competency for myself is a step for providing holistic patient care in a much more deeper and radical compassion for those sick and in need. This heavily influenced myself to be carried with gentle purpose, to learn things that I genuinely dreamt for myself. Even if it means to experience difficult situations in acquiring this dream, I want to see myself be deeply rooted for nursing.\n\nPhilosophy: “Pahuway asin padagos sana”\n\nThis phrase is one authentically created by myself, that is close to my mind and heart. It entices me to remind myself that despite multiple stepdowns, drawbacks, mistakes, and anything that makes me in such vulnerable moments – I allow myself to be rooted by deep learning. I allow myself to slow things down when it is too much. I allow myself to reflect and rationalize healthily. Lastly, I allow myself to be grounded by my faith. Instead of running away, avoiding it, or leaving things without fixing or coming up with solutions, or resolutions from things or situations that never ended well as I have imagined and planned – I will bounce back stronger, and I will do it scared without any fallbacks.`,
    communication: `From talking personally we can also connect digitally. Technological advancement is one of the major changes that the world is heavily influenced on. The most affected is the daily communication, which has come far enough from traditional letters to operating systems of applications and by the internet. In the macro perspective, it helps the market expectations to grow fast, as well as the economic inflation and its output. While in micro perspective and its effect, it helps us to communicate with other people from the other side of the world, to contact our family and friends that are approximately far away, and to absorb a lot of learnings and knowledge from the media that we make time for ourselves with.\n\nJust like in personal or face-to-face communication we also have things to consider and always bring ourselves in doing proper etiquette– we have to understand thoroughly that we should be responsible users of the media that we consume, and place a right judgement on things that we listen, read, or watch freely in social media that encompasses in observing proper netiquette.`,
    professional: `It’s been my dream since I was a kid to be in such a profession that advocates to deliver to work myself in Health, especially our Nurses. I, myself, am in deep awe whenever I see a lot of people that navigate themselves fully in serving people with their therapeutic and clinical needs. They respond with careful diagnosis, and rationalized interventions that are the product of years of experience that holds a purpose to understand that being “Ill” and being ”Sick”, is not equated to being unhealthy. But, it is a natural occurrence to experience at some point in our lives – both are biological responses and a universal experience. I aspire to be a Nurse like them in the future.\n\nBecause for me, no judgement is made out of the lowest pit, but the one who transcends the heart in having a care for the wellbeing of their people.`,
  },
  "9": {
    name: "John Arthur Robrigado",
    aliases: ["John", "Arthur", "John Arthur", "John Arthur D. Robrigado"],
    heading: "Hobbies/Talents",
    hobbies: `One thing about me is that I can turn almost any place into my own mini-concert stage. Whether I'm in the bathroom, washing the dishes, cleaning the house, or doing other household chores, you can probably catch me singing my heart out. I guess doing chores becomes more enjoyable when there's a little music involved. I also love doing karaoke and playing musical instruments whenever I get the chance. Aside from my musical side, I enjoy playing mobile games, especially when I want to relax and entertain myself, and watching series whenever I have free time. I'm also into sports like volleyball and badminton because I enjoy being physically active, having fun, and experiencing a little friendly competition. Another interesting hobby of mine is backyard poultry farming. I enjoy raising ducks and chickens, which gives me something productive to do and allows me to learn more about caring for animals. Overall, I enjoy trying different activities, whether they involve music, sports, entertainment, or even taking care of animals. I believe these little interests make my everyday life more fun and meaningful!`,
    goals: `As a student nurse, my goal is to become a compassionate, understanding, and empathetic future nurse who listens attentively to my patients and values their feelings and experiences. I want to develop my communication skills, practice active listening, and make every patient feel heard, respected, and understood. I believe that nursing is not only about treating illnesses but also about showing genuine care, kindness, and understanding. As I continue my journey as a second-year nursing student, I aim to improve my knowledge and skills while building meaningful connections with my patients and providing holistic, patient-centered care.\n\nPhilosophy: As a futuristic person, I always think about what would likely happen in my future. That is why my philosophy is “Ubos-ubos biyaya, pagka-aga tingara”. This phrase may seem negative to others, but it reminds me to value the resources I have and be grateful for each piece of it. If I consume it in a day, what will I have tomorrow? We all know that the future will only be based on our current actions, so we must be cautious and mindful of our decisions.`,
    communication: `As a nursing student, I use technology every day to communicate with my classmates, instructors, and friends through messaging apps and social media. Living in the IT era makes sharing information and learning more convenient, especially when working on school activities and assignments.\n\nI realized that technology is also important in nursing because healthcare professionals use computers and digital systems to access patient information and communicate with one another. However, I learned that technology should not replace personal communication. As future nurses, we must still show empathy, patience, and respect when talking to patients.\n\nThis experience taught me to use technology responsibly while improving my communication skills. I believe that combining modern technology with genuine human interaction will help me become a better and more effective nurse in the future.`,
    professional: `I never saw myself as a student nurse when I was a child. Then, I dream of becoming a police officer influenced by my father. Some factors that push me in this program are my friends, family and that practicality. My friends told me that we were going to go to the same school and same program and I take their words seriously, but it didn't happen and we went to different universities. In my family, I was the first to step into the healthcare field and it comes with an advantage and a pressure on my side. While practical, I've heard that this comes with a lot of opportunities in and out of the country, so in short it is one of the demanding jobs.\n\nUpon entering this healthcare field I realized so many things including the struggles and challenges they faced and also the bigger scope they covered. As a student nurse, I learned new things I never encountered when I was in my high school years, since this isn't my first choice in college. I never have any background or knowledge about how things work here that is why I'm not as competitive as before. So far, I have grown to genuinely appreciate this program.`,
  },
  "10": {
    name: "Althea Tayer",
    aliases: ["Althea", "Althea B. Tayer"],
    heading: "Hobbies/Talents",
    hobbies: `I'm a person with lots of different interests. One moment, I'm buried in a novel, lost in a world that exists only between pages. Next, I'm already stomping my feet because of the frustration of playing MLBB. Then I enjoy playing the ukulele as one of my hobbies and singing whenever I feel like it. Playing badminton is my way of messing up with my cousins just to annoy them. I'm also into drawing and crafting. Cleaning makes my mood better. But above all, I love socializing and meeting new people, making memories out of the most ordinary moments. I may not have extraordinary talents, but I have plenty of little things that make me who I am.`,
    goals: `Every successful series begins with a vision and mine is built around three goals: One take, No retake, RN 2029, and to become a future Titang Millionaire. Each represents a different part of the future I'm working hard to achieve. As a student nurse, I aim to expand my clinical knowledge, skills, critical thinking, and most importantly to care for patients with respect, kindness, patience, and compassion. I know that there will be challenges with every season, but I'm sure that each one will teach me something valuable and help me become the nurse I aspire to be. Beyond that, I dream of financial freedom and a life where I can give back to my family. One take, No retake is the goal, RN 2029 is the promise and lastly Future Titang Millionaire is the plot twist I'm working hard for.`,
    communication: `Effective communication is key to forming connections with others, sharing ideas, and getting on the same page. With all the technology we have today, like cellphones and social media, it's easier than ever to talk to people and share information. But I've come to realize that communication is about more than just using technology, it's also about being a good listener, understanding where others are coming from, and treating them with respect. We need to be mindful of how we use social media and think before we post something online. When we communicate well, we can build strong relationships, avoid confusion, and become more responsible people, especially in a world where technology is such a big part of our lives.`,
    professional: `I have come to realize that nursing is not just about knowledge and clinical skills, it requires patience, compassion, respect, and dedication to fulfill one's duties. Every experience taught me something valuable that I will carry wherever I go. There will be times that I will feel uncertain with my abilities, however I refuse to acknowledge those thoughts because I know that kaya ko and makakaya ko. I want to continue improving my knowledge, skills, and strengthening my character because I still have a lot to learn. I may not know everything yet but I'm willing to learn, grow, and improve every step of the way.`,
  },
};
const characterHobbyMedia = {
  "1": {
    videoSrc: "hobbies/videos/1.mp4",
    imageSrc: "hobbies/images/1.jpg",
    hobbiesDescription: `As a nursing student, my days can get pretty hectic, but my hobbies help me stay grounded and refreshed. Each one brings something special to my life that makes every day a little brighter. I love starting my day with a jog it wakes up my body and clears my mind. Then, playing badminton fills my afternoons with fun and energy. Both remind me that keeping active is one of the best ways to take care of myself. When I need a quiet escape, I go for rides around town. Watching the scenery pass by makes me feel free and calm, like the world is moving at just the right pace. It’s my favorite way to breathe and simply enjoy the moment. And of course, nothing beats the happiness of eating good food. Whether it’s a home-cooked meal or something new I’ve tried, every delicious bite feels like a little celebration in itself. At the end of a long day, sleeping wraps me in its warm comfort. It’s how I recharge, dream, and wake up ready for a brand-new day. These simple joys make my life full, balanced, and truly wonderful.`,
    favoriteHobbyDescription: `Going for rides has always been my simple escape from the busy days of studying. Whenever I feel tired or overwhelmed, I just head out, feel the fresh breeze, and watch the world go by. It’s not about going somewhere far, it's about the feeling of freedom and calm that comes with every kilometer. Sometimes I take familiar roads, and sometimes I discover new places I’ve never seen before. I love seeing the trees, the sky, and the quiet neighborhoods pass by. It reminds me that there’s so much beauty around us if we just slow down enough to notice. Those moments feel like a gentle pause in my busy life. By the time I head back home, my mind feels clearer and my heart feels lighter. A simple ride doesn’t solve everything, but it gives me the peace I need to keep going. It’s my little adventure that always leaves me feeling refreshed and ready for tomorrow.`,
  },
  "2": {
    videoSrc: "hobbies/videos/2.mp4",
    imageSrc: "hobbies/images/2.jpg",
    hobbiesDescription: `My curiosity goes deeper, and I absolutely love diving into both academic and fiction books; there’s just something about getting lost in a story that pulls me in. I’ve even dabbled in writing. Although I don’t write as much now, I still enjoy it from time to time. When it comes to movies, I can't get enough of sci-fi and action flicks, especially those that explore the beauty of friendship only to see the characters part ways. I also enjoy listening to music, from soft melodies to energetic beats. Then, stargazing is also my thing; it's my go-to remedy whenever I’m feeling blue. What's more is I love taking walks peacefully whenever I can, and I’m absolutely obsessed with chasing sunsets.`,
    favoriteHobbyDescription: `Watching movies feels like I’m on cloud nine; there’s just something about them that pulls me in. It serves as my mental escape when I’m tired of facing harsh realities. It gives me comfort, helps me reflect, find my footing, and even shift a new perspective in me. It’s a favorite pastime.`,
  },
  "3": {
    videoSrc: "hobbies/videos/3.mp4",
    imageSrc: "hobbies/images/3.jpg",
    cropToPortrait: true,
    hobbiesDescription: `My interests are little reflections of who I am and the things that make life meaningful to me. Through music, reading, playing guitar, basketball, art, poetry, singing, and watching videos or documentaries, I find different ways to express myself, stay creative, and see life from different perspectives. These are the things I often turn to when life gets overwhelming or when I feel burnt out. In their own little ways, they help me pause, recharge, and find joy in the middle of everything. I may not be exceptionally good at all of these things, but I have learned that enjoying something does not always mean having to be good at it. What matters to me is the experience, the lessons, and the little pieces of life I get to appreciate through them. I believe these interests have also taught me things I can carry into my chosen career, such as patience, creativity, curiosity, and the importance of finding balance between working hard and simply enjoying life.`,
    favoriteHobbyDescription: `One of the ways I spent my time alone was immersing myself in the realm of music and accompanying it with my beloved instrument. Playing the guitar while listening or singing has become my safe space and effective ways to regulate my ever changing dynamic emotion and mood. I usually love to play oldies and ballads through different guitar playing techniques such as strum, pluck, and fingerstyle. And it is one of the best feelings ever whenever I can touch those strings and place my hands on the fretboard.`,
  },
  "4": {
    videoSrc: "hobbies/videos/4.mp4",
    imageSrc: "hobbies/images/4.jpg",
    hobbiesDescription: `As a natural kikay at heart, I enjoy journaling, reading books and Substack articles, and getting invested in K-dramas whenever I have time to spare. But beyond the girly side, I have a soft spot for thrillers, crime stories & documentaries, and anything that keeps me on the edge of my seat. I'm also deeply interested in political and social realities, always curious about the issues shaping the world around me. I believe that various forms of media are powerful ways of understanding different perspectives, sparking conversations, and making sense of the world which is something I also carry with me in the way I approach leadership and communication.`,
    favoriteHobbyDescription: `Reading has always been one of the hobbies I enjoy because it allows me to explore different perspectives, ideas, and experiences beyond my own. I love how books let me put myself in situations I have never experienced, imagine lives different from mine, and see the world through someone else's eyes. They constantly broaden my imagination and introduce me to possibilities I might never have considered on my own. There is also something oddly comforting about opening a new book, smelling its fresh pages, and finding a quiet kind of peace in the simple act of reading.`,
  },
  "5": {
    videoSrc: "hobbies/videos/5.mp4",
    imageSrc: "hobbies/images/5.jpg",
    cropToPortrait: true,
    hobbiesDescription: `My hobbies include playing Mobile Legends, watching anime, and K-dramas, especially stories about people who never give up on someone, probably because I know what it's like to keep holding on without knowing if I'll ever be chosen. I also love sleeping—mas madali pa kasing matulog kaysa humingi ng clarity kung ano nga ba talaga kami. I enjoy listening to music and daydreaming, romanticizing little things and imagining possibilities that reality never promised me. As for my talents, I consider myself a professional yearner. I can wait, hope, and turn the smallest interactions into memories worth keeping, even when nothing is promised and those moments may mean nothing to the other person. Hehe, charot, na medyo true. My actual talents are still waiting to be discovered.`,
    favoriteHobbyDescription: `My favorite hobby is playing Mobile Legends (ML). I enjoy playing it during my free time because it helps me relax, have fun, and temporarily forget about the stress from school. I like trying different heroes and exploring various roles, except for Jungler and EXP Lane, since those aren't really my comfort roles. However, I always find myself going back to my comfort heroes, especially healers and tanks. I also enjoy playing with my friends, learning new strategies, and improving my skills. Of course, playing ML can sometimes be stressful, especially when I play solo and get teammates who seem to have their own plans and strategies. HAHAHA! But honestly, I don't really care much about the stars or my rank. As long as I'm enjoying the game and having fun, that's already more than enough for me.`,
  },
  "6": {
    videoSrc: "hobbies/videos/6.mp4",
    imageSrc: "hobbies/images/6.jpg",
    hobbiesDescription: `As a jack of all trades, master of none; I really enjoy playing sports, but my favorites are playing basketball and badminton. When I feel stressed, I just play them so that I can forget all my problems and playing my favorite sports makes me happy and complete. Also my other hobbies are sleeping, listening to music, playing cards and cooking sisig and buttered shrimp.`,
    favoriteHobbyDescription: `Playing basketball has taught me the importance of teamwork, discipline, patience, and sportsmanship. Through this sport, I learned that basketball is not only about scoring points but also about working together with my teammates and giving our best effort during the game. Playing defensively helped me understand that defense is just as important as offense because it requires focus, alertness, and cooperation. I learned how to guard my opponent, prevent easy shots, block passing opportunities, and help my teammates protect our basket. Sometimes defending can be challenging, especially when the opponent is fast or skilled, but it taught me to stay calm, move quickly, and never give up. This experience also helped me improve my confidence and understand the importance of communication on the court. Overall, playing basketball and practicing defense taught me that winning is not always about individual performance but about teamwork, determination, and supporting one another. It reminded me that every player has an important role in achieving the team’s goal.`,
  },
  "7": {
    videoSrc: "hobbies/videos/7.mp4",
    imageSrc: "hobbies/images/7.jpg",
    hobbiesDescription: `I see myself as someone who finds joy in exploring different forms of creativity and discovering little things that make life more meaningful. I have always been drawn to music and movement, particularly singing and dancing, which have been part of me since childhood. Dancing, especially, has given me a way to express myself beyond words, from taking the lead in school performances to representing our school in competitions. Even now, I still find myself dancing whenever the music feels right. Over time, I have also discovered other creative interests, such as drawing portraits and engaging in DIY crafts, where I get to turn simple ideas into something personal and meaningful. Outside these activities, I enjoy spending my time playing online games, reading novels and eBooks, and watching movies, series, and anime across different genres. There are even times when I become so absorbed in a story that I forget how much time has passed. For me, these interests are more than just ways to spend my free time; they are different expressions of my personality, imagination, and individuality. Each one allows me to explore a side of myself that I may not always show in my everyday interactions. I believe that the things we enjoy, no matter how simple or ordinary they may seem to others, become meaningful parts of who we are and how we find our own sense of happiness.`,
    favoriteHobbyDescription: `Singing has always been one of the interests that I naturally find myself drawn to. What makes it more meaningful to me is that my passion was recognized and encouraged at an early age when our elementary school principal noticed my potential and gave me the opportunity to attend voice lessons to further develop my skills. That experience became one of the things that strengthened my appreciation for music and allowed me to explore what I could do with my voice. Even without an audience or a particular occasion, I find comfort and happiness in singing whenever I feel like it. Whether I am alone in the bathroom, singing at the top of my lungs, washing dishes, or doing ordinary household chores, I always find a way to turn those simple moments into something more enjoyable through music. For me, singing does not always have to be perfect or performed in front of people to be meaningful. Sometimes, it is simply my way of releasing emotions, entertaining myself, and making an ordinary day feel a little lighter. It is a part of me that I never really outgrew, and no matter how busy life becomes, I know that music will always be one of the things I love to do.`,
  },
  "8": {
    videoSrc: "hobbies/videos/8.mp4",
    imageSrc: "hobbies/images/8.jpg",
    hobbiesDescription: `I am a collection of things that I discover for myself. What I love the most is passing the time on its own gentle flow. I want it to be curated in my own way – no strict air to breathe, a grasp for what truly life should be whenever I am doing things that I want to make for myself. My hobbies are the quintessence of how I present myself to others from reading books, watching movies or series, swaying my sport in every smash, or just by vibing in music that purifies and connects the jazz in me. These hobbies are not just “mere” for someone that lives to love her life in shuffle, but a testament for what truly makes oneself not be found in others.`,
    favoriteHobbyDescription: `Badminton has been the sport that I always kept running back to. It stands alone to every hobby that I discovered or trying to keep my niche vibe aligned for myself. It’s been 2 years since my last playing year, but the memories of making new friends and connections, the confidence, sportsmanship, as well as rivalries smashed in every floor that I stepped into that this sport earned my love with its everlasting recollections of memories and takeaways that I will surely run back to.`,
  },
  "9": {
    videoSrc: "hobbies/videos/9.mp4",
    imageSrc: "hobbies/images/9.jpg",
    hobbiesDescription: `One thing about me is that I can turn almost any place into my own mini-concert stage. Whether I'm in the bathroom, washing the dishes, cleaning the house, or doing other household chores, you can probably catch me singing my heart out. I guess doing chores becomes more enjoyable when there's a little music involved. I also love doing karaoke and playing musical instruments whenever I get the chance. Aside from my musical side, I enjoy playing mobile games, especially when I want to relax and entertain myself, and watching series whenever I have free time. I'm also into sports like volleyball and badminton because I enjoy being physically active, having fun, and experiencing a little friendly competition. Another interesting hobby of mine is backyard poultry farming. I enjoy raising ducks and chickens, which gives me something productive to do and allows me to learn more about caring for animals. Overall, I enjoy trying different activities, whether they involve music, sports, entertainment, or even taking care of animals. I believe these little interests make my everyday life more fun and meaningful!`,
    favoriteHobbyDescription: `Playing musical instruments is one of the hobbies I genuinely enjoy. I love exploring different instruments such as the guitar, flute, keyboard, and ukulele, because each produces a unique sound and allows me to express myself through music. However, the ukulele holds a special place in my heart. Aside from being lightweight and less of a hassle to carry around, its cheerful and uplifting sound can instantly brighten my mood. I especially love how I can bring it almost anywhere and turn ordinary moments into little musical sessions. For me, playing instruments is not just about making music, it is also a fun way to relax, express my creativity, and bring a little happiness into my day.`,
  },
  "10": {
    videoSrc: "hobbies/videos/10.mp4",
    imageSrc: "hobbies/images/10.jpg",
    hobbiesDescription: `I'm a person with lots of different interests. One moment, I'm buried in a novel, lost in a world that exists only between pages. Next, I'm already stomping my feet because of the frustration of playing MLBB. Then I enjoy playing the ukulele as one of my hobbies and singing whenever I feel like it. Playing badminton is my way of messing up with my cousins just to annoy them. I'm also into drawing, especially making cute stickers that I keep in my sticker binder. I'm so obsessed with it. Cleaning makes my mood better. But above all, I love socializing and meeting new people, making memories out of the most ordinary moments. I may not have extraordinary talents, but I have plenty of little things that make me who I am.`,
    favoriteHobbyDescription: `Drawing is my hobby that I really enjoy, especially creating cute and adorable stickers. I love letting my creativity flow through different designs, characters, and little doodles. What makes it even more exciting is collecting and keeping my finished stickers in my very own sticker binder. Honestly, I'm so obsessed with it! There's something satisfying about seeing all my little creations organized in one place. For me, it's not just about drawing; it's about creating something cute, personal, and uniquely mine.`,
  },
};

const characterReflectionMedia = {
  communication: {
    "1": [
      "Daily Comm/1/photo_6095990350896894193_y.jpg",
      "Daily Comm/1/photo_6095990350896894194_y.jpg",
      "Daily Comm/1/photo_6095990350896894195_y.jpg",
    ],
    "2": [
      "Daily Comm/2/prayer.jpg",
      "Daily Comm/2/retreat.jpg",
      "Daily Comm/2/scrolling.jpg",
    ],
    "3": [
      "Daily Comm/3/Bonding.jpg",
      "Daily Comm/3/Online.jpg",
      "Daily Comm/3/Prayer Mass.jpeg",
    ],
    "4": [
      "Daily Comm/4/20261205104833715.jpg",
      "Daily Comm/4/482d829b83db03229b06db4a6ed0c606.jpeg",
      "Daily Comm/4/received_1494120414509379.png",
    ],
    "5": [
      "Daily Comm/5/IMG_20261204_172105.jpg",
      "Daily Comm/5/Screenshot_2026_1204_170651.jpg",
      "Daily Comm/5/Screenshot_2026_1204_171406.jpg",
    ],
    "6": [
      "Daily Comm/6/IMG_4127.jpg",
      "Daily Comm/6/IMG_4135.jpg",
      "Daily Comm/6/IMG_4136.jpg",
    ],
    "7": [
      "Daily Comm/7/IMG_20261205_185840_356.jpg",
      "Daily Comm/7/IMG_20261205_185840_518.jpg",
      "Daily Comm/7/IMG_20261205_185840_868.jpg",
    ],
    "8": [
      "Daily Comm/8/aec9b77857f5c55ccbed13031999f2c3.jpeg",
      "Daily Comm/8/IMG_5210.PNG",
      "Daily Comm/8/IMG_8538.jpg",
    ],
    "9": [
      "Daily Comm/9/20261204_205438.jpg",
      "Daily Comm/9/IMG_20261127_020126_929.jpg",
      "Daily Comm/9/received_4653684794953111.jpeg",
    ],
    "10": [
      "Daily Comm/10/lv_0_20261204184644.jpg",
      "Daily Comm/10/lv_0_20261204190316.jpg",
      "Daily Comm/10/lv_0_20261204191515.jpg",
    ],
  },
  professional: {
    "1": [
      "Prof Dev/1/photo_6095990350896894198_y.jpg",
      "Prof Dev/1/photo_6098401025845826943_x.jpg",
      "Prof Dev/1/photo_6098401025845826944_x.jpg",
    ],
    "2": [
      "Prof Dev/2/12th Grade (Career Guidance).jpg",
      "Prof Dev/2/1st RD Grade.jpg",
      "Prof Dev/2/Capped and Pinned.jpg",
    ],
    "3": [
      "Prof Dev/3/Duty.jpeg",
      "Prof Dev/3/Immersion.jpeg",
      "Prof Dev/3/Medics.jpg",
    ],
    "4": [
      "Prof Dev/4/IMG_1726.jpg",
      "Prof Dev/4/jasmine ito sa gitna pls.jpg",
      "Prof Dev/4/IMG_2196.jpg",
    ],
    "5": [
      "Prof Dev/5/DSC_6939.JPG",
      "Prof Dev/5/FB_IMG_1760670018545.jpg",
      "Prof Dev/5/IMG_20261204_224149.jpg",
    ],
    "6": [
      "Prof Dev/6/IMG_1568.jpg",
      "Prof Dev/6/IMG_3337.jpg",
      "Prof Dev/6/IMG_4126.jpg",
    ],
    "7": [
      "Prof Dev/7/IMG_20261205_184916_033.jpg",
      "Prof Dev/7/IMG_20261205_184920_841.jpg",
      "Prof Dev/7/IMG_20261205_184925_631.jpg",
    ],
    "8": [
      "Prof Dev/8/IMG_20260816221328464.png",
      "Prof Dev/8/IMG_20260821221332731.png",
      "Prof Dev/8/original 2026-11-17 142835392753EFEA0F.jpg",
    ],
    "9": [
      "Prof Dev/9/20260507_104006.jpg",
      "Prof Dev/9/20260922_154119.jpg",
      "Prof Dev/9/IMG_20261204_182436_540.jpg",
    ],
    "10": [
      "Prof Dev/10/lv_0_20261204184214.jpg",
      "Prof Dev/10/lv_0_20261204184245.jpg",
      "Prof Dev/10/Pic_26-12-04_19-09-54-794.png",
    ],
  },
};

function normalizeCharacterName(name) {
  return name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");
}

const characterProfilesByName = new Map(
  Object.values(characterProfiles).flatMap((profile) =>
    [profile.name, ...profile.aliases].map((alias) => [
      normalizeCharacterName(alias),
      profile,
    ]),
  ),
);
let characterDetailReturnFocus = null;
let characterDetailScrollPosition = 0;
let characterDetailCloseTimer = null;
let activeCharacterProfile = null;
let activeCharacterHobbyMedia = null;




characterCards.forEach((card) => {
  const detailImagePath = card.dataset.detailImage;
  if (!detailImagePath) {
    console.error("Missing detail image mapping for a character card.");
    return;
  }

  const preload = new Image();
  preload.addEventListener("error", () => {
    console.error(`Unable to load character detail image: ${detailImagePath}`);
  }, { once: true });
  preload.src = detailImagePath;
  characterDetailPreloads.set(detailImagePath, preload);
});




// The cast marquee is driven from JavaScript instead of a CSS keyframe that
// reads a measured custom property. iOS Safari does not reliably re-resolve
// custom properties inside running keyframes, which left the row empty for
// long stretches on iPhone. Moving the track by the measured set width every
// frame keeps the loop seamless on every browser.
const animationDuration = 64000;
let characterSetWidth = 0;

function createDuplicateCharacterSet() {
  const duplicateCharacterSet = characterSet.cloneNode(true);
  duplicateCharacterSet.setAttribute("aria-hidden", "true");
  duplicateCharacterSet.querySelectorAll("img").forEach((image) => {
    image.alt = "";
  });
  duplicateCharacterSet.querySelectorAll(".character-card").forEach((card) => {
    card.tabIndex = -1;
    card.removeAttribute("role");
    card.removeAttribute("aria-label");
    card.removeAttribute("aria-haspopup");
    card.removeAttribute("aria-controls");
  });
  characterTrack.append(duplicateCharacterSet);
}

createDuplicateCharacterSet();

const characterAnimation = (() => {
  let time = 0;
  let playing = false;
  let lastFrameTime = null;
  let frameId = null;

  function render() {
    if (characterSetWidth <= 0) {
      return;
    }
    const offset = (time / animationDuration) * characterSetWidth;
    characterTrack.style.transform = `translate3d(${offset - characterSetWidth}px, -50%, 0)`;
  }

  function step(now) {
    frameId = null;
    if (!playing) {
      return;
    }
    if (lastFrameTime !== null) {
      // Clamp large gaps (e.g. after the tab was in the background).
      const elapsed = Math.min(now - lastFrameTime, 100);
      time = (time + elapsed) % animationDuration;
      render();
    }
    lastFrameTime = now;
    frameId = requestAnimationFrame(step);
  }

  return {
    get currentTime() {
      return time;
    },
    set currentTime(value) {
      const numericValue = Number(value) || 0;
      time = ((numericValue % animationDuration) + animationDuration) % animationDuration;
      render();
    },
    play() {
      if (playing) {
        return;
      }
      playing = true;
      lastFrameTime = null;
      if (frameId === null) {
        frameId = requestAnimationFrame(step);
      }
    },
    pause() {
      playing = false;
      lastFrameTime = null;
      if (frameId !== null) {
        cancelAnimationFrame(frameId);
        frameId = null;
      }
    },
    render,
  };
})();

function updateCharacterMarqueeDistance() {
  const width = characterSet.getBoundingClientRect().width;
  if (width <= 0) {
    return;
  }
  characterSetWidth = width;

  // Make sure there are always enough copies to cover the viewport at every
  // point of the loop, even on very wide screens.
  const viewportWidth = characterViewport.getBoundingClientRect().width;
  const requiredSets = Math.max(2, Math.ceil(viewportWidth / width) + 1);
  while (characterTrack.children.length < requiredSets) {
    createDuplicateCharacterSet();
  }

  characterAnimation.render();
}

updateCharacterMarqueeDistance();
window.addEventListener("resize", updateCharacterMarqueeDistance);
if ("ResizeObserver" in window) {
  const characterMarqueeResizeObserver = new ResizeObserver(updateCharacterMarqueeDistance);
  characterMarqueeResizeObserver.observe(characterSet);
  characterMarqueeResizeObserver.observe(characterViewport);
}

if (!reducedMotion.matches || window.matchMedia("(max-width: 767px)").matches) {
  characterAnimation.play();
}



const revealTargets = Array.from(document.querySelectorAll(
  "#about.story-section, #philosophy.story-section, #characters.story-section, #memories.story-section, #ratings.story-section, #contact.story-section"
));
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    entry.target.querySelector(".section-card").classList.toggle("in-view", entry.isIntersecting);
  });
}, {
  threshold: 0.01,
  rootMargin: "0px 0px -40px 0px"
});




revealTargets.forEach((target) => {
  target.querySelector(".section-card").classList.add("reveal-pop");
  revealObserver.observe(target);
});




siteBrand.addEventListener("click", (event) => {
  event.preventDefault();
  navigateToView("home", "push");
});

navigationLinks.forEach((link) => {
  link.addEventListener("click", (event) => {
    event.preventDefault();
    navigateToView(link.hash.slice(1), "push");
  });
});




function syncViewFromLocation() {
  const viewId = window.location.hash.slice(1);

  if (viewIds.includes(viewId)) {
    navigateToView(viewId);
  } else if (document.body.classList.contains("site-open")) {
    navigateToView("home", "replace");
  } else if (window.location.hash) {
    const cleanUrl = new URL(window.location.href);
    cleanUrl.hash = "";
    window.history.replaceState(null, "", cleanUrl);
  }
}




window.addEventListener("hashchange", syncViewFromLocation);
window.addEventListener("popstate", syncViewFromLocation);




if (shouldOpenSite) {
  navigateToView(hasInitialView ? initialHashViewId : "home", "replace");
} else {
  updateHeaderDocking();
}




let dragStartX = null;
let dragStartTime = 0;
let dragSequenceWidth = 0;
let isDragging = false;
let isHovered = false;
let draggedCharacterPointer = false;
let suppressCardClickUntil = 0;
let pointerDownCharacterCard = null;




function wrapAnimationTime(time) {
  return ((time % animationDuration) + animationDuration) % animationDuration;
}




function resumeMarquee() {
  if (
    characterAnimation &&
    !isDragging &&
    !isHovered &&
    characterDetail.hidden &&
    (!reducedMotion.matches || window.matchMedia("(max-width: 767px)").matches)
  ) {
    characterAnimation.play();
  }
}




function renderCharacterProfile(profile) {
  activeCharacterProfile = profile;
  characterDetail.classList.remove("is-hobbies-view");
  characterDetailProfile.hidden = !profile;
  characterDetailProfileHeading.textContent = profile
    ? characterProfileSections.goals.heading
    : "";

  setActiveCharacterProfileSection(profile ? "goals" : "");

  if (profile) {
    renderCharacterProfileSection(profile, characterProfileSections.goals.contentKey);
  } else {
    clearCharacterProfileBody();
  }
}

function setActiveCharacterProfileSection(sectionName) {
  characterDetailProfileButtons.forEach((button) => {
    const isHobbiesToggle = button.dataset.profileSection === "goals";
    button.setAttribute(
      "aria-pressed",
      String(isHobbiesToggle ? sectionName === "hobbies" : button.dataset.profileSection === sectionName),
    );
    if (isHobbiesToggle) {
      button.setAttribute(
        "aria-label",
        sectionName === "hobbies" ? "Show Student Goals" : "Show Hobbies and Talents",
      );
    }
  });
}


function clearCharacterProfileBody() {
  characterDetailProfileBody.querySelectorAll("video").forEach((video) => {
    video.pause();
    video.removeAttribute("src");
    video.load();
  });
  characterDetailProfileBody.replaceChildren();
  characterDetailProfileBody.scrollTop = 0;
}



function appendCharacterHobbyRow(content, media, reversed = false) {
  const row = document.createElement("article");
  row.className = reversed
    ? "character-hobby-row character-hobby-row-reversed"
    : "character-hobby-row";

  const copy = document.createElement("div");
  copy.className = "character-hobby-copy";

  const paragraph = document.createElement("p");
  paragraph.textContent = content;
  copy.append(paragraph);
  if (reversed) {
    row.append(copy, media);
  } else {
    row.append(media, copy);
  }
  characterDetailProfileBody.append(row);
}



function renderCharacterHobbies(profile) {
  characterDetail.classList.add("is-hobbies-view");
  characterDetailProfileHeading.textContent = "Hobbies/Talents";
  clearCharacterProfileBody();

  const media = activeCharacterHobbyMedia;
  if (!media) {
    console.error(`Hobby media mapping is missing for: ${profile.name}`);
    return;
  }

  const video = document.createElement("video");
  video.className = "character-hobby-media";
  video.src = media.videoSrc;
  video.muted = true;
  video.defaultMuted = true;
  video.volume = 0;
  video.autoplay = true;
  video.loop = true;
  video.playsInline = true;
  video.preload = "metadata";
  video.setAttribute("aria-label", `Muted hobby video for ${profile.name}`);
  video.addEventListener("error", () => {
    console.error(`Unable to load hobby video for ${profile.name}: ${media.videoSrc}`);
  }, { once: true });

  const image = document.createElement("img");
  image.className = "character-hobby-media";
  if (media.cropToPortrait) {
    image.classList.add("is-cropped");
  }
  image.src = media.imageSrc;
  image.alt = `${profile.name} hobby photo`;
  image.addEventListener("error", () => {
    console.error(`Unable to load hobby photo for ${profile.name}: ${media.imageSrc}`);
  }, { once: true });

  const photoFrame = document.createElement("div");
  photoFrame.className = "character-hobby-photo-frame";
  photoFrame.append(image);

  appendCharacterHobbyRow(
    media.favoriteHobbyDescription ||
      "A separate favorite-hobby description was not provided in the document.",
    video,
  );
  appendCharacterHobbyRow(media.hobbiesDescription, photoFrame, true);

  setActiveCharacterProfileSection("hobbies");
}



function extractStudentGoals(goals) {
  const philosophyMarker = /\bphilosophy\s*:\s*/i.exec(goals);
  const studentGoals = philosophyMarker
    ? goals.slice(0, philosophyMarker.index)
    : goals;

  return studentGoals.replace(/^\s*student goals\s*:\s*/i, "").trim();
}



function appendProfileCopy(content) {
  const paragraph = document.createElement("p");
  paragraph.className = "character-detail-profile-copy";
  paragraph.textContent = content;

  characterDetailProfileBody.append(paragraph);
}



function renderCharacterProfileSection(profile, contentKey) {
  clearCharacterProfileBody();

  if (contentKey === "goals") {
    appendProfileCopy(extractStudentGoals(profile.goals));
    return;
  }

  const profileNumber = Object.keys(characterProfiles).find(
    (number) => characterProfiles[number] === profile,
  );
  const imagePaths = profileNumber
    ? characterReflectionMedia[contentKey][profileNumber]
    : null;

  if (!imagePaths) {
    console.error(`Reflection images are missing for ${profile.name}: ${contentKey}`);
    appendProfileCopy(profile[contentKey]);
    return;
  }

  const gallery = document.createElement("div");
  gallery.className = "character-reflection-gallery";

  imagePaths.forEach((imagePath, index) => {
    const image = document.createElement("img");
    image.className = "character-reflection-image";
    if (imagePath === "Prof Dev/3/Medics.jpg") {
      image.classList.add("character-reflection-image-face-visible");
    }
    if (imagePath === "Daily Comm/8/IMG_8538.jpg") {
      image.classList.add("character-reflection-image-shift-left");
    }
    image.src = encodeURI(imagePath);
    image.alt = `${profile.name} ${characterProfileSections[contentKey].heading} ` +
      `photo ${index + 1}`;
    image.decoding = "async";
    image.addEventListener("error", () => {
      console.error(`Unable to load reflection image: ${imagePath}`);
    }, { once: true });
    gallery.append(image);
  });

  characterDetailProfileBody.append(gallery);
  appendProfileCopy(profile[contentKey]);
}



function getCharacterProfile(card, source) {
  const profileName = card.dataset.profileName;
  const profileByName = profileName
    ? characterProfilesByName.get(normalizeCharacterName(profileName))
    : null;

  if (profileByName) {
    return profileByName;
  }

  const portraitNumber = source.match(/\/(\d+)\.[^/]+$/);
  return portraitNumber ? characterProfiles[portraitNumber[1]] || null : null;
}



function openCharacterDetail(card) {
  const source = card.dataset.detailImage;
  const quote = card.dataset.detailQuote;
  const preload = characterDetailPreloads.get(source);

  if (!source) {
    console.error("Unable to open character detail because its image mapping is missing.");
    return;
  }

  if (!quote) {
    console.error(`Unable to open character detail because its quote is missing for: ${source}`);
    return;
  }


  if (preload && preload.complete && preload.naturalWidth === 0) {
    console.error(`Unable to load character detail image: ${source}`);
    return;
  }


  if (characterDetailCloseTimer !== null) {
    window.clearTimeout(characterDetailCloseTimer);
    characterDetailCloseTimer = null;
  }


  const profile = getCharacterProfile(card, source);
  if (!profile) {
    console.error(`Unable to open character detail because its profile is missing for: ${card.dataset.profileName || source}`);
    return;
  }

  const portraitNumber = source.match(/\/(\d+)\.[^/]+$/);
  activeCharacterHobbyMedia = portraitNumber
    ? characterHobbyMedia[portraitNumber[1]] || null
    : null;
  if (!activeCharacterHobbyMedia) {
    console.error(`Hobby media mapping is missing for: ${source}`);
  }

  const portraitLabel = profile.name;
  characterDetailReturnFocus = characterCards.find((item) => item.dataset.detailImage === source) || card;
  characterDetailScrollPosition = window.scrollY;
  characterDetail.setAttribute("aria-label", `Full-screen view: ${portraitLabel}`);
  characterDetailImage.alt = portraitLabel;
  characterDetailImage.src = source;
  characterDetailQuote.textContent = quote;
  renderCharacterProfile(profile);
  characterDetail.hidden = false;
  characterDetail.classList.remove("is-closing");
  document.body.classList.add("character-detail-open");
  if (characterAnimation) {
    characterAnimation.pause();
  }


  requestAnimationFrame(() => {
    characterDetail.classList.add("is-opening");
    characterDetailBack.focus({ preventScroll: true });
  });
}




characterDetailProfileButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const sectionName = button.dataset.profileSection;
    if (!activeCharacterProfile) {
      return;
    }

    if (sectionName === "goals") {
      if (characterDetailProfileHeading.textContent === characterProfileSections.goals.heading) {
        renderCharacterHobbies(activeCharacterProfile);
      } else {
        renderCharacterProfile(activeCharacterProfile);
      }
      return;
    }

    const section = characterProfileSections[sectionName];
    if (!section) {
      return;
    }

    characterDetail.classList.remove("is-hobbies-view");
    characterDetailProfileHeading.textContent = section.heading;
    renderCharacterProfileSection(activeCharacterProfile, section.contentKey);
    setActiveCharacterProfileSection(sectionName);
  });
});




function finishCharacterDetailClose() {
  if (characterDetailCloseTimer !== null) {
    window.clearTimeout(characterDetailCloseTimer);
    characterDetailCloseTimer = null;
  }


  clearCharacterProfileBody();
  characterDetail.classList.remove("is-hobbies-view");
  activeCharacterHobbyMedia = null;
  characterDetail.hidden = true;
  characterDetail.classList.remove("is-opening", "is-closing");
  document.body.classList.remove("character-detail-open");
  window.scrollTo({ top: characterDetailScrollPosition, behavior: "instant" });


  if (characterDetailReturnFocus && characterDetailReturnFocus.isConnected) {
    characterDetailReturnFocus.focus({ preventScroll: true });
  }
  resumeMarquee();
}




function closeCharacterDetail() {
  if (characterDetail.hidden || characterDetail.classList.contains("is-closing")) {
    return;
  }


  characterDetail.classList.remove("is-opening");
  if (reducedMotion.matches) {
    finishCharacterDetailClose();
    return;
  }

  characterDetail.classList.add("is-closing");
  const durationValue = getComputedStyle(characterDetail)
    .getPropertyValue("--character-detail-close-duration")
    .trim();
  const duration = Number.parseFloat(durationValue);
  const durationInMilliseconds = durationValue.endsWith("ms")
    ? duration
    : durationValue.endsWith("s")
      ? duration * 1000
      : Number.NaN;
  characterDetailCloseTimer = window.setTimeout(
    finishCharacterDetailClose,
    Number.isFinite(durationInMilliseconds) && durationInMilliseconds > 0
      ? durationInMilliseconds
      : 260,
  );
}




characterViewport.addEventListener("click", (event) => {
  const card = event.target.closest(".character-card") || pointerDownCharacterCard;
  pointerDownCharacterCard = null;
  if (!card || (event.detail > 0 && performance.now() < suppressCardClickUntil)) {
    return;
  }


  openCharacterDetail(card);
});




characterViewport.addEventListener("keydown", (event) => {
  const card = event.target.closest(".character-card");
  if (!card || (event.key !== "Enter" && event.key !== " ")) {
    return;
  }


  event.preventDefault();
  openCharacterDetail(card);
});




characterDetailBack.addEventListener("click", closeCharacterDetail);




document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && !characterDetail.hidden) {
    closeCharacterDetail();
  }
});




characterViewport.addEventListener("pointerenter", (event) => {
  if (characterAnimation && (event.pointerType === "mouse" || event.pointerType === "pen")) {
    isHovered = true;
    characterAnimation.pause();
  }
});




characterViewport.addEventListener("pointerleave", (event) => {
  if (event.pointerType === "mouse" || event.pointerType === "pen") {
    isHovered = false;
    resumeMarquee();
  }
});




characterViewport.addEventListener("pointerdown", (event) => {
  if (!characterAnimation) {
    return;
  }
  if (event.pointerType === "mouse" && event.button !== 0) {
    return;
  }



  pointerDownCharacterCard = event.target.closest(".character-card");
  isDragging = true;
  draggedCharacterPointer = false;
  dragStartX = event.clientX;
  dragStartTime = Number(characterAnimation.currentTime) || 0;
  dragSequenceWidth = characterSet.getBoundingClientRect().width;
  characterMarquee.classList.add("is-dragging");
  characterAnimation.pause();
  characterViewport.setPointerCapture(event.pointerId);
});




characterViewport.addEventListener("pointermove", (event) => {
  if (!isDragging || dragStartX === null) {
    return;
  }




  const dragDistance = event.clientX - dragStartX;
  if (Math.abs(dragDistance) > 5) {
    draggedCharacterPointer = true;
  }
  const timeOffset = (dragDistance / dragSequenceWidth) * animationDuration;
  characterAnimation.currentTime = wrapAnimationTime(dragStartTime + timeOffset);
});




function finishCharacterDrag() {
  if (draggedCharacterPointer) {
    suppressCardClickUntil = performance.now() + 150;
  }
  window.setTimeout(() => {
    pointerDownCharacterCard = null;
  }, 0);


  isDragging = false;
  draggedCharacterPointer = false;
  dragStartX = null;
  characterMarquee.classList.remove("is-dragging");
  resumeMarquee();
}




characterViewport.addEventListener("pointerup", finishCharacterDrag);
characterViewport.addEventListener("pointercancel", finishCharacterDrag);




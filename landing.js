(() => {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Mobile navigation
  const menuButton = document.querySelector(".menu-toggle");
  const navigation = document.querySelector(".main-nav");
  menuButton?.addEventListener("click", () => {
    const isOpen = navigation.classList.toggle("open");
    menuButton.setAttribute("aria-expanded", String(isOpen));
  });
  navigation?.querySelectorAll("a").forEach(link => {
    link.addEventListener("click", () => {
      navigation.classList.remove("open");
      menuButton?.setAttribute("aria-expanded", "false");
    });
  });

  // Scroll-triggered reveals
  const revealItems = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && !reduceMotion) {
    const observer = new IntersectionObserver((entries, currentObserver) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          currentObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -35px 0px" });
    revealItems.forEach(item => observer.observe(item));
  } else {
    revealItems.forEach(item => item.classList.add("is-visible"));
  }

  // Staggered word reveal in the main headline
  const headline = document.querySelector(".hero h1");
  if (headline && !reduceMotion) {
    let delay = 0;
    const wrapWords = node => {
      if (node.nodeType === Node.TEXT_NODE) {
        const fragment = document.createDocumentFragment();
        node.textContent.split(/(\s+)/).forEach(part => {
          if (!part.trim()) {
            fragment.appendChild(document.createTextNode(part));
          } else {
            const word = document.createElement("span");
            word.className = "hero-word";
            word.textContent = part;
            word.style.animationDelay = delay + "ms";
            delay += 105;
            fragment.appendChild(word);
          }
        });
        node.replaceWith(fragment);
      } else if (node.nodeType === Node.ELEMENT_NODE && node.tagName !== "BR") {
        [...node.childNodes].forEach(wrapWords);
      }
    };
    [...headline.childNodes].forEach(wrapWords);
  }

  // Subtle pointer tilt on desktop; touch devices get a short press response.
  const cards = document.querySelectorAll(".tilt-card");
  cards.forEach(card => {
    card.addEventListener("pointermove", event => {
      if (event.pointerType !== "mouse" || reduceMotion) return;
      const rect = card.getBoundingClientRect();
      const px = (event.clientX - rect.left) / rect.width;
      const py = (event.clientY - rect.top) / rect.height;
      const rx = (0.5 - py) * 4;
      const ry = (px - 0.5) * 4;
      card.style.transform = `perspective(900px) rotateX(${rx}deg) rotateY(${ry}deg) translateY(-2px)`;
      card.style.setProperty("--pointer-x", (px * 100) + "%");
      card.style.setProperty("--pointer-y", (py * 100) + "%");
    });
    const reset = () => { card.style.transform = ""; };
    card.addEventListener("pointerleave", reset);
    card.addEventListener("pointerup", reset);
    card.addEventListener("pointercancel", reset);
    card.addEventListener("pointerdown", event => {
      if (event.pointerType === "touch") card.style.transform = "scale(.985)";
    });
  });

  // Decorative example balance count-up
  const counter = document.querySelector("[data-count]");
  if (counter && !reduceMotion && "IntersectionObserver" in window) {
    const countObserver = new IntersectionObserver(entries => {
      if (!entries[0].isIntersecting) return;
      const target = Number(counter.dataset.count);
      const duration = 1200;
      const start = performance.now();
      const tick = now => {
        const progress = Math.min((now - start) / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 4);
        counter.textContent = Math.round(target * eased).toLocaleString("en-US");
        if (progress < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
      countObserver.disconnect();
    }, { threshold: 0.5 });
    countObserver.observe(counter);
  } else if (counter) {
    counter.textContent = Number(counter.dataset.count).toLocaleString("en-US");
  }

  document.getElementById("year").textContent = new Date().getFullYear();
})();
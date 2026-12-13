/* Chemrock navigation reliability patch.
   This runs independently of the main study script so navigation remains
   available even if an unrelated study widget throws during initialization. */
(function () {
  "use strict";
  const routes = {
    goCourse: ["", "course"],
    goPractice: ["question-bank", "bank"],
    goStats: ["", "course"],
    goBook: ["book-questions", "book"],
    goEven: ["even-questions", "even"],
    goSummary: ["summary-problems", "summary"],
    goExam: ["final-exam-prep", "exam"],
    goMemory: ["memory-drills", "memory"],
    goConcepts: ["concept-library", "concepts"],
    goVocab: ["vocab-practice", "vocab"],
    goTutor: ["chem-tutor", "tutor"],
    goPeriodic: ["periodic-table", "periodic"]
  };
  const sections = {
    course: "coursePage", bank: "bankPage", book: "bookPage",
    even: "evenPage", summary: "summaryPage", exam: "examPage",
    memory: "memoryPage", concepts: "conceptsPage", vocab: "vocabPage",
    tutor: "tutorPage", periodic: "periodicPage"
  };
  function fallbackShow(page) {
    Object.keys(sections).forEach(function (key) {
      const node = document.getElementById(sections[key]);
      if (node) node.hidden = key !== page;
    });
    const workspace = document.getElementById("workspace");
    if (workspace) workspace.hidden = page !== "bank";
    Object.keys(routes).forEach(function (id) {
      const button = document.getElementById(id);
      if (button) button.classList.toggle("on", routes[id][1] === page || (id === "goStats" && page === "course"));
    });
    window.scrollTo({ top: 0, behavior: "auto" });
  }
  function navigate(id) {
    const route = routes[id];
    if (!route) return;
    const hash = route[0] ? "#" + route[0] : "#course";
    if (window.location.hash !== hash) window.location.hash = hash;
    try {
      if (typeof window.showPage === "function") window.showPage(route[1]);
      else fallbackShow(route[1]);
    } catch (error) {
      fallbackShow(route[1]);
      console.error("Chemrock navigation fallback:", error);
    }
    const menu = document.getElementById("menuItems");
    const toggle = document.getElementById("menuToggle");
    const arrow = document.getElementById("menuArrow");
    if (menu) menu.hidden = true;
    if (toggle) toggle.setAttribute("aria-expanded", "false");
    if (arrow) arrow.textContent = "▾";
    if (id === "goStats") {
      const target = document.getElementById("course");
      if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }
  document.addEventListener("click", function (event) {
    const button = event.target.closest("button[data-side], button[data-jump], button[id^='go']");
    if (!button) return;
    const id = button.dataset.side || button.dataset.jump || button.id;
    if (!routes[id]) return;
    event.preventDefault();
    event.stopPropagation();
    navigate(id);
  }, true);
  function pageFromHash() {
    const hash = window.location.hash.replace(/^#/, "");
    const found = Object.keys(routes).find(function (id) { return routes[id][0] === hash; });
    navigate(found || "goCourse");
  }
  window.addEventListener("hashchange", function () {
    const hash = window.location.hash.replace(/^#/, "");
    const found = Object.keys(routes).find(function (id) { return routes[id][0] === hash; });
    if (found) {
      try {
        if (typeof window.showPage === "function") window.showPage(routes[found][1]);
        else fallbackShow(routes[found][1]);
      } catch (error) { fallbackShow(routes[found][1]); }
    }
  });
  document.addEventListener("DOMContentLoaded", pageFromHash);
  if (document.readyState !== "loading") pageFromHash();
})();
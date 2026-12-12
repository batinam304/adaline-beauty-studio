/* ADALINE BEAUTY STUDIO
   Navigation, Figma account screens and four-step appointment flow.
   Forms are front-end demonstrations and require a secure server to store submissions. */
document.addEventListener("DOMContentLoaded", function () {
  /* Navigation selection: Home starts with no selected item.
     Other pages use aria-current from their HTML; Products is selected only
     when the #products section is actually visited. */
  var primaryNav = document.getElementById("primary-nav");
  function syncNavigationSelection() {
    if (!primaryNav) return;
    primaryNav.querySelectorAll("a.is-active").forEach(function (link) {
      link.classList.remove("is-active");
    });
    if (window.location.pathname.endsWith("/index.html") || window.location.pathname === "/" ||
        window.location.pathname === "") {
      var productsLink = primaryNav.querySelector('a[href="index.html#products"]');
      if (productsLink && window.location.hash === "#products") {
        productsLink.classList.add("is-active");
      }
    }
  }
  syncNavigationSelection();
  window.addEventListener("hashchange", syncNavigationSelection);

  /* Mobile navigation */
  var toggle = document.querySelector(".menu-toggle");
  var nav = document.getElementById("primary-nav");
  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      var expanded = toggle.getAttribute("aria-expanded") === "true";
      toggle.setAttribute("aria-expanded", String(!expanded));
      toggle.setAttribute("aria-label", expanded ? "Open menu" : "Close menu");
      nav.classList.toggle("open", !expanded);
    });
    nav.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        nav.classList.remove("open");
        toggle.setAttribute("aria-expanded", "false");
        toggle.setAttribute("aria-label", "Open menu");
      });
    });
  }

  /* Show the full-page sign-in or account-creation screen selected in the URL. */
  var requestedScreen = new URLSearchParams(window.location.search).get("screen");
  if (requestedScreen === "login" || requestedScreen === "signup") {
    var homeContent = document.getElementById("home-content");
    var authScreen = document.querySelector('[data-auth-screen="' + requestedScreen + '"]');
    if (homeContent && authScreen) {
      homeContent.hidden = true;
      authScreen.hidden = false;
      var footer = document.querySelector(".site-footer");
      if (footer) footer.hidden = true;
      document.title = requestedScreen === "login"
        ? "Welcome Back | Adaline Beauty Studio"
        : "Create Your Account | Adaline Beauty Studio";
    }
  }

  /* Front-end demonstration forms. */
  document.querySelectorAll(".demo-form").forEach(function (form) {
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      var notice = form.querySelector(".notice");
      var password = form.querySelector('[name="password"]');
      var confirmPassword = form.querySelector('[name="confirm"]');
      if (password && confirmPassword && password.value !== confirmPassword.value) {
        confirmPassword.setCustomValidity("The passwords do not match.");
        confirmPassword.reportValidity();
        confirmPassword.focus();
        confirmPassword.setCustomValidity("");
        return;
      }
      if (!form.reportValidity()) return;
      if (notice) notice.textContent = form.dataset.message || "Your details have been checked.";
    });
  });

  /* Four-step appointment wizard. */
  var booking = document.getElementById("booking-form");
  if (!booking) return;

  var step = 1;
  var panels = Array.from(booking.querySelectorAll(".wizard-panel"));
  var stepLabels = document.querySelectorAll("[data-step-label]");
  var back = document.getElementById("booking-back");
  var next = document.getElementById("booking-next");
  var confirmButton = document.getElementById("booking-confirm");
  var status = document.getElementById("booking-status");
  var service = document.getElementById("service");
  var date = document.getElementById("booking-date");
  var time = document.getElementById("booking-time");
  var dateText = document.getElementById("chosen-date");
  var bookingPhoto = document.getElementById("booking-photo");
  var calendarMonth = new Date(2026, 3, 1); // Figma calendar opens on April 2026.
  var selectedDate = "";

  var stepPhotos = [
    { src: "media/candle-and-flowers.jpg", alt: "Candle and blossom branches in a calm beauty studio" },
    { src: "media/skincare.png", alt: "Beauty products and brushes arranged on a marble surface" },
    { src: "media/spa-tools.png", alt: "Amber beauty products, towels and a brush in the studio" },
    { src: "media/makeup-brushes.jpg", alt: "Makeup brushes arranged in a cream pot beside a marble plinth" }
  ];

  function formatDate(value) {
    if (!value) return "Not selected";
    var parsed = new Date(value + "T12:00:00");
    return parsed.toLocaleDateString("en-GB", {
      month: "long", day: "numeric", year: "numeric"
    });
  }

  function updateSummary() {
    document.getElementById("summary-service").textContent = service.value || "Not selected";
    document.getElementById("summary-date").textContent = formatDate(date.value);
    document.getElementById("summary-time").textContent = time.value || "Not selected";
  }

  function renderStep() {
    panels.forEach(function (panel) {
      panel.hidden = Number(panel.dataset.step) !== step;
    });
    stepLabels.forEach(function (label) {
      var labelStep = Number(label.dataset.stepLabel);
      label.classList.toggle("active", labelStep === step);
      label.classList.toggle("complete", labelStep < step);
    });
    back.hidden = step === 1;
    next.hidden = step === 4;
    confirmButton.hidden = step !== 4;
    status.textContent = "";
    if (bookingPhoto) {
      bookingPhoto.src = stepPhotos[step - 1].src;
      bookingPhoto.alt = stepPhotos[step - 1].alt;
    }
    if (step === 3 && date.value) dateText.textContent = formatDate(date.value);
    if (step === 4) updateSummary();
  }

  function renderCalendar() {
    var year = calendarMonth.getFullYear();
    var month = calendarMonth.getMonth();
    var monthLabel = calendarMonth.toLocaleDateString("en-GB", { month: "long", year: "numeric" });
    document.getElementById("calendar-month").textContent = monthLabel;
    var grid = document.getElementById("calendar-days");
    grid.innerHTML = "";
    var firstDay = new Date(year, month, 1).getDay();
    var mondayOffset = (firstDay + 6) % 7;
    var daysInMonth = new Date(year, month + 1, 0).getDate();

    for (var blank = 0; blank < mondayOffset; blank++) {
      var empty = document.createElement("span");
      empty.className = "calendar-empty";
      empty.setAttribute("aria-hidden", "true");
      grid.appendChild(empty);
    }
    for (var day = 1; day <= daysInMonth; day++) {
      var button = document.createElement("button");
      var monthValue = String(month + 1).padStart(2, "0");
      var dayValue = String(day).padStart(2, "0");
      var iso = year + "-" + monthValue + "-" + dayValue;
      button.type = "button";
      button.className = "calendar-day";
      button.textContent = day;
      button.dataset.date = iso;
      button.setAttribute("aria-pressed", String(selectedDate === iso));
      if (selectedDate === iso) button.classList.add("selected");
      button.addEventListener("click", function () {
        selectedDate = this.dataset.date;
        date.value = selectedDate;
        time.value = "";
        document.querySelectorAll(".time-option").forEach(function (item) {
          item.setAttribute("aria-pressed", "false");
        });
        document.getElementById("calendar-selection").textContent = formatDate(selectedDate);
        renderCalendar();
      });
      grid.appendChild(button);
    }
  }

  document.getElementById("calendar-prev").addEventListener("click", function () {
    calendarMonth.setMonth(calendarMonth.getMonth() - 1);
    renderCalendar();
  });
  document.getElementById("calendar-next").addEventListener("click", function () {
    calendarMonth.setMonth(calendarMonth.getMonth() + 1);
    renderCalendar();
  });
  renderCalendar();

  function validateStep() {
    var panel = panels[step - 1];
    var fields = Array.from(panel.querySelectorAll("input[required],select[required],textarea[required]"));
    for (var i = 0; i < fields.length; i++) {
      if (!fields[i].checkValidity()) {
        fields[i].reportValidity();
        fields[i].focus();
        return false;
      }
    }
    if (step === 2 && !date.value) {
      status.textContent = "Please select an appointment date.";
      return false;
    }
    if (step === 3 && !time.value) {
      status.textContent = "Please select an appointment time.";
      return false;
    }
    return true;
  }

  next.addEventListener("click", function () {
    if (!validateStep()) return;
    step = Math.min(4, step + 1);
    renderStep();
  });
  back.addEventListener("click", function () {
    step = Math.max(1, step - 1);
    renderStep();
  });

  document.querySelectorAll(".time-option").forEach(function (button) {
    button.addEventListener("click", function () {
      document.querySelectorAll(".time-option").forEach(function (item) {
        item.setAttribute("aria-pressed", "false");
      });
      button.setAttribute("aria-pressed", "true");
      time.value = button.dataset.time;
      updateSummary();
    });
  });

  booking.addEventListener("submit", function (event) {
    event.preventDefault();
    if (step !== 4 || !validateStep()) return;
    var firstName = booking.elements.customerName.value.trim().split(/\s+/)[0];
    status.textContent = "Thank you, " + firstName + ". Your appointment request has been checked. This demonstration does not send or store bookings; please contact the studio to confirm.";
    confirmButton.disabled = true;
  });

  renderStep();
});

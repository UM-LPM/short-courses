!function (e, t) {
    "function" == typeof define && define.amd ? define([], function () { return t(e); }) :
        "object" == typeof exports ? module.exports = t(e) :
            e.courseDisplay = t(e);
}("undefined" != typeof global ? global : this.window || this.global, function (e) {
    "use strict";

    function fetchAndDisplayCourses() {
        fetch('course-data.json')
            .then(response => response.json())
            .then(data => {

                data = data.filter(course => {
                    const now = new Date();

                    const publishDate = course.publishDate ? new Date(course.publishDate) : null;
                    const removalDate = course.removalDate ? new Date(course.removalDate) : null;

                    if (!publishDate || publishDate > now) return false;
                    if (removalDate && removalDate <= now) return false;

                    return true;
                });

                let coursesWithDate = [];
                let coursesWithoutDate = [];

                const now = new Date();

                data.forEach(course => {
                    const current = (course.executions || [])
                        .filter(execution => !execution.end || new Date(execution.end) > now)
                        .sort((a, b) => new Date(a.start) - new Date(b.start))[0];

                    if (current) {
                        course.unparsedExecutionStartDate = current.start;
                        course.executionStartDate = formatLocalDate(current.start);
                        course.executionEndDate = formatLocalDate(current.end || current.start);
                        course.executionDateLines = formatExecutionLines(current);
                        coursesWithDate.push(course);
                    } else {
                        course.executionStartDate = null;
                        course.executionEndDate = null;
                        course.executionDateLines = [];
                        coursesWithoutDate.push(course);
                    }
                });

                coursesWithDate.sort(
                    (a, b) =>
                        new Date(a.unparsedExecutionStartDate) -
                        new Date(b.unparsedExecutionStartDate)
                );

                const seed = getSeed();
                const shuffledOthers = shuffleWithSeed(coursesWithoutDate, seed);

                const finalCourses = [...coursesWithDate, ...shuffledOthers];

                const gridElement = document.getElementById('grid');
                gridElement.innerHTML = '';

                const entries = finalCourses.map(course => {
                    const element = createCourseElement(course);
                    gridElement.appendChild(element);
                    return { course, element, haystack: buildHaystack(course) };
                });

                setupFilters(entries);
            })
            .catch(error => console.error('Error loading course data:', error));
    }

    function shuffleWithSeed(array, seed) {
        let m = array.length, t, i;

        while (m) {
            i = Math.floor(random(seed) * m--);

            t = array[m];
            array[m] = array[i];
            array[i] = t;

            ++seed;
        }
        return array;
    }

    function random(seed) {
        const x = Math.sin(seed) * 10000;
        return x - Math.floor(x);
    }

    function getSeed() {
        let seed = localStorage.getItem('courseShuffleSeed');
        if (!seed) {
            seed = Math.floor(Math.random() * 1000000);
            localStorage.setItem('courseShuffleSeed', seed);
        }
        return parseInt(seed, 10);
    }

    function formatLocalDate(dateString) {
        if (!dateString) return null;
        const d = new Date(dateString);
        const pad = n => String(n).padStart(2, "0");
        return d.getDate() + ". " + (d.getMonth() + 1) + ". " + d.getFullYear() +
            ", " + pad(d.getHours()) + ":" + pad(d.getMinutes());
    }

    function formatExecutionLines(execution) {
        const rows = (execution.schedule || [])
            .filter(row => row && row.date)
            .slice()
            .sort((a, b) => (a.date + (a.timeFrom || "")).localeCompare(b.date + (b.timeFrom || "")));

        if (rows.length) {
            return rows.map(row => {
                const [y, m, d] = String(row.date).slice(0, 10).split("-").map(Number);
                let line = d + ". " + m + ". " + y;
                if (row.timeFrom) line += ", " + row.timeFrom + (row.timeTo ? "–" + row.timeTo : "");
                return line;
            });
        }

        if (!execution.start) return [];
        const start = new Date(execution.start);
        const end = execution.end ? new Date(execution.end) : null;
        const pad = n => String(n).padStart(2, "0");
        const day = d => d.getDate() + ". " + (d.getMonth() + 1) + ". " + d.getFullYear();
        const time = d => pad(d.getHours()) + ":" + pad(d.getMinutes());

        if (!end) return [day(start) + ", " + time(start)];
        if (day(start) === day(end)) return [day(start) + ", " + time(start) + "–" + time(end)];
        return [day(start) + ", " + time(start) + " – " + day(end) + ", " + time(end)];
    }

    function createCourseElement(course) {
        const article = document.createElement("article");
        article.style.opacity = 1;
        article.className = "box-item";

        const keywordsArray = course.keywords
            ? course.keywords.split(", ").map(k => k.trim())
            : [];
        const keywordsEnArray = course.keywordsEn
            ? course.keywordsEn.split(", ").map(k => k.trim())
            : [];

        const title = course.title ?? "";
        const titleEn = course.titleEn || title;
        const authors = course.lecturersStrSl ?? "";
        const authorsEn = course.lecturersStrEn || authors;
        const description = course.descriptionSl ?? "";
        const descriptionEn = course.descriptionEn || description;
        const startDate = course.executionStartDate;
        const endDate = course.executionEndDate;

        // Render both languages; html.lang-sl / html.lang-en CSS decides which is visible
        const bilingual = (sl, en) =>
            sl === en ? sl : `<span data-sl>${sl}</span><span data-en>${en}</span>`;

        const dateLines = course.executionDateLines || [];
        const datesString = dateLines.length
            ? dateLines.join("<br>")
            : (startDate && endDate ? `${startDate} – ${endDate}` : "");

        const imageUrl = course.image
            ? `${course.image}/512/${course.acronym}.png`
            : "/assets/img/placeholder.png";

        const keywordTagsHtml = keywordsArray
            .map((tag, i) =>
                `<a href="/tags/#${tag.toLowerCase().replace(/ /g, "-")}" class="tag">${bilingual('#' + tag, '#' + (keywordsEnArray[i] || tag))}</a>`
            )
            .join(" ");

        const imageAlt = title.replace(/"/g, "&quot;");

        const datesHtml = datesString
            ? `<h3 class="course-dates" style="margin-top:0;">${datesString}</h3>`
            : "";

        const grid = document.getElementById("grid");
        const catalogDomain = grid ? grid.dataset.catalogDomain : "";
        const notifyHtml = !datesString && !course.closed && course.courseId && catalogDomain
            ? `<a class="course-notify-link" data-pass-lang href="${catalogDomain}/course/${course.courseId}/interest-registration?lang=${currentLang()}"><i class="far fa-bell"></i> ${bilingual("Obvestite me, ko bo razpisan termin", "Notify me when a session is announced")}</a>`
            : "";

        const authorsHtml = authors
            ? `<h3 class="course-author" style="margin-top:0;">${bilingual(authors, authorsEn)}</h3>`
            : "";

        article.innerHTML = `
    <span class="category"><span>${bilingual(title, titleEn)}</span></span>
    <div class="box-body">
      <a class="cover" href="${course.url}">
        <img src="${imageUrl}" alt="${imageAlt}" width="100%" class="preload">
        <noscript><img src="/assets/img/off.jpg" alt="${imageAlt}" width="100%"></noscript>
        <div class="read-icon">
          <svg><use xlink:href="#icon-read"></use></svg>
        </div>
      </a>

      <div class="box-info">
        ${notifyHtml}
        <a class="course-link" href="${course.url}">
          ${datesHtml}
          ${authorsHtml}
          <p class="description">${bilingual(shortenDescription(description), shortenDescription(descriptionEn))}</p>
        </a>

        <div class="tags">${keywordTagsHtml}</div>
      </div>
    </div>
  `;

        return article;
    }

    function normalize(text) {
        return String(text || "")
            .toLowerCase()
            .normalize("NFD")
            .replace(/[̀-ͯ]/g, "")
            .replace(/đ/g, "d");
    }

    function buildHaystack(course) {
        const faculty = course.faculty || {};
        return normalize([
            course.title, course.titleEn, course.acronym,
            course.lecturersStrSl, course.lecturersStrEn,
            course.keywords, course.keywordsEn,
            faculty.acronym, faculty.title, faculty.titleEn
        ].join(" | "));
    }

    function currentLang() {
        return document.documentElement.classList.contains("lang-en") ? "en" : "sl";
    }

    function setupFilters(entries) {
        const input = document.getElementById("course-search");
        const select = document.getElementById("course-faculty");
        const reset = document.getElementById("course-filters-reset");
        const count = document.getElementById("course-count");
        const empty = document.getElementById("course-empty");
        if (!input || !select) return;

        const faculties = new Map();
        entries.forEach(({ course }) => {
            const f = course.faculty;
            if (f && f.acronym && !faculties.has(f.acronym)) faculties.set(f.acronym, f);
        });
        const facultyList = [...faculties.values()].sort((a, b) => a.acronym.localeCompare(b.acronym));

        function renderFacultyOptions() {
            const en = currentLang() === "en";
            const selected = select.value;
            select.innerHTML = "";
            select.appendChild(new Option(en ? "All faculties" : "Vse fakultete", ""));
            facultyList.forEach(f => {
                const name = (en && f.titleEn) || f.title || "";
                select.appendChild(new Option(name ? `${f.acronym} – ${name}` : f.acronym, f.acronym));
            });
            select.value = faculties.has(selected) ? selected : "";
            showSelectedAcronym();
        }

        function fullLabel(option) {
            const f = faculties.get(option.value);
            if (!f) return option.text;
            const name = (currentLang() === "en" && f.titleEn) || f.title || "";
            return name ? `${f.acronym} – ${name}` : f.acronym;
        }

        function showFullLabels() {
            [...select.options].forEach(o => { if (o.value) o.text = fullLabel(o); });
        }

        function showSelectedAcronym() {
            showFullLabels();
            const option = select.options[select.selectedIndex];
            if (option && option.value) option.text = option.value;
        }

        select.addEventListener("mousedown", showFullLabels);
        select.addEventListener("touchstart", showFullLabels, { passive: true });
        select.addEventListener("focus", showFullLabels);
        select.addEventListener("change", showSelectedAcronym);
        select.addEventListener("blur", showSelectedAcronym);

        const params = new URLSearchParams(window.location.search);
        renderFacultyOptions();
        input.value = params.get("q") || "";
        if (faculties.has(params.get("faculty"))) select.value = params.get("faculty");
        showSelectedAcronym();

        function updateUrl(query, faculty) {
            const url = new URL(window.location.href);
            query ? url.searchParams.set("q", query) : url.searchParams.delete("q");
            faculty ? url.searchParams.set("faculty", faculty) : url.searchParams.delete("faculty");
            history.replaceState(null, "", url);
        }

        function apply() {
            const raw = input.value.trim();
            const terms = normalize(raw).split(/\s+/).filter(Boolean);
            const faculty = select.value;
            let visible = 0;

            entries.forEach(({ course, element, haystack }) => {
                const facultyOk = !faculty || (course.faculty && course.faculty.acronym === faculty);
                const textOk = terms.every(term => haystack.includes(term));
                const show = facultyOk && textOk;
                element.classList.toggle("is-filtered-out", !show);
                if (show) visible++;
            });

            const active = Boolean(raw || faculty);
            const en = currentLang() === "en";
            if (reset) reset.hidden = !active;
            if (empty) empty.hidden = visible > 0;
            if (count) {
                count.textContent = active
                    ? (en ? `${visible} of ${entries.length} courses` : `${visible} od ${entries.length} izobraževanj`)
                    : "";
            }
            updateUrl(raw, faculty);
        }

        input.addEventListener("input", apply);
        select.addEventListener("change", apply);
        if (reset) {
            reset.addEventListener("click", () => {
                input.value = "";
                select.value = "";
                showSelectedAcronym();
                apply();
                input.focus();
            });
        }

        new MutationObserver(() => { renderFacultyOptions(); apply(); })
            .observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });

        apply();
    }

    function shortenDescription(description) {
        if (!description) return "";
        const words = description.split(" ");
        return words.length > 20 ? words.slice(0, 20).join(" ") + "..." : description;
    }

    return {
        init: function () {
            document.addEventListener('DOMContentLoaded', fetchAndDisplayCourses);
        }
    };
});

!function () {
    var isMainPage = window.location.pathname === '/' || window.location.pathname === '/home.html';

    if (isMainPage && "undefined" != typeof courseDisplay) {
        courseDisplay.init();
    }
}();
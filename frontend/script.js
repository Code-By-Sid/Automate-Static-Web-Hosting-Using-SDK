// ===============================
// API Endpoints
// ===============================

const UPLOAD_API = "https://ed82iwdvbc.execute-api.ap-south-1.amazonaws.com/default/upload";
const WEBSITES_API = "https://ed82iwdvbc.execute-api.ap-south-1.amazonaws.com/default/websites";

const htmlFile = document.getElementById("htmlFile");
const status = document.getElementById("status");
const dropzone = document.getElementById("dropzone");
const fileChip = document.getElementById("fileChip");
const uploadBtn = document.getElementById("uploadBtn");
const toastStack = document.getElementById("toastStack");

let selectedFile = null;

// ===============================
// Init
// ===============================

window.onload = function () {
    loadWebsites();
    setupNav();
    setupDropzone();
    setupReveal();
    document.getElementById("uploadBtn").addEventListener("click", uploadWebsite);
    document.getElementById("copyBtn").addEventListener("click", copyHostedUrl);
    document.getElementById("historySearch").addEventListener("input", filterHistory);
};

// ===============================
// Toasts
// ===============================

function showToast(message, type) {
    const toast = document.createElement("div");
    toast.className = "toast" + (type ? " toast-" + type : "");
    toast.textContent = message;
    toastStack.appendChild(toast);

    setTimeout(function () {
        toast.classList.add("toast-out");
        setTimeout(function () { toast.remove(); }, 250);
    }, 3800);
}

// ===============================
// Nav (scroll shadow + mobile toggle)
// ===============================

function setupNav() {
    const nav = document.getElementById("nav");
    window.addEventListener("scroll", function () {
        nav.classList.toggle("scrolled", window.scrollY > 8);
    });

    const toggle = document.getElementById("navToggle");
    const links = document.getElementById("navLinks");
    toggle.addEventListener("click", function () {
        const open = links.style.display === "flex";
        links.style.display = open ? "none" : "flex";
        links.style.flexDirection = "column";
        links.style.position = "absolute";
        links.style.top = "100%";
        links.style.left = "0";
        links.style.right = "0";
        links.style.background = "var(--bg-elevated)";
        links.style.padding = "16px 28px";
        links.style.borderBottom = "1px solid var(--border)";
    });
    links.querySelectorAll("a").forEach(function (a) {
        a.addEventListener("click", function () { links.style.display = "none"; });
    });
}

// ===============================
// Scroll reveal
// ===============================

function setupReveal() {
    const items = document.querySelectorAll(".reveal");
    if (!("IntersectionObserver" in window)) {
        items.forEach(function (el) { el.classList.add("is-visible"); });
        return;
    }
    const observer = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
            if (entry.isIntersecting) {
                entry.target.classList.add("is-visible");
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.15 });
    items.forEach(function (el) { observer.observe(el); });
}

// ===============================
// Dropzone (click + drag & drop)
// ===============================

function setupDropzone() {
    dropzone.addEventListener("dragover", function (e) {
        e.preventDefault();
        dropzone.classList.add("drag-over");
    });
    dropzone.addEventListener("dragleave", function () {
        dropzone.classList.remove("drag-over");
    });
    dropzone.addEventListener("drop", function (e) {
        e.preventDefault();
        dropzone.classList.remove("drag-over");
        if (e.dataTransfer.files.length) {
            handleFileSelection(e.dataTransfer.files[0]);
        }
    });
    htmlFile.addEventListener("change", function () {
        if (htmlFile.files.length) {
            handleFileSelection(htmlFile.files[0]);
        }
    });
}

function handleFileSelection(file) {
    if (file.name !== "index.html") {
        showToast("Please select a file named index.html", "error");
        return;
    }
    selectedFile = file;
    fileChip.hidden = false;
    fileChip.innerHTML = "📄 " + file.name + " · " + Math.max(1, Math.round(file.size / 1024)) + " KB";
}

// ===============================
// Upload Website
// ===============================

function uploadWebsite() {

    const file = selectedFile || htmlFile.files[0];

    if (!file) {
        showToast("Choose an index.html file first", "error");
        return;
    }

    if (file.name !== "index.html") {
        showToast("Please upload only index.html", "error");
        return;
    }

    status.innerHTML = '<span class="spin"></span> Deploying your site…';
    status.className = "status loading";
    uploadBtn.disabled = true;

    const reader = new FileReader();

    reader.onload = async function () {

        // Remove "data:text/html;base64,"
        const base64Data = reader.result.split(",")[1];

        const body = {
            filename: file.name,
            file: base64Data
        };

        try {

            const response = await fetch(UPLOAD_API, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(body)
            });

            const data = await response.json();

            if (data.error) {
                status.innerHTML = "⚠️ " + data.error;
                status.className = "status error";
                uploadBtn.disabled = false;
                return;
            }

            status.innerHTML = "⚓ Beacon lit — your site is live";
            status.className = "status success";
            showToast("⚓ Beacon lit — " + data.websiteName + " is live", "success");
            uploadBtn.disabled = false;

            // Current Website Details
            document.getElementById("websiteName").innerHTML = data.websiteName;
            document.getElementById("uploadDate").innerHTML = data.uploadedAt;
            document.getElementById("hostedURL").innerHTML = data.hostedUrl;
            document.getElementById("hostedURL").href = data.hostedUrl;
            document.getElementById("openWebsite").href = data.hostedUrl;
            document.getElementById("hostedURLBar").textContent = data.hostedUrl;

            const preview = document.getElementById("sitePreview");
            preview.src = data.hostedUrl;
            preview.hidden = false;
            document.querySelector(".browser-empty").style.display = "none";

            pulseBeacon();

            // Reload Website History
            loadWebsites();

        }

        catch (err) {
            console.log(err);
            status.innerHTML = "⚠️ Upload failed — please try again";
            status.className = "status error";
            showToast("Upload failed — please try again", "error");
            uploadBtn.disabled = false;
        }

    };

    reader.readAsDataURL(file);

}

function pulseBeacon() {
    const beacon = document.getElementById("heroBeacon");
    if (!beacon) return;
    beacon.style.transition = "transform .4s ease";
    beacon.style.transform = "scale(1.25)";
    setTimeout(function () { beacon.style.transform = "scale(1)"; }, 400);
}

// ===============================
// Copy hosted URL
// ===============================

function copyHostedUrl() {
    const url = document.getElementById("hostedURL").textContent;
    if (!url || url === "—") return;
    navigator.clipboard.writeText(url).then(function () {
        showToast("URL copied to clipboard", "success");
    }).catch(function () {
        showToast("Couldn't copy — copy it manually", "error");
    });
}

// ===============================
// Load Website History
// ===============================

let allWebsites = [];

async function loadWebsites() {

    try {

        const response = await fetch(WEBSITES_API);
        const data = await response.json();
        allWebsites = data.websites || [];
        renderHistory(allWebsites);

    }

    catch (err) {
        console.log(err);
        renderHistory([]);
    }

}

function renderHistory(websites) {
    const body = document.getElementById("historyBody");
    body.innerHTML = "";

    if (!websites || websites.length === 0) {
        body.innerHTML =
            '<div class="empty-state">' +
            '<svg viewBox="0 0 48 48" width="40" height="40"><circle cx="24" cy="24" r="18" stroke="currentColor" stroke-width="2" fill="none"/><path d="M16 24l6 6 10-12" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>' +
            "<p>Nothing docked yet — deploy your first site above.</p>" +
            "</div>";
        return;
    }

    websites.forEach(function (website) {
        const card = document.createElement("div");
        card.className = "history-card";
        card.innerHTML =
            '<div class="history-card-top">' +
                '<span class="history-card-name">' + website.websiteName + "</span>" +
                '<span class="badge-live">LIVE</span>' +
            "</div>" +
            '<div class="history-card-date">' + website.uploadedAt + "</div>" +
            '<a class="history-card-url" href="' + website.hostedUrl + '" target="_blank">' + website.hostedUrl + "</a>" +
            '<a class="history-card-open" href="' + website.hostedUrl + '" target="_blank">Open ↗</a>';
        body.appendChild(card);
    });
}

function filterHistory() {
    const q = document.getElementById("historySearch").value.toLowerCase();
    const filtered = allWebsites.filter(function (w) {
        return w.websiteName.toLowerCase().includes(q);
    });
    renderHistory(filtered);
}

// ===============================
// Reset Form (Optional)
// ===============================

function resetForm() {

    htmlFile.value = "";
    selectedFile = null;
    fileChip.hidden = true;

    status.innerHTML = "";
    status.className = "status";

    document.getElementById("websiteName").innerHTML = "—";
    document.getElementById("uploadDate").innerHTML = "—";
    document.getElementById("hostedURL").innerHTML = "—";
    document.getElementById("hostedURL").href = "#";
    document.getElementById("openWebsite").href = "#";
    document.getElementById("hostedURLBar").textContent = "your site will appear here";

    const preview = document.getElementById("sitePreview");
    preview.hidden = true;
    preview.src = "";
    document.querySelector(".browser-empty").style.display = "flex";

    document.getElementById("historyBody").innerHTML = "";

}
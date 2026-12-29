(() => {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const navigation = document.querySelector(".site-nav");
    const menuToggle = document.querySelector(".menu-toggle");
    const navLinks = document.querySelectorAll(".site-nav a");

    const closeNavigation = () => {
        if (!navigation || !menuToggle) return;
        navigation.classList.remove("is-open");
        menuToggle.setAttribute("aria-expanded", "false");
        menuToggle.setAttribute("aria-label", "Open navigation menu");
    };

    if (navigation && menuToggle) {
        menuToggle.addEventListener("click", () => {
            const isOpen = menuToggle.getAttribute("aria-expanded") !== "true";
            navigation.classList.toggle("is-open", isOpen);
            menuToggle.setAttribute("aria-expanded", String(isOpen));
            menuToggle.setAttribute("aria-label", isOpen ? "Close navigation menu" : "Open navigation menu");
        });
        navLinks.forEach((link) => link.addEventListener("click", closeNavigation));
        document.addEventListener("keydown", (event) => {
            if (event.key === "Escape") closeNavigation();
        });
    }

    const portraitDisplay = document.querySelector("[data-portrait-tilt]");
    if (portraitDisplay && !reducedMotion) {
        const updatePortraitTilt = (event) => {
            const bounds = portraitDisplay.getBoundingClientRect();
            const x = (event.clientX - bounds.left) / bounds.width - 0.5;
            const y = (event.clientY - bounds.top) / bounds.height - 0.5;
            portraitDisplay.style.setProperty("--portrait-tilt-x", `${(x * 12).toFixed(2)}deg`);
            portraitDisplay.style.setProperty("--portrait-tilt-y", `${(y * -10).toFixed(2)}deg`);
        };
        const resetPortraitTilt = () => {
            portraitDisplay.style.setProperty("--portrait-tilt-x", "0deg");
            portraitDisplay.style.setProperty("--portrait-tilt-y", "0deg");
        };

        portraitDisplay.addEventListener("pointermove", updatePortraitTilt, { passive: true });
        portraitDisplay.addEventListener("pointerdown", updatePortraitTilt, { passive: true });
        portraitDisplay.addEventListener("pointerleave", resetPortraitTilt, { passive: true });
        portraitDisplay.addEventListener("pointerup", resetPortraitTilt, { passive: true });
        portraitDisplay.addEventListener("pointercancel", resetPortraitTilt, { passive: true });
    }

    const progressBar = document.querySelector(".scroll-progress span");
    const updateScrollProgress = () => {
        if (!progressBar) return;
        const scrollable = document.documentElement.scrollHeight - window.innerHeight;
        const progress = scrollable > 0 ? (window.scrollY / scrollable) * 100 : 0;
        progressBar.style.width = `${Math.min(100, Math.max(0, progress))}%`;
    };
    window.addEventListener("scroll", updateScrollProgress, { passive: true });
    window.addEventListener("resize", updateScrollProgress, { passive: true });
    updateScrollProgress();

    if ("IntersectionObserver" in window) {
        const navObserver = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                if (!entry.isIntersecting) return;
                navLinks.forEach((link) => {
                    link.classList.toggle("is-active", link.getAttribute("href") === `#${entry.target.id}`);
                });
            });
        }, { rootMargin: "-25% 0px -65% 0px" });
        document.querySelectorAll("main section[id]").forEach((section) => navObserver.observe(section));
    }

    const typedRole = document.getElementById("typed-role");
    if (typedRole && !reducedMotion) {
        const roles = ["Cybersecurity Student", "Network Defense Learner", "Software Development Learner"];
        let roleIndex = 0;
        window.setInterval(() => {
            roleIndex = (roleIndex + 1) % roles.length;
            typedRole.textContent = roles[roleIndex];
        }, 2800);
    }

    const excludedRepositories = new Set(["sumanmistry306", "my-portfolio"]);
    const projectMetadata = {
        "hexer-ai-security-assistant": {
            status: "OPEN SOURCE",
            technologies: ["HTML", "CSS", "JavaScript", "Node.js", "Express", "Google Gemini API"],
            liveUrl: null
        },
        mobikit: {
            status: "ANDROID APP · v1.0.0",
            technologies: ["Kotlin", "Jetpack Compose", "Material 3", "Room", "Hilt", "DataStore"],
            liveUrl: "https://sumanmistry306.github.io/MobiKit/",
            liveLabel: "Project site ↗",
            releaseUrl: "https://github.com/SumanMistry306/MobiKit/releases/tag/v1.0.0",
            releaseLabel: "Release APK ↗"
        },
        "acceess-portal.xyz": {
            status: "LIVE DEMO",
            technologies: ["HTML", "CSS", "JavaScript", "zxcvbn", "Web Crypto API"],
            liveUrl: "https://sumanmistry306.github.io/acceess-portal.xyz/",
            liveLabel: "Live demo ↗"
        }
    };
    const repositoryFallback = [
        {
            name: "hexer-ai-security-assistant",
            html_url: "https://github.com/SumanMistry306/hexer-ai-security-assistant",
            description: "An AI-powered security assistant designed to support security analysis, intelligent assistance, and cybersecurity workflows.",
            language: "JavaScript",
            fork: false,
            archived: false
        },
        {
            name: "MobiKit",
            html_url: "https://github.com/SumanMistry306/MobiKit",
            description: "An offline-focused Android cybersecurity education application featuring heuristic-based URL security analysis, phishing awareness guides, and interactive cybersecurity learning.",
            language: "Kotlin",
            fork: false,
            archived: false
        },
        {
            name: "acceess-portal.xyz",
            html_url: "https://github.com/SumanMistry306/acceess-portal.xyz",
            description: "ACCESS PORTAL is a privacy-focused password security analyzer featuring real-time strength assessment, advanced security insights, and secure password generation with a premium neon-blue cybersecurity interface.",
            language: "CSS",
            fork: false,
            archived: false
        }
    ];
    let repositories = [];

    const projectList = document.getElementById("project-list");
    const githubStatus = document.getElementById("github-status");

    const makeElement = (tagName, className, text) => {
        const element = document.createElement(tagName);
        if (className) element.className = className;
        if (text !== undefined) element.textContent = text;
        return element;
    };

    const createExternalLink = (href, label) => {
        if (!/^(https?:\/\/|mailto:)[^\s]+$/i.test(href)) return makeElement("span", "", label);
        const link = makeElement("a", "", label);
        link.href = href;
        link.target = "_blank";
        link.rel = "noopener noreferrer";
        return link;
    };

    const renderProjects = () => {
        if (!projectList) return;
        projectList.replaceChildren();
        repositories.forEach((repository) => {
            const meta = projectMetadata[repository.name.toLowerCase()] || {};
            const card = makeElement("article", "repo-card");
            const preview = makeElement("div", "repo-preview");
            preview.setAttribute("aria-hidden", "true");
            const processingVisual = makeElement("div", "repo-processing");
            processingVisual.append(
                makeElement("span", "repo-processing-ring"),
                makeElement("span", "repo-processing-core")
            );
            preview.append(processingVisual);

            const cardBody = makeElement("div", "repo-card-body");
            const status = makeElement("span", "repo-status", meta.status || "PUBLIC REPOSITORY");
            const title = makeElement("h4", "", repository.name);
            cardBody.append(status, title);
            if (repository.description) {
                cardBody.append(makeElement("p", "", repository.description));
            }
            if (Array.isArray(meta.technologies) && meta.technologies.length > 0) {
                const techList = makeElement("div", "tag-list");
                techList.setAttribute("aria-label", `Technologies used in ${repository.name}`);
                meta.technologies.forEach((tech) => techList.append(makeElement("span", "", tech)));
                cardBody.append(techList);
            }

            const footer = makeElement("div", "repo-card-footer");
            footer.append(createExternalLink(repository.html_url, "View repository ↗"));
            if (meta.liveUrl) {
                footer.append(createExternalLink(meta.liveUrl, meta.liveLabel || "Live demo ↗"));
            }
            if (meta.releaseUrl) {
                footer.append(createExternalLink(meta.releaseUrl, meta.releaseLabel || "Release ↗"));
            }
            if (repository.language) {
                const language = makeElement("span", "repo-language", repository.language);
                language.setAttribute("aria-label", `Primary language: ${repository.language}`);
                footer.append(language);
            }
            cardBody.append(footer);
            card.append(preview, cardBody);
            projectList.append(card);
        });
        if (repositories.length === 0) {
            projectList.append(makeElement("p", "loading-note", "No public project repositories are available."));
        }
    };

    const loadRepositories = async () => {
        if (!projectList) return;
        try {
            const response = await fetch("https://api.github.com/users/SumanMistry306/repos?per_page=100&sort=updated", {
                headers: { Accept: "application/vnd.github+json" }
            });
            if (!response.ok) throw new Error(`GitHub API returned ${response.status}`);
            const data = await response.json();
            if (!Array.isArray(data)) throw new Error("GitHub API returned an unexpected response");
            repositories = data.filter(
                (repository) =>
                    !repository.fork &&
                    !repository.archived &&
                    !excludedRepositories.has(repository.name.toLowerCase())
            );
            if (repositories.length === 0) {
                repositories = repositoryFallback;
                if (githubStatus) {
                    githubStatus.textContent = "GitHub did not return project repositories; showing verified fallback entries.";
                }
            } else if (githubStatus) {
                githubStatus.textContent = "";
            }
        } catch (error) {
            repositories = repositoryFallback;
            if (githubStatus) {
                githubStatus.textContent = `GitHub is unavailable (${error.message}); showing verified repository entries.`;
            }
        }
        renderProjects();
    };
    loadRepositories();

    const certificateDialog = document.getElementById("certificate-dialog");
    const certificateTitle = document.getElementById("certificate-title");
    const certificateMeta = document.getElementById("certificate-dialog-meta");
    const certificatePreview = document.getElementById("certificate-dialog-preview");
    const certificateOpen = document.getElementById("certificate-dialog-open");
    document.querySelectorAll("[data-certificate]").forEach((button) => {
        button.addEventListener("click", () => {
            if (!certificateDialog || !certificateTitle || !certificateMeta || !certificatePreview || !certificateOpen) return;
            certificateTitle.textContent = button.dataset.certificate;
            const details = [
                button.dataset.issuer ? `Issued by ${button.dataset.issuer}` : "",
                button.dataset.date ? `${button.dataset.dateLabel || "Date"}: ${button.dataset.date}` : "",
                button.dataset.duration ? `Course duration: ${button.dataset.duration}` : "",
                button.dataset.certificateId ? `Certificate ID: ${button.dataset.certificateId}` : "",
                button.dataset.award || ""
            ].filter(Boolean);
            certificateMeta.textContent = details.join(" · ");

            const file = button.dataset.file;
            certificateOpen.href = file;
            certificatePreview.replaceChildren();
            if (button.dataset.kind === "image") {
                const image = makeElement("img", "certificate-dialog-image");
                image.src = file;
                image.alt = `${button.dataset.certificate} certificate`;
                certificatePreview.append(image);
            } else {
                const documentPreview = makeElement("iframe", "certificate-dialog-document");
                documentPreview.src = `${file}#toolbar=0&navpanes=0&view=FitH`;
                documentPreview.title = `${button.dataset.certificate} certificate preview`;
                documentPreview.loading = "eager";
                const fallbackLink = makeElement("a", "", "Open the original certificate PDF");
                fallbackLink.href = file;
                fallbackLink.target = "_blank";
                fallbackLink.rel = "noopener noreferrer";
                documentPreview.append(fallbackLink);
                certificatePreview.append(documentPreview);
            }
            certificateDialog.showModal();
        });
    });
    document.querySelector(".dialog-close")?.addEventListener("click", () => certificateDialog?.close());
    certificateDialog?.addEventListener("click", (event) => {
        if (event.target === certificateDialog) certificateDialog.close();
    });

    const contactForm = document.querySelector(".contact-section form");
    const contactStatus = document.getElementById("contact-status");
    if (contactForm && contactStatus) {
        contactForm.addEventListener("submit", (event) => {
            event.preventDefault();
            if (!contactForm.reportValidity()) return;
            const formData = new FormData(contactForm);
            const subject = String(formData.get("subject") || "").trim();
            const body = [
                `Name: ${String(formData.get("name") || "").trim()}`,
                `Email: ${String(formData.get("email") || "").trim()}`,
                "",
                String(formData.get("message") || "").trim()
            ].join("\n");
            contactStatus.textContent = "Opening your email application. This site does not send or store your message.";
            window.location.href = `mailto:dino44549@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
        });
    }

    const terminal = document.getElementById("terminal-output");
    const terminalForm = document.getElementById("terminal-form");
    const terminalInput = document.getElementById("terminal-input");
    const commandHistory = [];
    let historyIndex = 0;

    const terminalLine = (text, className) => {
        const line = makeElement("p", className || "terminal-result", text);
        terminal?.append(line);
        if (terminal) terminal.scrollTop = terminal.scrollHeight;
        return line;
    };

    const terminalLinkLine = (prefix, href, label) => {
        const line = makeElement("p", "terminal-result");
        line.append(document.createTextNode(prefix));
        line.append(createExternalLink(href, label));
        terminal?.append(line);
        if (terminal) terminal.scrollTop = terminal.scrollHeight;
    };

    const terminalCommands = {
        help: () => terminalLine(
            "Available commands:\nhelp        Show this command list\nabout       About me\nskills      Learning interests\nprojects    Public GitHub repositories\neducation   Education details\ncertificates Training listed on this portfolio\ngithub      GitHub profile\nlinkedin    LinkedIn profile\ncontact     Contact information\ntools       Security tool references\nctf         Practice platforms\nexperience  Learning journey\nwhoami      Current identity\ndate        Current date and time\nclear       Clear terminal output"
        ),
        about: () => terminalLine("Suman Mistry — a Cyber Security student interested in networking, cyber defense, ethical hacking, and software development."),
        skills: () => terminalLine("Learning interests: Linux, networking, Python, Bash, web technologies, SQL, web security, digital forensics, and network defense."),
        projects: () => {
            if (repositories.length === 0) {
                terminalLine("Public repository details are unavailable. Visit the GitHub profile to browse current repositories.");
                return;
            }
            repositories.forEach((repository) => terminalLinkLine(
                `${repository.name} — `,
                repository.html_url,
                "open repository ↗"
            ));
        },
        education: () => terminalLine("B.Sc (Hons) Advanced Networking & Cyber Security — Brainware University, 2025–2029.\nSecondary and Higher Secondary Examination are also listed on this portfolio."),
        certificates: () => terminalLine("Diploma in Computer Application (DCA)\nProgramming Certification in C and C++\nCore Java Programming Certification\nPython Programming Certification\nFundamentals of Computer Networks\nCertificate images were not provided."),
        github: () => terminalLinkLine("GitHub: ", "https://github.com/SumanMistry306", "github.com/SumanMistry306 ↗"),
        linkedin: () => terminalLinkLine("LinkedIn: ", "https://www.linkedin.com/in/suman-mistry-a1368a306", "open LinkedIn profile ↗"),
        contact: () => {
            terminalLine("Phone / WhatsApp: +91 93302 00109\nLocation: Newtown, India");
            terminalLinkLine("Email: ", "mailto:dino44549@gmail.com", "dino44549@gmail.com");
        },
        tools: () => terminalLine("Nmap · Burp Suite · Metasploit Framework · Wireshark · OWASP ZAP · SQLmap · Gobuster · John the Ripper · Hydra · Volatility\nOfficial documentation links are available in the Tools section."),
        ctf: () => terminalLine("TryHackMe · Hack The Box · PortSwigger Web Security Academy · PicoCTF · OverTheWire · Root-Me\nNo personal accounts or verified achievements have been provided."),
        experience: () => terminalLine("Learning journey: B.Sc (Hons) Advanced Networking & Cyber Security (2025–2029), Brainware University.\nProfessional employment history was not provided."),
        whoami: () => terminalLine("Suman Mistry — Cybersecurity student."),
        date: () => terminalLine(new Date().toLocaleString()),
        clear: () => {
            terminal?.replaceChildren();
            terminalLine("Terminal cleared. Type help to see available commands.");
        }
    };

    const runCommand = (inputValue) => {
        const command = inputValue.trim();
        if (!command) return;
        if (command.toLowerCase() === "clear") {
            terminalCommands.clear();
            return;
        }
        terminalLine(`visitor@portfolio:~$ ${command}`, "terminal-command");
        const normalizedCommand = command.toLowerCase();
        const action = Object.prototype.hasOwnProperty.call(terminalCommands, normalizedCommand)
            ? terminalCommands[normalizedCommand]
            : null;
        if (action) action();
        else terminalLine(`Command not found: ${command}. Type help to see available commands.`, "terminal-error");
    };

    terminalForm?.addEventListener("submit", (event) => {
        event.preventDefault();
        if (!terminalInput) return;
        const command = terminalInput.value.trim();
        if (command) {
            commandHistory.push(command);
            historyIndex = commandHistory.length;
            runCommand(command);
        }
        terminalInput.value = "";
        terminalInput.focus();
    });

    terminalInput?.addEventListener("keydown", (event) => {
        if (event.key === "ArrowUp") {
            event.preventDefault();
            if (historyIndex > 0) historyIndex -= 1;
            terminalInput.value = commandHistory[historyIndex] || "";
        } else if (event.key === "ArrowDown") {
            event.preventDefault();
            historyIndex = Math.min(commandHistory.length, historyIndex + 1);
            terminalInput.value = commandHistory[historyIndex] || "";
        }
    });

    document.querySelectorAll(".terminal-suggestions [data-command]").forEach((button) => {
        button.addEventListener("click", () => {
            if (!terminalInput) return;
            terminalInput.value = button.dataset.command;
            terminalForm?.requestSubmit();
            terminalInput.focus();
        });
    });

    document.querySelector(".terminal-clear")?.addEventListener("click", () => {
        terminalCommands.clear();
        terminalInput?.focus();
    });
})();

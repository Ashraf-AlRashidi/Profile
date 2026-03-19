/* 
   INTERACTIVE LOGIC & ANIMATIONS
   Author: Ahsraf Al-Rashidi Portfolio
*/

// --- Custom Cursor Logic ---
const cur = document.getElementById("cur");
const curFollower = document.getElementById("cur-follower");
let mx = 0, my = 0, rx = 0, ry = 0;

document.addEventListener("mousemove", (e) => {
    mx = e.clientX;
    my = e.clientY;
    cur.style.left = mx + "px";
    cur.style.top = my + "px";
});

function loopCursor() {
    rx += (mx - rx) * 0.15;
    ry += (my - ry) * 0.15;
    curFollower.style.left = rx + "px";
    curFollower.style.top = ry + "px";
    requestAnimationFrame(loopCursor);
}
loopCursor();

// --- Navbar Scroll Effect ---
const topbar = document.getElementById("topbar");
window.addEventListener("scroll", () => {
    if (window.scrollY > 50) {
        topbar.classList.add("scrolled");
    } else {
        topbar.classList.remove("scrolled");
    }
});

// --- Language Toggle (EN/AR) ---
function setLang(lang) {
    const doc = document.documentElement;
    doc.setAttribute("data-lang", lang);
    doc.dir = lang === "ar" ? "rtl" : "ltr";
    doc.lang = lang;

    // Update switch state
    const toggleInput = document.getElementById("lang-toggle-input");
    if (toggleInput) toggleInput.checked = lang === "ar";
    
    // Update Typing text based on language switch
    startTypingEffect();

    // Rebuild canvas to prevent glitch during layout shift
    setTimeout(rebuildCanvas, 100);
}

function toggleLangSwitch() {
    const isChecked = document.getElementById("lang-toggle-input").checked;
    setLang(isChecked ? "ar" : "en");
}
// Initialize switch state
document.addEventListener("DOMContentLoaded", () => {
    const currentLang = document.documentElement.getAttribute("data-lang") || "en";
    const toggleInput = document.getElementById("lang-toggle-input");
    if (toggleInput) toggleInput.checked = currentLang === "ar";
});

// --- Typing Hero Effect ---
const typingPhrasesEN = [
    "> Hello World..",
    "> I am Ashraf.",
    "> A Problem Solver & Developer."
];
const typingPhrasesAR = [
    "> أهلاً بالعالم..",
    "> أنا أشرف.",
    "> مطور وحلال مشاكل برمجية."
];
let typingTimeout;

function startTypingEffect() {
    const container = document.getElementById("hero-typing-container");
    if (!container) return;
    
    // Clear previous typing and timeouts
    clearTimeout(typingTimeout);
    // Keep only the cursor element
    const cursorHTML = '<span class="typing-cursor"></span>';
    container.innerHTML = cursorHTML;
    
    const isAr = document.documentElement.getAttribute("data-lang") === "ar";
    const phrases = isAr ? typingPhrasesAR : typingPhrasesEN;
    
    let phraseIndex = 0;
    let charIndex = 0;
    let isDeleting = false;
    
    // Create text span to hold typing text before cursor
    const textSpan = document.createElement('span');
    textSpan.className = 'typed-char';
    container.insertBefore(textSpan, container.firstChild);

    function typeLoop() {
        const currentPhrase = phrases[phraseIndex];
        
        if (isDeleting) {
            textSpan.textContent = currentPhrase.substring(0, charIndex - 1);
            charIndex--;
        } else {
            textSpan.textContent = currentPhrase.substring(0, charIndex + 1);
            charIndex++;
        }

        let typingSpeed = isDeleting ? 30 : 70;

        if (!isDeleting && charIndex === currentPhrase.length) {
            // Need to pause at the end of phrase, unless it's the last one where we stop deleting
            if (phraseIndex === phrases.length - 1) {
                return; // Stop typing effect on the last phrase
            }
            typingSpeed = 1500;
            isDeleting = true;
        } else if (isDeleting && charIndex === 0) {
            isDeleting = false;
            phraseIndex++;
            typingSpeed = 500;
        }

        typingTimeout = setTimeout(typeLoop, typingSpeed);
    }
    
    typeLoop();
}

// Start typing on load
document.addEventListener("DOMContentLoaded", startTypingEffect);

// Mobile Menu Placeholder (If needed, can expand)
function toggleMenu() {
    alert("Mobile menu opened! Add your dropdown logic here.");
}

// --- Intersection Observer for Fade-In-Up Animations ---
const observerOptions = {
    root: null,
    rootMargin: '0px',
    threshold: 0.15
};

const observer = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            // Stop observing once animated to keep it visible
            observer.unobserve(entry.target);
        }
    });
}, observerOptions);

document.querySelectorAll('.fade-in-up').forEach((el) => {
    observer.observe(el);
});

// --- Animated Canvas Background (Premium Flowing Network / Particles) ---
const canvas = document.getElementById("bg-canvas");
const ctx = canvas.getContext("2d");
let W, H, particles = [];

function resize() {
    W = canvas.width = window.innerWidth;
    H = canvas.height = window.innerHeight;
}
resize();
window.addEventListener("resize", () => {
    resize();
    rebuildCanvas();
});

// Color Palette for particles matching CSS
const colors = [
    "rgba(0, 242, 254,",   // Cyan
    "rgba(155, 81, 224,",  // Purple
    "rgba(242, 153, 74,"   // Amber
];

function random(min, max) { return Math.random() * (max - min) + min; }

class Particle {
    constructor() {
        this.reset();
        this.y = random(0, H); // Initial random layout
    }
    reset() {
        this.x = random(0, W);
        this.y = random(H + 50, H + 200); // Spawn from bottom
        this.z = random(0.2, 1); // Depth factor (0.2 far, 1 close)
        this.size = random(1.5, 4) * this.z;
        this.vx = random(-0.3, 0.3) * this.z;
        this.vy = random(-1.5, -0.5) * this.z; // Flow upwards
        this.colBase = colors[Math.floor(random(0, colors.length))];
        this.alpha = random(0.1, 0.5) * this.z;
    }
    draw() {
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fillStyle = this.colBase + this.alpha + ")";
        ctx.fill();
        ctx.shadowBlur = 15 * this.z;
        ctx.shadowColor = this.colBase + "1)";
    }
    update() {
        // Mouse interaction (repel)
        let dx = this.x - mx;
        let dy = this.y - my;
        let dist = Math.sqrt(dx * dx + dy * dy);
        
        if (dist < 150) {
            let force = (150 - dist) / 150;
            this.vx += (dx / dist) * force * 0.1;
            this.vy += (dy / dist) * force * 0.1;
        }

        // Apply velocities mapped with depth
        this.x += this.vx;
        this.y += this.vy;
        
        // Gentle bounds return velocity
        if (this.vx > 1) this.vx *= 0.9;
        if (this.vx < -1) this.vx *= 0.9;
        
        // Connect points logic (Only connecting points on similar depth layers)
        for (let i = 0; i < particles.length; i++) {
            let p2 = particles[i];
            let zDiff = Math.abs(this.z - p2.z);
            
            // Only connect if they are close in 3D space
            if (zDiff < 0.3) {
                let dx2 = this.x - p2.x;
                let dy2 = this.y - p2.y;
                let dist2 = Math.sqrt(dx2 * dx2 + dy2 * dy2);
                
                if (dist2 < 100 * this.z) {
                    ctx.beginPath();
                    ctx.strokeStyle = `rgba(255, 255, 255, ${(0.04 - dist2/2500) * this.z})`;
                    ctx.lineWidth = 0.5 * this.z;
                    ctx.moveTo(this.x, this.y);
                    ctx.lineTo(p2.x, p2.y);
                    ctx.stroke();
                }
            }
        }

        // Screen wrap (Reset if out of bounds to create continuous flow)
        if (this.x < -100 || this.x > W + 100 || this.y < -100) {
            this.reset();
        }
    }
}

function rebuildCanvas() {
    particles = [];
    const count = window.innerWidth < 768 ? 40 : 80;
    for (let i = 0; i < count; i++) {
        particles.push(new Particle());
    }
}
rebuildCanvas();

function animateCanvas() {
    ctx.clearRect(0, 0, W, H);
    particles.forEach(p => {
        p.update();
        p.draw();
    });
    requestAnimationFrame(animateCanvas);
}
animateCanvas();

// --- Project Modals Logic ---
const projectData = {
    'supermarket': {
        en: {
            title: "Supermarket Management System",
            desc: "A comprehensive Object-Oriented application designed to streamline supermarket operations. It features robust customer, product, and cart management modules, built entirely via CLI to prioritize backend logic and abstraction.",
            features: [
                "Full application of OOP concepts: Encapsulation, Inheritance, Polymorphism, Abstraction.",
                "Complex cart item management avoiding ArrayOutOfBounds with dynamic sizing.",
                "Integrated billing system considering cart items, total costs, and stock constraints.",
                "Pure Java implementation focusing on memory management and object lifecycles."
            ],
            link: "https://github.com/Ashraf-AlRashidi/OOP-Project-Supermarket-System-with-Java",
            tags: ["Java", "OOP", "CLI Development"]
        },
        ar: {
            title: "نظام إدارة السوبرماركت",
            desc: "تطبيق متكامل مبني بمفاهيم البرمجة كائنية التوجه لإدارة عمليات السوبرماركت بفاعلية. يتميز بوحدات صلبة لإدارة العملاء والمنتجات وسلة التسوق، مبني عبر واجهة الأوامر (CLI) للتركيز على منطق الـ Backend التجريدي.",
            features: [
                "تطبيق كامل لمفاهيم الأساسية: التغليف، الوراثة، تعدد الأشكال، والتجريد.",
                "معالجة معقدة لسلة المشتريات لتجنب أخطاء المصفوفات (ArrayOutOfBounds).",
                "نظام فوترة مدمج يحسب التكلفة الإجمالية ويراعي قيود المخزون.",
                "كود Java نقي يركز على إدارة الذاكرة ودورات حياة الكائنات."
            ],
            link: "https://github.com/Ashraf-AlRashidi/OOP-Project-Supermarket-System-with-Java",
            tags: ["Java", "OOP", "CLI Development"]
        }
    },
    'ashraftools': {
        en: {
            title: "AshrafTools Platform",
            desc: "A web utility suite built to solve real productivity frictions for university students. Specifically features an Image-to-PDF compiler and code formatting engines for rapid assignment submission.",
            features: [
                "Client-side processing utilities enhancing privacy without server reliance.",
                "Automated PDF generation from batch image uploads using JS-based libraries.",
                "Clean user interface allowing bulk operations with minimal clicks.",
                "Created based on direct peer feedback from AIU students."
            ],
            link: "https://github.com/Ashraf-AlRashidi",
            tags: ["Python", "JS", "Automation", "Utilities"]
        },
        ar: {
            title: "منصة أشرف تولز",
            desc: "حزمة أدوات ويب صُممت لحل بعض المشكلات الإنتاجية اليومية للطلاب في الجامعة. تتميز بتحويل الصور إلى ملفات PDF بشكل سريع ومحرك تنسيق أكواد لتسريع عملية تسليم الواجبات.",
            features: [
                "معالجة جهة العميل (Client-side) لتحسين الخصوصية دون الحاجة لخوادم.",
                "انشاء ملفات PDF آلياً من مجموعة صور كبيرة دفعة واحدة.",
                "واجهة مستخدم نظيفة وسريعة تقلل من عدد النقرات لإتمام المهام.",
                "تم تصميمها بناءً على مقترحات وطلبات حقيقية من طلاب العلمين."
            ],
            link: "https://github.com/Ashraf-AlRashidi",
            tags: ["Python", "JS", "Automation", "Utilities"]
        }
    },
    'airline': {
        en: {
            title: "Airline Management Architecture",
            desc: "An advanced backend architecture project that manages flights, booking systems, and passenger records. Demonstrates professional software design structures aiming for high cohesion and loose coupling.",
            features: [
                "Implementation of rigorous Design Patterns (e.g., Singleton, Factory, Strategy).",
                "Advanced data modeling mapping real-world aviation logistics.",
                "Separation of concerns ensuring scalable and readable codebase.",
                "Extensive edge-case handling for scheduling conflicts and capacity limits."
            ],
            link: "https://github.com/Ashraf-AlRashidi",
            tags: ["Java", "Design Patterns", "Systems Architecture"]
        },
        ar: {
            title: "هيكلة إدارة شركات الطيران",
            desc: "مشروع هيكلة برمجة خلفية (Backend) متقدم لإدارة الرحلات ونظام الحجوزات. يبرز قدرات التصميم البرمجي الاحترافي مع التركيز على مبادئ التماسك العالي وفك الارتباط.",
            features: [
                "تطبيق عملي لمجموعة من الـ Design Patterns الرئيسية لمعالجة المشاكل المتكررة.",
                "نمذجة بيانات معقدة تعكس حركة الطيران اللوجستية في العالم الحقيقي.",
                "فصل المهام بوضوح (Separation of Controls) لضمان قابلية التوسع والصيانة.",
                "التعامل مع الحالات الحرجة (Edge Cases) كتعارض المواعيد وسعة الطائرات."
            ],
            link: "https://github.com/Ashraf-AlRashidi",
            tags: ["Java", "Design Patterns", "Systems Architecture"]
        }
    }
};

function openProjectModal(projectId) {
    const modal = document.getElementById("project-modal");
    const modalBody = document.getElementById("modal-body");
    const isAr = document.documentElement.getAttribute("data-lang") === "ar";
    
    if(!projectData[projectId]) return;
    
    const data = projectData[projectId][isAr ? 'ar' : 'en'];
    
    // Build tags HTML
    const tagsHTML = data.tags.map(t => `<span class="pill">${t}</span>`).join('');
    
    // Build features HTML
    const featuresHTML = data.features.map(f => `<li>${f}</li>`).join('');
    
    // Inject content
    modalBody.innerHTML = `
        <div class="mc-header">
            <h2 class="mc-title highlight">${data.title}</h2>
            <div class="pill-container" style="margin-top: 15px;">${tagsHTML}</div>
        </div>
        <p class="mc-desc">${data.desc}</p>
        
        <h4 style="font-family:var(--font-code); color:var(--text-primary); margin-top:20px;">
            ${isAr ? 'المميزات الرئيسية:' : 'Key Features & Details:'}
        </h4>
        <ul class="mc-features">
            ${featuresHTML}
        </ul>
        
        <div class="mc-actions">
            <a href="${data.link}" target="_blank" class="btn-primary">
                ${isAr ? 'استكشف الكود' : 'Explore Code'} <i data-feather="github"></i>
            </a>
        </div>
    `;
    
    feather.replace();
    modal.classList.add("active");
    // Change cursor state inside modal
    if(curFollower) { curFollower.style.display = 'none'; }
}

function closeProjectModal() {
    const modal = document.getElementById("project-modal");
    modal.classList.remove("active");
    if(curFollower) { curFollower.style.display = 'block'; }
}

// Close on outside click
window.addEventListener('click', (e) => {
    const modal = document.getElementById("project-modal");
    if (e.target === modal) {
        closeProjectModal();
    }
});

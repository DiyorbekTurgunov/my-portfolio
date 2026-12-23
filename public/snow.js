
(() => {
    // Canvas
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");

    Object.assign(canvas.style, {
        position: "fixed",
        inset: "0",
        width: "100%",
        height: "100%",
        pointerEvents: "none",
        zIndex: "9998"
    });

    document.body.appendChild(canvas);

    let width, height;
    let weather = "snow";
    let particles = [];
    // Weather translations
    const weatherTranslations = {
        en: {
            title: "Weather",
            snow: "Snow",
            rain: "Rain",
            sunny: "Sunny",
            cloudy: "Cloudy",
            autumn: "Autumn",
            off: "Off"
        },
        uz: {
            title: "Ob-havo",
            snow: "Qor",
            rain: "Yomg‘ir",
            sunny: "Quyoshli",
            cloudy: "Bulutli",
            autumn: "Kuz",
            off: "O‘chirish"
        },
        ru: {
            title: "Погода",
            snow: "Снег",
            rain: "Дождь",
            sunny: "Солнечно",
            cloudy: "Облачно",
            autumn: "Осень",
            off: "Выключить"
        }
    };

    let currentLanguage = "en";

    // Screen size
    function resize() {
        width = canvas.width = window.innerWidth;
        height = canvas.height = window.innerHeight;
        createParticles();
    }

    // Particle creation
    function createParticles() {
        const counts = {
            snow: 120,
            rain: 180,
            autumn: 55
        };

        const count = counts[weather] || 0;

        particles = Array.from({ length: count }, () => ({
            x: Math.random() * width,
            y: Math.random() * height,
            size: Math.random() * 3 + 1,
            speed: Math.random() * 2 + 1,
            wind: Math.random() * 1.5 - 0.75,
            opacity: Math.random() * 0.6 + 0.3,
            rotation: Math.random() * 360,
            rotationSpeed: Math.random() * 4 - 2
        }));
    }

    // Snow
    function drawSnow() {
        particles.forEach(p => {
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(255,255,255,${p.opacity})`;
            ctx.fill();

            p.y += p.speed;
            p.x += p.wind + Math.sin(p.y * 0.01) * 0.4;

            if (p.y > height) {
                p.y = -10;
                p.x = Math.random() * width;
            }
            if (p.x > width) p.x = 0;
            if (p.x < 0) p.x = width;
        });
    }

    // Rain
    function drawRain() {
        particles.forEach(p => {
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(p.x - 3, p.y + p.size * 8);

            ctx.strokeStyle = `rgba(160,195,255,${p.opacity})`;
            ctx.lineWidth = 1.3;
            ctx.stroke();

            p.y += p.speed * 7;
            p.x -= 1.5;

            if (p.y > height) {
                p.y = -20;
                p.x = Math.random() * width;
            }
            if (p.x < 0) p.x = width;
        });
    }

    // Autumn leaves
    function drawAutumn() {
        particles.forEach(p => {
            ctx.save();
            ctx.translate(p.x, p.y);
            ctx.rotate(p.rotation * Math.PI / 180);

            ctx.fillStyle = ["#e87928", "#d94b20", "#eab44d", "#a94b23"][
            Math.floor(p.x + p.y) % 4
                ];

            ctx.beginPath();
            ctx.ellipse(0, 0, p.size * 1.5, p.size * 0.8, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();

            p.y += p.speed;
            p.x += Math.sin(p.y * 0.015) * 1.5;
            p.rotation += p.rotationSpeed;

            if (p.y > height) {
                p.y = -15;
                p.x = Math.random() * width;
            }
        });
    }

    // Sun
    function drawSun() {
        const x = width - 100;
        const y = 100;

        const glow = ctx.createRadialGradient(x, y, 10, x, y, 110);
        glow.addColorStop(0, "rgba(255,200,60,0.35)");
        glow.addColorStop(1, "rgba(255,200,60,0)");

        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(x, y, 110, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = "#ffd166";
        ctx.beginPath();
        ctx.arc(x, y, 32, 0, Math.PI * 2);
        ctx.fill();
    }

    // Clouds
    function drawClouds() {
        if (!drawClouds.clouds) {
            drawClouds.clouds = Array.from({ length: 5 }, () => ({
                x: Math.random() * width,
                y: Math.random() * height * 0.55,
                size: Math.random() * 35 + 35,
                speed: Math.random() * 0.25 + 0.1
            }));
        }

        drawClouds.clouds.forEach(c => {
            ctx.fillStyle = "rgba(160,175,195,0.35)";
            ctx.beginPath();
            ctx.arc(c.x, c.y, c.size * 0.5, 0, Math.PI * 2);
            ctx.arc(c.x + c.size * 0.5, c.y - 10, c.size * 0.65, 0, Math.PI * 2);
            ctx.arc(c.x + c.size, c.y, c.size * 0.5, 0, Math.PI * 2);
            ctx.fill();

            c.x += c.speed;
            if (c.x > width + 100) c.x = -150;
        });
    }

    // Animation
    function animate() {
        ctx.clearRect(0, 0, width, height);

        if (weather === "snow") drawSnow();
        if (weather === "rain") drawRain();
        if (weather === "autumn") drawAutumn();
        if (weather === "sunny") drawSun();
        if (weather === "cloudy") drawClouds();

        requestAnimationFrame(animate);
    }

    // Weather selector
    const wrapper = document.createElement("div");

    Object.assign(wrapper.style, {
        position: "fixed",
        right: "24px",
        bottom: "24px",
        zIndex: "10000",
        fontFamily: "Onest, sans-serif"
    });

    const mainButton = document.createElement("button");
    mainButton.textContent = "🌤️ " + weatherTranslations[currentLanguage].title;

    Object.assign(mainButton.style, {
        padding: "12px 20px",
        borderRadius: "30px",
        border: "1px solid #ffffff40",
        background: "#101a45",
        color: "#fff",
        cursor: "pointer",
        fontSize: "14px",
        fontWeight: "600",
        boxShadow: "0 4px 20px #0003"
    });

    // Dropdown
    const menu = document.createElement("div");

    Object.assign(menu.style, {
        display: "none",
        position: "absolute",
        bottom: "55px",
        right: "0",
        width: "175px",
        padding: "8px",
        borderRadius: "16px",
        background: "#101a45",
        border: "1px solid #ffffff30",
        boxShadow: "0 8px 30px #0004"
    });

    const options = [
        ["❄️", "snow"],
        ["🌧️", "rain"],
        ["☀️", "sunny"],
        ["☁️", "cloudy"],
        ["🍂", "autumn"],
        ["🌫️", "off"]
    ];

    options.forEach(([icon, value]) => {
        const item = document.createElement("button");

        const label = weatherTranslations[currentLanguage][value];

        item.dataset.weather = value;
        item.textContent = `${icon}  ${label}`;

        Object.assign(item.style, {
            display: "block",
            width: "100%",
            padding: "11px 12px",
            margin: "2px 0",
            border: "none",
            borderRadius: "9px",
            background: "transparent",
            color: "#fff",
            textAlign: "left",
            cursor: "pointer",
            fontSize: "14px"
        });

        item.onmouseenter = () => {
            item.style.background = "#ffffff20";
        };

        item.onmouseleave = () => {
            item.style.background = "transparent";
        };

        item.onclick = () => {
            weather = value;
            createParticles();
            menu.style.display = "none";

            const label = weatherTranslations[currentLanguage][value];

            mainButton.textContent = `${icon} ${label}`;
        };

        menu.appendChild(item);
    });

    mainButton.onclick = () => {
        menu.style.display =
            menu.style.display === "none" ? "block" : "none";
    };

    document.addEventListener("click", e => {
        if (!wrapper.contains(e.target)) {
            menu.style.display = "none";
        }
    });

    wrapper.appendChild(menu);
    wrapper.appendChild(mainButton);
    document.body.appendChild(wrapper);

    window.addEventListener("resize", resize);
    // Change weather language
    window.setWeatherLanguage = function(lang) {
        if (!weatherTranslations[lang]) return;

        currentLanguage = lang;

        mainButton.textContent =
            `🌤️ ${weatherTranslations[lang].title}`;

        menu.querySelectorAll("[data-weather]").forEach(item => {
            const value = item.dataset.weather;
            const option = options.find(option => option[1] === value);

            if (option) {
                item.textContent =
                    `${option[0]}  ${weatherTranslations[lang][value]}`;
            }
        });
    };

    resize();
    animate();
})();

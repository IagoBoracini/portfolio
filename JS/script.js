
(() => {

    // ==========================================
    // CONFIGURAÇÕES INICIAIS
    // ==========================================

    document.documentElement.classList.add("js");

    const $ = (selector, root = document) =>
        root.querySelector(selector);

    const $$ = (selector, root = document) =>
        [...root.querySelectorAll(selector)];

    const reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    ).matches;



// ==========================================
// PROJETOS
// ==========================================

const projectGrid = $("#grid");

const createButton = (label, url) => {
    if (!url) return "";

    return `
        <a
            class="btn sm"
            href="${url}"
            target="_blank"
            rel="noopener noreferrer"
        >
            ${label}
        </a>
    `;
};

projectGrid.innerHTML = PROJECTS.map(project => `

    <article class="card rv">

        <div class="shot">
            ${
                project.image
                    ? `
                        <img
                            src="${project.image}"
                            alt="Captura de tela de ${project.title}"
                            loading="lazy"
                        >
                    `
                    : `<span>${project.title}</span>`
            }
        </div>

        <div class="cb">

            <h3>${project.title}</h3>

            <p>${project.desc}</p>

            <ul class="tags">
                ${project.tech.map(technology => `
                    <li>${technology}</li>
                `).join("")}
            </ul>

            <div class="acts">
                ${
                    project.github || project.demo
                        ? `
                            ${createButton("GitHub", project.github)}
                            ${createButton("Demo", project.demo)}
                        `
                        : `<span class="project-status">Em desenvolvimento</span>`
                }
            </div>

        </div>

    </article>

`).join("");



    // ==========================================
    // ANIMAÇÕES AO ROLAR A PÁGINA
    // ==========================================

    const revealObserver = new IntersectionObserver(entries => {

        entries.forEach(entry => {

            if (entry.isIntersecting) {

                entry.target.classList.add("in");

                revealObserver.unobserve(entry.target);

            }

        });

    }, {
        threshold: 0.15
    });


    $$(".rv").forEach(element => {

        revealObserver.observe(element);

    });


    // ==========================================
    // EFEITOS DOS CARDS DE PROJETOS
    // ==========================================

    $$(".card").forEach(card => {

        card.addEventListener("pointermove", event => {

            const rect = card.getBoundingClientRect();

            const mouseX = event.clientX - rect.left;
            const mouseY = event.clientY - rect.top;

            card.style.setProperty("--mx", `${mouseX}px`);
            card.style.setProperty("--my", `${mouseY}px`);

            if (!reducedMotion && event.pointerType === "mouse") {

                const rotateX =
                    ((mouseY / rect.height) - 0.5) * -10;

                const rotateY =
                    ((mouseX / rect.width) - 0.5) * 12;

                card.style.transform = `
                    perspective(900px)
                    rotateX(${rotateX}deg)
                    rotateY(${rotateY}deg)
                    translateZ(8px)
                `;

            }

        });

        card.addEventListener("pointerleave", () => {

            card.style.transform = "";

        });

    });


    // ==========================================
    // MENU DE NAVEGAÇÃO
    // ==========================================

    const burger = $(".burger");
    const menu = $("#menu");

    const toggleMenu = open => {

        menu.classList.toggle("open", open);

        burger.setAttribute("aria-expanded", String(open));

        burger.setAttribute(
            "aria-label",
            open ? "Fechar menu" : "Abrir menu"
        );

    };


    burger.addEventListener("click", () => {

        const isOpen = menu.classList.contains("open");

        toggleMenu(!isOpen);

    });


    $$("#menu a").forEach(link => {

        link.addEventListener("click", () => {

            toggleMenu(false);

        });

    });


    document.addEventListener("keydown", event => {

        if (event.key === "Escape") {

            toggleMenu(false);

        }

    });


    // ==========================================
    // IDENTIFICAR A SEÇÃO ATIVA NO MENU
    // ==========================================

    const navigationLinks = $$("#menu a");

    const sectionObserver = new IntersectionObserver(entries => {

        entries.forEach(entry => {

            if (entry.isIntersecting) {

                navigationLinks.forEach(link => {

                    link.classList.toggle(
                        "on",
                        link.hash === `#${entry.target.id}`
                    );

                });

            }

        });

    }, {
        rootMargin: "-45% 0px -50% 0px"
    });


    $$("main section[id]").forEach(section => {

        sectionObserver.observe(section);

    });


    // ==========================================
    // PROGRESSO DA PÁGINA E BOTÃO VOLTAR AO TOPO
    // ==========================================

    const progressBar = $("#bar");
    const topButton = $("#top");

    const timeline = $(".tl");

    const updateScroll = () => {

        const documentHeight =
            document.documentElement.scrollHeight - window.innerHeight;

        const scrollProgress = documentHeight > 0
            ? (window.scrollY / documentHeight) * 100
            : 0;

        progressBar.style.width = `${scrollProgress}%`;

        topButton.classList.toggle(
            "show",
            window.scrollY > 600
        );


        if (timeline) {

            const rect = timeline.getBoundingClientRect();

            const progress = Math.min(
                1,
                Math.max(
                    0,
                    (window.innerHeight * 0.7 - rect.top) / rect.height
                )
            );

            timeline.style.setProperty("--p", progress);

        }


        if (!reducedMotion) {

            $(".glow").style.top =
                `${-18 - window.scrollY / 40}vmax`;

        }

    };


    window.addEventListener("scroll", updateScroll, {
        passive: true
    });


    topButton.addEventListener("click", () => {

        window.scrollTo({
            top: 0,
            behavior: reducedMotion ? "auto" : "smooth"
        });

    });


    // Atualizar automaticamente o ano do rodapé

    $("#yr").textContent = new Date().getFullYear();


    // ==========================================
    // CÉU ESTRELADO DO HERO
    // ==========================================

    const hero = $(".hero");
    const canvas = $("#sky");
    const context = canvas.getContext("2d");

    let width;
    let height;

    let stars = [];

    let mouseX = 0;
    let mouseY = 0;

    let targetX = 0;
    let targetY = 0;

    let visible = true;
    let animationFrame = null;


    const resizeCanvas = () => {

        const pixelRatio = Math.min(
            window.devicePixelRatio || 1,
            2
        );

        width = hero.clientWidth;
        height = hero.clientHeight;

        canvas.width = width * pixelRatio;
        canvas.height = height * pixelRatio;

        canvas.style.width = `${width}px`;
        canvas.style.height = `${height}px`;

        context.setTransform(
            pixelRatio,
            0,
            0,
            pixelRatio,
            0,
            0
        );


        stars = Array.from(
            {
                length: Math.min(150, Math.floor(width / 8))
            },
            () => ({

                x: Math.random() * width,
                y: Math.random() * height,
                z: Math.random() * 0.9 + 0.1,
                p: Math.random() * 6

            })
        );

    };


    // ==========================================
    // ICOSAEDRO 3D
    // ==========================================

    const T = (1 + Math.sqrt(5)) / 2;

    const vertices = [

        [-1, T, 0],
        [1, T, 0],
        [-1, -T, 0],
        [1, -T, 0],

        [0, -1, T],
        [0, 1, T],
        [0, -1, -T],
        [0, 1, -T],

        [T, 0, -1],
        [T, 0, 1],
        [-T, 0, -1],
        [-T, 0, 1]

    ];


    const edges = [];


    for (let i = 0; i < 12; i++) {

        for (let j = i + 1; j < 12; j++) {

            const distance = Math.hypot(

                vertices[i][0] - vertices[j][0],
                vertices[i][1] - vertices[j][1],
                vertices[i][2] - vertices[j][2]

            );

            if (Math.abs(distance - 2) < 0.01) {

                edges.push([i, j]);

            }

        }

    }


    const drawShape = time => {

        const isDesktop = width > 760;

        const radius = Math.min(width, height) *
            (isDesktop ? 0.17 : 0.13);

        const centerX = width * 0.74;

        const centerY = isDesktop
            ? height * 0.46
            : height * 0.2;


        const angleY =
            (reducedMotion ? 0.6 : time / 5000) + mouseX * 0.5;

        const angleX =
            (reducedMotion ? 0.4 : time / 7000) + mouseY * 0.35;


        for (const scale of [1, 0.55]) {

            const direction = scale === 1 ? 1 : -1;


            const projectedPoints = vertices.map(
                ([px, py, pz]) => {

                    const x =
                        px * Math.cos(angleY * direction) +
                        pz * Math.sin(angleY * direction);

                    let z =
                        -px * Math.sin(angleY * direction) +
                        pz * Math.cos(angleY * direction);

                    const y =
                        py * Math.cos(angleX) -
                        z * Math.sin(angleX);

                    z =
                        py * Math.sin(angleX) +
                        z * Math.cos(angleX);

                    const perspective = 6 / (6 + z);

                    return [

                        centerX + x * radius * scale * perspective,

                        centerY + y * radius * scale * perspective,

                        perspective

                    ];

                }
            );


            context.shadowColor = "#3b82f6";

            context.shadowBlur = scale === 1 ? 10 : 0;

            context.strokeStyle = scale === 1
                ? "rgba(124,178,255,.55)"
                : "rgba(124,178,255,.28)";

            context.lineWidth = 1;

            context.beginPath();


            for (const [a, b] of edges) {

                context.moveTo(
                    projectedPoints[a][0],
                    projectedPoints[a][1]
                );

                context.lineTo(
                    projectedPoints[b][0],
                    projectedPoints[b][1]
                );

            }

            context.stroke();


            context.fillStyle = "rgba(200,225,255,.9)";


            for (const point of projectedPoints) {

                context.beginPath();

                context.arc(
                    point[0],
                    point[1],
                    2.2 * point[2],
                    0,
                    Math.PI * 2
                );

                context.fill();

            }

        }

        context.shadowBlur = 0;

    };


    // ==========================================
    // METEOROS
    // ==========================================

    let shootingStar = null;


    const drawMeteor = () => {

        if (!shootingStar && Math.random() < 0.006) {

            shootingStar = {

                x: Math.random() * width * 0.7,
                y: Math.random() * height * 0.35,
                frames: 0

            };

        }


        if (!shootingStar) return;


        const gradient = context.createLinearGradient(

            shootingStar.x,
            shootingStar.y,
            shootingStar.x - 90,
            shootingStar.y - 38

        );


        gradient.addColorStop(
            0,
            "rgba(200,225,255,.9)"
        );

        gradient.addColorStop(
            1,
            "rgba(59,130,246,0)"
        );


        context.strokeStyle = gradient;
        context.lineWidth = 1.5;

        context.beginPath();

        context.moveTo(
            shootingStar.x,
            shootingStar.y
        );

        context.lineTo(
            shootingStar.x - 90,
            shootingStar.y - 38
        );

        context.stroke();


        shootingStar.x += 16;
        shootingStar.y += 6.7;

        shootingStar.frames++;


        if (shootingStar.frames > 50) {

            shootingStar = null;

        }

    };


    // ==========================================
    // DESENHAR O CÉU
    // ==========================================

    const drawSky = time => {

        context.clearRect(0, 0, width, height);


        mouseX += (targetX - mouseX) * 0.05;
        mouseY += (targetY - mouseY) * 0.05;


        // Estrelas

        for (const star of stars) {

            const opacity = reducedMotion
                ? 0.7 * star.z
                : (
                    0.3 +
                    0.7 * Math.abs(
                        Math.sin(time / 1600 + star.p)
                    )
                ) * star.z;


            context.fillStyle =
                `rgba(165,205,255,${opacity})`;


            context.fillRect(

                (star.x + mouseX * star.z * 28 + width) % width,

                (star.y + mouseY * star.z * 28 + height) % height,

                star.z * 2,
                star.z * 2

            );

        }


        drawShape(time);


        if (!reducedMotion) {

            drawMeteor();

        }


        if (!reducedMotion && visible) {

            animationFrame = requestAnimationFrame(drawSky);

        }

    };


    const startAnimation = () => {

        if (
            !reducedMotion &&
            visible &&
            animationFrame === null
        ) {

            animationFrame = requestAnimationFrame(drawSky);

        }

    };


    const stopAnimation = () => {

        if (animationFrame !== null) {

            cancelAnimationFrame(animationFrame);

            animationFrame = null;

        }

    };


    resizeCanvas();


    if (reducedMotion) {

        drawSky(0);

    } else {

        startAnimation();

    }


    // Redimensionar canvas

    window.addEventListener("resize", () => {

        resizeCanvas();

        if (reducedMotion) {

            drawSky(0);

        }

    });


    // Pausar animação quando o Hero sair da tela

    const heroObserver = new IntersectionObserver(([entry]) => {

        visible = entry.isIntersecting;

        if (visible) {

            if (reducedMotion) {

                drawSky(0);

            } else {

                startAnimation();

            }

        } else {

            stopAnimation();

        }

    });


    heroObserver.observe(hero);


    // Movimento do mouse no Hero

    if (!reducedMotion) {

        hero.addEventListener("pointermove", event => {

            if (event.pointerType !== "mouse") return;

            targetX = (event.clientX / width - 0.5) * 2;

            targetY = (event.clientY / height - 0.5) * 2;


            hero.style.setProperty(
                "--ry",
                `${targetX * 4}deg`
            );

            hero.style.setProperty(
                "--rx",
                `${targetY * -3}deg`
            );


            const glow = $(".glow");

            glow.style.setProperty(
                "--gx",
                `${targetX * -30}px`
            );

            glow.style.setProperty(
                "--gy",
                `${targetY * -30}px`
            );

        });

    }


    // ==========================================
    // ANIMAÇÃO DE DECODIFICAÇÃO DOS TÍTULOS
    // ==========================================

    if (!reducedMotion) {

        const scrambleText = element => {

            const originalText = element.textContent;

            const characters = "01{}<>/#$";

            let index = 0;


            const interval = setInterval(() => {

                element.textContent = originalText
                    .split("")
                    .map((character, position) => {

                        if (
                            character === " " ||
                            position < index
                        ) {

                            return character;

                        }

                        return characters[
                            Math.floor(
                                Math.random() * characters.length
                            )
                        ];

                    })
                    .join("");


                index += 0.6;


                if (index >= originalText.length) {

                    element.textContent = originalText;

                    clearInterval(interval);

                }

            }, 30);

        };


        const titleObserver = new IntersectionObserver(entries => {

            entries.forEach(entry => {

                if (entry.isIntersecting) {

                    scrambleText(entry.target);

                    titleObserver.unobserve(entry.target);

                }

            });

        }, {
            threshold: 1
        });


        $$("h2").forEach(title => {

            title.setAttribute(
                "aria-label",
                title.textContent
            );

            titleObserver.observe(title);

        });


        // ==========================================
        // CURSOR PERSONALIZADO
        // ==========================================

        if (window.matchMedia("(pointer: fine)").matches) {

            const cursor = document.createElement("div");

            cursor.className = "cur";

            cursor.setAttribute("aria-hidden", "true");

            document.body.append(cursor);


            let cursorX = 0;
            let cursorY = 0;

            let pointerX = 0;
            let pointerY = 0;


            window.addEventListener("pointermove", event => {

                pointerX = event.clientX;
                pointerY = event.clientY;

                cursor.style.opacity = 1;

            });


            const animateCursor = () => {

                cursorX += (pointerX - cursorX) * 0.18;

                cursorY += (pointerY - cursorY) * 0.18;


                cursor.style.transform =
                    `translate(${cursorX}px, ${cursorY}px)`;


                requestAnimationFrame(animateCursor);

            };


            animateCursor();


            // Aumentar cursor ao passar por elementos interativos

            $$("a, button, .card").forEach(element => {

                element.addEventListener("pointerenter", () => {

                    cursor.classList.add("big");

                });


                element.addEventListener("pointerleave", () => {

                    cursor.classList.remove("big");

                });

            });


            // Botões magnéticos

            $$(".btn:not(.off)").forEach(button => {

                button.addEventListener("pointermove", event => {

                    const rect = button.getBoundingClientRect();

                    const moveX =
                        (event.clientX - rect.left - rect.width / 2) * 0.25;

                    const moveY =
                        (event.clientY - rect.top - rect.height / 2) * 0.35;


                    button.style.transform =
                        `translate(${moveX}px, ${moveY}px)`;

                });


                button.addEventListener("pointerleave", () => {

                    button.style.transform = "";

                });

            });

        }

    }


    // Atualização inicial da barra e da timeline

    updateScroll();


})();

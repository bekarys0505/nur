window.requestAnimFrame = (function () {
    return window.requestAnimationFrame ||
        window.webkitRequestAnimationFrame ||
        window.mozRequestAnimationFrame ||
        window.oRequestAnimationFrame ||
        window.msRequestAnimationFrame ||
        function (callback) {
            return window.setTimeout(callback, 1000 / 60);
        };
})();

(function () {
    let loaded = false;
    let started = false;

    function heartPosition(rad) {
        return [
            16 * Math.pow(Math.sin(rad), 3),
            -(13 * Math.cos(rad) - 5 * Math.cos(2 * rad) - 2 * Math.cos(3 * rad) - Math.cos(4 * rad))
        ];
    }

    function scaleAndTranslate(pos, dx, dy, sx, sy) {
        return [dx + pos[0] * sx, dy + pos[1] * sy];
    }

    const init = function () {
        if (loaded) return;
        loaded = true;

        const isDevice = /android|webos|iphone|ipad|ipod|blackberry|iemobile|opera mini/i.test(
            navigator.userAgent.toLowerCase()
        );

        const koef = isDevice ? 0.8 : 1;
        const canvas = document.getElementById("heart");
        const ctx = canvas.getContext("2d");

        let width = canvas.width = koef * window.innerWidth;
        let height = canvas.height = koef * window.innerHeight;

        window.addEventListener("resize", function () {
            width = canvas.width = koef * window.innerWidth;
            height = canvas.height = koef * window.innerHeight;
        });

        ctx.fillStyle = "rgba(0,0,0,1)";
        ctx.fillRect(0, 0, width, height);

        // Жүрек көлемін үлкейту
        const heartScale = isDevice ? 15 : 25; 

        const pointsOrigin = [];
        const dr = 0.1; 
        for (let i = 0; i < Math.PI * 2; i += dr) {
            pointsOrigin.push(scaleAndTranslate(heartPosition(i), 0, 0, heartScale, heartScale));
        }
        const heartPointsCount = pointsOrigin.length;

        // Бөлшектер санын көбейту
        const traceCount = isDevice ? 30 : 80;
        const particles = [];
        for (let i = 0; i < heartPointsCount * 5; i++) { 
            const x = Math.random() * width;
            const y = Math.random() * height;
            const speed = Math.random() * 4 + 1;
            const trace = [];
            for (let k = 0; k < traceCount; k++) trace.push({ x: x, y: y });

            particles.push({
                x: x,
                y: y,
                vx: 0,
                vy: 0,
                speed: speed,
                q: i % heartPointsCount,
                D: (i % 2) ? 1 : -1,
                force: 0.2 * Math.random() + 0.7,
                trace: trace,
                f: "rgba(255, 1, 225, 1)"
            });
        }

        const music = document.getElementById("bg-music");
        const btn = document.getElementById("music-btn");

        function loop() {
            ctx.fillStyle = "rgba(0,0,0,.2)";
            ctx.fillRect(0, 0, width, height);

            for (let i = particles.length; i--;) {
                const p = particles[i];
                const point = pointsOrigin[p.q];
                const dx = p.trace[0].x - point[0] - width / 2;
                const dy = p.trace[0].y - point[1] - height / 2;
                const length = Math.sqrt(dx * dx + dy * dy);

                if (10 > length) {
                    if (Math.random() > 0.95) {
                        p.q = (Math.random() * heartPointsCount) | 0;
                    } else if (Math.random() > 0.99) {
                        p.D *= -1;
                    }
                }

                p.vx += (-dx / length) * p.speed;
                p.vy += (-dy / length) * p.speed;

                p.vx *= p.force;
                p.vy *= p.force;

                p.trace[0].x += p.vx;
                p.trace[0].y += p.vy;

                for (let k = 0; k < p.trace.length - 1;) {
                    const T = p.trace[k];
                    const N = p.trace[++k];
                    N.x -= 0.4 * (N.x - T.x);
                    N.y -= 0.4 * (N.y - T.y);
                }

                ctx.fillStyle = p.f;
                for (let k = 0; k < p.trace.length; k++) {
                    ctx.fillRect(p.trace[k].x, p.trace[k].y, 1, 1);
                }
            }

            requestAnimFrame(loop, canvas);
        }

        function startAnimation() {
            if (!started) {
                loop();
                music.play(); // жүрек басталғанда музыка қосылады
                started = true;
            }
        }

        // экранға басқанда басталады
        document.addEventListener("click", startAnimation);

        // батырма музыка басқару
        btn.addEventListener("click", () => {
            if (music.paused) {
                music.play();
                btn.textContent = "⏸️ Музыка";
            } else {
                music.pause();
                btn.textContent = "▶️ Музыка";
            }
        });
    };

    if (document.readyState !== 'loading') init();
    else document.addEventListener("DOMContentLoaded", init);
})();

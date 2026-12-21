/* =====================================================================
   sim_marked.js - udbud og eftersporgsel finder en ligevaegtspris

   Prisen er systemets "reaktionsbrok": den flytter sig, indtil de to
   modsatrettede stromme er lige store.

       eftersporgsel  D(p) = D0 * (p0/p)^1,6     (falder med prisen)
       udbud          S(p) = S0 * (p/p0)^1,2     (stiger med prisen)

   Ligevaegtsprisen kan regnes ud direkte:

       p* = p0 * (D0/S0)^(1 / (1,2 + 1,6))

   En god host svarer til et indgreb i en kemisk ligevaegt: udbuddet
   forskydes, og systemet finder en NY ligevaegt - ikke den gamle.
   ===================================================================== */
(function () {
    "use strict";

    var NK = window.NK;

    var VARER = ["tomat", "aert", "jordbaer"];
    var VARE_FARVER = ["#e0472f", "#6fbc54", "#d9382f"];

    NK.SimMarked = function () {
        this.l = new NK.Laerred(NK.el("mrk-laerred"));

        this.graf = new NK.Graf(NK.el("mrk-graf"), [
            { navn: "Pris", farve: "#f2c53d", gruppe: "pris" },
            { navn: "Udbud", farve: "#3d9ee0", gruppe: "fart" },
            { navn: "Efterspørgsel", farve: "#e6892a", gruppe: "fart" }
        ], {
            enheder: { pris: "kr. pr. bakke", fart: "bakker pr. dag" },
            minTop: { pris: 20, fart: 40 },
            startGruppe: "pris"
        });

        this.p0 = 15;      // udgangspris
        this.eD = 1.6;     // hvor kraftigt eftersporgslen falder med prisen
        this.eS = 1.2;     // hvor kraftigt udbuddet stiger med prisen
        this.kappa = 0.28; // hvor hurtigt prisen reagerer

        this.tid = 0;
        this.grafUr = 0;
        this.kundeRest = 0;
        this.kunder = [];

        this.nulstil();
        this.koblKnapper();
    };

    NK.SimMarked.prototype.nulstil = function () {
        this.D0 = 30;
        this.S0 = 30;
        this.pris = 26;        // starter for hojt, saa prisfaldet kan ses
        this.lager = 40;
        this.omsaetning = 0;
        this.vUdbud = 0;
        this.vEfter = 0;
        this.kunder.length = 0;
        this.graf.nulstil();
    };

    NK.SimMarked.prototype.koblKnapper = function () {
        var mig = this;
        NK.el("mrk-hoest").addEventListener("click", function () {
            mig.S0 = Math.min(150, mig.S0 * 2);
        });
        NK.el("mrk-kunder").addEventListener("click", function () {
            mig.D0 = Math.min(200, mig.D0 * 1.6);
        });
        NK.el("mrk-nulstil").addEventListener("click", function () { mig.nulstil(); });
        NK.grafSkift("mrk", this.graf);
    };

    NK.SimMarked.prototype.tilpas = function () {
        this.l.tilpas();
        this.graf.tilpas();
    };

    NK.SimMarked.prototype.udbud = function (p) {
        return this.S0 * Math.pow(p / this.p0, this.eS);
    };

    NK.SimMarked.prototype.efterspoergsel = function (p) {
        return this.D0 * Math.pow(this.p0 / p, this.eD);
    };

    NK.SimMarked.prototype.ligevaegtspris = function () {
        return this.p0 * Math.pow(this.D0 / this.S0, 1 / (this.eS + this.eD));
    };

    /* --------------------------------------------------------------- */
    NK.SimMarked.prototype.opdater = function (dt) {
        this.tid += dt;

        var S = this.udbud(this.pris);
        var D = this.efterspoergsel(this.pris);

        /* Prisen skubbes af forskellen mellem de to stromme. */
        this.pris = NK.klamp(this.pris + this.kappa * this.pris * (D - S) / Math.max(1, this.S0) * dt, 1, 120);

        /* Varestrom gennem boden */
        this.lager += S * dt;
        var salg = Math.min(D * dt, this.lager);
        this.lager -= salg;
        this.omsaetning += salg * this.pris;
        var salgsrate = dt > 0 ? salg / dt : 0;

        this.vUdbud = NK.mod(this.vUdbud, S, 5, dt);
        this.vEfter = NK.mod(this.vEfter, D, 5, dt);

        /* --- kunder paa pladsen ------------------------------------- */
        this.kundeRest += salgsrate * dt / 5;
        while (this.kundeRest >= 1) {
            this.kundeRest -= 1;
            if (this.kunder.length < 14) {
                this.kunder.push({
                    x: 1.06 + Math.random() * 0.08,
                    spor: Math.random(),
                    baerer: false,
                    fart: 0.10 + Math.random() * 0.05,
                    vare: (Math.random() * VARER.length) | 0,
                    person: this.naestePerson = ((this.naestePerson || 0) + 1 + (Math.random() * 3 | 0)) % 6
                });
            }
        }
        for (var i = this.kunder.length - 1; i >= 0; i--) {
            var k = this.kunder[i];
            k.x -= k.fart * dt;
            if (k.x < 0.46) k.baerer = true;
            if (k.x < -0.08) this.kunder.splice(i, 1);
        }

        /* --- panel -------------------------------------------------- */
        var pStjerne = this.ligevaegtspris();
        var maks = Math.max(40, this.vUdbud, this.vEfter);
        NK.saetMaaler("mrk-vudbud-fyld", "mrk-vudbud-val", this.vUdbud, maks, 0, "");
        NK.saetMaaler("mrk-vefter-fyld", "mrk-vefter-val", this.vEfter, maks, 0, "");
        NK.saetBadge("mrk-badge", this.vUdbud, this.vEfter, 0.03);

        NK.saetTekst("mrk-pris", NK.tal(this.pris, 2) + " kr.");
        NK.saetTekst("mrk-ligepris", NK.tal(pStjerne, 2) + " kr.");
        NK.saetTekst("mrk-lager", NK.tal(this.lager) + " bakker");
        NK.saetTekst("mrk-omsaetning", NK.tal(this.omsaetning) + " kr.");

        this.graf.saetReference(
            this.graf.gruppe === "pris" ? pStjerne : null, "#f2c53d", "ligevægtspris");

        this.grafUr += dt;
        if (this.grafUr >= 0.18) {
            this.grafUr = 0;
            this.graf.tilfoej([this.pris, S, D]);
        }
    };

    /* --------------------------------------------------------------- */
    NK.SimMarked.prototype.tegn = function () {
        var ctx = this.l.ctx;
        var b = this.l.b;
        var h = this.l.h;
        var i;
        var jordY = h * 0.56;

        ctx.clearRect(0, 0, b, h);

        /* --- torvet efter solnedgang; husraekkens fod ligger 59 % nede i fotoet --- */
        var foto = NK.Sprites.bil("torv");
        if (foto) {
            var FH = 0.592 * 1024, fs = Math.max(b / 1536, jordY / FH, (h - jordY) / (1024 - FH));
            ctx.drawImage(foto, (b - 1536 * fs) / 2, jordY - FH * fs, 1536 * fs, 1024 * fs);
        } else {
            ctx.fillStyle = "#5a3a4c";
            ctx.fillRect(0, 0, b, jordY);
            ctx.fillStyle = "#3d352f";
            ctx.fillRect(0, jordY, b, h - jordY);
        }

        /* --- boden -------------------------------------------------- */
        var bodB = NK.klamp(Math.min(b * 0.35, h * 0.52), 200, 480);
        var bodX = b * 0.3;
        var bodY = jordY + (h - jordY) * 0.34;
        var bodH = NK.Sprites.hoejde("bod", bodB);
        NK.Sprites.skygge(ctx, bodX, bodY, bodB * 1.15, bodB * 0.14, 0.85);
        NK.Sprites.tegnStaaende(ctx, "bod", bodX, bodY, bodB, 1, "#b8563f");

        /* Pristavlen staar ved siden af boden */
        this.tegnPrisskilt(ctx, bodX + bodB * 0.5 + NK.klamp(bodB * 0.23, 58, 96), bodY + 4, NK.klamp(bodB * 0.4, 104, 168));

        /* --- kunderne og bedene: de forreste tegnes sidst ------------ */
        var bedB = NK.klamp(Math.min(b * 0.2, h * 0.3), 120, 280);
        var bedY = h - 40;
        var bedX = [b * 0.14, b * 0.5, b * 0.84];
        var vist = Math.min(Math.floor(this.lager), 72);
        var pr = Math.ceil(vist / bedX.length);
        var vb = bedB * 0.15;

        var personH = bodH * 0.69;
        var folk = this.kunder.slice().sort(function (p, q) { return p.spor - q.spor; });
        for (i = 0; i < folk.length; i++) this.tegnKunde(ctx, folk[i], b, bodY + 10 + folk[i].spor * (bedY - bodY - 34), personH * (1 + folk[i].spor * 0.22));

        for (var bi = 0; bi < bedX.length; bi++) {
            NK.Sprites.skygge(ctx, bedX[bi], bedY - 1, bedB * 1.16, bedB * 0.13, 0.85);
            NK.Sprites.tegnStaaende(ctx, "hoejbed", bedX[bi], bedY, bedB, 1, "#a87a4e");
            var bedH = NK.Sprites.hoejde("hoejbed", bedB);
            /* Jorden i bedet ligger ca. en sjettedel nede; varerne ligger i en bunke paa den */
            var toppen = bedY - bedH * 0.86;
            var antal = NK.klamp(vist - bi * pr, 0, pr);
            /* Bunken: 8, 7, 5 og 4 varer i raekkerne, de bageste tegnes foerst */
            for (i = antal - 1; i >= 0; i--) {
                var raek = i < 8 ? 0 : i < 15 ? 1 : i < 20 ? 2 : 3;
                var plads = [8, 7, 5, 4][raek], kol = i - [0, 8, 15, 20][raek];
                /* Raekken fyldes fra midten og udad */
                kol = (kol % 2 ? 1 : -1) * Math.ceil(kol / 2) + (plads % 2 ? 0 : 0.5);
                var skaev = (i * 37 % 11 - 5) / 5;
                var vx = bedX[bi] + kol * bedB * 0.107 + skaev * vb * 0.08;
                var vy = toppen - raek * vb * 0.5 + (i * 23 % 7 - 3) / 3 * vb * 0.07;
                /* En slags i hvert bed; hver vare ligger lidt drejet */
                NK.Sprites.tegn(ctx, VARER[bi % VARER.length], vx, vy, vb, skaev * 0.4, 1, VARE_FARVER[bi % VARER.length]);
            }
        }

        /* --- kurvediagram ------------------------------------------- */
        this.tegnKrydsDiagram(ctx, b, h);

        NK.tekst(ctx, "Torvedag: tomater, ærter og jordbær", 18, 30, {
            farve: "#ffe0b8", font: "700 17px 'Segoe UI', sans-serif"
        });

        this.graf.tegn();
    };

    /* Kurvens eller posens kant hos de seks personer: midte (x) og hoejde (y)
       som andel af cellen, og om det er en pose */
    var KURVE = [[0.545, 0.655], [0.39, 0.69, 1], [0.51, 0.645], [0.465, 0.69, 1], [0.515, 0.665], [0.47, 0.69, 1]];

    /* En kunde med foedderne i y. De to gangstillinger skifter i takt med farten. */
    NK.SimMarked.prototype.tegnKunde = function (ctx, k, b, y, hoej) {
        var x = k.x * b, bred = hoej / 2;
        var skridt = (1.07 - k.x) * b / (hoej * 0.3);
        var navn = "kunde" + (k.person + 1) + (Math.floor(skridt) % 2 ? "b" : "a");
        NK.Sprites.skygge(ctx, x, y - 1, bred * 1.05, bred * 0.17, 0.7);
        NK.Sprites.tegnStaaende(ctx, navn, x, y + hoej * 0.0075, bred, 1, "#4e79a8");
        if (!k.baerer) return;
        /* Varerne stikker op over kanten af kurven */
        var K = KURVE[k.person], kx = x - bred / 2 + K[0] * bred, ky = y - hoej + K[1] * hoej, v = hoej * 0.062;
        ctx.save();
        ctx.beginPath();
        ctx.rect(kx - v * 2, ky - v * 2, v * 4, v * 2 + 1);
        ctx.clip();
        for (var i = 0; i < 3; i++) {
            NK.Sprites.tegn(ctx, VARER[k.vare], kx + (i - 1) * v * (K[2] ? 0.55 : 0.8), ky - v * (i === 1 ? 0.3 : 0.12), v, (i - 1) * 0.3, 1, VARE_FARVER[k.vare]);
        }
        ctx.restore();
    };

    /* Pristavlen: fotoet af en lille tavle paa en stolpe, teksten med kridt */
    NK.SimMarked.prototype.tegnPrisskilt = function (ctx, x, y, b) {
        var h = NK.Sprites.hoejde("tavle", b), top = y - h - b * 1.14;   /* over kundernes hoveder */
        NK.Sprites.skygge(ctx, x, y, b * 0.4, b * 0.06, 0.8);
        var g = ctx.createLinearGradient(x - 4, 0, x + 4, 0);
        g.addColorStop(0, "#4a3220");
        g.addColorStop(0.4, "#a8794c");
        g.addColorStop(1, "#4a3220");
        ctx.fillStyle = g;
        ctx.fillRect(x - 4, top + h * 0.5, 8, y - top - h * 0.5);
        NK.Sprites.tegn(ctx, "tavle", x, top + h / 2, b, 0, 1, "#2b2522");
        NK.tekst(ctx, "Pris", x, top + h * 0.37, {
            justering: "center", farve: "#f2d9a6", kant: false, font: "600 " + Math.round(b * 0.1) + "px 'Segoe UI', sans-serif"
        });
        NK.tekst(ctx, NK.tal(this.pris, 2) + " kr.", x, top + h * 0.72, {
            justering: "center", farve: "#ffffff", kant: false, font: "700 " + Math.round(b * 0.165) + "px 'Segoe UI', sans-serif"
        });
    };

    /* Klassisk udbud/eftersporgsels-diagram i hjornet af scenen. */
    NK.SimMarked.prototype.tegnKrydsDiagram = function (ctx, b, h) {
        var db = NK.klamp(b * 0.24, 170, 230);
        var dh = db * 0.78;
        var x0 = b - db - 16;
        var y0 = 16;

        ctx.save();
        ctx.fillStyle = "rgba(16, 14, 22, 0.72)";
        NK.rundtRekt(ctx, x0, y0, db, dh, 8);
        ctx.fill();
        ctx.strokeStyle = "rgba(255, 255, 255, 0.16)";
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.restore();

        var mv = 34, mh = 12, mo = 26, mb = 22;
        var px0 = x0 + mv;
        var px1 = x0 + db - mh;
        var py0 = y0 + mo;
        var py1 = y0 + dh - mb;

        var pStjerne = this.ligevaegtspris();
        var pMin = Math.max(0.5, pStjerne / 2.4);
        var pMaks = pStjerne * 2.4;
        var qMaks = Math.max(this.efterspoergsel(pMin), this.udbud(pMaks)) * 1.05;

        function tilX(q) { return px0 + NK.klamp(q / qMaks, 0, 1) * (px1 - px0); }
        function tilY(p) { return py1 - NK.klamp((p - pMin) / (pMaks - pMin), 0, 1) * (py1 - py0); }

        /* Akser */
        ctx.strokeStyle = "rgba(255, 255, 255, 0.35)";
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(px0, py0 - 4);
        ctx.lineTo(px0, py1);
        ctx.lineTo(px1, py1);
        ctx.stroke();

        NK.tekst(ctx, "pris", px0 - 4, py0 - 8, {
            justering: "right", farve: "#9aa3ad", kant: false, font: "10px 'Segoe UI', sans-serif"
        });
        NK.tekst(ctx, "mængde", px1, py1 + 13, {
            justering: "right", farve: "#9aa3ad", kant: false, font: "10px 'Segoe UI', sans-serif"
        });

        /* Kurver */
        var trin = 24, i, p, q;
        ctx.lineWidth = 2;
        ctx.strokeStyle = "#e6892a";
        ctx.beginPath();
        for (i = 0; i <= trin; i++) {
            p = pMin + (pMaks - pMin) * i / trin;
            q = this.efterspoergsel(p);
            if (i === 0) ctx.moveTo(tilX(q), tilY(p)); else ctx.lineTo(tilX(q), tilY(p));
        }
        ctx.stroke();

        ctx.strokeStyle = "#3d9ee0";
        ctx.beginPath();
        for (i = 0; i <= trin; i++) {
            p = pMin + (pMaks - pMin) * i / trin;
            q = this.udbud(p);
            if (i === 0) ctx.moveTo(tilX(q), tilY(p)); else ctx.lineTo(tilX(q), tilY(p));
        }
        ctx.stroke();

        /* Nuvaerende pris */
        var yNu = tilY(this.pris);
        ctx.save();
        ctx.setLineDash([4, 3]);
        ctx.strokeStyle = "#f2c53d";
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(px0, yNu);
        ctx.lineTo(px1, yNu);
        ctx.stroke();
        ctx.restore();

        ctx.fillStyle = "#e6892a";
        ctx.beginPath();
        ctx.arc(tilX(this.efterspoergsel(this.pris)), yNu, 3.4, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#3d9ee0";
        ctx.beginPath();
        ctx.arc(tilX(this.udbud(this.pris)), yNu, 3.4, 0, Math.PI * 2);
        ctx.fill();

        /* Krydset = ligevaegten */
        var qStjerne = this.udbud(pStjerne);
        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.arc(tilX(qStjerne), tilY(pStjerne), 4.2, 0, Math.PI * 2);
        ctx.fill();

        NK.tekst(ctx, "Udbud", px1 - 4, py0 + 4, {
            justering: "right", farve: "#3d9ee0", kant: false, font: "700 10px 'Segoe UI', sans-serif"
        });
        NK.tekst(ctx, "Efterspørgsel", px1 - 4, py0 + 17, {
            justering: "right", farve: "#e6892a", kant: false, font: "700 10px 'Segoe UI', sans-serif"
        });
        NK.tekst(ctx, "Ligevægt: " + NK.tal(pStjerne, 2) + " kr.", x0 + db / 2, y0 + dh - 6, {
            justering: "center", farve: "#e8edf2", kant: false, font: "600 11px 'Segoe UI', sans-serif"
        });
    };
}());

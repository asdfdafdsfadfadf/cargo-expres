
const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

canvas.width = 1280;
canvas.height = 720;

// Oyuncu
const player = {
    x: 620,
    y: 340,
    width: 30,
    height: 30,
    speed: 3
};

let cargoTaken = false;
const keys = {};
const gameStartTime = performance.now();
let cargoMessageUntil = 0;
let teslimMesaji = "";
let teslimMesajiBitis = 0;	
let kargoTasiyor = false;
let teslimEdilenEvler = [];
let hedefEv = 3;
let defterAcik = false;

let coin = 0;
const teslimatOdulu = 10;

const teslimatEvleri = [
    { no: 3,  x: 20,   y: 410, w: 90, h: 90 },
    { no: 7,  x: 180,  y: 200, w: 90, h: 90 },
    { no: 12, x: 350,  y: 600, w: 90, h: 90 },
    { no: 15, x: 1000, y: 22,  w: 90, h: 90 }
];

canvas.addEventListener("click", function(e) {
    const rect = canvas.getBoundingClientRect();

    const mouseX = (e.clientX - rect.left) * (canvas.width / rect.width);
    const mouseY = (e.clientY - rect.top) * (canvas.height / rect.height);

    if (
        mouseX >= 1225 && mouseX <= 1275 &&
        mouseY >= 660 && mouseY <= 710
    ) {
        defterAcik = !defterAcik;
    }
});

// Tuşları takip et
document.addEventListener("keydown", (e) => {
    const key = e.key.toLowerCase();

if (key === "q" && !e.repeat) {
    defterAcik = !defterAcik;
}

    keys[key] = true;

    if (
        ["w", "a", "s", "d",
         "arrowup", "arrowdown",
         "arrowleft", "arrowright", " "].includes(key)
    ) {
        e.preventDefault();
    }
});

document.addEventListener("keyup", (e) => {
    keys[e.key.toLowerCase()] = false;
});


function update() {
    // Oyuncu hareketi
    if (keys["w"] || keys["arrowup"]) player.y -= player.speed;
    if (keys["s"] || keys["arrowdown"]) player.y += player.speed;
    if (keys["a"] || keys["arrowleft"]) player.x -= player.speed;
    if (keys["d"] || keys["arrowright"]) player.x += player.speed;

    // Harita sınırları
    player.x = Math.max(0, Math.min(canvas.width - player.width, player.x));
    player.y = Math.max(0, Math.min(canvas.height - player.height, player.y));

    // Depo kontrolü
    const nearDepot =
        player.x + player.width > 470 &&
        player.x < 610 &&
        player.y + player.height > 590 &&
        player.y < 710;

    // Bütün kargoları tek seferde al
    if (nearDepot && keys["e"] && !cargoTaken && hedefEv !== null) {
        cargoTaken = true;
        kargoTasiyor = true;

        teslimMesaji = "TÜM KARGOLAR ALINDI!";
        teslimMesajiBitis = performance.now() + 600;
        cargoMessageUntil = performance.now() + 600;
    }

    // Sıradaki teslimat evini bul
    const evHedef = teslimatEvleri.find(ev => ev.no === hedefEv);

    if (evHedef && kargoTasiyor) {
        const evYakininda =
            player.x + player.width > evHedef.x &&
            player.x < evHedef.x + evHedef.w &&
            player.y + player.height > evHedef.y &&
            player.y < evHedef.y + evHedef.h;

        if (evYakininda && keys["e"]) {
            const tamamlananEv = hedefEv;

            // Teslimatı kaydet
            teslimEdilenEvler.push(tamamlananEv);
            coin += teslimatOdulu;

            // Sıradaki evi bul
            const sonrakiEv = teslimatEvleri.find(
                ev => !teslimEdilenEvler.includes(ev.no)
            );

            hedefEv = sonrakiEv ? sonrakiEv.no : null;

            if (hedefEv === null) {
                kargoTasiyor = false;
                cargoTaken = false;
                teslimMesaji = "TÜM KARGOLAR TESLİM EDİLDİ!";
            } else {
                teslimMesaji = "EV NO: " + tamamlananEv + " TESLİM EDİLDİ!";
            }

            teslimMesajiBitis = performance.now() + 600;
        }
    }
}





let evNumarasi = 0;

// Ev çizimi
function drawHouse(x, y) {

    evNumarasi++;

    // Ev gövdesi
    ctx.fillStyle = "#8B4513";
    ctx.fillRect(x, y, 90, 90);

    // Çatı
    ctx.fillStyle = "#C62828";
    ctx.beginPath();
    ctx.moveTo(x + 45, y - 20);
    ctx.lineTo(x - 10, y);
    ctx.lineTo(x + 100, y);
    ctx.closePath();
    ctx.fill();

    // Kapı
    ctx.fillStyle = "#5D4037";
    ctx.fillRect(x + 30, y + 50, 30, 40);

    // Pencereler
    ctx.fillStyle = "#90CAF9";
    ctx.fillRect(x + 10, y + 18, 20, 20);
    ctx.fillRect(x + 60, y + 18, 20, 20);

    // Ev numarası tabelası
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(x + 34, y + 8, 22, 15);

    ctx.fillStyle = "#000000";
    ctx.font = "bold 11px Arial";
    ctx.textAlign = "center";
    ctx.fillText(evNumarasi, x + 45, y + 19);

    ctx.textAlign = "start";
}

function drawDeliveryList() {
    ctx.fillStyle = "rgba(255, 248, 220, 0.94)";
    ctx.fillRect(1000, 20, 220, 175);

    ctx.strokeStyle = "#795548";
    ctx.lineWidth = 3;
    ctx.strokeRect(1000, 20, 220, 175);

    ctx.fillStyle = "#3E2723";
    ctx.font = "bold 16px Arial";
    ctx.textAlign = "left";
    ctx.fillText("GÖREV DEFTERİ", 1013, 46);

    ctx.strokeStyle = "#C8BFA4";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(1012, 56);
    ctx.lineTo(1208, 56);
    ctx.stroke();

    ctx.font = "13px Arial";

    for (let i = 0; i < teslimatEvleri.length; i++) {
        const ev = teslimatEvleri[i];
        const teslimEdildi = teslimEdilenEvler.includes(ev.no);

        ctx.fillStyle = "#222222";
        ctx.fillText("Ev No: " + ev.no, 1015, 82 + i * 27);

        ctx.fillStyle = teslimEdildi ? "#2E7D32" : "#8D4B20";
        ctx.fillText(
            teslimEdildi ? "Teslim edildi ✓" : "Bekliyor...",
            1090,
            82 + i * 27
        );
    }

    ctx.textAlign = "start";
}


// Kahverengi defter butonu// bu en dış kapak normal pixsel ölçüsü50 ama ben begenmedim oyusden sıfır
function drawDefterButonu() {
    const x = 1225;
    const y = 660;
    const boyut = 0;

    // Kahverengi kapak
    ctx.fillStyle = "#795548";
    ctx.fillRect(x, y, boyut, boyut);

    // Dış kenarlık
    ctx.strokeStyle = "#3E2723";
    ctx.lineWidth = 2.5;
    ctx.strokeRect(x, y, boyut, boyut);

    // Defter sayfaları
    ctx.fillStyle = "#FFF3E0";
    ctx.fillRect(x + 10, y + 6, 32, 38);

    // Defter sırtı
    ctx.fillStyle = "#5D4037";
    ctx.fillRect(x + 5, y + 5, 7, 40);

    // Sayfa çizgileri
    ctx.strokeStyle = "#A1887F";
    ctx.lineWidth = 3;

    for (let i = 0; i < 4; i++) {
        ctx.beginPath();
        ctx.moveTo(x + 16, y + 15 + i * 7);
        ctx.lineTo(x + 37, y + 15 + i * 7);
        ctx.stroke();
    }
}

// Kargo deposu
function drawDepot(x, y) {
    // Depo binası
    ctx.fillStyle = "#777";
    ctx.fillRect(x, y, 90, 70);

    // Çatı
    ctx.fillStyle = "#444";
    ctx.fillRect(x - 5, y - 10, 100, 15);

    // Büyük kapı
    ctx.fillStyle = "#222";
    ctx.fillRect(x + 25, y + 30, 40, 35);

    // Siyah KARGO yazısı
    ctx.fillStyle = "#000000";
    ctx.font = "14px Arial";
    ctx.fillText("KARGO", x + 18, y + 20);
}

// Yollar
function drawRoads() {
    ctx.fillStyle = "#555";

    // Ana yollar
    ctx.fillRect(
        canvas.width / 2 - 30,
        0,
        60,
        canvas.height
    );

    ctx.fillRect(
        0,
        canvas.height / 2 - 30,
        canvas.width,
        60
    );

    // Yatay ara yollar
    ctx.fillRect(1, 130, 599, 50);
    ctx.fillRect(1, 530, 500, 50);
    ctx.fillRect(210, 130, 1070, 50);
    ctx.fillRect(210, 530, 1070, 50);

    // Dikey ara yollar
    ctx.fillRect(125, 150, 40, 540);
    ctx.fillRect(290, 150, 40, 540);
    ctx.fillRect(940, 150, 40, 540);
    ctx.fillRect(1105, 150, 40, 540);
}

// Oyunu çiz
function draw() {

    // Çimen
    ctx.fillStyle = "#4CAF50";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Yollar
    drawRoads();

   

   evNumarasi = 0;

    // Evler
    drawHouse(20, 20);
    drawHouse(canvas.width - 120, 20);
    drawHouse(20, canvas.height - 310);
    drawHouse(canvas.width - 120, canvas.height - 310);

    drawHouse(180, 20);
    drawHouse(350, 20);
    drawHouse(180, 200);
    drawHouse(350, 200);
    drawHouse(20, 200);

    drawHouse(350, 410);
    drawHouse(180, 410);
    drawHouse(350, 600);
    drawHouse(180, 600);
    drawHouse(20, 600);

    drawHouse(canvas.width - 280, 22);
    drawHouse(canvas.width - 450, 22);
    drawHouse(canvas.width - 450, 200);
    drawHouse(canvas.width - 280, 200);
    drawHouse(canvas.width - 120, 200);

    drawHouse(999, canvas.height - 305);
    drawHouse(830, canvas.height - 305);
    drawHouse(999, canvas.height - 120);
    drawHouse(830, canvas.height - 120);
    drawHouse(1160, canvas.height - 120);

    // Depo
    drawDepot(500, 620);

    // Oyuncu
    ctx.fillStyle = "black";
    ctx.fillRect(
        player.x,
        player.y,
        player.width,
        player.height
    );

// Coin göstergesi
ctx.fillStyle = "rgba(255, 248, 220, 0.95)";
ctx.fillRect(520, 12, 150, 38);

ctx.strokeStyle = "#D69E22";
ctx.lineWidth = 2;
ctx.strokeRect(520, 12, 150, 38);

ctx.fillStyle = "#8D6500";
ctx.font = "bold 20px Arial";
ctx.textAlign = "center";
ctx.fillText("COIN: " + coin, 595, 38);
ctx.textAlign = "start";

drawDefterButonu();

if (defterAcik) {
    drawDeliveryList();
}

drawTeslimMesaji();

    // Süreli bilgilendirme yazıları
    const now = performance.now();

    ctx.fillStyle = "#000000";
    ctx.font = "16px Arial";

if (cargoTaken) {
    if (now < cargoMessageUntil) {
        ctx.fillText("TÜM KARGOLAR ALINDI!", 12, 24);
    }

    } else if (now - gameStartTime < 2500) {
        ctx.fillText(
            "Depoya yaklaş ve E'ye bas: kargo al",
            12,
            24
        );
    }
}

// Oyun döngüsü
function gameLoop() {
    update();
    draw();
    requestAnimationFrame(gameLoop);
}
 
function drawTeslimMesaji() {
    if (performance.now() < teslimMesajiBitis) {
        ctx.fillStyle = "rgba(0, 0, 0, 0.75)";
        ctx.fillRect(340, 300, 600, 90);

        ctx.fillStyle = "#FFFFFF";
        ctx.font = "bold 30px Arial";
        ctx.textAlign = "center";

        ctx.fillText(teslimMesaji, 640, 355);

        ctx.textAlign = "start";
    }
}

gameLoop();

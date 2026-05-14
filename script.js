import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';

const COUNT = 30000;
const SPEED_MULT = 0.8;
const AUTO_SPIN = true;

const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0x0a0a1a, 0.008);
const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 2000);
camera.position.set(0, 0, 100);

const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setClearColor(0x0a0a1a);
document.body.appendChild(renderer.domElement);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.autoRotate = AUTO_SPIN;
controls.autoRotateSpeed = 1.5;
controls.enableZoom = false;

const composer = new EffectComposer(renderer);
composer.addPass(new RenderPass(scene, camera));
const bloomPass = new UnrealBloomPass(new THREE.Vector2(window.innerWidth, window.innerHeight), 1.2, 0.3, 0.85);
bloomPass.strength = 1.5;
composer.addPass(bloomPass);

const dummy = new THREE.Object3D();
const color = new THREE.Color();
const target = new THREE.Vector3();

const geometry = new THREE.TetrahedronGeometry(0.22);
const material = new THREE.MeshBasicMaterial({ color: 0xffffff });

const instancedMesh = new THREE.InstancedMesh(geometry, material, COUNT);
instancedMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
scene.add(instancedMesh);

const positions = [];
for(let i = 0; i < COUNT; i++) {
    positions.push(new THREE.Vector3((Math.random() - 0.5) * 100, (Math.random() - 0.5) * 100, (Math.random() - 0.5) * 100));
    instancedMesh.setColorAt(i, color.setHex(0x88aaff));
}

const clock = new THREE.Clock();

function animate() {
    requestAnimationFrame(animate);
    const time = clock.getElapsedTime() * SPEED_MULT;
    controls.update();
    
    for(let i = 0; i < COUNT; i++) {
        const orbitRadius = 55;
        const orbitSpeed = 0.7;
        const diskSize = 85;
        const swirlSpeed = 10;
        const exchange = 0.7;
        const sign = (i % 2) * 2.0 - 1.0;
        const t = time * orbitSpeed;
        const sX = Math.cos(t) * orbitRadius * sign;
        const sZ = Math.sin(t) * orbitRadius * sign;
        const sY = Math.sin(t * 0.5) * (orbitRadius * 0.12) * sign;
        const pT = i / COUNT;
        const localR = 1.5 + Math.pow(pT, 1.4) * diskSize;
        const localSpeed = swirlSpeed / Math.sqrt(localR + 0.5);
        const localTheta = i * 137.5 + time * localSpeed * sign;
        const x = Math.cos(localTheta) * localR;
        const z = Math.sin(localTheta) * localR;
        const noise = Math.sin(i * 43.21) * Math.cos(i * 12.34);
        const verticalPinch = Math.exp(-localR * 0.035);
        const y = noise * (localR * 0.08) * verticalPinch;
        const bridgeFactor = Math.max(0.0, (localR - diskSize * 0.4) / (diskSize * 0.6));
        const massTransfer = bridgeFactor * exchange * Math.pow(Math.sin(time * 2.0 + i * 0.02), 2.0);
        const finalWeight = 1.0 - massTransfer * 0.5;
        const finalX = (sX + x) * finalWeight;
        const finalY = (sY + y) * finalWeight;
        const finalZ = (sZ + z) * finalWeight;
        target.set(finalX, finalY, finalZ);
        const hueBase = sign > 0.0 ? 0.65 : 0.1;
        const coreGlow = Math.max(0.0, 1.0 - (localR / (diskSize * 0.25)));
        const bridgeGlow = massTransfer * 0.5;
        const hue = hueBase + coreGlow * 0.15 - bridgeGlow * 0.1;
        const sat = 0.6 + coreGlow * 0.3;
        const lit = 0.15 + coreGlow * 0.7 + bridgeGlow * 0.8;
        color.setHSL(Math.abs(hue) % 1.0, Math.min(0.9, sat), Math.min(0.9, lit));
        positions[i].lerp(target, 0.08);
        dummy.position.copy(positions[i]);
        dummy.updateMatrix();
        instancedMesh.setMatrixAt(i, dummy.matrix);
        instancedMesh.setColorAt(i, color);
    }
    instancedMesh.instanceMatrix.needsUpdate = true;
    instancedMesh.instanceColor.needsUpdate = true;
    composer.render();
}
animate();

window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
    composer.setSize(window.innerWidth, window.innerHeight);
});

const categories = [
    { name: "Аминокислоты" }, { name: "Структура белка" }, { name: "Функции белков" }, 
    { name: "Денатурация" }, { name: "Интересные факты" }
];

const questionsData = [
    { category: 0, value: 100, question: "Какая аминокислота является самой маленькой и не имеет хирального атома углерода?", answer: "глицин" },
    { category: 0, value: 200, question: "Сколько протеиногенных аминокислот участвуют в синтезе белков в организме человека?", answer: "20" },
    { category: 0, value: 300, question: "Назовите аминокислоту, содержащую серу, которая участвует в образовании дисульфидных мостиков.", answer: "цистеин" },
    { category: 0, value: 400, question: "Какая аминокислота является ароматической и служит предшественником тироксина и дофамина?", answer: "тирозин" },
    { category: 0, value: 500, question: "Аминокислота, которая в кислой среде имеет положительный заряд, является незаменимой для детей, но синтезируется у взрослых?", answer: "аргинин" },
    { category: 1, value: 100, question: "Как называется первичная структура белка?", answer: "последовательность аминокислот" },
    { category: 1, value: 200, question: "Какой тип вторичной структуры напоминает спираль, стабилизированную водородными связями?", answer: "альфа-спираль" },
    { category: 1, value: 300, question: "Как называется третичная структура, характерная для миоглобина?", answer: "глобула" },
    { category: 1, value: 400, question: "Какой тип связей стабилизирует четвертичную структуру белка?", answer: "нековалентные взаимодействия" },
    { category: 1, value: 500, question: "Белок, состоящий из нескольких полипептидных цепей (субъединиц), например, гемоглобин, имеет какую структуру?", answer: "четвертичную" },
    { category: 2, value: 100, question: "Белки-катализаторы химических реакций называются ...", answer: "ферменты" },
    { category: 2, value: 200, question: "Какой белок переносит кислород в крови позвоночных?", answer: "гемоглобин" },
    { category: 2, value: 300, question: "Защитную функцию (антитела) выполняют белки под названием ...", answer: "иммуноглобулины" },
    { category: 2, value: 400, question: "Сократительная функция в мышцах осуществляется белками актином и ...", answer: "миозин" },
    { category: 2, value: 500, question: "Какой белок, помимо коллагена, придаёт коже эластичность?", answer: "эластин" },
    { category: 3, value: 100, question: "Разрушение природной структуры белка под действием температуры или химикатов — это ...", answer: "денатурация" },
    { category: 3, value: 200, question: "Обратимая денатурация называется ...", answer: "ренатурация" },
    { category: 3, value: 300, question: "Какой химический реагент нарушает водородные связи, вызывая денатурацию белка?", answer: "мочевина" },
    { category: 3, value: 400, question: "Денатурация белка при нагревании куриного яйца — пример необратимой денатурации. При какой примерно температуре (°C) это происходит?", answer: "60-70" },
    { category: 3, value: 500, question: "Какой фактор (кроме температуры) вызывает денатурацию белков в кислой среде желудка?", answer: "ph" },
    { category: 4, value: 100, question: "Самый распространённый белок в организме млекопитающих, составляющий основу соединительной ткани?", answer: "коллаген" },
    { category: 4, value: 200, question: "Белок, который прионовые инфекции превращают в патогенную форму, вызывая болезни мозга", answer: "прион" },
    { category: 4, value: 300, question: "Как называется белок, обнаруженный в паутине, который по прочности превосходит сталь?", answer: "спидроин" },
    { category: 4, value: 400, question: "Какая аминокислота является лимитирующей в большинстве растительных белков?", answer: "лизин" },
    { category: 4, value: 500, question: "Назовите белок-рецептор, который отвечает за сладкий вкус (T1R2+T1R3)", answer: "тас1р3" }
];

const hardQuestions = [
    { question: "Чем римские легинеры опоили Иисуса", answer: "уксус" },
    { question: "Какие купола радуют Михаила Круга", answer: "золотые" },
    { question: "Что есть у Акима и солдата", answer: "погоны" }
];

let totalScore = 0;
let usedQuestions = new Array(questionsData.length).fill(false);
let hardModeActive = false;
let hardQuestionsUsed = new Array(hardQuestions.length).fill(false);
let currentQuestionObj = null;
let currentCardElem = null;
let currentIndex = -1;

const scoreSpan = document.getElementById("scoreDisplay");
const questionsGrid = document.getElementById("questionsGrid");
const modal = document.getElementById("questionModal");
const modalQuestionText = document.getElementById("modalQuestionText");
const answerInput = document.getElementById("answerInput");
const modalFeedback = document.getElementById("modalFeedback");
const checkBtn = document.getElementById("checkAnswerBtn");
const closeModalBtn = document.getElementById("closeModalBtn");
const resetBtn = document.getElementById("resetGameBtn");
const hardModeModal = document.getElementById("hardModeModal");
const closeHardModalBtn = document.getElementById("closeHardModalBtn");
const hardContainer = document.getElementById("hardQuestionsContainer");

function buildGrid() {
    questionsGrid.innerHTML = "";
    for (let catIdx = 0; catIdx < categories.length; catIdx++) {
        const catDiv = document.createElement("div");
        catDiv.className = "category";
        catDiv.innerHTML = `<div class="category-title">${categories[catIdx].name}</div><div class="questions" id="cat-${catIdx}"></div>`;
        questionsGrid.appendChild(catDiv);
        const questionsContainer = catDiv.querySelector(".questions");
        const catQuestions = questionsData.filter(q => q.category === catIdx);
        catQuestions.sort((a,b) => a.value - b.value);
        catQuestions.forEach((q) => {
            const globalIdx = questionsData.findIndex(orig => orig.category === q.category && orig.value === q.value && orig.question === q.question);
            const isUsed = usedQuestions[globalIdx];
            const card = document.createElement("div");
            card.className = `question-card ${isUsed ? "used" : ""}`;
            card.textContent = `${q.value}`;
            if (!isUsed) {
                card.addEventListener("click", (e) => {
                    e.stopPropagation();
                    if (!hardModeActive) openQuestionModal(globalIdx, card);
                });
            }
            questionsContainer.appendChild(card);
        });
    }
}

function openQuestionModal(globalIdx, cardElement) {
    if (usedQuestions[globalIdx]) return;
    const qData = questionsData[globalIdx];
    currentQuestionObj = qData;
    currentCardElem = cardElement;
    currentIndex = globalIdx;
    modalQuestionText.textContent = `Вопрос за ${qData.value} очков: ${qData.question}`;
    answerInput.value = "";
    modalFeedback.innerHTML = "";
    modal.classList.add("active");
    answerInput.focus();
}

function normalizeCompare(user, correct) {
    const u = user.trim().toLowerCase();
    const c = correct.toLowerCase();
    if (u === c) return true;
    if (c === "20" && (u === "20" || u === "двадцать")) return true;
    if (c === "60-70" && (u.includes("60") || u === "60" || u === "65")) return true;
    if (c === "ph" && (u === "ph" || u === "кислотность" || u === "ph среды")) return true;
    if (c === "тас1р3" && (u === "тас1р3" || u === "t1r3" || u === "tas1r3")) return true;
    if (c === "последовательность аминокислот" && u.includes("последовательность")) return true;
    if (c === "нековалентные взаимодействия" && (u.includes("нековалент") || u === "нековалентные связи")) return true;
    if (c === "альфа-спираль" && (u === "альфа спираль" || u === "альфаспираль")) return true;
    if (c === "иммуноглобулины" && (u === "антитела" || u === "иммуноглобулины")) return true;
    if (c === "коллаген" && u === "коллаген") return true;
    if (c === "миозин" && u === "миозин") return true;
    if (c === "эластин" && u === "эластин") return true;
    return u === c;
}

function checkAnswer() {
    if (!currentQuestionObj) return;
    const userAnswer = answerInput.value;
    const isCorrect = normalizeCompare(userAnswer, currentQuestionObj.answer);
    
    if (isCorrect) {
        const points = currentQuestionObj.value;
        totalScore += points;
        scoreSpan.textContent = totalScore;
        modalFeedback.innerHTML = `<span class="win-message">Верно! +${points} очков</span>`;
        
        if (currentQuestionObj.isHard) {
            hardQuestionsUsed[currentQuestionObj.hardIdx] = true;
            if (currentCardElem) currentCardElem.classList.add("used");
        } else {
            usedQuestions[currentIndex] = true;
            if (currentCardElem) currentCardElem.classList.add("used");
        }
        
        setTimeout(() => { 
            modal.classList.remove("active"); 
            currentQuestionObj = null;
            if (!currentQuestionObj?.isHard) {
                checkAndShowHardMode();
            }
        }, 900);
    } else {
        modalFeedback.innerHTML = `<span class="lose-message">Неверно. Правильный ответ: ${currentQuestionObj.answer}</span>`;
        
        if (currentQuestionObj.isHard) {
            hardQuestionsUsed[currentQuestionObj.hardIdx] = true;
            if (currentCardElem) currentCardElem.classList.add("used");
        } else {
            usedQuestions[currentIndex] = true;
            if (currentCardElem) currentCardElem.classList.add("used");
        }
        
        setTimeout(() => { 
            modal.classList.remove("active"); 
            currentQuestionObj = null;
            if (!currentQuestionObj?.isHard) {
                checkAndShowHardMode();
            }
        }, 1400);
    }
}

function checkAndShowHardMode() {
    const allUsed = usedQuestions.every(v => v === true);
    if (allUsed && !hardModeActive) {
        setTimeout(() => {
            hardModeModal.classList.add("active");
        }, 500);
    }
}

function activateHardMode() {
    if (hardModeActive) return;
    hardModeActive = true;
    hardModeModal.classList.remove("active");
    questionsGrid.innerHTML = "";
    
    const hardDiv = document.createElement("div");
    hardDiv.className = "category";
    hardDiv.style.width = "100%";
    hardDiv.style.maxWidth = "600px";
    hardDiv.style.margin = "auto";
    hardDiv.innerHTML = `<div class="category-title">БОНУСНЫЙ РАУНД - 1000 ОЧКОВ</div><div class="questions" id="hardCat"></div>`;
    questionsGrid.appendChild(hardDiv);
    
    const container = hardDiv.querySelector(".questions");
    hardQuestions.forEach((q, idx) => {
        const card = document.createElement("div");
        card.className = `question-card ${hardQuestionsUsed[idx] ? "used" : ""}`;
        card.textContent = "1000";
        if (!hardQuestionsUsed[idx]) {
            card.addEventListener("click", () => openHardQuestion(idx, card));
        }
        container.appendChild(card);
    });
}

function openHardQuestion(idx, card) {
    if (hardQuestionsUsed[idx]) return;
    const q = hardQuestions[idx];
    currentQuestionObj = { value: 1000, question: q.question, answer: q.answer, isHard: true, hardIdx: idx };
    currentCardElem = card;
    modalQuestionText.textContent = `Супер-вопрос на 1000 очков: ${q.question}`;
    answerInput.value = "";
    modalFeedback.innerHTML = "";
    modal.classList.add("active");
    answerInput.focus();
}

function resetGame() {
    totalScore = 0;
    scoreSpan.textContent = "0";
    usedQuestions.fill(false);
    hardModeActive = false;
    hardQuestionsUsed.fill(false);
    buildGrid();
    if (modal.classList.contains("active")) modal.classList.remove("active");
    if (hardModeModal.classList.contains("active")) hardModeModal.classList.remove("active");
    currentQuestionObj = null;
    modalFeedback.innerHTML = "";
}

// Добавляем кнопку "Начать" в модальное окно бонусного раунда
function setupHardModeModal() {
    const modalContent = document.querySelector("#hardModeModal .modal-content");
    const buttonsDiv = modalContent.querySelector(".modal-buttons");
    
    const startButton = document.createElement("button");
    startButton.className = "modal-btn check";
    startButton.textContent = "Начать супер-раунд!";
    startButton.style.marginRight = "10px";
    startButton.addEventListener("click", () => {
        activateHardMode();
    });
    
    buttonsDiv.insertBefore(startButton, closeHardModalBtn);
}

checkBtn.addEventListener("click", checkAnswer);
closeModalBtn.addEventListener("click", () => modal.classList.remove("active"));
closeHardModalBtn.addEventListener("click", () => {
    hardModeModal.classList.remove("active");
});
resetBtn.addEventListener("click", resetGame);
answerInput.addEventListener("keypress", (e) => { if(e.key === "Enter") checkAnswer(); });

document.addEventListener("keydown", (e) => {
    if (e.altKey && e.shiftKey && (e.code === 'KeyA' || e.code === 'KeyK' || e.code === 'KeyI' || e.code === 'KeyM')) {
        e.preventDefault();
        if (!hardModeActive && !hardQuestionsUsed.every(v => v === true)) {
            activateHardMode();
        }
    }
});

document.getElementById("eulaLink")?.addEventListener("click", (e) => {
    e.preventDefault();
    alert("ЛИЦЕНЗИОННОЕ СОГЛАШЕНИЕ (EULA)\n\nДанная игра является интеллектуальной собственностью. Все права защищены. Любое копирование, распространение или коммерческое использование без разрешения запрещено.");
});

setupHardModeModal();
buildGrid();
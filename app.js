const chat = document.getElementById("chat");
const form = document.getElementById("form");
const input = document.getElementById("input");
const resetBtn = document.getElementById("resetBtn");

const optionsEl = document.getElementById("options");
const optionsTitle = document.getElementById("optionsTitle");
const scenarioArea = document.getElementById("scenarioArea");

const kioskToggle = document.getElementById("kioskToggle");
const modePill = document.getElementById("modePill");
const stepPill = document.getElementById("stepPill");
const progressBar = document.getElementById("progressBar");

const studentIdEl = document.getElementById("studentId");

const summaryModal = document.getElementById("summaryModal");
const summaryContent = document.getElementById("summaryContent");
const closeSummary = document.getElementById("closeSummary");
const copySummary = document.getElementById("copySummary");
const newStudent = document.getElementById("newStudent");

let kioskMode = false;

function pick(arr){ return arr[Math.floor(Math.random()*arr.length)]; }
function normalize(s){ return (s||"").toLowerCase().trim(); }
function shorten(text, max=90){
  const t = (text||"").trim().replace(/\s+/g," ");
  if (t.length <= max) return t;
  return t.slice(0, max-1) + "…";
}

function addMsg(text, who="bot", tag=null) {
  const row = document.createElement("div");
  row.className = `msg ${who}`;
  const bubble = document.createElement("div");
  bubble.className = "bubble";

  if (tag) {
    const t = document.createElement("div");
    t.className = `tag ${tag.kind}`;
    t.textContent = tag.text;
    bubble.appendChild(t);
  }

  const content = document.createElement("div");
  content.textContent = text;
  bubble.appendChild(content);

  row.appendChild(bubble);
  chat.appendChild(row);
  chat.scrollTop = chat.scrollHeight;
}

// typing simulation
function botSay(text, tag=null, delay=420){
  return new Promise(resolve => {
    const row = document.createElement("div");
    row.className = "msg bot";
    const bubble = document.createElement("div");
    bubble.className = "bubble";
    bubble.textContent = "…";
    row.appendChild(bubble);
    chat.appendChild(row);
    chat.scrollTop = chat.scrollHeight;

    setTimeout(() => {
      chat.removeChild(row);
      addMsg(text, "bot", tag);
      resolve();
    }, delay);
  });
}

// ---------- Empathy Engine ----------
function reflectEmotion(emotion){
  const e = (emotion||"").trim();
  if (!e) return "";
  return pick([
    `Saya dengar kamu rasa "${e}".`,
    `Oh… kamu rasa "${e}" sekarang.`,
    `Baik, perasaan "${e}" itu memang kuat.`
  ]);
}
function validateEmotion(emotion){
  const e = normalize(emotion);
  if (e.includes("takut")) return pick([
    "Rasa takut itu normal bila sesuatu terasa mencabar.",
    "Bila takut, badan memang rasa tegang. Itu biasa."
  ]);
  if (e.includes("marah")) return pick([
    "Marah selalunya datang bila rasa tak adil. Itu boleh difahami.",
    "Saya faham… marah boleh buat dada rasa panas."
  ]);
  if (e.includes("sedih")) return pick([
    "Sedih itu berat. Terima kasih sebab berani cerita.",
    "Saya faham… bila sedih, semuanya rasa perlahan."
  ]);
  if (e.includes("risau")) return pick([
    "Risau itu macam otak asyik fikir ‘bagaimana kalau…’. Itu normal.",
    "Saya faham… bila risau, susah nak berhenti fikir."
  ]);
  if (e.includes("malu")) return pick([
    "Malu itu perasaan yang ramai orang rasa. Kamu tidak keseorangan.",
    "Bila malu, kita rasa nak sembunyi. Itu normal."
  ]);
  return pick([
    "Perasaan itu normal bila situasi susah.",
    "Terima kasih sebab kongsi. Itu bukan mudah.",
    "Kamu berani kerana bercakap tentang perasaan."
  ]);
}
function praiseSmall(){
  return pick([
    "Terima kasih sebab jawab. Itu langkah yang baik. 🌟",
    "Bagus—kamu sedang cuba, itu sangat dihargai. 👍",
    "Saya bangga kamu berani kongsi. 🌈"
  ]);
}
function gentleBridge(){
  return pick([
    "Jom kita buat langkah kecil sama-sama ya.",
    "Kita pergi perlahan-lahan. Kamu okay.",
    "Saya ada sini. Kita cuba satu langkah dulu."
  ]);
}
function handleIDontKnow(text){
  const t = normalize(text);
  return (
    t === "tak tahu" || t === "tak pasti" || t === "entahlah" ||
    t === "idk" || t === "x tau" || t === "xtau" || t === "??"
  );
}

// ---------- “Intelligence” CBT: Distortion Detector ----------
const DISTORTIONS = [
  { key:"all_or_nothing", name:"Hitam-putih (semua atau tiada)", patterns:["mesti","selalu","tak pernah","100%","langsung","semua","tiada"] },
  { key:"catastrophizing", name:"Membesar-besarkan (paling teruk)", patterns:["teruk sangat","habis","hancur","pasti gagal","bencana","malu besar","tak boleh"] },
  { key:"mind_reading", name:"Membaca fikiran orang", patterns:["mereka fikir","dia fikir","semua orang ketawa","semua orang benci","orang akan"] },
  { key:"labeling", name:"Melabel diri", patterns:["saya bodoh","saya teruk","saya gagal","saya lemah","saya tak berguna"] },
  { key:"overgeneral", name:"Generalisasi melampau", patterns:["semua kali","setiap kali","biasanya saya","memang saya"] },
  { key:"should", name:"‘Sepatutnya’ yang berat", patterns:["sepatutnya","patutnya","mesti jadi"] },
];

function detectDistortion(thought){
  const t = normalize(thought);
  if (!t) return null;
  for (const d of DISTORTIONS){
    if (d.patterns.some(p => t.includes(p))) return d;
  }
  return null;
}

function reframeSuggestions(distortion, thought){
  const shortT = shorten(thought, 70);
  if (!distortion){
    return [
      "Fikiran lebih adil: “Mungkin ada beberapa cara, saya boleh cuba satu dulu.”",
      "Fikiran lebih membantu: “Saya belum boleh lagi, tapi saya sedang belajar.”",
      `Fikiran lebih lembut: “Ini susah, tapi saya boleh ambil satu langkah kecil.”`
    ];
  }
  switch(distortion.key){
    case "all_or_nothing":
      return [
        "“Tak perlu sempurna. Cukup cuba sedikit demi sedikit.”",
        "“Ada bahagian yang saya boleh buat, walaupun belum semua.”",
        `“Walaupun "${shortT}", mungkin ada jalan tengah.”`
      ];
    case "catastrophizing":
      return [
        "“Ini mungkin tidak seteruk yang otak saya bayangkan.”",
        "“Kalau jadi susah, saya masih boleh minta bantuan.”",
        "“Saya fokus apa yang boleh saya buat sekarang.”"
      ];
    case "mind_reading":
      return [
        "“Saya belum pasti apa orang fikir. Saya tak perlu teka.”",
        "“Mungkin orang lain fokus hal sendiri.”",
        "“Saya boleh tanya/bercakap dengan orang yang baik.”"
      ];
    case "labeling":
      return [
        "“Satu kesilapan tak bermakna saya teruk.”",
        "“Saya seorang budak yang sedang belajar.”",
        "“Saya boleh cuba lagi dengan cara baru.”"
      ];
    case "overgeneral":
      return [
        "“Kadang-kadang jadi, kadang-kadang tidak. Saya boleh cuba lagi.”",
        "“Ini satu situasi, bukan semua situasi.”",
        "“Saya boleh cari satu contoh yang lebih baik.”"
      ];
    case "should":
      return [
        "“Saya boleh cuba, tapi saya tak perlu tekan diri terlalu kuat.”",
        "“Saya berhak belajar perlahan-lahan.”",
        "“Saya boleh pilih satu langkah yang realistik.”"
      ];
    default:
      return reframeSuggestions(null, thought);
  }
}

// ---------- Safety ----------
const RED_WORDS = ["bunuh","bunuh diri","nak mati","mati","cedera diri","potong","gantung","cabuli","rogol","dera","ugut bunuh"];
const ORANGE_WORDS = ["takut balik rumah","selalu kena pukul","tak boleh tidur","mimpi buruk","panic","cemas teruk","dibuli setiap hari","tak nak hidup","benci hidup"];

function safetyLevelFromText(text){
  const t = normalize(text);
  if (RED_WORDS.some(w => t.includes(w))) return "red";
  if (ORANGE_WORDS.some(w => t.includes(w))) return "orange";
  return "green";
}

function safetyResponse(level){
  if (level === "red"){
    return {
      tag: { kind:"danger", text:"Keselamatan dulu" },
      msg:
`Saya risau tentang keselamatan kamu.
Tolong jumpa guru / ibu bapa / penjaga atau orang dewasa dipercayai SEKARANG.
Jika kecemasan, hubungi talian kecemasan tempatan.`
    };
  }
  if (level === "orange"){
    return {
      tag: { kind:"warn", text:"Perlu bantuan orang dewasa" },
      msg:
`Terima kasih kerana beritahu. Ini nampak berat untuk tanggung seorang diri.
Saya cadangkan kamu bercakap dengan guru / kaunselor / ibu bapa.
Jika mahu, tekan butang “Ayat untuk minta tolong” di bawah.`
    };
  }
  return null;
}

// ---------- Scenarios ----------
const SCENARIOS = {
  exam: {
    name: "Peperiksaan / Kerja Sekolah",
    example: "Saya risau bila exam sebab takut salah banyak.",
    thoughtOptions: [
      "Saya mesti dapat A, kalau tak saya gagal.",
      "Saya memang tak pandai.",
      "Saya akan kecewakan cikgu/ibu bapa.",
      "Saya akan lupa semua.",
      "Orang akan ketawakan saya."
    ]
  },
  bully: {
    name: "Buli / Diejek",
    example: "Saya takut sebab ada orang ejek saya di sekolah.",
    thoughtOptions: [
      "Saya tak selamat di sekolah.",
      "Kalau saya cakap, mereka makin marah.",
      "Tak ada siapa akan tolong.",
      "Ini salah saya."
    ]
  },
  friend: {
    name: "Kawan / Bergaduh",
    example: "Saya sedih sebab kawan tak nak main dengan saya.",
    thoughtOptions: [
      "Mereka tak suka saya.",
      "Saya tak ada kawan.",
      "Saya tak penting.",
      "Saya akan keseorangan."
    ]
  },
  teacher: {
    name: "Dimarah Cikgu",
    example: "Saya takut bila cikgu marah saya dalam kelas.",
    thoughtOptions: [
      "Cikgu benci saya.",
      "Saya budak nakal.",
      "Saya memang teruk."
    ]
  },
  family: {
    name: "Keluarga / Di rumah",
    example: "Saya sedih/risau di rumah sebab dimarah atau disalahfaham.",
    thoughtOptions: [
      "Ini semua salah saya.",
      "Mereka tak sayang saya.",
      "Saya tak berguna."
    ]
  },
  other: {
    name: "Lain-lain",
    example: "Saya rasa risau tentang sesuatu di sekolah.",
    thoughtOptions: [
      "Saya tak boleh buat apa-apa.",
      "Semua akan jadi teruk.",
      "Saya tak cukup bagus."
    ]
  }
};

// ---------- State / Steps ----------
/*
0 pilih scenario
1 emosi
2 intensity (0-10)
3 situasi
4 fikiran
5 semak bukti (ringkas)
6 bina fikiran baru (auto cadang ikut distortion)
7 pilih tindakan + summary
*/
const STEPS_TOTAL = 7;
let state;

function resetState() {
  state = {
    step: 0,
    studentId: "",
    scenarioKey: null,
    scenarioName: "",
    emotion: "",
    intensity: "",
    situation: "",
    thought: "",
    distortion: null,
    newThought: "",
    action: "",
    safetyLevel: "green"
  };
}

// ---------- Options UI ----------
function setOptions(title, options){
  optionsTitle.textContent = title || "Pilih jawapan (atau taip):";
  optionsEl.innerHTML = "";
  (options || []).forEach(opt => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "optBtn";
    btn.textContent = opt.label;
    btn.addEventListener("click", () => handleUserInput(opt.value ?? opt.label));
    optionsEl.appendChild(btn);
  });
}
function clearOptions(){ optionsEl.innerHTML = ""; }

function setProgress(step){
  const s = Math.max(0, Math.min(STEPS_TOTAL, step));
  stepPill.textContent = `Langkah: ${Math.min(s, STEPS_TOTAL)}/${STEPS_TOTAL}`;
  progressBar.style.width = `${(Math.min(s, STEPS_TOTAL)/STEPS_TOTAL)*100}%`;
}
function setModeUI(){
  modePill.textContent = `Mode: ${kioskMode ? "Kiosk" : "Normal"}`;
}

// ---------- Flow ----------
function showScenarioPrompt(){
  scenarioArea.style.display = "block";
  setOptions("Tip: pilih satu situasi di atas untuk mula.", [
    { label:"Saya nak mula tanpa pilih", value:"__skip_scenario__" }
  ]);
  setProgress(0);
}

function scenarioSelect(key){
  const scn = SCENARIOS[key] || SCENARIOS.other;
  state.scenarioKey = key;
  state.scenarioName = scn.name;
  scenarioArea.style.display = "none";

  addMsg(`Saya pilih: ${scn.name}`, "user");
  state.step = 1;
  setProgress(1);

  botSay(
    `Baik. ${praiseSmall()}\nUntuk situasi "${scn.name}", saya akan bantu kamu satu demi satu.\n\nEmosi kamu sekarang apa?`,
    { kind:"info", text:"Saya dengar kamu" }
  ).then(() => {
    setOptions("Pilih emosi:", [
      { label:"😟 Risau", value:"Risau" },
      { label:"😡 Marah", value:"Marah" },
      { label:"😢 Sedih", value:"Sedih" },
      { label:"😨 Takut", value:"Takut" },
      { label:"😳 Malu", value:"Malu" },
      { label:"😐 Tak pasti", value:"Tak pasti" },
    ]);
  });
}

function start(){
  chat.innerHTML = "";
  resetState();
  kioskMode = kioskToggle.checked;
  setModeUI();
  setProgress(0);

  botSay("Hai 😊 Saya di sini untuk dengar kamu. Kamu penting dan dihargai.\nPilih situasi untuk mula ya.")
    .then(() => showScenarioPrompt());
}

function handleUserInput(text){
  const raw = (text || "").trim();
  if (!raw) return;

  // store student id (optional)
  state.studentId = (studentIdEl.value || "").trim();

  // Safety scan
  const lvl = safetyLevelFromText(raw);
  if (lvl !== "green"){
    state.safetyLevel = lvl;
    addMsg(raw, "user");
    const s = safetyResponse(lvl);
    if (s){
      botSay(s.msg, s.tag, 350).then(() => {
        if (lvl === "orange"){
          setOptions("Pilihan bantuan:", [
            { label:"🗣️ Ayat untuk minta tolong", value:"__help_script__" },
            { label:"✅ Saya faham", value:"__ack__" },
            { label:"🔄 Mula semula", value:"__restart__" }
          ]);
        } else {
          setOptions("Pilihan:", [{ label:"🔄 Mula semula", value:"__restart__" }]);
        }
      });
    }
    return;
  }

  // commands
  if (raw === "__restart__"){ start(); return; }
  if (raw === "__skip_scenario__"){ scenarioSelect("other"); return; }

  if (raw === "__help_script__"){
    addMsg("Saya nak ayat untuk minta tolong", "user");
    botSay(
`Kamu boleh cakap begini (pilih satu):
1) "Cikgu, saya rasa tak selamat / takut. Saya perlukan bantuan."
2) "Cikgu, saya dibuli / diejek. Boleh tolong saya?"
3) "Saya rasa sangat sedih/risau. Saya nak bercakap sekejap."`,
      { kind:"warn", text:"Ayat bantuan" }
    ).then(() => {
      setOptions("Lepas itu:", [
        { label:"✅ Saya akan beritahu cikgu", value:"__ack__" },
        { label:"🔄 Mula semula", value:"__restart__" }
      ]);
    });
    return;
  }

  if (raw === "__ack__"){
    addMsg("OK", "user");
    botSay(
      "Terima kasih. Kamu sangat berani kerana minta bantuan. 🌟\nKalau nak, kita boleh mula semula.",
      { kind:"ok", text:"Bagus" },
      300
    ).then(() => setOptions("Pilihan:", [{ label:"🔄 Mula semula", value:"__restart__" }]));
    return;
  }

  addMsg(raw, "user");

  const scn = SCENARIOS[state.scenarioKey] || SCENARIOS.other;

  // Step 1: Emotion
  if (state.step === 1){
    state.emotion = raw;
    state.step = 2;
    setProgress(2);

    botSay(
      `${reflectEmotion(state.emotion)} ${validateEmotion(state.emotion)}\n${gentleBridge()}\n\nKalau 0 sampai 10, kuat mana perasaan itu sekarang? (0=tak kuat, 10=sangat kuat)`,
      { kind:"info", text:"Skala emosi" }
    ).then(() => {
      setOptions("Pilih nombor:", [
        {label:"2", value:"2"}, {label:"4", value:"4"}, {label:"6", value:"6"}, {label:"8", value:"8"}, {label:"10", value:"10"},
        {label:"Saya nak taip sendiri", value:"7"}
      ]);
    });
    return;
  }

  // Step 2: Intensity
  if (state.step === 2){
    state.intensity = raw;
    state.step = 3;
    setProgress(3);

    botSay(
      `Baik. Kekuatan emosi kamu: ${state.intensity}/10.\n${praiseSmall()}\n\nApa yang berlaku? Cerita ringkas.`,
      { kind:"info", text:"Situasi" }
    ).then(() => {
      setOptions("Contoh jawapan:", [
        { label: scn.example, value: scn.example },
        { label:"Saya rasa tak selesa di kelas.", value:"Saya rasa tak selesa di kelas." },
        { label:"Saya takut buat salah.", value:"Saya takut buat salah." },
        { label:"Tak tahu nak cerita", value:"tak tahu" }
      ]);
    });
    return;
  }

  // Step 3: Situation
  if (state.step === 3){
    if (handleIDontKnow(raw)){
      botSay(
        "Tak apa kalau susah nak cerita.\nKita buat cara mudah: pilih satu ayat yang paling dekat.",
        { kind:"info", text:"Tak apa" }
      ).then(() => {
        setOptions("Pilih satu:", [
          { label:"Saya rasa orang tak suka saya.", value:"Saya rasa orang tak suka saya." },
          { label:"Saya takut dimarah.", value:"Saya takut dimarah." },
          { label:"Saya risau saya tak pandai.", value:"Saya risau saya tak pandai." },
          { label:"Saya rasa sedih sebab keseorangan.", value:"Saya rasa sedih sebab keseorangan." }
        ]);
      });
      return;
    }

    state.situation = raw;
    state.step = 4;
    setProgress(4);

    botSay(
      `${praiseSmall()}\nSaya faham situasinya: "${shorten(state.situation, 85)}"\n\nBila itu berlaku, apa fikiran yang muncul dalam kepala kamu?`,
      { kind:"info", text:"Fikiran" }
    ).then(() => {
      const list = (scn.thoughtOptions || []).slice(0, 6).map(x => ({ label:x, value:x }));
      setOptions("Pilih fikiran (atau taip sendiri):", [
        ...list,
        { label:"Saya tak pasti", value:"tak pasti" }
      ]);
    });
    return;
  }

  // Step 4: Thought
  if (state.step === 4){
    if (handleIDontKnow(raw)){
      botSay(
        "Tak apa kalau tak pasti. Kadang-kadang fikiran laju sangat.\nPilih satu yang paling dekat ya.",
        { kind:"info", text:"Kita pelan-pelan" }
      ).then(() => {
        setOptions("Pilih satu:", [
          { label:"Saya tak cukup bagus.", value:"Saya tak cukup bagus." },
          { label:"Semua orang akan ketawakan saya.", value:"Semua orang akan ketawakan saya." },
          { label:"Saya pasti gagal.", value:"Saya pasti gagal." },
          { label:"Tak ada siapa akan tolong.", value:"Tak ada siapa akan tolong." }
        ]);
      });
      return;
    }

    state.thought = raw;
    state.distortion = detectDistortion(state.thought);
    state.step = 5;
    setProgress(5);

    const dTag = state.distortion
      ? { kind:"info", text:`Corak fikiran: ${state.distortion.name}` }
      : { kind:"info", text:"Semak fikiran" };

    const intro = state.distortion
      ? `Saya dengar fikiran kamu: "${shorten(state.thought, 75)}"\nKadang-kadang ini corak fikiran "${state.distortion.name}".`
      : `Saya dengar fikiran kamu: "${shorten(state.thought, 75)}".`;

    botSay(
      `${intro}\n\n${gentleBridge()}\n1) Ada bukti yang menyokong fikiran itu?\n2) Ada bukti yang menentang fikiran itu?`,
      dTag
    ).then(() => {
      setOptions("Pilih cara cepat:", [
        { label:"Ada sedikit bukti menyokong", value:"support" },
        { label:"Ada bukti menentang", value:"against" },
        { label:"Saya tak pasti", value:"unsure" },
        { label:"Skip (terus bina fikiran baru)", value:"skip" }
      ]);
    });
    return;
  }

  // Step 5: Evidence (ringkas)
  if (state.step === 5){
    state.step = 6;
    setProgress(6);

    const hints = reframeSuggestions(state.distortion, state.thought);

    botSay(
      `${praiseSmall()}\nSekarang kita bina “fikiran lebih membantu”.\nFikiran ini bukan tipu diri—cuma lebih adil dan lebih lembut.\n\nPilih satu fikiran baru:`,
      { kind:"info", text:"Fikiran baru" }
    ).then(() => {
      setOptions("Cadangan:", [
        { label:`🌤️ ${hints[0]}`, value:hints[0] },
        { label:`🌤️ ${hints[1]}`, value:hints[1] },
        { label:`🌤️ ${hints[2]}`, value:hints[2] },
        { label:"Saya nak taip sendiri", value:"Saya boleh cuba perlahan-lahan." }
      ]);
    });
    return;
  }

  // Step 6: New Thought
  if (state.step === 6){
    state.newThought = raw;
    state.step = 7;
    setProgress(7);

    botSay(
      `Saya suka cara kamu fikir itu. 🌈\n"${shorten(state.newThought, 90)}"\n\nSekarang pilih 1 tindakan kecil yang boleh bantu badan & fikiran rasa lebih tenang.`,
      { kind:"info", text:"Tindakan kecil" }
    ).then(() => {
      setOptions("Pilih tindakan:", [
        { label:"🫁 Nafas 4-4-4 × 5 kali", value:"Nafas 4-4-4 × 5 kali" },
        { label:"🌿 Grounding 5-4-3-2-1", value:"Grounding 5-4-3-2-1" },
        { label:"💧 Minum air & rehat 2 minit", value:"Minum air & rehat 2 minit" },
        { label:"🗣️ Ayat untuk minta tolong", value:"__help_script__" },
        { label:"✍️ Tulis 1 ayat baik tentang diri", value:"Tulis 1 ayat baik tentang diri" }
      ]);
    });
    return;
  }

  // Step 7: Action + Summary
  if (state.step === 7){
    state.action = raw;
    showSummary();
    return;
  }

  botSay("Kita mula semula ya 🙂");
  start();
}

function showSummary(){
  clearOptions();

  const sid = state.studentId ? `Kod Murid: ${state.studentId}\n` : "";
  const dist = state.distortion ? `Corak fikiran: ${state.distortion.name}\n` : "";

  const summary =
`${sid}Situasi: ${state.scenarioName || "-"}
Emosi: ${state.emotion || "-"} (Kekuatan: ${state.intensity || "-"} /10)
Apa berlaku: ${state.situation || "-"}
Fikiran asal: ${state.thought || "-"}
${dist}Fikiran baru (lebih membantu): ${state.newThought || "-"}
Tindakan saya: ${state.action || "-"}

Nota mesra: Kamu penting. Kamu sudah buat langkah yang berani hari ini. 🌟
Nota keselamatan: Ini alat sokongan (bukan diagnosis). Jika ada bahaya, jumpa orang dewasa dipercayai segera.`;

  summaryContent.textContent = summary;
  summaryModal.classList.remove("hidden");
  newStudent.textContent = kioskMode ? "Sesi Murid Seterusnya" : "Mula Semula";
}

function closeSummaryModal(){ summaryModal.classList.add("hidden"); }
function copyText(text){ navigator.clipboard?.writeText(text).catch(() => {}); }

// ---------- Events ----------
form.addEventListener("submit", (e) => {
  e.preventDefault();
  handleUserInput(input.value);
  input.value = "";
  input.focus();
});

resetBtn.addEventListener("click", start);

kioskToggle.addEventListener("change", () => {
  kioskMode = kioskToggle.checked;
  setModeUI();
});

document.querySelectorAll(".cardBtn").forEach(btn => {
  btn.addEventListener("click", () => scenarioSelect(btn.dataset.scn));
});

closeSummary.addEventListener("click", closeSummaryModal);

copySummary.addEventListener("click", () => {
  copyText(summaryContent.textContent);
  addMsg("Ringkasan telah di-copy ✅", "bot", { kind:"ok", text:"Siap" });
});

newStudent.addEventListener("click", () => {
  closeSummaryModal();
  if (kioskMode) studentIdEl.value = ""; // Kiosk: kosongkan kod untuk murid seterusnya
  start();
});

// Start
resetState();
setModeUI();
start();
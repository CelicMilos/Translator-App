const voiceSelect = document.querySelector("#voiceSelect");
const playButton = document.querySelector("#playButton");
const textInput = document.querySelector("textArea");
const languageSelect = document.querySelector("#languageSelect");
const micButton = document.querySelector("#micButton");

//Speech Recognition

const SpeechRecognition =
  window.SpeechRecognition || window.webkitSpeechRecognition;

// Gasi mikrofon (ako je ukljucen). Pravu funkciju dodeljujemo ispod,
// samo ako browser podrzava SpeechRecognition.
let stopMicrophone = () => {};

// Firefox i neki drugi browseri nemaju SpeechRecognition,
// pa bez ove provere ceo skript pada (ne radi ni prevod ni citanje)
if (SpeechRecognition) {
  const rec = new SpeechRecognition();
  rec.lang = "sr-RS";
  rec.continuous = true;

  let listening = false; // da li je korisnik ukljucio mikrofon dugmetom
  let baseText = ""; // tekst koji je vec bio u polju pre trenutne sesije

  rec.onresult = function (e) {
    // Spajamo sve rezultate iz sesije, da nova recenica ne obrise prethodnu
    let script = "";
    for (let i = 0; i < e.results.length; i++) {
      script += e.results[i][0].transcript;
    }
    textInput.value = `${baseText} ${script.toLowerCase()}`.trim();
  };

  // Chrome sam prekida slusanje posle nekog vremena/tisine.
  // Ako je mikrofon i dalje ukljucen dugmetom, odmah ga ponovo pokrecemo.
  rec.onend = function () {
    if (listening) {
      baseText = textInput.value;
      rec.start();
    }
  };

  rec.onerror = function (e) {
    // Korisnik nije dozvolio mikrofon - nema smisla pokusavati ponovo
    if (e.error === "not-allowed" || e.error === "service-not-allowed") {
      listening = false;
      updateMicButton();
      alert("Microphone access is blocked.");
    }
  };

  function updateMicButton() {
    micButton.textContent = listening ? "⏹ Stop Microphone" : "🎤 Start Microphone";
    micButton.classList.toggle("bg-red-500", listening);
    micButton.classList.toggle("hover:bg-red-600", listening);
    micButton.classList.toggle("bg-green-500", !listening);
    micButton.classList.toggle("hover:bg-green-600", !listening);
  }

  micButton.addEventListener("click", () => {
    listening = !listening;
    if (listening) {
      baseText = textInput.value; // nastavljamo na tekst koji vec postoji
      rec.start();
    } else {
      rec.stop();
    }
    updateMicButton();
  });

  stopMicrophone = () => {
    if (listening) {
      listening = false;
      rec.stop();
      updateMicButton();
    }
  };

  updateMicButton();
} else {
  micButton.disabled = true;
  micButton.textContent = "Microphone not supported in this browser";
  micButton.classList.add("bg-gray-400", "cursor-not-allowed");
  console.warn("Speech recognition is not supported in this browser.");
}

//Array od supported languages
const languages = [
  { code: "en", name: "English" },
  { code: "es", name: "Spanish" },
  { code: "fr", name: "French" },
  { code: "de", name: "German" },
  { code: "it", name: "Italian" },
  { code: "ja", name: "Japanese" },
  { code: "sr", name: "Serbian" },
  { code: "cs", name: "Czech" },
  { code: "zh-CN", name: "Chinese (Simplified)" },
];

// Populate lagugane select box

languages.forEach(({ code, name }) => {
  const option = document.createElement("option");
  option.value = code;
  option.textContent = name;
  languageSelect.appendChild(option);
});

//Load Voices
let voices = [];
function loadVoices() {
  voices = speechSynthesis.getVoices();
  voiceSelect.innerHTML = voices
    .map(
      (voice, index) =>
        `<option value="${index}">${voice.name} (${voice.lang})</option>`
    )
    .join(""); //.map nam daje array a .join nam vraca string
  selectVoiceForLanguage();
}

// Automatski bira prvi glas koji odgovara izabranom jeziku prevoda
// (npr. "zh-CN" -> glas ciji lang pocinje sa "zh")
function selectVoiceForLanguage() {
  const langPrefix = languageSelect.value.split("-")[0].toLowerCase();
  const index = voices.findIndex((voice) =>
    voice.lang.toLowerCase().startsWith(langPrefix)
  );
  if (index !== -1) {
    voiceSelect.value = index;
  }
}

languageSelect.addEventListener("change", selectVoiceForLanguage);

//Trigger loading voices when thay bacome available

speechSynthesis.onvoiceschanged = loadVoices;
loadVoices();

//translate Text with severless function
async function translateText(text, targetLeng) {
  try {
    const response = await fetch("/api/translate", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        text,
        target: targetLeng,
      }),
    });
    //Provera,ako nesto nije uredu...
    if (!response.ok) {
      throw new Error(`Error ${response.status}:${await response.text()}`);
    }
    //ako je sve ok
    const data = await response.json();
    return data.data.translations[0].translatedText; //prvo data je const,drugo data(podaci) iz response.json()
  } catch (error) {
    console.error("Translation Error: ", error);
    alert("Failed to translate text");
    return text;
  }
}

//Text to speech
function playText(text, voiceIndex) {
  const utterance = new SpeechSynthesisUtterance(text);
  if (voices[voiceIndex]) {
    utterance.voice = voices[voiceIndex];
  }
  speechSynthesis.speak(utterance);
}

//Play TTS

playButton.addEventListener("click", async () => {
  const text = textInput.value.trim();
  const targetLang = languageSelect.value;
  const selectedVoiceIndex = voiceSelect.value;

  if (!text) {
    alert("Please enter some text!");
    return;
  }

  // Gasimo mikrofon da ne bi "cuo" prevod koji se cita naglas
  stopMicrophone();

  try {
    // Translate text
    const translatedText = await translateText(text, targetLang);
    // Play text
    playText(translatedText, selectedVoiceIndex);
  } catch (error) {
    console.error("Error during processing: ", error);
    alert("An error occurred");
  }
});

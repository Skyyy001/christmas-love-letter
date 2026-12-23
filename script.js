// ====================================================
// EDIT YOUR GIFT HERE
// The passcode is a fun surprise gate, NOT secure authentication.
// It is visible in the publicly hosted source code.
// ====================================================
const GIFT = {
  passcode: "1219",
  heading: "Merry Christmas my babyy!",
  salutation: "My babyy,",
  message: [
    "Merry Christmas po, babyy! I made this little surprise for you because I want you to know how special you are to me. Hindi man ito sobrang bongga, every little part of it was made with love, just for you.",
    "Thank you for being my favorite person, for your patience, and for making even the simplest days feel special. I'm always grateful na dumating ka sa buhay ko. I hope you never forget how much I appreciate you, from the small things you do to the moments we share together.",
    "My Christmas wish is simple: I hope we keep growing, understanding each other, and choosing each other every day. Kahit may mga araw na hindi perfect, I want us to always find our way back to each other.",
    "I love you so much, babyy. Merry Christmas, and here's to many more memories with you. ♡"
  ],
  signature: "Your babyy ♡",
  ending: "Merry Christmas, my babyy. I love you! ♡",
  photos: [
    // Upload three photos to the repository root and add the filenames below.
    { src: "photo1.webp", caption: "Our favorite day" },
    { src: "photo2.webp", caption: "My happy place" },
    { src: "photo3.webp", caption: "More memories to come" }
  ]
};
// ====================================================
// WEBSITE FUNCTIONALITY
// ====================================================
const $ = id => document.getElementById(id);
const screens = {welcome:$("welcome"), lock:$("lock"), claim:$("claim"), letter:$("letterScreen")};
const titles = {welcome:$("welcomeTitle"), lock:$("lockTitle"), claim:$("claimTitle"), letter:$("letterTitle")};
const pinSlots = [...$("pinBoxes").querySelectorAll(".pin-digit")];
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const dialog = $("photoDialog");
let activeScreen = "welcome";
let pin = "";
let writingFrame = 0;
let typingRows = [];
let writing = false;

$("letterTitle").textContent = GIFT.heading;
$("dear").textContent = GIFT.salutation;
$("signature").querySelector("em").textContent = GIFT.signature;
$("endingText").textContent = GIFT.ending;

function setScreen(next) {
  for (const [name, element] of Object.entries(screens)) element.hidden = name !== next;
  activeScreen = next;
  document.body.dataset.screen = next;
  window.scrollTo({top:0, behavior:"instant"});
  titles[next].focus({preventScroll:true});
}

function renderPin() {
  pinSlots.forEach((slot,index) => {
    slot.textContent = pin[index] || "";
    slot.classList.toggle("filled", Boolean(pin[index]));
    slot.setAttribute("aria-label", "Digit " + (index + 1) + ", " + (pin[index] || "empty"));
  });
}

function resetPin(clearFeedback = true) {
  pin = "";
  renderPin();
  if (clearFeedback) $("pinFeedback").textContent = "";
  $("pinBoxes").classList.remove("bad");
}

function enterDigit(digit) {
  if (activeScreen !== "lock" || !/^\d$/.test(digit) || pin.length >= GIFT.passcode.length) return;
  $("pinFeedback").textContent = "";
  $("pinBoxes").classList.remove("bad");
  pin += digit;
  renderPin();
  if (pin.length !== GIFT.passcode.length) return;
  if (pin === GIFT.passcode) {
    resetPin();
    setScreen("claim");
  } else {
    // Auto-clear the entire incorrect code so the recipient can try again.
    resetPin(false);
    $("pinFeedback").textContent = "don't you remember babyy?🥺";
    // Restart the shake animation each time a full incorrect code is entered.
    void $("pinBoxes").offsetWidth;
    $("pinBoxes").classList.add("bad");
  }
}

function deleteDigit() {
  if (activeScreen !== "lock") return;
  pin = pin.slice(0,-1);
  $("pinFeedback").textContent = "";
  $("pinBoxes").classList.remove("bad");
  renderPin();
}

$("keypad").addEventListener("click", event => {
  const button = event.target.closest("button[data-digit]");
  if (button) enterDigit(button.dataset.digit);
});
$("clearPin").addEventListener("click", () => resetPin());
$("deletePin").addEventListener("click", deleteDigit);
document.addEventListener("keydown", event => {
  if (activeScreen !== "lock" || event.ctrlKey || event.metaKey || event.altKey) return;
  if (/^\d$/.test(event.key)) { event.preventDefault(); enterDigit(event.key); }
  else if (event.key === "Backspace") { event.preventDefault(); deleteDigit(); }
  else if (event.key === "Escape") { event.preventDefault(); resetPin(); }
});

function buildLetter() {
  typingRows = GIFT.message.map(text => {
    const p = document.createElement("p");
    const reserve = document.createElement("span");
    reserve.className = "reserve";
    reserve.textContent = text;
    const typed = document.createElement("span");
    typed.className = "typed";
    typed.setAttribute("aria-hidden","true");
    p.append(reserve,typed);
    return {p,typed,text};
  });
  $("letterBody").replaceChildren(...typingRows.map(row => row.p));
}

function completeWriting() {
  cancelAnimationFrame(writingFrame);
  writingFrame = 0;
  writing = false;
  $("letterBody").classList.add("finished");
  $("skipWriting").hidden = true;
  $("memories").classList.remove("writing");
  $("endingText").parentElement.hidden = false;
}

function startWriting() {
  cancelAnimationFrame(writingFrame);
  buildLetter();
  $("letterBody").classList.remove("finished");
  $("memories").classList.add("writing");
  $("endingText").parentElement.hidden = true;
  $("skipWriting").hidden = false;
  if (reducedMotion.matches) { completeWriting(); return; }
  writing = true;
  const total = typingRows.reduce((n,row)=>n+row.text.length,0);
  let started = 0;
  function tick(now) {
    if (!writing) return;
    if (!started) started = now;
    const shown = Math.max(0, Math.min(total, Math.floor((now-started-220)*.125)));
    let remaining = shown;
    for (const row of typingRows) {
      const next = row.text.slice(0, Math.max(0, Math.min(remaining, row.text.length)));
      if (row.typed.textContent !== next) row.typed.textContent = next;
      remaining -= row.text.length;
    }
    if (shown >= total) { completeWriting(); return; }
    writingFrame = requestAnimationFrame(tick);
  }
  writingFrame = requestAnimationFrame(tick);
}

function photoPlaceholder() {
  const placeholder = document.createElement("div");
  placeholder.className = "placeholder";
  const heart = document.createElement("span");
  heart.textContent = "♡";
  heart.setAttribute("aria-hidden","true");
  placeholder.append(heart,"Add your photo");
  return placeholder;
}

function showPhoto(photo, src) {
  $("largePhoto").src = src;
  $("largePhoto").alt = photo.caption;
  $("photoCaption").textContent = photo.caption;
  dialog.showModal();
}

function photoCard(photo) {
  const card = document.createElement(photo.src ? "button" : "div");
  card.className = "polaroid";
  const caption = document.createElement("p");
  caption.textContent = photo.caption;
  if (photo.src) {
    card.type = "button";
    card.setAttribute("aria-label","View memory: "+photo.caption);
    const img = document.createElement("img");
    img.alt = photo.caption;
    img.src = photo.src;
    img.loading = "lazy";
    card.append(img);
    card.addEventListener("click", () => showPhoto(photo, img.src));
    img.addEventListener("error", () => card.replaceWith(photoCard({...photo,src:""})), {once:true});
  } else {
    card.append(photoPlaceholder());
  }
  card.append(caption);
  return card;
}

function makeSnow() {
  if (reducedMotion.matches) return;
  const fragment = document.createDocumentFragment();
  for (let i = 0; i < 29; i++) {
    const flake = document.createElement("i");
    flake.style.setProperty("--left",Math.random()*100+"%");
    flake.style.setProperty("--size",(2+Math.random()*4)+"px");
    flake.style.setProperty("--duration",(9+Math.random()*13)+"s");
    flake.style.setProperty("--delay",(-Math.random()*22)+"s");
    fragment.append(flake);
  }
  $("snow").append(fragment);
}

$("openFlowers").addEventListener("click", () => { resetPin(); setScreen("lock"); });
$("claimButton").addEventListener("click", () => { setScreen("letter"); startWriting(); });
$("skipWriting").addEventListener("click", completeWriting);
$("replay").addEventListener("click", () => { completeWriting(); resetPin(); setScreen("welcome"); });
$("closePhoto").addEventListener("click", () => dialog.close());
dialog.addEventListener("click", event => { if (event.target === dialog) dialog.close(); });
$("gallery").append(...GIFT.photos.map(photoCard));
renderPin();
makeSnow();

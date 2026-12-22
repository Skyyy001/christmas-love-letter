// ================================================
// PERSONALIZE YOUR WEBSITE HERE!
// ================================================
const GIFT = {
  recipient: "My love", // Change to their name or nickname
  sender: "Your love",  // Change to your name
  title: "Merry Christmas, love!",
  message: [
    "This Christmas, I don't need anything extravagant. Having you in my life is already something I am so grateful for.",
    "Thank you for staying through the busy days, for making me laugh, and for reminding me that even the ordinary moments can be special when we share them. No matter how far apart we might be, I hope this little surprise makes you feel just how much you mean to me.",
    "There are so many more moments I want to spend with you and memories I want us to make. I hope the coming year brings us closer, gives us more reasons to smile, and reminds us to keep choosing each other.",
    "Merry Christmas, my love. I love you, always."
  ],
  closing: "You're my favorite gift.",
  photos: [
    // Add your own photos to the repository root, then put their filenames in src.
    { src: "", caption: "Our favorite day" },
    { src: "", caption: "Little moments" },
    { src: "", caption: "More to come" }
  ]
};
// ================================================
// WEBSITE FUNCTIONALITY — no edits needed below
// ================================================
const $ = (id) => document.getElementById(id);
const welcome = $("welcome");
const surprise = $("surprise");
const openButton = $("openLetter");
const dialog = $("photoDialog");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

$("recipient").textContent = "To " + GIFT.recipient + ",";
$("letterTitle").textContent = GIFT.title;
$("sender").textContent = GIFT.sender;
$("closingText").textContent = GIFT.closing;

function buildLetter(){
  const paragraphs = GIFT.message.map((line, index) => {
    const p = document.createElement("p");
    p.textContent = line;
    p.style.setProperty("--index", index);
    return p;
  });
  $("letterBody").replaceChildren(...paragraphs);
}

function photoPlaceholder(){
  const placeholder = document.createElement("div");
  placeholder.className = "placeholder";
  const heart = document.createElement("span");
  heart.textContent = "♡";
  heart.setAttribute("aria-hidden", "true");
  placeholder.append(heart, "Add your photo");
  return placeholder;
}

function showPhoto(photo, src){
  $("largePhoto").src = src;
  $("largePhoto").alt = photo.caption;
  $("photoCaption").textContent = photo.caption;
  dialog.showModal();
}

function buildGallery(){
  const gallery = $("gallery");
  gallery.replaceChildren();
  GIFT.photos.forEach(photo => {
    const card = document.createElement(photo.src ? "button" : "div");
    card.className = "polaroid";
    if(photo.src){
      card.type = "button";
      const img = document.createElement("img");
      img.src = photo.src;
      img.alt = photo.caption;
      img.loading = "lazy";
      card.append(img);
      card.setAttribute("aria-label", "View memory: " + photo.caption);
      card.addEventListener("click", () => showPhoto(photo, img.src));
      img.addEventListener("error", () => {
        // A missing file should become a visible placeholder, not a broken button.
        const replacement = document.createElement("div");
        replacement.className = "polaroid";
        const caption = document.createElement("p");
        caption.textContent = photo.caption;
        replacement.append(photoPlaceholder(), caption);
        card.replaceWith(replacement);
      }, {once:true});
    } else {
      card.append(photoPlaceholder());
    }
    const caption = document.createElement("p");
    caption.textContent = photo.caption;
    card.append(caption);
    gallery.append(card);
  });
}

function makeSnow(){
  if(reducedMotion.matches) return;
  const fragments = document.createDocumentFragment();
  for(let i=0;i<28;i++){
    const flake = document.createElement("i");
    flake.style.setProperty("--left", Math.random()*100 + "%");
    flake.style.setProperty("--size", (2 + Math.random()*4) + "px");
    flake.style.setProperty("--duration", (9 + Math.random()*13) + "s");
    flake.style.setProperty("--delay", (-Math.random()*24) + "s");
    fragments.append(flake);
  }
  $("snow").append(fragments);
}

function showLetter(){
  buildLetter();
  openButton.setAttribute("aria-expanded","true");
  welcome.hidden = true;
  surprise.hidden = false;
  window.scrollTo({top:0,behavior:"instant"});
  $("letterTitle").focus({preventScroll:true});
}

function resetGift(){
  surprise.hidden = true;
  welcome.hidden = false;
  openButton.setAttribute("aria-expanded","false");
  window.scrollTo({top:0,behavior:"instant"});
  openButton.focus({preventScroll:true});
}

openButton.addEventListener("click",showLetter);
$("replay").addEventListener("click",resetGift);
$("closePhoto").addEventListener("click",()=>dialog.close());
dialog.addEventListener("click",event=>{if(event.target===dialog) dialog.close();});
buildGallery();
makeSnow();

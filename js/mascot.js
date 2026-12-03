/* 🥣 The mascot — a little bowl buddy (original drawing).
   mascot(mood, size): mood = "happy" | "sleepy" | "cheer". Returns inline SVG. */
function mascot(mood = "happy", size = 96, cls = "") {
  const ink = "#4a3b2a";
  const eyes = mood === "sleepy"
    ? `<path d="M41 79 q5 4 10 0 M69 79 q5 4 10 0" fill="none" stroke="${ink}" stroke-width="3" stroke-linecap="round"/>`
    : mood === "cheer"
      ? `<path d="M41 80 q5 -7 10 0 M69 80 q5 -7 10 0" fill="none" stroke="${ink}" stroke-width="3" stroke-linecap="round"/>`
      : `<circle cx="46" cy="78" r="4.6" fill="${ink}"/><circle cx="74" cy="78" r="4.6" fill="${ink}"/><circle cx="47.6" cy="76.4" r="1.5" fill="#fff"/><circle cx="75.6" cy="76.4" r="1.5" fill="#fff"/>`;
  const mouth = mood === "cheer"
    ? `<path d="M53 86 q7 9 14 0 z" fill="#c0564c" stroke="${ink}" stroke-width="2.4" stroke-linejoin="round"/>`
    : mood === "sleepy"
      ? `<path d="M56 88 q4 2.5 8 0" fill="none" stroke="${ink}" stroke-width="2.6" stroke-linecap="round"/>`
      : `<path d="M54 86 q6 6 12 0" fill="none" stroke="${ink}" stroke-width="2.8" stroke-linecap="round"/>`;
  const extra = mood === "cheer"
    ? `<path d="M14 30 l3 -7 l3 7 l7 3 l-7 3 l-3 7 l-3 -7 l-7 -3 z" fill="#e7b04a"/><path d="M99 22 l2 -5 l2 5 l5 2 l-5 2 l-2 5 l-2 -5 l-5 -2 z" fill="#86a672"/><circle cx="104" cy="44" r="3" fill="#f0a6a0"/>`
    : mood === "sleepy" ? `<text x="92" y="34" font-family="ui-rounded,system-ui,sans-serif" font-size="13" font-weight="800" fill="#9a8b74">z</text><text x="101" y="24" font-family="ui-rounded,system-ui,sans-serif" font-size="10" font-weight="800" fill="#b8aa92">z</text>` : "";
  return `<svg class="mascot ${cls}" viewBox="0 0 120 120" width="${size}" height="${size}" role="img" aria-label="little bowl buddy">
    <g class="m-steam" fill="none" stroke="#d6c7ad" stroke-width="4" stroke-linecap="round">
      <path d="M50 30 q-6 -7 0 -14 q6 -7 0 -14"/><path d="M68 34 q-6 -7 0 -14 q6 -7 0 -14"/>
    </g>
    <path d="M22 60 q6 -20 38 -22 q32 2 38 22 z" fill="#f2d39c" stroke="${ink}" stroke-width="3" stroke-linejoin="round"/>
    <path d="M38 52 q6 -6 12 0 M58 49 q6 -6 12 0 M76 53 q5 -5 10 0" fill="none" stroke="#d9ad66" stroke-width="2.6" stroke-linecap="round"/>
    <path d="M60 40 q4 -9 12 -9 q-2 8 -12 9 z" fill="#86a672" stroke="${ink}" stroke-width="2" stroke-linejoin="round"/>
    <path d="M12 60 h96 q0 44 -48 46 q-48 -2 -48 -46 z" fill="#fffaf0" stroke="${ink}" stroke-width="3" stroke-linejoin="round"/>
    <path d="M14.5 68 h91" stroke="#9dbb89" stroke-width="5" stroke-linecap="round"/>
    <ellipse cx="60" cy="108" rx="20" ry="4" fill="#e9dcc4"/>
    <ellipse cx="36" cy="88" rx="6.5" ry="4" fill="#f0a6a0" opacity=".75"/><ellipse cx="84" cy="88" rx="6.5" ry="4" fill="#f0a6a0" opacity=".75"/>
    ${eyes}${mouth}${extra}
  </svg>`;
}

/* A friendly empty state: mascot + a line of text */
function buddyEmpty(text, mood = "sleepy", size = 92) {
  return `<div class="empty buddy">${mascot(mood, size)}<div>${text}</div></div>`;
}

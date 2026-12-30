// Answers the "Spend Grit?" sheet for the walkthroughs. They keep every roll, as when they
// dismissed the browser's box, unless a test sets window.spendGrit to reroll all the dice.
export const keepRolls = (page) => page.addInitScript(() => setInterval(() => {
  const sheet = [...document.querySelectorAll('dialog[open]')].find((d) => d.querySelector('.ask-options'));
  if (!sheet) return;
  if (window.spendGrit) sheet.querySelectorAll('.ask-dice button[aria-pressed=false]').forEach((b) => b.click());
  const want = window.spendGrit ? /^(Yes, s|S)pend 1 Grit/ : /^(No, keep this roll|Keep all)$/;
  [...sheet.querySelectorAll('.ask-options button')].find((b) => !b.disabled && want.test(b.textContent))?.click();
}, 50));

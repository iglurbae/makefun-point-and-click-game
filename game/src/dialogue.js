// Every spoken line in the game. The writing lives here, apart from the rules,
// so a line can change with what the player has already done: Bramble remembers
// the honey, Pip remembers the dark, and Wren's hints follow the puzzle's state.

export const SPEAKER_WREN = 'Wren';
export const SPEAKER_BRAMBLE = 'Bramble';
export const SPEAKER_PIP = 'Pip';

/** The line shown when the game opens. */
export const OPENING_LINE = {
  speaker: SPEAKER_WREN,
  text: 'Storm coming, dusk falling, and the great lantern still dark. Right. One thing at a time.',
};

/**
 * What Wren says when she looks at a hotspot with nothing in hand.
 * `f` is the puzzle flags object.
 */
export function examineLine(id, f) {
  switch (id) {
    case 'window':
      if (f.lit) return { speaker: SPEAKER_PIP, text: 'Your light found me all the way past the orchard. I followed it home!' };
      return { speaker: SPEAKER_WREN, text: 'The valley below is going dark, house by house. Somewhere out there, little Pip is lost in it.' };
    case 'lantern':
      if (f.lit) return { speaker: SPEAKER_WREN, text: 'There she burns — steady, warm, and mine to keep. The valley can see us again.' };
      if (f.wicked && f.oiled) return { speaker: SPEAKER_WREN, text: 'Oil in her belly, wick in her throat. All she wants now is one good spark.' };
      if (f.oiled) return { speaker: SPEAKER_WREN, text: 'Oiled and waiting. She still needs a wick before any spark will catch.' };
      return { speaker: SPEAKER_WREN, text: 'The great brass lantern, dry as dust. No oil, no wick, no light — and the storm an hour off.' };
    case 'drawer':
      if (!f.drawer) return { speaker: SPEAKER_WREN, text: 'The oak drawer, locked tight. Grandmother kept the lamp oil in there — and the key somewhere "safe".' };
      if (!f.oil) return { speaker: SPEAKER_WREN, text: 'Open at last. Inside: the oil can, right where Grandmother left it. Of course.' };
      return { speaker: SPEAKER_WREN, text: 'An empty drawer, smelling of walnut oil and old letters. Nothing left to take.' };
    case 'shelf':
      if (!f.honey) return { speaker: SPEAKER_WREN, text: 'The honey pot, up on the high shelf. Bramble has been staring at it since breakfast.' };
      return { speaker: SPEAKER_WREN, text: 'The shelf is bare now, except for a jar of pickled plums nobody admits to owning.' };
    case 'cat':
      if (!f.catFed) return { speaker: SPEAKER_BRAMBLE, text: '*sits exactly on the cushion, guarding it like a small grey dragon* Mrrp. (Translation: "No honey, no cushion.")' };
      return { speaker: SPEAKER_BRAMBLE, text: '*purring on the rug, full and smug* Mrrrp. (Translation: "The cushion is yours. You earned it. Also, more honey?")' };
    case 'wren':
      return hintLine(f);
    default:
      return { speaker: SPEAKER_WREN, text: 'Hm.' };
  }
}

/** Wren thinking aloud: the hint for wherever the puzzle stands. */
export function hintLine(f) {
  if (f.lit) return { speaker: SPEAKER_WREN, text: 'It is done. The light is lit, Pip is home, and Bramble is asleep on my feet. Best evening in months.' };
  if (f.oiled && f.wicked) return { speaker: SPEAKER_WREN, text: 'Oil, wick — all set. Strike the flint on the lantern and let us have some light.' };
  if (f.oiled) return { speaker: SPEAKER_WREN, text: 'The lantern is oiled. Now a wick — Bramble is sitting on the cushion, and Bramble loves honey.' };
  if (f.catFed) return { speaker: SPEAKER_WREN, text: 'Bramble has moved! Whatever was under that cushion is mine now. Then: oil for the lantern.' };
  if (f.honey) return { speaker: SPEAKER_WREN, text: 'Honey in hand. Bramble guards the cushion — and Bramble has never once refused honey.' };
  if (f.oil) return { speaker: SPEAKER_WREN, text: 'Oil can in hand. The lantern needs it — and a wick. The cushion looks suspiciously lumpy.' };
  if (f.drawer) return { speaker: SPEAKER_WREN, text: 'The drawer is open. Take the oil can, then think about wicks. And about the cat.' };
  return { speaker: SPEAKER_WREN, text: 'First: the drawer. Grandmother\'s key is in my pocket — the brass one. Then we will see about oil.' };
}

/** Lines for using the wrong thing in the wrong place; the game never punishes, it nudges. */
export const WRONG_LINES = [
  { speaker: SPEAKER_WREN, text: 'That does not belong there. Even Bramble looks embarrassed for me.' },
  { speaker: SPEAKER_WREN, text: 'No — that would only make a mess, and the storm is already doing that outside.' },
  { speaker: SPEAKER_WREN, text: 'I tried that in my head first. It did not work there either.' },
];

/** The win line, spoken as the lantern catches. */
export const WIN_LINE = {
  speaker: SPEAKER_PIP,
  text: 'You did it, Wren! The whole valley can see us now. Even the storm is just weather, with a light like that.',
};

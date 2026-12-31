const empty = new Set(
  "a an and any app are as at be build by can component components create customer customers data display do each element for from get give has have how i in into is it its let like make me my need of on one or our page please react see select show shows some something state tailwind that the their them then there they thing this to ui use user users want way we what when where which while who with work you your".split(" "),
);

// Words people use for things that have another name here. One with a dash in it is the name of a piece.
const others = {
  "2fa": "two-factor-setup one-time-code",
  alert: "banner toast",
  audio: "voice",
  autocomplete: "combobox",
  basket: "checkout product-page",
  bell: "notification-center",
  cart: "checkout product-page",
  chatbot: "ai-chat support-widget",
  choose: "pick",
  clipboard: "copy",
  cmdk: "command-menu",
  collapse: "accordion expandable-text",
  collapsible: "accordion expandable-text",
  consent: "cookie",
  currency: "money",
  datetime: "date-time-picker",
  dropdown: "dropdown-menu select combobox",
  dropzone: "file-upload",
  ecommerce: "product checkout",
  editable: "inline-edit",
  error: "alert",
  faq: "accordion",
  gallery: "carousel photo-viewer",
  graph: "chart",
  hotkey: "kbd",
  image: "photo picture",
  lightbox: "photo-viewer",
  loader: "spinner skeleton",
  loading: "spinner skeleton progress",
  mfa: "two-factor-setup one-time-code",
  microphone: "voice",
  modal: "dialog",
  nav: "sidebar site-header top-bar",
  navbar: "site-header top-bar",
  navigation: "sidebar site-header breadcrumb",
  notification: "toast",
  onboarding: "checklist",
  otp: "code-field one-time-code",
  palette: "command-menu color-picker",
  payment: "checkout billing",
  pie: "donut-chart",
  pin: "code-field",
  placeholder: "skeleton",
  plan: "pricing",
  plot: "chart",
  popup: "dialog popover",
  register: "sign-up",
  reorder: "sortable-list",
  richtext: "text-editor",
  schedule: "calendar",
  sheet: "drawer",
  shop: "product",
  shortcut: "kbd",
  signin: "login",
  signup: "sign-up",
  snackbar: "toast",
  spreadsheet: "data-grid",
  stars: "rating",
  store: "product checkout",
  subscription: "plan billing",
  survey: "rating radio-group",
  tag: "chip-group badge",
  todo: "checklist kanban",
  toggle: "switch",
  typeahead: "combobox",
  upload: "file",
  wizard: "step-form import-wizard",
  wysiwyg: "text-editor",
};

/** Cuts endings, so that "uploading", "uploads" and "upload" are the same word. */
const stem = (word) => {
  const short = word.length > 4 ? word.replace(/ies$/, "y").replace(/(?:ing|ed|(?<!s)s)$/, "") : word.replace(/(?<=..)(?<!s)s$/, "");
  return (short.length > 2 ? short : word).replace(/(?<=..)e$/, "").replace(/([b-df-hj-np-tv-z])\1$/, "$1");
};
const split = (text) => text.toLowerCase().match(/[a-z0-9]+/g) ?? [];
const words = (text) => split(text).map(stem);
const synonyms = new Map(Object.entries(others).map(([word, text]) => [stem(word), text.split(" ").map((other) => (other.includes("-") ? other : stem(other)))]));

const fields = [
  [({ name, title }) => `${name} ${title}`, 6],
  [({ description }) => description, 3],
  [({ names }) => names, 3],
  [({ group, kind }) => `${group} ${kind}`, 2],
  [({ use }) => use, 1.5],
];

/**
 * The pieces that fit, the best first. `close` says if the best one has most of what was asked for, or only shares a word.
 */
export function search(pieces, query) {
  const index = pieces.map((piece) => [[new Set([piece.name]), 6], ...fields.map(([read, weight]) => [new Set(words(read(piece))), weight])]);
  const asked = [...new Set(split(query).filter((word) => !empty.has(word)).map(stem))];
  // "select" and "app" alone say little in a sentence, but they can also be all there is.
  const terms = asked.length > 0 ? asked : [...new Set(words(query))];

  // How much one word fits one piece.
  const rate = (row, term) => Math.max(0, ...row.map(([set, weight]) => (set.has(term) ? weight : term.length > 3 && [...set].some((word) => word.startsWith(term)) ? weight / 2 : 0)));
  // A word that few pieces have says more than one that is everywhere.
  const rare = (term) => Math.log(1 + pieces.length / (1 + index.filter((row) => rate(row, term) > 0).length));
  const wanted = terms.map((term) => ({ weight: rare(term), forms: [[term, 1], ...(synonyms.get(term) ?? []).map((other) => [other, 0.8])] }));
  const total = wanted.reduce((sum, { weight }) => sum + weight, 0);
  const said = words(query).join(" ");

  const found = pieces
    .map((piece, at) => {
      let score = 0;
      let covered = 0;
      for (const { weight, forms } of wanted) {
        const best = Math.max(...forms.map(([term, share]) => rate(index[at], term) * share));
        score += best * weight;
        if (best > 0) covered += weight;
      }
      const share = total ? covered / total : 0;
      const name = words(piece.name).join(" ");
      // The name itself in the question is the strongest sign.
      const named = said === name ? 3 : ` ${said} `.includes(` ${name} `) ? 1.4 : 1;
      // Of two that fit the same, the shorter name is the plainer piece.
      return { piece, score: score * (0.4 + 0.6 * share) * named - name.length / 1000, share };
    })
    .filter(({ share }) => share > 0)
    .sort((one, two) => two.score - one.score);

  const best = found[0]?.score ?? 0;
  return { close: (found[0]?.share ?? 0) >= 0.5, pieces: found.filter(({ score }) => score > best * 0.35).map(({ piece }) => piece) };
}

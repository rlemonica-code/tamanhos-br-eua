// Atalhos do conversor de tamanhos BR ⇄ EUA: abre o app direto em Masculino, Feminino, Infantil ou numa peça.
const APP = "https://rlemonica-code.github.io/tamanhos-br-eua/";
const SECTIONS = [
  { id: "masculino", name: "Masculino", icon: "t-shirt", n: "7 peças" },
  { id: "feminino", name: "Feminino", icon: "dress", n: "7 peças" },
  { id: "infantil", name: "Infantil", icon: "baby", n: "2 peças" },
];
const PIECES = [
  ["masculino-tenis", "Tênis", "Masculino"], ["feminino-tenis", "Tênis", "Feminino"],
  ["masculino-camisetas", "Camisetas e moletons", "Masculino"], ["feminino-blusas", "Blusas e camisetas", "Feminino"],
  ["masculino-calca", "Calça e jeans", "Masculino"], ["feminino-vestido", "Vestido e saia", "Feminino"],
  ["feminino-sutia", "Sutiã", "Feminino"], ["masculino-terno", "Terno e blazer", "Masculino"],
  ["feminino-calca", "Calça e jeans", "Feminino"], ["masculino-camisa", "Camisa social", "Masculino"],
  ["feminino-calcinha", "Calcinha", "Feminino"], ["masculino-cueca", "Cueca", "Masculino"],
  ["feminino-grifes", "Grifes europeias", "Feminino"], ["masculino-grifes", "Grifes italianas", "Masculino"],
  ["infantil-calcados", "Calçados", "Infantil"], ["infantil-roupas", "Roupas", "Infantil"],
];
// Regras rápidas, as mesmas do app (fontes: equivalência de mercado, Hockerty, Cotton On)
const RULES = [["Calça masculina", "EUA + 10"], ["Roupa feminina", "EUA + 34"], ["Sutiã, a banda", "EUA + 8"], ["Terno e blazer", "EUA + 10"]];

const FULL = { maxWidth: "infinity", maxHeight: "infinity" };
const system = ({ ground = { light: "#FFFFFF", dark: "#1F1F1F" }, well = { light: "#F4F4F4", dark: "#2C2C2C" }, ink = { light: "#1A1A1A", dark: "#EFEFEF" }, gray = { light: "#1A1A1AB3", dark: "#EFEFEFB3" }, accent = ink, muted = { light: "#1A1A1A9E", dark: "#EFEFEF8C" } } = {}) => {
  const t = (s, font, weight, o = {}) => Text(String(s), { font, weight, color: ink, lineLimit: 1, ...o });
  return { ground, well, ink, gray, accent, muted, t, second: (s, font = 15, o = {}) => t(s, font, "regular", { color: gray, ...o }),
    pair: (title, line, font = 15, o = {}) => VStack({ align: "leading", spacing: font > 13 ? 6 : 4, maxWidth: "infinity", frameAlign: "leading" }, t(title, font, "semibold", o), line ? t(line, font, "regular", { color: gray, ...o }) : null),
    root: { containerBackground: { linear: [ground, ground] }, tint: accent, color: ink, lineGap: 3, padding: 4, ...FULL } };
};
const { well, accent, t, second, root } = system({
  ground: { light: "#FFFFFF", dark: "#0B1020" }, well: { light: "#E2E7F8", dark: "#1C2448" },
  ink: { light: "#0B1230", dark: "#EEF1FB" }, gray: { light: "#0B1230B3", dark: "#EEF1FBB3" },
  accent: { light: "#4F46E5", dark: "#818CF8" }, muted: { light: "#0B12309E", dark: "#EEF1FB8C" } });
const LEFT = { maxWidth: "infinity", frameAlign: "leading" };

// O motivo: uma fita métrica, uma faixa na cor de destaque com marcas a cada passo, mais longas a cada 5.
const tape = (w, h) => {
  const n = Math.max(10, Math.round(w / 7)), d = [];
  for (let i = 1; i < n; i++) d.push(["M", i / n, 0], ["L", i / n, i % 5 ? 0.38 : 0.62]);
  return ZStack({ align: "topLeading", width: w, height: h },
    RoundedRectangle({ radius: 5, fill: accent, width: w, height: h, accentable: true }),
    Path({ d, stroke: { light: "#FFFFFF", dark: "#0B1020" }, lineWidth: 1.5, width: w, height: h }));
};
// Título à esquerda, a fita ocupa o resto da linha.
const head = (title, w, size, h) => HStack({ spacing: 10, height: h, width: w },
  t(title, size, "semibold", { fixedSize: true }), tape(Math.max(24, w - title.length * size * 0.62 - 10), Math.round(h * 0.62)));

// Uma seção como cartão: ícone no alto, nome e número de peças embaixo.
const card = (s, w, h) => Link(APP + "#" + s.id,
  VStack({ align: "leading", spacing: 4, padding: 10, width: w, height: h, background: well, cornerRadius: 10 },
    Icon(s.icon, { font: 17, color: accent, style: "duotone", fill: { light: "#C7D2FE", dark: "#312E81" } }),
    Spacer({ minLength: 0 }),
    t(s.name, 13, "semibold"), second(s.n, 13)));
const cards = (w, h) => HStack({ spacing: 8, width: w, height: h }, SECTIONS.map(s => card(s, (w - 16) / 3, h)));

// Uma peça como linha da lista.
const row = (p, h) => Link(APP + "#" + p[0], HStack({ spacing: 6, height: h, maxWidth: "infinity" },
  t(p[1], 15, "semibold", { fixedSize: true }), second(p[2], 15, LEFT)));
const pieces = (rh, title = "Mais usados") => List({ id: "pecas", spacing: 0 },
  Header({ height: 32 }, t(title, 17, "semibold", { minScale: 0.8, ...LEFT })), PIECES.map(p => row(p, rh)));

// Bloco das regras rápidas (extraLarge e iPad).
const rules = (w, o = {}) => VStack({ align: "leading", width: w, padding: { horizontal: 12, vertical: 10 }, background: well, cornerRadius: "concentric", ...o },
  VStack({ spacing: 12, align: "leading" }, [RULES.slice(0, 2), RULES.slice(2)].map(pairRow => HStack({ spacing: 12, align: "top" },
    pairRow.map(([a, b]) => VStack({ align: "leading", spacing: 4, maxWidth: "infinity", frameAlign: "leading" }, second(a, 13), t("BR = " + b, 13, "semibold")))))));

const fill = (avail, min = 32) => { const n = Math.max(1, Math.floor((avail - 32) / min)); return (avail - 32) / n; };

widget = {
  layout: 2,
  initialState: {},
  render(ctx) {
    const W = ctx.width, H = ctx.height, f = ctx.family, w = W - 40, wb = W - 32, base = { ...root, spacing: 0, align: "leading" };
    if (f === "small") {
      const r = s => Link(APP + "#" + s.id, HStack({ spacing: 8, height: 32, width: wb, padding: { horizontal: 8 }, background: well, cornerRadius: 10 },
        Icon(s.icon, { font: 17, color: accent }), t(s.name, 15, "semibold", LEFT)));
      return VStack(base, HStack({ spacing: 10, height: 16, width: w }, second("Tamanhos", 13, { fixedSize: true }), tape(w - 80, 10)), Spacer({ minLength: 4 }),
        VStack({ spacing: 3, margin: { horizontal: -4 } }, SECTIONS.map(r)));
    }
    if (f === "medium") return VStack(base, head("Tamanhos BR ⇄ EUA", w, 15, 24), Spacer({ minLength: 12 }), cards(w, 86));
    const top = (cw, ch = 86) => VStack({ spacing: 0, align: "leading" }, head("Tamanhos BR ⇄ EUA", cw, 15, 24), Spacer({ minLength: 12, maxHeight: 12 }), cards(cw, ch));
    if (f === "extraWide") {
      const cw = (W - 40 - 32) / 2;
      return HStack({ ...base, spacing: 32, align: "top" },
        VStack({ spacing: 16, align: "leading", width: cw, maxHeight: "infinity" }, top(cw, H - 40 - 24 - 12 - 16 - 124), Spacer({ minLength: 0 }), rules(cw + 4, { margin: { leading: -4, bottom: -4 } })),
        VStack({ width: cw, align: "leading", spacing: 0, maxHeight: "infinity" }, pieces(fill(H - 40))));
    }
    const xl = f === "extraLarge", gap = xl ? 12 : 16, avail = H - 40 - 24 - 12 - 86 - gap - (xl ? 116 + 12 : 0);
    return VStack(base, top(w), Spacer({ minLength: gap, maxHeight: gap }), pieces(fill(avail)),
      xl ? VStack({ padding: { top: 12 }, margin: { horizontal: -4, bottom: -4 } }, rules(wb)) : null);
  },
  extraWide: ctx => widget.render(ctx),
};

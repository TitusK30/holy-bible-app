// What Jesus did and the stories He told: a map of where, and a list in order of when, with every Gospel that tells it.
import { PLACES, parseRefs, lines } from './data.js';
import { P, $, h, esc, hue, seg, clamp, calm, poke } from './fx.js';
import { StoryMap } from './map.js';
import { GOSPELS } from './gospels.js';

export const PARTS = ['The beginning', 'In Galilee', 'Toward Jerusalem', 'The last week', 'After He rose'];
export const MKINDS = [['heal', 'Healing', 150], ['demon', 'Demons cast out', 262], ['nature', 'Over creation', 205], ['life', 'Raising the dead', 42]];
export const PKINDS = [['kingdom', 'The kingdom', 96], ['lost', 'Lost and found', 350], ['heart', 'The heart', 28], ['ready', 'Ready for Him', 262], ['israel', 'Israel', 212]];
// part | kind | title | place | Matthew | Mark | Luke | John | one line | notes
export const MIRACLES = lines(`
0|nature|Water into wine|Cana||||2:1-11|His first sign. The wine ran out, as human life always does, and He filled the jars with something better.|Jhn 2:3.1; Jhn 2:11.1
0|heal|An official’s son|Capernaum||||4:46-54|He spoke in Cana and a boy lived in Capernaum. The father believed the word before he saw the boy.|Jhn 4:50.1
1|nature|A great catch of fish|Sea of Galilee|||5:1-11||A whole night with nothing, then nets so full they were breaking. Peter left them on the shore and followed.|
1|demon|A man in the synagogue|Capernaum||1:21-28|4:31-37||The unclean spirit knew who He was. One command and it came out.|Mrk 1:23.1
1|heal|Peter’s mother-in-law|Capernaum|8:14-15|1:29-31|4:38-39||He took her hand, the fever left her, and she got up and served.|Mat 8:14.1
1|heal|A leper||8:1-4|1:40-45|5:12-16||No one touched lepers. He did, and the man was clean.|Mat 8:2.1
1|heal|The paralyzed man let down through the roof|Capernaum|9:1-8|2:1-12|5:17-26||First He forgave his sins, then He told him to walk, to show He had authority to do both.|
1|heal|The man at the pool of Bethesda|Jerusalem||||5:1-15|Thirty-eight years beside the water and no one to help. The Lord’s word did what the pool could not.|Jhn 5:2.2; Jhn 5:5.1
1|heal|The withered hand||12:9-14|3:1-6|6:6-11||On the Sabbath, with everyone watching: "Stretch out your hand."|
1|heal|The centurion’s servant|Capernaum|8:5-13||7:1-10||"Only speak a word." He had not found faith like this in Israel.|
1|life|The widow’s son|Nain|||7:11-17||He met a funeral at the gate, touched the bier, and gave a mother back her only son.|
1|demon|A man blind and dumb||12:22-23||11:14||He saw and spoke. Some said it was by Beelzebul; the crowds wondered if this was the Son of David.|
1|nature|The storm made calm|Sea of Galilee|8:23-27|4:35-41|8:22-25||He was asleep in the boat. He rebuked the wind and the sea, and there was a great calm.|Mat 8:26.1; Mat 8:26.2
1|demon|Legion, and the herd of hogs|Gergesa|8:28-34|5:1-20|8:26-39||A man who lived among the tombs sat clothed and in his right mind. Matthew tells of two.|
1|heal|She touched the hem of His garment|Capernaum|9:20-22|5:25-34|8:43-48||Twelve years ill. Many were pressing on Him, but one touched Him.|
1|life|The daughter of Jairus|Capernaum|9:18-26|5:22-43|8:41-56||"The child has not died but is sleeping." He took her by the hand and she got up.|
1|heal|Two blind men|Capernaum|9:27-31||||They followed Him into the house. "According to your faith let it be done to you."|
1|demon|A man who could not speak|Capernaum|9:32-34||||When the demon was out, he spoke.|
1|nature|Five thousand fed|Bethsaida|14:13-21|6:30-44|9:10-17|6:1-14|Five loaves and two fish, blessed, broken and given. The only one of these signs told in all four Gospels.|Mat 14:19.3; Jhn 6:9.2
1|nature|Walking on the sea|Sea of Galilee|14:22-33|6:45-52||6:16-21|The waves that troubled them were under His feet. Only Matthew tells how Peter stepped out too.|Jhn 6:19.2
1|heal|All the sick at Gennesaret|Gennesaret|14:34-36|6:53-56|||As many as touched the fringe of His garment were made well.|
1|demon|The Canaanite woman’s daughter|Tyre|15:21-28|7:24-30|||She was content with crumbs from the table, and the crumbs were more than enough.|Mat 15:27.1
1|heal|A deaf man||| 7:31-37|||He took him aside from the crowd, touched his ears and his tongue, and said, "Be opened."|Mrk 7:33.1
1|nature|Four thousand fed||15:32-39|8:1-10|||Seven loaves and a few small fish, and seven baskets left over.|
1|heal|The blind man at Bethsaida|Bethsaida||8:22-26|||He saw people like trees walking. The Lord laid His hands on him again, and then he saw everything clearly.|Mrk 8:23.3
1|demon|The boy the disciples could not heal||17:14-21|9:14-29|9:37-43||Coming down from the mountain. "I believe; help my unbelief."|
1|nature|A coin in a fish’s mouth|Capernaum|17:24-27||||Tax for two, from the first fish Peter caught.|Mat 17:27.3; Mat 17:27.4
2|heal|The man born blind|Jerusalem||||9:1-12|Clay on his eyes, and a wash in the pool of Siloam. The Light of the world gave him sight.|Jhn 9:1.2; Jhn 9:6.1
2|heal|The woman who was bent over||||13:10-17||Eighteen years without standing up straight. She stood and glorified God.|Luk 13:11.2
2|heal|A man with dropsy||||14:1-6||At a Pharisee’s table, on the Sabbath, with everyone watching Him.|Luk 14:2.1
2|life|Lazarus|Bethany||||11:1-44|Four days in the tomb. "I am the resurrection and the life."|
2|heal|Ten lepers||||17:11-19||Ten were cleansed on the way. One, a Samaritan, came back to thank Him.|
2|heal|Blind Bartimaeus|Jericho|20:29-34|10:46-52|18:35-43||They told him to be quiet and he called louder. Matthew tells of two blind men.|
3|nature|The fig tree with only leaves|Bethany|21:18-22|11:12-14, 20-24|||Plenty of leaves and no fruit: a picture of Israel at that time.|Mat 21:19.1
3|heal|The servant’s ear|Jerusalem|||22:50-51||On the night He was arrested, He healed one of those who came to take Him. All four tell of the sword; only Luke tells of the healing.|Luk 22:51.1
4|nature|A net full again|Sea of Galilee||||21:1-14|One hundred fifty-three large fish, and breakfast already on the fire.|Jhn 21:6.1
`);
export const PARABLES = lines(`
1|heart|Two foundations|Sea of Galilee|7:24-27||6:46-49||Both houses met the same storm. What stood was built on doing His word.|Mat 7:24.1
1|kingdom|The lamp and the bushel|Sea of Galilee|5:14-16|4:21-22|8:16-17||A lamp is lit to shine. Do not let the care for daily bread cover it.|Mat 5:15.1
1|kingdom|New cloth and new wine|Capernaum|9:16-17|2:21-22|5:36-39||New life does not fit in old religion. New wine needs a fresh wineskin.|Mat 9:17.1; Mat 9:17.3
1|heart|Two debtors||||7:41-43||One owed ten times more, but neither could pay. Whoever is forgiven much loves much.|Luk 7:41.1
1|heart|The sower|Sea of Galilee|13:3-9|4:3-9|8:5-8||One seed, four kinds of ground. The Lord sows Himself as life, and the heart decides how it grows.|Mat 13:3.2
1|kingdom|Wheat and tares|Sea of Galilee|13:24-30||||False ones look the same as true ones until the fruit comes. Both grow until the harvest.|Mat 13:25.1; Mat 13:25.2
1|kingdom|The seed that grows by itself|Sea of Galilee||4:26-29|||He sleeps and rises, and the seed sprouts, he does not know how. The kingdom is a matter of life.|Mrk 4:26.1; Mrk 4:26.3
1|kingdom|The mustard seed|Sea of Galilee|13:31-32|4:30-32|13:18-19||It should have stayed a herb that feeds people. It became a great tree with birds in its branches.|Mat 13:31.1; Mat 13:32.1
1|kingdom|The leaven|Sea of Galilee|13:33||13:20-21||Leaven in the Bible is a picture of evil things, hidden here in the fine flour that should have been pure.|Mat 13:33.1; Mat 13:33.2
1|kingdom|The hidden treasure|Capernaum|13:44||||Christ found it, and for joy He went and sold all that He had to buy the field.|Mat 13:44.1; Mat 13:44.3
1|kingdom|The pearl of great value|Capernaum|13:45-46||||The merchant is Christ. He gave everything for one pearl: the church.|Mat 13:45.1; Mat 13:46.1
1|ready|The net|Capernaum|13:47-50||||At the end of the age the nations are gathered and sorted.|Mat 13:47.1
1|heart|Treasures new and old|Capernaum|13:52||||One who learns the kingdom has a store of riches to bring out for others.|Mat 13:52.1
1|heart|The slave who would not forgive|Capernaum|18:23-35||||Forgiven a debt he could never pay, he choked a man over a small one.|Mat 18:23.2
2|lost|The good Samaritan||||10:30-37||Robbed, stripped and half dead, and the one who came near was the one they despised. He is a picture of the Savior.|Luk 10:30.1; Luk 10:33.1
2|heart|The friend at midnight||||11:5-8||Keep asking. The door will open.|
2|heart|The rich fool||||12:16-21||Bigger barns for many years, and that very night his soul was required of him.|
2|ready|Slaves waiting for their master||||12:35-40||Loins girded and lamps burning. If they are watching, He Himself will serve them.|
2|israel|The fig tree without fruit||||13:6-9||Three years looking for figs. "Leave it this year too."|Luk 13:6.2
2|heart|The lowest place||||14:7-11||Sit at the end of the table and let the host move you up.|
2|lost|The great dinner||||14:16-24||Everything was ready and they all had reasons not to come. So He filled His house with the poor and the lame.|Luk 14:16.1
2|heart|The tower and the king||||14:28-33||Sit down first and count the cost.|Luk 14:28.1
2|lost|The lost sheep||18:12-14||15:3-7||The Shepherd leaves the ninety-nine and does not stop until He finds it.|Luk 15:4.1
2|lost|The lost coin||||15:8-10||She lights a lamp, sweeps, and searches carefully: the Spirit working inside us.|Luk 15:8.2; Luk 15:8.4
2|lost|The lost son||||15:11-32||While he was still a long way off, his father saw him and ran.|Luk 15:22.5; Luk 15:22.6
2|heart|The unrighteous steward||||16:1-9||Money is passing. Use it now for what will last.|Luk 16:1.2; Luk 16:9.1
2|heart|The slave at the table||||17:7-10||After doing everything: "We are unprofitable slaves."|
2|ready|The widow who kept coming||||18:1-8||Pray and do not lose heart. Will not God avenge His chosen ones who cry to Him?|Luk 18:3.1; Luk 18:3.3
2|heart|Two men praying||||18:9-14||One listed his good deeds. The other asked for mercy, and he went home justified.|Luk 18:13.1
2|lost|The good Shepherd|Jerusalem||||10:1-18|He calls His own sheep by name and lays down His life for them. John calls it a figure of speech.|Jhn 10:1.2
2|kingdom|Workers in the vineyard||20:1-16||||Those hired last were paid the same as those hired first. The householder is generous.|Mat 20:1.1; Mat 20:1.2
2|ready|Ten minas|Jericho|||19:11-27||Each slave was given the same. "Do business until I come."|Luk 19:13.1
3|israel|Two sons|Jerusalem|21:28-32||||One said no and went. One said yes and did not go.|
3|israel|The evil vinedressers|Jerusalem|21:33-46|12:1-12|20:9-19||They beat the servants, and at last they killed the Son.|Mat 21:33.1
3|kingdom|The wedding feast|Jerusalem|22:1-14||||A king gave a feast for his son. Good and bad were called in, but one had no wedding garment.|Mat 22:2.1; Mat 22:11.1
3|israel|The fig tree with new leaves|Jerusalem|24:32-35|13:28-31|21:29-33||When its branch turns tender, summer is near.|Mat 24:32.2; Mat 24:32.5
3|ready|The doorkeeper|Jerusalem||13:33-37|||He may come in the evening, at midnight, at cockcrowing or in the morning. Watch.|
3|ready|The faithful and prudent slave|Jerusalem|24:45-51||12:42-48||Happy is the one found giving out food when his Master comes.|Mat 24:45.1; Mat 24:45.3
3|ready|The ten virgins|Jerusalem|25:1-13||||All ten had lamps and all ten slept. Five had oil in their vessels, and they were ready.|Mat 25:1.3; Mat 25:3.1
3|ready|The talents|Jerusalem|25:14-30||||Five, two and one, to each by his ability. The one was buried.|Mat 25:14.3; Mat 25:15.1
3|kingdom|The vine and the branches|Jerusalem||||15:1-8|He is the vine and we are the branches. Abide in Him and there will be much fruit.|Jhn 15:1.1; Jhn 15:1.2
`);
const make = (list, kinds, par) => list.map(([p, k, t, pl, a, b, c, d, line, notes], i) => ({ i, par, p: +p, k: kinds.find((q) => q[0] === k), t, pl: PLACES[pl] ? pl : '', line, notes: notes ? notes.split(';').map((x) => x.trim()) : [], g: [a, b, c, d].map((r, j) => (r ? parseRefs(`${GOSPELS[j][0]} ${r.split(',')[0].trim()}`)[0] : null)), miss: pl && !PLACES[pl] ? pl : '' }));
export const SIGNS = make(MIRACLES, MKINDS, false), TOLD = make(PARABLES, PKINDS, true);

export function signsView(host, ctx) {
  host.innerHTML = '<div class="re-bar"></div><div class="mpl-map"><canvas></canvas><div class="mpl-pins"></div></div><div class="sy-chipbar mpl-chips"></div><div class="mpl-list panel-body"></div>';
  const pins = $('.mpl-pins', host), chips = $('.mpl-chips', host), box = $('.mpl-list', host); let key = '', kind = null, at = null, map = null, els = new Map();
  const view = seg([['m', 'Miracles'], ['p', 'Parables']], localStorage.getItem('storySigns') === 'p' ? 'p' : 'm', (v) => { localStorage.setItem('storySigns', v); kind = at = null; build(); home(); }, 'View'); $('.re-bar', host).append(view.el);
  const all = () => (view.value === 'm' ? SIGNS : TOLD), kinds = () => (view.value === 'm' ? MKINDS : PKINDS), seen = () => all().filter((x) => !kind || x.k === kind);
  // places close together share one circle until you zoom in
  function place() {
    if (!map) return; const cnt = new Map(); for (const x of seen()) if (x.pl) cnt.set(x.pl, (cnt.get(x.pl) || 0) + 1); const cl = [];
    for (const [n, c] of [...cnt].sort((a, b) => b[1] - a[1])) { const p = PLACES[n], [x, y] = map.toScreen(p.x, p.y), near = cl.find((q) => Math.hypot(q.x - x, q.y - y) < 40); if (near) { near.n.push(n); near.c += c; } else cl.push({ x, y, n: [n], c }); }
    const used = new Set(), W = map.v.w, taken = cl.map((q) => { const r = 17 + Math.sqrt(q.c) * 2.6; return [q.x - r, q.y - r, q.x + r, q.y + r, q]; });
    for (const q of cl) { const id = q.n.join('|'); used.add(id); let e = els.get(id); if (!e) { e = h('button', 'mpl-pin', `<i></i><b>${esc(q.n[0])}${q.n.length > 1 ? `<small> and nearby</small>` : ''}</b>`); e.onclick = () => tap(q.n); pins.append(e); els.set(id, e); } e.firstChild.textContent = q.c; e.style.transform = `translate(${q.x}px,${q.y}px)`; e.style.setProperty('--r', `${15 + Math.sqrt(q.c) * 2.6}px`); const r = 22 + Math.sqrt(q.c) * 2.6, w = (e._w ||= e.lastChild.offsetWidth), free = (a) => a[0] > 2 && a[2] < W - 2 && !taken.some((b) => b[4] !== q && a[0] < b[2] && a[2] > b[0] && a[1] < b[3] && a[3] > b[1]), R = [q.x + r, q.y - 8, q.x + r + w, q.y + 8], L = [q.x - r - w, q.y - 8, q.x - r, q.y + 8], fr = free(R), fl = !fr && free(L); if (fr || fl) taken.push(fr ? R : L); e.classList.toggle('flip', fl); e.classList.toggle('mute', !fr && !fl); e.classList.toggle('on', !!at && q.n.some((n) => at.includes(n))); e.classList.toggle('dim', !!at && !q.n.some((n) => at.includes(n))); }
    for (const [id, e] of els) if (!used.has(id)) { e.remove(); els.delete(id); }
  }
  class SignMap extends StoryMap { draw(dt) { super.draw(dt); place(); } }
  const boxOf = (names) => { const p = names.map((n) => PLACES[n]), x = p.map((q) => q.x), y = p.map((q) => q.y); return [Math.min(...x) - 0.6, Math.min(...y) - 0.6, Math.max(...x) + 0.6, Math.max(...y) + 0.6]; };
  const home = (ms = 700) => { const n = [...new Set(all().filter((x) => x.pl).map((x) => x.pl))]; map.flyTo(map.boxCam(boxOf(n), 24), ms); };
  function tap(names) { const same = at && at.join() === names.join(); at = same ? null : names; if (same) home(); else if (names.length > 1) map.flyTo(map.boxCam(boxOf(names), 34), 800); list(); place(); }
  function build() {
    key = P.bg + P.ink; if (!map) { map = new SignMap($('canvas', host), { pad: { t: 34, r: 60, b: 26, l: 60 }, onTap: () => { if (at) { at = null; list(); place(); home(); } } }); map.home = () => home(0); map.set({ names: new Set() }); }
    els.forEach((e) => e.remove()); els.clear();
    chips.replaceChildren(...kinds().map((k) => { const b = h('button', '', `<i style="background:${hue(k[2])}"></i>${esc(k[1])}`); b.onclick = () => { kind = kind === k ? null : k; if (at && !seen().some((x) => at.includes(x.pl))) at = null; list(); map.dirty = true; poke(); }; b._k = k; return b; })); list(); map.dirty = true; poke();
  }
  function list() {
    chips.querySelectorAll('button').forEach((b) => { b.classList.toggle('on', b._k === kind); b.setAttribute('aria-pressed', b._k === kind); }); box.scrollTop = 0; box.replaceChildren();
    if (at) { const b = h('button', 'mpl-at', `<span>${esc(at.length > 3 ? `${at[0]} and ${at.length - 1} places nearby` : at.join(', '))}</span><em>Show all</em>`); b.onclick = () => tap(at); box.append(b); }
    let part = -1; for (const x of seen()) { if (at && !at.includes(x.pl)) continue; if (x.p !== part) { part = x.p; box.append(h('h3', '', PARTS[part])); } const b = h('button', 'mpl-row', `<i></i><span><b>${esc(x.t)}</b><small>${esc(x.pl || 'Place not named')}</small></span><em aria-hidden="true">${x.g.map((g, i) => `<u class="${g ? 'on' : ''}" style="--g:${hue(GOSPELS[i][2])}">${g ? ['Mt', 'Mk', 'Lk', 'Jn'][i] : ''}</u>`).join('')}</em>`); b.style.setProperty('--c', hue(x.k[2])); b.setAttribute('aria-label', `${x.t}, told in ${x.g.map((g, i) => (g ? GOSPELS[i][1] : '')).filter(Boolean).join(', ')}`); b.onclick = () => ctx.sheets.sign(x); box.append(b); }
    if (!at) box.append(h('p', 're-end', view.value === 'm' ? 'In order as far as it can be known. The Gospels also tell of many more He healed whom they do not name.' : 'Meanings follow the footnotes. Where no place is named, the map leaves it out.'));
  }
  return { show(opt) { if (opt?.kind) view.set(opt.kind); if (!key || opt?.kind) { kind = at = null; build(); } map.v.size(); requestAnimationFrame(() => view.set(view.value)); map.dirty = true; poke(); }, hide() {}, theme() { if (key) { const s = box.scrollTop; build(); box.scrollTop = s; } }, destroy() { map?.destroy(); } };
}

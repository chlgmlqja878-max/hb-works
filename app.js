(() => {
  const { WORKS, CATEGORIES } = window;
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const PATHS = {
    grid: '<rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/>',
    monitor: '<rect x="3" y="4" width="18" height="12" rx="2.5"/><path d="M8 20h8M12 16v4"/>',
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>',
    pen: '<path d="M4 20l1-4L16 5l3 3L8 19z"/>', play: '<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M10.5 9.5v5l4-2.5z"/>',
    loop: '<path d="M4 12a8 8 0 0 1 14-5l2 2M20 4v5h-5M20 12a8 8 0 0 1-14 5l-2-2M4 20v-5h5"/>',
    right: '<path d="M9 5l7 7-7 7"/>', left: '<path d="M15 5l-7 7 7 7"/>', search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>',
    down: '<path d="M12 4v11M7 11l5 5 5-5M5 20h14"/>', link: '<path d="M10 14a4 4 0 0 0 6 0l3-3a4 4 0 0 0-6-6l-1 1M14 10a4 4 0 0 0-6 0l-3 3a4 4 0 0 0 6 6l1-1"/>',
    windows: '<path d="M3 5.5l8-1.1v7.1H3zM12 4.3L21 3v8.5h-9zM3 12.5h8v7.1l-8-1.1zM12 12.5h9V21l-9-1.3z"/>',
    mac: '<path d="M16.4 12.6c0-2 1.6-3 1.7-3.1-1-1.4-2.400-1.600-2.900-1.600-1.200-.1-2.400.7-3 .7s-1.600-.7-2.600-.7c-1.300 0-2.600.8-3.200 2-1.400 2.400-.4 6 1 7.900.6 1 1.400 2 2.500 2 1 0 1.400-.6 2.600-.6s1.500.6 2.600.6 1.700-1 2.400-1.900c.7-1.100 1-2.200 1-2.200s-2.100-.8-2.100-3.100zM14.500 6.700c.5-.7.900-1.600.8-2.500-.8 0-1.700.5-2.300 1.200-.5.6-.9 1.500-.8 2.400.9.100 1.800-.4 2.300-1.100z"/>',
  };
  const icon = (n) => `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true">${PATHS[n]}</svg>`;
  const catName = (id) => (CATEGORIES.find((c) => c.id === id) || { name: "기타" }).name;
  const minutes = (w) => w.stages.reduce((s, x) => s + x[1], 0);
  const tokens = (w) => w.tokens.again + w.tokens.fresh + w.tokens.wrote;
  const hours = (m) => {
    const h = Math.floor(m / 60), r = m % 60;
    return (h ? `${h}<small>시간</small>` : "") + (r || !h ? `${h ? " " : ""}${r}<small>분</small>` : "");
  };
  const many = (n) => {
    const man = Math.round(n / 1e4), eok = Math.floor(man / 1e4), rest = man % 1e4;
    if (!man) return `${n}<small>개</small>`;
    return (eok ? `${eok}<small>억</small> ` : "") + (rest ? `${rest.toLocaleString("ko")}<small>만</small>` : "");
  };
  const day = (s) => { const [, m, d] = s.split("-").map(Number); return `${m}월 ${d}일`; };
  const newest = () => [...WORKS].sort((a, b) => b.updated.localeCompare(a.updated))[0];
  const agent = navigator.userAgent;
  const phone = /Android|iPhone|iPad/i.test(agent) || (/Mac/i.test(agent) && navigator.maxTouchPoints > 1);
  const mine = phone ? "" : /Mac/i.test(agent) ? "mac" : /Win/i.test(agent) ? "windows" : "";
  const OS = { windows: "Windows", mac: "Mac" };
  let find = "", timer;

  function toast(text) {
    $("toast").textContent = text;
    $("toast").classList.add("on");
    clearTimeout(timer);
    timer = setTimeout(() => $("toast").classList.remove("on"), 3500);
  }

  function route() {
    const [, kind, id] = location.hash.split("/");
    if (kind === "work") return { work: WORKS.find((w) => w.id === id), missing: true };
    return { cat: kind === "category" ? id : "" };
  }

  function side(cat) {
    const row = (href, ic, name, n, on) => `<a href="${href}"${on ? ' aria-current="page"' : ""}>${icon(ic)}<span>${esc(name)}</span><span class="num">${n}</span></a>`;
    $("nav").innerHTML = row("#/", "grid", "전체", WORKS.length, cat === "") + "<h2>카테고리</h2>" +
      CATEGORIES.map((c) => row(`#/category/${c.id}`, c.icon, c.name, WORKS.filter((w) => w.category === c.id).length, cat === c.id)).join("");
    const w = newest();
    $("latest").hidden = !w;
    if (!w) return;
    $("latest").href = `#/work/${w.id}`;
    $("latest").innerHTML = `<small>최근에 올린 작업물</small><b>${esc(w.name)} ${esc(w.version)}</b><span class="go">보러 가기${icon("right")}</span>`;
  }

  const getButton = (w, os, cls, label) => {
    const d = w.downloads[os];
    return d.file ? `<button class="pill ${cls}" data-get="${os}" data-work="${w.id}">${icon("down")}${label}</button>` : `<span class="pill ${cls}" aria-disabled="true">준비 중</span>`;
  };
  const shot = (w) => `<figure class="shot"><img src="${esc(w.image)}" alt="${esc(w.imageNote)}" width="1680" height="1120"><figcaption>${esc(w.imageNote)}</figcaption></figure>`;
  const title = (w, tag) => `<div class="title"><img src="${esc(w.icon)}" alt="" width="60" height="60"><div><span class="chip">${esc(catName(w.category))}</span><${tag}>${esc(w.name)}</${tag}></div></div>`;

  function cards(cat) {
    const q = find.trim().toLowerCase();
    const list = WORKS.filter((w) => (!cat || w.category === cat) && (!q || `${w.name} ${w.summary} ${w.about}`.toLowerCase().includes(q)));
    if (!list.length) return `<section class="card empty"><h2>${q ? "찾는 작업물이 없어요" : "아직 올린 작업물이 없어요"}</h2><p>${q ? "다른 말로 찾아보세요." : "새 작업물이 생기면 여기에 올릴게요."}</p><a class="pill dark" href="#/" data-clear>전체 보기</a></section>`;
    return `<section class="works${list.length === 1 ? " one" : ""}" aria-label="작업물 목록">` + list.map((w) => `<article class="card work"><div class="body">${title(w, "h2")}<p>${esc(w.summary)}</p>
      <dl class="facts"><div><dt>걸린 시간</dt><dd>${hours(minutes(w))}</dd></div><div><dt>쓴 토큰</dt><dd>${many(tokens(w))}</dd></div><div><dt>버전</dt><dd>${esc(w.version)}</dd></div></dl>
      <div class="acts"><a class="pill dark" href="#/work/${w.id}">${icon("down")}내려받기</a></div></div>${shot(w)}</article>`).join("") + "</section>";
  }

  function home(cat) {
    const sum = (f) => WORKS.reduce((s, w) => s + f(w), 0), w = newest();
    document.title = cat ? `${catName(cat)} | HB 작업물` : "HB 작업물";
    $("main").innerHTML = `<header class="top"><h1>${cat ? esc(catName(cat)) : "직접 만든 작업물이에요"}</h1>
      <label class="search">${icon("search")}<input id="find" type="search" placeholder="작업물 찾기" aria-label="작업물 찾기" value="${esc(find)}"></label></header>
      ${cat ? "" : `<section class="tiles" aria-label="모두 합쳐서"><div class="tile"><p>올린 작업물</p><strong>${WORKS.length}<small>개</small></strong></div>
      <div class="tile"><p>걸린 시간</p><strong>${hours(sum(minutes))}</strong></div><div class="tile"><p>쓴 토큰</p><strong>${many(sum(tokens))}</strong></div>
      <div class="tile mark"><p>최근 업데이트</p><strong>${w ? day(w.updated) : "없음"}</strong></div></section>`}<div id="list">${cards(cat)}</div>`;
    $("find").addEventListener("input", (e) => { find = e.target.value; $("list").innerHTML = cards(cat); });
  }

  function how(w, os) {
    document.querySelectorAll("[data-steps]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.steps === os));
    $("how").innerHTML = w.steps[os].map(([a, b], i) => `<li class="with"><span class="chip mark num">${i + 1}</span><div><b>${esc(a)}</b><small>${esc(b)}</small></div></li>`).join("");
  }

  function work(w) {
    document.title = `${w.name} | HB 작업물`;
    const top = Math.max(...w.stages.map((s) => s[1])), all = tokens(w), ready = mine && w.downloads[mine].file;
    const share = (n) => { const p = (n / all) * 100; return `${p < 1 ? p.toFixed(1) : Math.round(p)}%`; };
    const first = phone ? `<button class="pill dark main-get" data-copy>${icon("link")}링크 복사해서 PC에서 열기</button>`
      : ready ? getButton(w, mine, "dark main-get", `${OS[mine]}용 내려받기`) : "";
    const osCard = (os) => { const d = w.downloads[os];
      return `<div class="os"><b>${icon(os)}${OS[os]}</b><small>${esc(d.need)}</small><small>${d.file ? `버전 ${esc(w.version)}, ${esc(d.size)}` : esc(d.wait)}</small>${getButton(w, os, "", "받기")}</div>`; };
    const kinds = [["다시 읽은 글", "again", "앞의 대화를 되짚으며 읽은 양이에요"], ["새로 읽은 글", "fresh", "부탁, 코드, 화면을 처음 읽은 양이에요"], ["쓴 글", "wrote", "코드와 답을 쓴 양이에요"]];
    $("main").innerHTML = `<header class="top"><a class="pill" href="#/">${icon("left")}목록</a><h1></h1><button class="pill dark" data-copy>${icon("link")}링크 복사</button></header>
      <section class="card hero"><div class="body">${title(w, "h1")}<p>${esc(w.about)}</p>${first}<div class="oses">${osCard("windows")}${osCard("mac")}</div></div>${shot(w)}</section>
      <section class="card"><div class="head"><div><h2>만드는 데 ${Math.floor(minutes(w) / 60)}시간 ${minutes(w) % 60}분 걸렸어요</h2><p>${day(w.started)}부터 ${day(w.updated)}까지, AI가 작업한 시간만 더했어요</p></div></div>
      <ol class="stages">${w.stages.map(([n, m]) => `<li class="stage${m === top ? " top1" : ""}"><span class="chip">${esc(n)}</span><div class="bar"><i style="height:${Math.max(6, (m / top) * 100)}%"></i></div><strong class="num">${Math.floor(m / 60)}<small>시간</small> ${m % 60}<small>분</small></strong></li>`).join("")}</ol></section>
      <div class="three"><section class="card"><h2>쓴 토큰</h2><p class="big">${many(all)}</p><ul class="rows">${kinds.map(([n, k, t]) => `<li><div class="pair"><span>${n}</span><span class="num">${many(w.tokens[k])} <span class="dim">${share(w.tokens[k])}</span></span></div><small>${t}</small></li>`).join("")}</ul><small class="dim">토큰은 AI가 글을 읽고 쓰는 단위예요.</small></section>
      <section class="card steps" id="steps"><div class="head"><h2>내려받은 다음</h2><div class="pick" role="group" aria-label="컴퓨터 고르기">${Object.keys(OS).map((os) => `<button data-steps="${os}">${OS[os]}</button>`).join("")}</div></div><ol class="rows" id="how"></ol></section>
      <section class="card"><div class="head"><h2>새로워진 점</h2></div><ul class="rows">${w.news.map(([v, t]) => `<li class="with"><span class="chip num">${esc(v)}</span><span>${esc(t)}</span></li>`).join("")}</ul>${w.code ? `<a class="pill soft more" href="${esc(w.code)}" target="_blank" rel="noopener">${icon("link")}프로그램 코드 보기</a>` : ""}</section></div>`;
    how(w, mine || "windows");
    $("main").querySelector(".top h1").remove();
    $("main").querySelector(".top [data-copy]").style.marginLeft = "auto";
  }

  function draw() {
    const r = route();
    side(r.missing ? null : r.cat);
    r.work ? work(r.work) : home(CATEGORIES.some((c) => c.id === r.cat) ? r.cat : "");
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(location.href);
      toast("링크를 복사했어요");
    } catch {
      prompt("이 주소를 복사해 주세요", location.href);
    }
  }

  document.addEventListener("click", (e) => {
    const get = e.target.closest("[data-get]");
    if (e.target.closest("[data-copy]")) copy();
    if (e.target.closest("[data-clear]")) { find = ""; if (!route().cat) { e.preventDefault(); draw(); } }
    const steps = e.target.closest("[data-steps]");
    if (steps) how(route().work, steps.dataset.steps);
    if (!get) return;
    const d = WORKS.find((w) => w.id === get.dataset.work).downloads[get.dataset.get];
    if (!d.file.startsWith("https://")) return toast("미리 보기예요. 인터넷에 올리면 여기서 내려받아요");
    location.href = d.file;
    toast(`내려받기를 시작했어요 (${d.size})`);
    how(route().work, get.dataset.get);
    $("steps").classList.add("on");
    $("steps").scrollIntoView({ block: "center", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  });
  addEventListener("hashchange", () => { find = ""; draw(); scrollTo(0, 0); $("main").focus({ preventScroll: true }); });
  draw();
})();

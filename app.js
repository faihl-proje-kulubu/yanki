(function () {
  'use strict';
  var CFG = window.YANKI_CONFIG || {};
  var API = (CFG.SCRIPT_URL || '').trim();
  var DEMO = !API;
  var KATEGORILER = ['Okuldan Haberler', 'Röportaj', 'Kulüp Köşesi', 'Kitap Karınca', 'Bilim ve Doğa', 'English Corner', 'Şiir & Öykü'];

  try { if (localStorage.getItem('yanki_tema') === 'koyu') document.documentElement.dataset.tema = 'koyu'; } catch (e) {}
  var LOGO = '<svg viewBox="30 20 520 260" role="img" aria-label="Yankı – Fethiye Anadolu İmam Hatip Ortaokul Öğrenci Gazetesi">' +
    '<text x="40" y="170" font-family="\'Playfair Display\',Georgia,serif" font-weight="900" font-size="132" style="fill:var(--logo-navy)">Yankı</text>' +
    '<g fill="none" stroke-linecap="round" transform="translate(408 122)"><path d="M0,-34 A34,34 0 0 1 0,34" stroke="#C9993A" stroke-width="9"/>' +
    '<path d="M22,-62 A62,62 0 0 1 22,62" stroke="#C9993A" stroke-width="8" opacity="0.7"/><path d="M46,-90 A90,90 0 0 1 46,90" stroke="#C9993A" stroke-width="7" opacity="0.4"/></g>' +
    '<rect x="44" y="196" width="92" height="4" style="fill:var(--logo-burg)"/>' +
    '<text x="44" y="236" font-family="Montserrat,sans-serif" font-weight="700" font-size="17" letter-spacing="3" style="fill:var(--logo-navy)">FETHİYE ANADOLU İMAM HATİP</text>' +
    '<text x="44" y="264" font-family="Montserrat,sans-serif" font-weight="700" font-size="17" letter-spacing="3" style="fill:var(--logo-burg)">ORTAOKUL ÖĞRENCİ GAZETESİ</text></svg>';
  var PH = '<svg viewBox="0 0 64 64" aria-hidden="true"><text x="22" y="44" text-anchor="middle" font-family="Georgia,serif" font-weight="900" font-size="34" fill="#0E2A5C">Y</text><g fill="none" stroke="#C9993A" stroke-width="3.5" stroke-linecap="round"><path d="M38 22a10 10 0 0 1 0 18"/><path d="M45 15a20 20 0 0 1 0 32" opacity=".6"/></g></svg>';

  /* ---------- yardımcılar ---------- */
  function $(s, r) { return (r || document).querySelector(s); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function paras(t) { return String(t || '').split(/\n\s*\n/).map(function (p) { return '<p>' + esc(p).replace(/\n/g, '<br>') + '</p>'; }).join(''); }
  function ozet(t, n) { t = String(t || '').replace(/\s+/g, ' ').trim(); return t.length > n ? t.slice(0, n).replace(/\s\S*$/, '') + '…' : t; }
  function tarih(s) {
    if (!s) return ''; var p = String(s).split('-'); if (p.length < 3) return s;
    var ay = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
    return Number(p[2]) + ' ' + ay[Number(p[1]) - 1] + ' ' + p[0];
  }
  function okumaSuresi(t) { return Math.max(1, Math.round(String(t || '').split(/\s+/).length / 180)) + ' dk okuma'; }
  function foto(y, cls) {
    return y.foto ? '<img class="ph ' + (cls || '') + '" src="' + esc(y.foto) + '" alt="" loading="lazy" referrerpolicy="no-referrer">' : '<div class="ph ' + (cls || '') + '">' + PH + '</div>';
  }
  function msg(el, tur, metin) { el.innerHTML = metin ? '<div class="msg ' + tur + '" role="status">' + esc(metin) + '</div>' : ''; }

  function get(params) {
    if (DEMO) return Promise.resolve(demoGet(params));
    var q = Object.keys(params).map(function (k) { return encodeURIComponent(k) + '=' + encodeURIComponent(params[k]); }).join('&');
    return fetch(API + '?' + q).then(function (r) { return r.json(); });
  }
  var onbellek = {};
  function getC(params) { var k = JSON.stringify(params); if (!onbellek[k]) onbellek[k] = get(params).catch(function (e) { delete onbellek[k]; throw e; }); return onbellek[k]; }

  /* ---------- etiketler, tarih, hazır içerik ---------- */
  var TAG = { 'Okuldan Haberler': 't1', 'Röportaj': 't2', 'Kulüp Köşesi': 't3', 'Kitap Karınca': 't4', 'Bilim ve Doğa': 't5', 'English Corner': 't6', 'Şiir & Öykü': 't7' };
  function etiket(k, ek) { return '<span class="tag ' + (TAG[k] || 't1') + '">' + esc(k) + (ek ? ' · ' + esc(ek) : '') + '</span>'; }
  var AYLAR = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
  var GUNLER = ['Pazar', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi'];
  function gunNo(d) { return Math.floor((new Date(d.getFullYear(), d.getMonth(), d.getDate()) - new Date(d.getFullYear(), 0, 0)) / 86400000); }
  var ATASOZLERI = ['Damlaya damlaya göl olur.', 'Sabreden derviş muradına ermiş.', 'Bir elin nesi var, iki elin sesi var.', 'Ağaç yaşken eğilir.', 'Ak akçe kara gün içindir.',
    'Ayağını yorganına göre uzat.', 'Ne ekersen onu biçersin.', 'Bin bilsen de bir bilene danış.', 'Çok yaşayan bilmez, çok gezen bilir.', 'Acele işe şeytan karışır.',
    'Sakla samanı, gelir zamanı.', 'Bir musibet bin nasihatten yeğdir.', 'Tatlı dil yılanı deliğinden çıkarır.', 'Meyve veren ağaç taşlanır.', 'Gülü seven dikenine katlanır.',
    'Üzüm üzüme baka baka kararır.', 'Rüzgâr eken fırtına biçer.', 'Ateş düştüğü yeri yakar.', 'Öfke ile kalkan zararla oturur.', 'Dost acı söyler.',
    'Her şerde bir hayır vardır.', 'İyilik yap denize at, balık bilmezse Halik bilir.', 'Emek olmadan yemek olmaz.', 'Komşu komşunun külüne muhtaçtır.', 'Hamama giren terler.',
    'Güvenme varlığa, düşersin darlığa.', 'Bugünün işini yarına bırakma.', 'Sabır acıdır, meyvesi tatlıdır.', 'Ev alma, komşu al.', 'Aç tavuk kendini arpa ambarında sanır.'];
  var KELIMELER = [['borrow', 'ödünç almak', 'Can I borrow your pencil?'], ['library', 'kütüphane', 'I read books in the library.'], ['curious', 'meraklı', 'The curious cat looked into the box.'],
    ['helpful', 'yardımsever', 'My teacher is very helpful.'], ['delicious', 'lezzetli', 'This soup is delicious.'], ['journey', 'yolculuk', 'We had a long journey.'],
    ['neighbour', 'komşu', 'My neighbour has a dog.'], ['careful', 'dikkatli', 'Be careful with the scissors.'], ['kind', 'nazik, kibar', 'She is kind to everyone.'],
    ['brave', 'cesur', 'The brave boy helped his friend.'], ['healthy', 'sağlıklı', 'Fruit is healthy food.'], ['weather', 'hava durumu', 'The weather is cold in December.'],
    ['habit', 'alışkanlık', 'Reading is a good habit.'], ['invite', 'davet etmek', 'I invite you to my party.'], ['improve', 'geliştirmek', 'I want to improve my English.'],
    ['notice', 'fark etmek', 'Did you notice the new poster?'], ['honest', 'dürüst', 'An honest person tells the truth.'], ['share', 'paylaşmak', 'We share our books.'],
    ['proud', 'gurur duyan', 'I am proud of my team.'], ['enough', 'yeterli', 'Do we have enough chairs?'], ['repeat', 'tekrar etmek', 'Please repeat the question.'],
    ['explain', 'açıklamak', 'Can you explain this word?'], ['interview', 'röportaj', 'We did an interview with the teacher.'], ['newspaper', 'gazete', 'Our newspaper is called Yankı.'],
    ['reporter', 'muhabir', 'The reporter asks questions.'], ['headline', 'manşet', 'The headline is very interesting.'], ['article', 'yazı, makale', 'I wrote an article about our school.'],
    ['photograph', 'fotoğraf', 'She took a photograph of the class.'], ['imagine', 'hayal etmek', 'Imagine a school on the moon!'], ['beautiful', 'güzel', 'The sea is beautiful today.']];
  function seslendir(metin, dil, bitince) {
    if (!('speechSynthesis' in window)) return false;
    var u = new SpeechSynthesisUtterance(metin); u.lang = dil; u.rate = 0.9; if (bitince) { u.onend = bitince; u.onerror = bitince; }
    window.speechSynthesis.speak(u); return true;
  }
  function post(data) {
    if (DEMO) return Promise.resolve({ ok: false, hata: 'Site deneme modunda: henüz okulun Google tablosuna bağlanmadı.' });
    return fetch(API, { method: 'POST', body: JSON.stringify(data) }).then(function (r) { return r.json(); });
  }

  /* ---------- ortak üst ve alt kısım ---------- */
  function cerceve(aktif) {
    var top = document.createElement('div');
    top.className = 'topbar';
    top.innerHTML = '<div class="wrap"><span id="sayiBilgi">Ortaokul Öğrenci Gazetesi</span><span style="display:flex;gap:18px;flex-wrap:wrap">' +
      '<a href="yazilarim.html">Yazılarım</a><a href="editor.html">Editör</a><a href="' + esc(CFG.RESMI_SITE || '#') + '" target="_blank" rel="noopener">Okulun resmi sitesi →</a>' +
      '<button type="button" id="temaBtn" class="tema-btn" aria-label="Karanlık görünümü aç/kapat" aria-pressed="false">🌙 Karanlık</button></span></div>';
    var head = document.createElement('header');
    head.className = 'mast';
    head.innerHTML = '<div class="wrap"><div class="mast-row"><a class="logo" href="index.html">' + LOGO + '</a>' +
      (aktif === 'gonder' ? '' : '<a class="btn" href="gonder.html"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>Haber Gönder</a>') +
      '</div></div>';
    document.body.prepend(head);
    document.body.prepend(top);
    var foot = document.createElement('footer');
    foot.innerHTML = '<div class="wrap"><span>Yankı, Proje ve Araştırma Kulübü tarafından hazırlanır. Tüm yazılar Proje Kulübü editörlerinin ve öğretmenlerimizin onayından geçerek yayınlanır.</span><span>Bu site okulun resmi sitesi değildir.</span></div>';
    document.body.appendChild(foot);
    if (DEMO) {
      var d = document.createElement('div');
      d.className = 'wrap'; d.style.paddingTop = '14px';
      d.innerHTML = '<div class="msg info">Deneme modu: site henüz okulun Google tablosuna bağlanmadı, örnek haberler gösteriliyor.</div>';
      head.after(d);
    }
    var tb = $('#temaBtn');
    function temaYaz() { var k = document.documentElement.dataset.tema === 'koyu'; tb.setAttribute('aria-pressed', k); tb.textContent = k ? '☀️ Aydınlık' : '🌙 Karanlık'; }
    tb.onclick = function () {
      var k = document.documentElement.dataset.tema === 'koyu';
      if (k) delete document.documentElement.dataset.tema; else document.documentElement.dataset.tema = 'koyu';
      try { localStorage.setItem('yanki_tema', k ? 'acik' : 'koyu'); } catch (e) {}
      temaYaz();
    };
    temaYaz();
    getC({ action: 'ayar' }).then(function (a) { if (a && a.ok) $('#sayiBilgi').textContent = 'Sayı ' + a.sayi + ' · ' + a.donem; }).catch(function () {});
    if (aktif === 'ana' || aktif === 'haber') kayanYazi();
  }

  /* ---------- kayan yazı (alt şerit) ---------- */
  function kayanYazi() {
    try { if (sessionStorage.getItem('yanki_kayan') === 'kapali') return; } catch (e) {}
    Promise.all([getC({ action: 'ayar' }).catch(function () { return {}; }), getC({ action: 'list' }).catch(function () { return {}; })]).then(function (r) {
      var a = r[0] || {}, l = r[1] || {}, ogeler = [];
      (a.duyurular || []).forEach(function (d) { ogeler.push({ tur: 'DUYURU', metin: d.metin, link: d.link }); });
      (l.yazilar || []).filter(function (y) { return Number(y.sayi) === Number(l.sayi); }).slice(0, 5).forEach(function (y) {
        ogeler.push({ tur: 'YENİ', metin: y.baslik, link: 'haber.html?id=' + encodeURIComponent(y.id) });
      });
      if (!ogeler.length) return;
      var bar = document.createElement('div');
      bar.className = 'ticker'; bar.setAttribute('role', 'region'); bar.setAttribute('aria-label', 'Son haberler ve duyurular');
      var parca = ogeler.map(function (o) {
        var ic = '<b class="tk-tur ' + (o.tur === 'YENİ' ? 'yeni' : '') + '">' + o.tur + '</b>' + esc(o.metin);
        return o.link ? '<a href="' + esc(o.link) + '">' + ic + '</a>' : '<span>' + ic + '</span>';
      }).join('');
      bar.innerHTML = '<span class="tk-label">SON HABERLER</span><div class="tk-view"><div class="tk-track"><div class="tk-set">' + parca + '</div><div class="tk-set" aria-hidden="true">' + parca.replace(/<a /g, '<a tabindex="-1" ') + '</div></div></div>' +
        '<button type="button" class="tk-btn" id="tkDur" aria-label="Kayan yazıyı durdur" title="Durdur">⏸</button><button type="button" class="tk-btn" id="tkKapat" aria-label="Kayan yazıyı kapat" title="Kapat">✕</button>';
      document.body.appendChild(bar); document.body.classList.add('has-ticker');
      var track = $('.tk-track', bar), dur = $('#tkDur', bar);
      function hiz() { track.style.setProperty('--d', Math.max(18, Math.round(track.scrollWidth / 2 / 60)) + 's'); }
      hiz(); if (document.fonts && document.fonts.ready) document.fonts.ready.then(hiz);
      dur.onclick = function () { var p = bar.classList.toggle('durdu'); dur.textContent = p ? '▶' : '⏸'; dur.setAttribute('aria-label', p ? 'Kayan yazıyı başlat' : 'Kayan yazıyı durdur'); };
      $('#tkKapat', bar).onclick = function () { bar.remove(); document.body.classList.remove('has-ticker'); try { sessionStorage.setItem('yanki_kayan', 'kapali'); } catch (e) {} };
    });
  }

  /* ---------- ANA SAYFA ---------- */
  var REDUCED = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function bugunSeridi(a) {
    a = a || {};
    var simdi = new Date(), bugun = new Date(simdi.getFullYear(), simdi.getMonth(), simdi.getDate());
    var olaylar = (a.takvim || []).map(function (t) {
      var p = t.tarih.split('-'); return { ad: t.ad, g: Math.round((new Date(+p[0], +p[1] - 1, +p[2]) - bugun) / 86400000) };
    }).filter(function (o) { return o.g >= 0; }).sort(function (x, y) { return x.g - y.g; }).slice(0, 2);
    var sayac = olaylar.map(function (o) {
      return '<li>' + esc(o.ad) + ' · <b>' + (o.g === 0 ? 'bugün!' : o.g === 1 ? 'yarın' : o.g + ' gün kaldı') + '</b></li>';
    }).join('');
    var soz = a.soz || ATASOZLERI[gunNo(simdi) % ATASOZLERI.length];
    var kel = a.kelime ? [a.kelime.en, a.kelime.tr, a.kelime.ornek] : KELIMELER[gunNo(simdi) % KELIMELER.length];
    return '<section class="today" aria-label="Bugün">' +
      '<div class="tcard"><span class="tlabel">Bugün</span><strong class="tdate">' + simdi.getDate() + ' ' + AYLAR[simdi.getMonth()] + ' ' + simdi.getFullYear() + '</strong><span class="tsub">' + GUNLER[simdi.getDay()] + '</span>' + (sayac ? '<ul class="tlist">' + sayac + '</ul>' : '') + '</div>' +
      '<div class="tcard"><span class="tlabel">' + (a.soz ? 'Günün sözü' : 'Günün atasözü') + '</span><p class="tsoz">“' + esc(soz) + '”</p></div>' +
      '<div class="tcard kelime" data-en="' + esc(kel[0]) + '" data-ornek="' + esc(kel[2] || '') + '"><span class="tlabel">Günün kelimesi · English</span><div class="kel-row"><strong class="kel">' + esc(kel[0]) + '</strong>' +
      ('speechSynthesis' in window ? '<button type="button" class="kel-ses" aria-label="Söylenişini dinle">🔊</button>' : '') + '</div>' +
      '<button type="button" class="kel-ac" aria-expanded="false">Anlamı ne?</button><div class="kel-cvp" hidden><b>' + esc(kel[1]) + '</b>' + (kel[2] ? '<em>' + esc(kel[2]) + '</em>' : '') + '</div></div></section>';
  }

  function slaytHtml(x, i, n) {
    return '<a class="slide" role="group" aria-roledescription="slayt" aria-label="' + (i + 1) + ' / ' + n + '" href="haber.html?id=' + encodeURIComponent(x.id) + '">' +
      (x.foto ? '<img src="' + esc(x.foto) + '" alt="" loading="' + (i ? 'lazy' : 'eager') + '" referrerpolicy="no-referrer">' : '<div class="slide-bg">' + PH + '</div>') +
      '<div class="cap">' + etiket(x.kategori, i === 0 ? 'Manşet' : '') + '<h2>' + esc(x.baslik) + '</h2><span class="meta">Yazan: ' + esc(x.yazar) + ', ' + esc(x.sube) + ' · ' + tarih(x.tarih) + '</span></div></a>';
  }

  function karuselKur(root) {
    var car = $('.car', root), n = car.children.length, dots = root.querySelectorAll('.dots button'), prev = $('.prev', root), next = $('.next', root), bekle = 0;
    function idx() { return Math.max(0, Math.min(n - 1, Math.round(car.scrollLeft / Math.max(car.clientWidth, 1)))); }
    function guncelle() {
      var i = idx();
      dots.forEach(function (d, k) { d.setAttribute('aria-current', k === i ? 'true' : 'false'); });
      prev.disabled = i <= 0; next.disabled = i >= n - 1;
    }
    function git(i) { i = Math.max(0, Math.min(n - 1, i)); car.scrollTo({ left: i * car.clientWidth, behavior: REDUCED ? 'auto' : 'smooth' }); }
    car.addEventListener('scroll', function () { if (!bekle) bekle = requestAnimationFrame(function () { bekle = 0; guncelle(); }); });
    prev.onclick = function () { git(idx() - 1); }; next.onclick = function () { git(idx() + 1); };
    dots.forEach(function (d, k) { d.onclick = function () { git(k); }; });
    car.addEventListener('keydown', function (e) { if (e.key === 'ArrowRight') { git(idx() + 1); e.preventDefault(); } else if (e.key === 'ArrowLeft') { git(idx() - 1); e.preventDefault(); } });
    window.addEventListener('resize', function () { car.scrollLeft = idx() * car.clientWidth; });
    guncelle();
  }

  function anaSayfa() {
    var kok = $('#icerik'), filtre = 'Tümü', sayiFiltre = null, veri = null, AYAR = {};
    var nav = $('#kategoriler');
    ['Tümü'].concat(KATEGORILER).forEach(function (k) {
      var b = document.createElement('button'); b.type = 'button'; b.textContent = k; b.setAttribute('aria-pressed', k === 'Tümü');
      b.onclick = function () { filtre = k; nav.querySelectorAll('button').forEach(function (x) { x.setAttribute('aria-pressed', x === b); }); ciz(); };
      nav.appendChild(b);
    });
    kok.innerHTML = '<p class="meta">Haberler yükleniyor…</p>';
    Promise.all([getC({ action: 'list' }), getC({ action: 'ayar' }).catch(function () { return {}; })]).then(function (r) {
      var d = r[0]; if (!d.ok) throw new Error(d.hata);
      AYAR = r[1] || {}; veri = d; sayiFiltre = d.sayi; ciz();
    }).catch(function () { kok.innerHTML = '<div class="empty">Haberler şu an yüklenemedi. Lütfen biraz sonra tekrar deneyin.</div>'; });

    function ciz() {
      var tum = veri.yazilar.filter(function (y) { return Number(y.sayi) === Number(sayiFiltre); });
      var y = filtre === 'Tümü' ? tum : tum.filter(function (x) { return x.kategori === filtre; });
      var html = filtre === 'Tümü' ? bugunSeridi(AYAR) : '';
      if (!y.length) {
        html += '<div class="empty"><h2 style="margin-bottom:8px">Henüz haber yok</h2><p>Bu bölümün ilk haberini sen yazmak ister misin?</p><a class="btn" href="gonder.html">Haber Gönder</a></div>';
      } else {
        var mans = y.filter(function (x) { return x.foto; })[0] || y[0];
        var slayt = y.length >= 3 ? [mans].concat(y.filter(function (x) { return x !== mans; })).slice(0, 5) : [];
        var diger = y.filter(function (x) { return x !== mans; });
        var eng = filtre === 'Tümü' ? diger.filter(function (x) { return x.kategori === 'English Corner'; }) : [];
        var kalan = filtre === 'Tümü' ? diger.filter(function (x) { return x.kategori !== 'English Corner'; }) : diger;
        if (slayt.length) {
          var yanda = y.slice(0, 4);
          html += '<div class="lead-grid"><section class="hero" aria-roledescription="carousel" aria-label="Manşetler"><div class="car" tabindex="0">' +
            slayt.map(function (x, i) { return slaytHtml(x, i, slayt.length); }).join('') + '</div>' +
            '<button type="button" class="car-btn prev" aria-label="Önceki haber">‹</button><button type="button" class="car-btn next" aria-label="Sonraki haber">›</button>' +
            '<div class="dots">' + slayt.map(function (x, i) { return '<button type="button" aria-label="' + (i + 1) + '. habere git" aria-current="' + (i === 0) + '"></button>'; }).join('') + '</div></section>' +
            '<aside class="side"><h3 class="sec-title">Son eklenenler</h3>' + yanda.map(function (x, i) {
              return '<a class="list-item" href="haber.html?id=' + encodeURIComponent(x.id) + '"><span class="n">' + (i + 1) + '</span><span><strong>' + esc(x.baslik) +
                '</strong><span class="meta">' + esc(x.kategori) + ' · ' + esc(x.yazar) + ', ' + esc(x.sube) + '</span></span></a>';
            }).join('') + '</aside></div>';
          kalan = kalan.filter(function (x) { return slayt.indexOf(x) < 0; });
        } else {
          var cok = kalan.slice(0, 3);
          html += '<div class="lead-grid"><a class="lead" href="haber.html?id=' + encodeURIComponent(mans.id) + '">' + (mans.foto ? foto(mans) : '<div class="lead-bar"></div>') +
            '<span>' + etiket(mans.kategori, 'Manşet') + '</span><h2>' + esc(mans.baslik) + '</h2><p>' + esc(ozet(mans.metin, 220)) + '</p>' +
            '<span class="meta">Yazan: ' + esc(mans.yazar) + ', ' + esc(mans.sube) + ' · ' + tarih(mans.tarih) + ' · ' + okumaSuresi(mans.metin) + '</span></a>';
          if (cok.length) {
            html += '<aside class="side"><h3 class="sec-title">Son eklenenler</h3>' + cok.map(function (x, i) {
              return '<a class="list-item" href="haber.html?id=' + encodeURIComponent(x.id) + '"><span class="n">' + (i + 1) + '</span><span><strong>' + esc(x.baslik) +
                '</strong><span class="meta">' + esc(x.kategori) + ' · ' + esc(x.yazar) + ', ' + esc(x.sube) + '</span></span></a>';
            }).join('') + '</aside>';
          }
          html += '</div>';
          kalan = kalan.slice(3);
        }
        if (kalan.length) {
          html += '<h3 class="sec-title">Diğer yazılar</h3><div class="grid">' + kalan.map(function (x) {
            return '<a class="card" href="haber.html?id=' + encodeURIComponent(x.id) + '">' + foto(x) + '<span>' + etiket(x.kategori) + '</span><h3>' +
              esc(x.baslik) + '</h3><span class="meta">' + esc(x.yazar) + ', ' + esc(x.sube) + '</span></a>';
          }).join('') + '</div>';
        }
        if (eng.length) {
          html += '<section class="english"><div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:baseline;gap:10px;margin-bottom:16px">' +
            '<h2>English Corner</h2><span class="meta" style="color:#D6DBE6">Stories, poems and news written in English</span></div><div class="grid">' +
            eng.map(function (x) { return '<a href="haber.html?id=' + encodeURIComponent(x.id) + '"><strong>' + esc(x.baslik) + '</strong><span>' + esc(x.yazar) + ', ' + esc(x.sube) + '</span></a>'; }).join('') +
            '</div></section>';
        }
      }
      if (filtre === 'Tümü' && (AYAR.baglantilar || []).length) {
        html += '<section class="calisma"><h3 class="sec-title">Çalışma köşesi</h3><div class="grid">' + AYAR.baglantilar.map(function (b) {
          return '<a class="cal-card" href="' + esc(b.url) + '" target="_blank" rel="noopener"><strong>' + esc(b.ad) + '</strong><span class="meta">Aç →</span></a>';
        }).join('') + '</div></section>';
      }
      var sayilar = {}; veri.yazilar.forEach(function (x) { sayilar[x.sayi] = (sayilar[x.sayi] || 0) + 1; }); sayilar[veri.sayi] = sayilar[veri.sayi] || 0;
      var liste = Object.keys(sayilar).map(Number).sort(function (a, b) { return b - a; });
      if (liste.length > 1) {
        html += '<h3 class="sec-title" style="margin-top:48px">Sayılarımız</h3><div class="issues" style="margin-top:0">' + liste.map(function (n) {
          return '<button type="button" class="issue" data-sayi="' + n + '" aria-pressed="' + (n === Number(sayiFiltre)) + '"><b>Sayı ' + n + '</b><span class="meta">' +
            (n === Number(veri.sayi) ? 'Şu an yayında' : 'Arşiv') + ' · ' + sayilar[n] + ' yazı</span></button>';
        }).join('') + '</div>';
      }
      kok.innerHTML = html;
      kok.querySelectorAll('.issue').forEach(function (b) { b.onclick = function () { sayiFiltre = Number(b.dataset.sayi); ciz(); window.scrollTo(0, 0); }; });
      var hero = $('.hero', kok); if (hero) karuselKur(hero);
      var kc = $('.tcard.kelime', kok);
      if (kc) {
        var ac = $('.kel-ac', kc), cvp = $('.kel-cvp', kc), ses = $('.kel-ses', kc);
        ac.onclick = function () { var acik = cvp.hidden; cvp.hidden = !acik; ac.setAttribute('aria-expanded', acik); ac.textContent = acik ? 'Gizle' : 'Anlamı ne?'; };
        if (ses) ses.onclick = function () { window.speechSynthesis.cancel(); seslendir(kc.dataset.en + (kc.dataset.ornek ? '. ' + kc.dataset.ornek : ''), 'en-US'); };
      }
    }
  }

  /* ---------- HABER SAYFASI ---------- */
  var YAZI_BOY = [16, 18, 20, 22, 25];
  var TEPKILER = [['a', '👏', 'Alkış'], ['k', '❤️', 'Beğendim'], ['f', '💡', 'Düşündürdü']];
  function parcala(t) {
    var out = [];
    String(t || '').split(/\n+/).forEach(function (p) {
      p = p.trim(); if (!p) return;
      var cumleler = p.split(/(?<=[.!?…])\s+/), cur = '';
      cumleler.forEach(function (c) { if ((cur + ' ' + c).length > 220 && cur) { out.push(cur); cur = c; } else cur = cur ? cur + ' ' + c : c; });
      if (cur) out.push(cur);
    });
    return out;
  }
  function haberSayfasi() {
    var id = new URLSearchParams(location.search).get('id');
    var kok = $('#icerik');
    getC({ action: 'list' }).then(function (d) {
      var y = (d.yazilar || []).filter(function (x) { return String(x.id) === String(id); })[0];
      if (!y) { kok.innerHTML = '<div class="empty">Bu yazı bulunamadı. <a href="index.html">Ana sayfaya dön</a></div>'; return; }
      document.title = y.baslik + ' – Yankı';
      var tp = y.tepki || { a: 0, k: 0, f: 0 }, benim = {};
      try { benim = (JSON.parse(localStorage.getItem('yanki_tepki') || '{}'))[y.id] || {}; } catch (e) {}
      kok.innerHTML = '<div class="ilerleme" aria-hidden="true"><span></span></div><article class="story"><a href="index.html" class="meta">← Tüm haberler</a><p style="margin:18px 0 0">' + etiket(y.kategori) + '</p><h1>' + esc(y.baslik) +
        '</h1><p class="meta">Yazan: ' + esc(y.yazar) + ', ' + esc(y.sube) + ' · ' + tarih(y.tarih) + ' · Sayı ' + esc(y.sayi) + ' · ' + okumaSuresi(y.metin) + '</p>' +
        '<div class="araclar" role="group" aria-label="Okuma araçları"><button type="button" data-a="kucuk" aria-label="Yazıyı küçült">A−</button><button type="button" data-a="buyuk" aria-label="Yazıyı büyüt">A+</button>' +
        ('speechSynthesis' in window ? '<button type="button" data-a="oku" class="oku">🔊 Sesli oku</button>' : '') + '</div>' + (y.foto ? foto(y) : '') +
        '<div class="body">' + paras(y.metin) + '</div>' +
        '<section class="react" aria-label="Tepkiler"><p class="meta">Bu yazıyı beğendin mi? Yazara bir tepki bırak.</p><div class="react-row">' + TEPKILER.map(function (t) {
          return '<button type="button" class="rx" data-t="' + t[0] + '" aria-pressed="' + !!benim[t[0]] + '"><span class="em" aria-hidden="true">' + t[1] + '</span><span class="say">' + (tp[t[0]] || 0) + '</span><span class="sr">' + t[2] + '</span></button>';
        }).join('') + '</div><p class="meta react-msg" role="status"></p></section></article>';

      /* yazı boyutu */
      var body = $('.story .body', kok), bi = 1;
      try { var kb = parseInt(localStorage.getItem('yanki_yazi'), 10); if (kb >= 0 && kb < YAZI_BOY.length) bi = kb; } catch (e) {}
      function boyYaz() { body.style.fontSize = YAZI_BOY[bi] + 'px'; try { localStorage.setItem('yanki_yazi', bi); } catch (e) {} }
      boyYaz();
      $('[data-a=kucuk]', kok).onclick = function () { bi = Math.max(0, bi - 1); boyYaz(); };
      $('[data-a=buyuk]', kok).onclick = function () { bi = Math.min(YAZI_BOY.length - 1, bi + 1); boyYaz(); };

      /* sesli oku */
      var ob = $('[data-a=oku]', kok), okuyor = false;
      if (ob) {
        var ENG = y.kategori === 'English Corner';
        var bitir = function () { okuyor = false; ob.textContent = '🔊 Sesli oku'; };
        ob.onclick = function () {
          if (okuyor) { okuyor = false; window.speechSynthesis.cancel(); bitir(); return; }
          okuyor = true; ob.textContent = '⏹ Durdur';
          var parcalar = [y.baslik].concat(parcala(y.metin)), i = 0;
          (function sonraki() { if (!okuyor || i >= parcalar.length) return bitir(); seslendir(parcalar[i++], ENG ? 'en-US' : 'tr-TR', sonraki); })();
        };
        window.addEventListener('pagehide', function () { window.speechSynthesis.cancel(); });
      }

      /* tepkiler */
      var rmsg = $('.react-msg', kok);
      kok.querySelectorAll('.rx').forEach(function (b) {
        b.onclick = function () {
          var t = b.dataset.t, var_ = b.getAttribute('aria-pressed') === 'true', say = $('.say', b), onceki = Number(say.textContent);
          b.disabled = true; b.setAttribute('aria-pressed', !var_); say.textContent = Math.max(0, onceki + (var_ ? -1 : 1));
          post({ action: 'tepki', id: y.id, tip: t, geri: var_ }).then(function (c) {
            if (!c.ok) throw new Error(c.hata);
            if (c.tepki) say.textContent = c.tepki[t];
            try { var m = JSON.parse(localStorage.getItem('yanki_tepki') || '{}'); m[y.id] = m[y.id] || {}; m[y.id][t] = !var_; localStorage.setItem('yanki_tepki', JSON.stringify(m)); } catch (e) {}
            rmsg.textContent = var_ ? '' : 'Teşekkürler, tepkin yazara ulaştı!';
          }).catch(function () { b.setAttribute('aria-pressed', var_); say.textContent = onceki; rmsg.textContent = 'Tepkin şu an gönderilemedi.'; })
            .then(function () { b.disabled = false; });
        };
      });

      /* okuma ilerlemesi */
      var bar = $('.ilerleme span', kok);
      function ilerle() { var h = document.documentElement.scrollHeight - innerHeight; bar.style.width = (h > 0 ? Math.min(100, scrollY / h * 100) : 0) + '%'; }
      window.addEventListener('scroll', ilerle, { passive: true }); ilerle();
    }).catch(function () { kok.innerHTML = '<div class="empty">Yazı yüklenemedi.</div>'; });
  }

  /* ---------- HABER GÖNDER ---------- */
  function fotoKucult(file) {
    return new Promise(function (res, rej) {
      var r = new FileReader();
      r.onload = function () {
        var img = new Image();
        img.onload = function () {
          var m = 1280, w = img.width, h = img.height, k = Math.min(1, m / Math.max(w, h));
          var c = document.createElement('canvas'); c.width = Math.round(w * k); c.height = Math.round(h * k);
          c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
          res(c.toDataURL('image/jpeg', 0.8));
        };
        img.onerror = rej; img.src = r.result;
      };
      r.onerror = rej; r.readAsDataURL(file);
    });
  }

  function gonderSayfasi() {
    var f = $('#gonderForm'), out = $('#sonuc'), btn = $('#gonderBtn');
    var kat = $('#katSec');
    KATEGORILER.forEach(function (k, i) {
      kat.insertAdjacentHTML('beforeend', '<label><input type="radio" name="kategori" value="' + esc(k) + '"' + (i === 0 ? ' checked' : '') + '>' + esc(k) + '</label>');
    });
    var duzelt = new URLSearchParams(location.search).get('duzelt');
    if (duzelt) {
      $('#baslikH1').textContent = 'Yazını düzelt';
      msg(out, 'info', 'Öğretmeninin notuna göre yazını düzeltip yeniden gönderiyorsun. Bu gönderim haftalık hakkından düşmez.');
      try {
        var eski = JSON.parse(sessionStorage.getItem('yanki_duzelt') || 'null');
        if (eski && eski.id === duzelt) { f.baslik.value = eski.baslik; f.metin.value = eski.metin; var r = f.querySelector('input[value="' + eski.kategori + '"]'); if (r) r.checked = true; }
      } catch (e) {}
    }
    try { var kayit = JSON.parse(localStorage.getItem('yanki_kimlik') || 'null'); if (kayit) { f.no.value = kayit.no || ''; } } catch (e) {}
    get({ action: 'ayar' }).then(function (a) {
      if (a && a.ok && !a.gonderim) { btn.disabled = true; msg(out, 'err', 'Haber gönderimi şu an kapalı. Yeni sayı açılınca tekrar gönderebilirsin.'); }
    }).catch(function () {});

    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var veri = { action: 'gonder', no: f.no.value.trim(), kod: f.kod.value.trim(), kategori: (f.querySelector('input[name=kategori]:checked') || {}).value,
                   baslik: f.baslik.value.trim(), metin: f.metin.value.trim(), izin: f.izin.checked, duzeltId: duzelt || '' };
      if (!veri.no || !veri.kod) return msg(out, 'err', 'Okul numaranı ve kişisel kodunu yaz.');
      if (veri.baslik.length < 3) return msg(out, 'err', 'Başlık çok kısa.');
      if (veri.metin.length < 30) return msg(out, 'err', 'Yazın çok kısa. Biraz daha anlat!');
      var dosya = f.foto.files[0];
      if (dosya && !f.izin.checked) return msg(out, 'err', 'Fotoğraf eklediysen, yüzü görünenlerin izni olduğunu işaretlemelisin.');
      btn.disabled = true; btn.textContent = 'Gönderiliyor…'; msg(out, 'info', 'Yazın gönderiliyor, lütfen bekle…');
      (dosya ? fotoKucult(dosya) : Promise.resolve('')).then(function (b64) {
        veri.foto = b64; return post(veri);
      }).then(function (c) {
        if (c.ok) {
          try { localStorage.setItem('yanki_kimlik', JSON.stringify({ no: veri.no })); } catch (e) {}
          f.reset(); f.querySelector('input[name=kategori]').checked = true;
          msg(out, 'ok', c.mesaj + ' Bu hafta kalan hakkın: ' + c.kalan + '.');
          window.scrollTo(0, 0);
        } else msg(out, 'err', c.hata || 'Bir sorun oldu.');
      }).catch(function () { msg(out, 'err', 'Bağlantı sorunu. İnternetini kontrol edip tekrar dene.'); })
        .then(function () { btn.disabled = false; btn.textContent = 'Onaya gönder'; });
    });
  }

  /* ---------- YAZILARIM ---------- */
  var ROZET = { 'Beklemede': '', 'Editör: Uygun': 'ok', 'Editör: Düzeltilsin': 'warn', 'Yayında': 'pub', 'Düzeltme istendi': 'warn', 'Reddedildi': 'err' };
  var ACIK = { 'Beklemede': 'Editörler okuyacak', 'Editör: Uygun': 'Editör okudu, öğretmen onayı bekleniyor', 'Editör: Düzeltilsin': 'Editör okudu, öğretmen onayı bekleniyor',
               'Yayında': 'Yayında', 'Düzeltme istendi': 'Düzeltme istendi', 'Reddedildi': 'Yayınlanmadı' };
  function yazilarimSayfasi() {
    var f = $('#girisForm'), out = $('#sonuc'), liste = $('#liste');
    try { var kayit = JSON.parse(localStorage.getItem('yanki_kimlik') || 'null'); if (kayit) f.no.value = kayit.no || ''; } catch (e) {}
    f.addEventListener('submit', function (e) {
      e.preventDefault(); msg(out, 'info', 'Yükleniyor…'); liste.innerHTML = '';
      get({ action: 'yazilarim', no: f.no.value.trim(), kod: f.kod.value.trim() }).then(function (d) {
        if (!d.ok) return msg(out, 'err', d.hata);
        msg(out, 'ok', 'Merhaba ' + d.yazar + ' (' + d.sube + ')! Bu hafta kalan yazı hakkın: ' + d.kalan + '.');
        if (!d.yazilar.length) { liste.innerHTML = '<div class="empty">Henüz yazı göndermedin. <a href="gonder.html">İlk yazını gönder!</a></div>'; return; }
        liste.innerHTML = d.yazilar.map(function (y) {
          return '<div class="post"><span class="badge ' + (ROZET[y.durum] || '') + '">' + esc(ACIK[y.durum] || y.durum) + '</span><h3>' + esc(y.baslik) + '</h3>' +
            '<span class="meta">' + esc(y.kategori) + ' · ' + tarih(y.tarih) + '</span>' +
            (y.not ? '<div class="msg info">Öğretmen notu: ' + esc(y.not) + '</div>' : '') +
            (y.durum === 'Düzeltme istendi' ? '<button class="btn navy" type="button" data-id="' + esc(y.id) + '">Yazımı düzelt</button>' : '') +
            (y.durum === 'Yayında' ? '<a href="haber.html?id=' + encodeURIComponent(y.id) + '">Gazetede gör →</a>' : '') + '</div>';
        }).join('');
        liste.querySelectorAll('button[data-id]').forEach(function (b) {
          b.onclick = function () {
            var y = d.yazilar.filter(function (x) { return x.id === b.dataset.id; })[0];
            try { sessionStorage.setItem('yanki_duzelt', JSON.stringify(y)); localStorage.setItem('yanki_kimlik', JSON.stringify({ no: f.no.value.trim() })); } catch (e) {}
            location.href = 'gonder.html?duzelt=' + encodeURIComponent(y.id);
          };
        });
      }).catch(function () { msg(out, 'err', 'Bağlantı sorunu.'); });
    });
  }

  /* ---------- EDİTÖR ---------- */
  function editorSayfasi() {
    var f = $('#girisForm'), out = $('#sonuc'), liste = $('#liste'), kod = '';
    function yukle() {
      msg(out, 'info', 'Yükleniyor…');
      get({ action: 'editor', kod: kod }).then(function (d) {
        if (!d.ok) return msg(out, 'err', d.hata);
        msg(out, 'ok', 'Hoş geldin ' + d.editor + '. Okunacak yazı sayısı: ' + d.yazilar.filter(function (y) { return y.durum === 'Beklemede'; }).length + '.');
        if (!d.yazilar.length) { liste.innerHTML = '<div class="empty">Şu an bekleyen yazı yok.</div>'; return; }
        liste.innerHTML = d.yazilar.map(function (y) {
          return '<div class="post" data-id="' + esc(y.id) + '"><span class="badge ' + (ROZET[y.durum] || '') + '">' + esc(y.durum) + '</span><h3>' + esc(y.baslik) + '</h3>' +
            '<span class="meta">' + esc(y.kategori) + ' · ' + esc(y.yazar) + ', ' + esc(y.sube) + ' · ' + tarih(y.tarih) + '</span>' +
            (y.foto ? '<img src="' + esc(y.foto) + '" alt="" style="max-width:280px;border-radius:10px" referrerpolicy="no-referrer">' : '') +
            '<div class="txt">' + esc(y.metin) + '</div>' +
            '<div class="f"><label>Notun (imla, eksik bilgi, öneri)<textarea style="min-height:90px">' + esc(String(y.not || '').replace(/ \([^)]*\)$/, '')) + '</textarea></label></div>' +
            '<div style="display:flex;flex-wrap:wrap;gap:10px"><button class="btn navy" type="button" data-k="uygun">Uygun, öğretmene gönder</button>' +
            '<button class="btn ghost" type="button" data-k="duzelt">Düzeltilmeli</button></div></div>';
        }).join('');
        liste.querySelectorAll('.post').forEach(function (p) {
          p.querySelectorAll('button[data-k]').forEach(function (b) {
            b.onclick = function () {
              b.disabled = true;
              post({ action: 'editorNot', kod: kod, id: p.dataset.id, karar: b.dataset.k, not: p.querySelector('textarea').value })
                .then(function (c) { if (c.ok) yukle(); else { msg(out, 'err', c.hata); b.disabled = false; } })
                .catch(function () { msg(out, 'err', 'Bağlantı sorunu.'); b.disabled = false; });
            };
          });
        });
      }).catch(function () { msg(out, 'err', 'Bağlantı sorunu.'); });
    }
    f.addEventListener('submit', function (e) { e.preventDefault(); kod = f.kod.value.trim(); yukle(); });
  }

  /* ---------- deneme verisi ---------- */
  function demoGet(p) {
    var yazilar = [
      { id: 'D1', tepki: { a: 3, k: 1, f: 0 }, kategori: 'Okuldan Haberler', baslik: 'Gazetemizin adı belli oldu: Yankı!', yazar: 'Proje Kulübü', sube: '', sayi: 1, tarih: '2026-12-04', foto: '',
        metin: 'Ortaokul öğrencilerimizin önerdiği isimler arasından yapılan oylamada gazetemizin adı Yankı oldu.\n\nOkulumuzda olan her şey artık sizin kaleminizle burada yankılanacak. İlk haberlerinizi bekliyoruz!' },
      { id: 'D2', kategori: 'Röportaj', baslik: 'Okul müdürümüzle bir gün', yazar: 'Örnek Öğrenci', sube: '6-A', sayi: 1, tarih: '2026-12-10', foto: '', metin: 'Bu bir örnek röportajdır. Gerçek haberler yayınlanınca burada görünecek.' },
      { id: 'D3', kategori: 'English Corner', baslik: 'Meet Our English Teachers', yazar: 'Örnek Öğrenci', sube: '6-B', sayi: 1, tarih: '2026-12-10', foto: '', metin: 'This is a sample English Corner article.' },
      { id: 'D4', kategori: 'Kitap Karınca', baslik: 'Kitabı tanıyalım: Küçük Prens', yazar: 'Örnek Öğrenci', sube: '6-B', sayi: 1, tarih: '2026-12-09', foto: '', metin: 'Bu bir örnek kitap tanıtımıdır.' }
    ];
    if (p.action === 'ayar') return { ok: true, gonderim: true, sayi: 1, donem: '2026–2027 1. Dönem', sinir: 2, duyurular: [{ metin: 'Yankı\'ya haber göndermek için okul numaranı ve kodunu kullan', link: 'gonder.html' }], takvim: [{ tarih: '2027-01-22', ad: 'Karne günü' }], soz: '', kelime: null, baglantilar: [] };
    if (p.action === 'list') return { ok: true, sayi: 1, donem: '2026–2027 1. Dönem', yazilar: yazilar };
    return { ok: false, hata: 'Site deneme modunda: henüz okulun Google tablosuna bağlanmadı.' };
  }

  /* ---------- başlat ---------- */
  var sayfa = document.body.dataset.page;
  cerceve(sayfa);
  ({ ana: anaSayfa, haber: haberSayfasi, gonder: gonderSayfasi, yazilarim: yazilarimSayfasi, editor: editorSayfasi }[sayfa] || function () {})();
})();

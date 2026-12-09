(function () {
  'use strict';
  var CFG = window.YANKI_CONFIG || {};
  var API = (CFG.SCRIPT_URL || '').trim();
  var DEMO = !API;
  var KATEGORILER = ['Okuldan Haberler', 'Röportaj', 'Kulüp Köşesi', 'Kitap Karınca', 'Bilim ve Doğa', 'English Corner', 'Şiir & Öykü'];

  var LOGO = '<svg viewBox="30 20 520 260" role="img" aria-label="Yankı – Fethiye Anadolu İmam Hatip Ortaokul Öğrenci Gazetesi">' +
    '<text x="40" y="170" font-family="\'Playfair Display\',Georgia,serif" font-weight="900" font-size="132" fill="#0E2A5C">Yankı</text>' +
    '<g fill="none" stroke-linecap="round" transform="translate(408 122)"><path d="M0,-34 A34,34 0 0 1 0,34" stroke="#C9993A" stroke-width="9"/>' +
    '<path d="M22,-62 A62,62 0 0 1 22,62" stroke="#C9993A" stroke-width="8" opacity="0.7"/><path d="M46,-90 A90,90 0 0 1 46,90" stroke="#C9993A" stroke-width="7" opacity="0.4"/></g>' +
    '<rect x="44" y="196" width="92" height="4" fill="#7B1C20"/>' +
    '<text x="44" y="236" font-family="Montserrat,sans-serif" font-weight="700" font-size="17" letter-spacing="3" fill="#0E2A5C">FETHİYE ANADOLU İMAM HATİP</text>' +
    '<text x="44" y="264" font-family="Montserrat,sans-serif" font-weight="700" font-size="17" letter-spacing="3" fill="#7B1C20">ORTAOKUL ÖĞRENCİ GAZETESİ</text></svg>';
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
  function post(data) {
    if (DEMO) return Promise.resolve({ ok: false, hata: 'Site deneme modunda: henüz okulun Google tablosuna bağlanmadı.' });
    return fetch(API, { method: 'POST', body: JSON.stringify(data) }).then(function (r) { return r.json(); });
  }

  /* ---------- ortak üst ve alt kısım ---------- */
  function cerceve(aktif) {
    var top = document.createElement('div');
    top.className = 'topbar';
    top.innerHTML = '<div class="wrap"><span id="sayiBilgi">Ortaokul Öğrenci Gazetesi</span><span style="display:flex;gap:18px;flex-wrap:wrap">' +
      '<a href="yazilarim.html">Yazılarım</a><a href="editor.html">Editör</a><a href="' + esc(CFG.RESMI_SITE || '#') + '" target="_blank" rel="noopener">Okulun resmi sitesi →</a></span></div>';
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
    get({ action: 'ayar' }).then(function (a) { if (a && a.ok) $('#sayiBilgi').textContent = 'Sayı ' + a.sayi + ' · ' + a.donem; }).catch(function () {});
  }

  /* ---------- ANA SAYFA ---------- */
  function anaSayfa() {
    var kok = $('#icerik'), filtre = 'Tümü', sayiFiltre = null, veri = null;
    var nav = $('#kategoriler');
    ['Tümü'].concat(KATEGORILER).forEach(function (k) {
      var b = document.createElement('button'); b.type = 'button'; b.textContent = k; b.setAttribute('aria-pressed', k === 'Tümü');
      b.onclick = function () { filtre = k; nav.querySelectorAll('button').forEach(function (x) { x.setAttribute('aria-pressed', x === b); }); ciz(); };
      nav.appendChild(b);
    });
    kok.innerHTML = '<p class="meta">Haberler yükleniyor…</p>';
    get({ action: 'list' }).then(function (d) {
      if (!d.ok) throw new Error(d.hata);
      veri = d; sayiFiltre = d.sayi; ciz();
    }).catch(function () { kok.innerHTML = '<div class="empty">Haberler şu an yüklenemedi. Lütfen biraz sonra tekrar deneyin.</div>'; });

    function ciz() {
      var tum = veri.yazilar.filter(function (y) { return Number(y.sayi) === Number(sayiFiltre); });
      var y = filtre === 'Tümü' ? tum : tum.filter(function (x) { return x.kategori === filtre; });
      var html = '';
      if (!y.length) {
        html += '<div class="empty"><h2 style="margin-bottom:8px">Henüz haber yok</h2><p>Bu bölümün ilk haberini sen yazmak ister misin?</p><a class="btn" href="gonder.html">Haber Gönder</a></div>';
      } else {
        var mans = y.filter(function (x) { return x.foto; })[0] || y[0];
        var diger = y.filter(function (x) { return x !== mans; });
        var eng = filtre === 'Tümü' ? diger.filter(function (x) { return x.kategori === 'English Corner'; }) : [];
        var kalan = filtre === 'Tümü' ? diger.filter(function (x) { return x.kategori !== 'English Corner'; }) : diger;
        var cok = kalan.slice(0, 3);
        html += '<div class="lead-grid"><a class="lead" href="haber.html?id=' + encodeURIComponent(mans.id) + '">' + (mans.foto ? foto(mans) : '<div class="lead-bar"></div>') +
          '<span class="kicker">' + esc(mans.kategori) + ' · Manşet</span><h2>' + esc(mans.baslik) + '</h2><p>' + esc(ozet(mans.metin, 220)) + '</p>' +
          '<span class="meta">Yazan: ' + esc(mans.yazar) + ', ' + esc(mans.sube) + ' · ' + tarih(mans.tarih) + ' · ' + okumaSuresi(mans.metin) + '</span></a>';
        if (cok.length) {
          html += '<aside class="side"><h3 class="sec-title">Son eklenenler</h3>' + cok.map(function (x, i) {
            return '<a class="list-item" href="haber.html?id=' + encodeURIComponent(x.id) + '"><span class="n">' + (i + 1) + '</span><span><strong>' + esc(x.baslik) +
              '</strong><span class="meta">' + esc(x.kategori) + ' · ' + esc(x.yazar) + ', ' + esc(x.sube) + '</span></span></a>';
          }).join('') + '</aside>';
        }
        html += '</div>';
        var grid = kalan.slice(3);
        if (grid.length) {
          html += '<h3 class="sec-title">Diğer yazılar</h3><div class="grid">' + grid.map(function (x) {
            return '<a class="card" href="haber.html?id=' + encodeURIComponent(x.id) + '">' + foto(x) + '<span class="kicker">' + esc(x.kategori) + '</span><h3>' +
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
    }
  }

  /* ---------- HABER SAYFASI ---------- */
  function haberSayfasi() {
    var id = new URLSearchParams(location.search).get('id');
    var kok = $('#icerik');
    get({ action: 'list' }).then(function (d) {
      var y = (d.yazilar || []).filter(function (x) { return String(x.id) === String(id); })[0];
      if (!y) { kok.innerHTML = '<div class="empty">Bu yazı bulunamadı. <a href="index.html">Ana sayfaya dön</a></div>'; return; }
      document.title = y.baslik + ' – Yankı';
      kok.innerHTML = '<article class="story"><a href="index.html" class="meta">← Tüm haberler</a><p class="kicker" style="margin:18px 0 0">' + esc(y.kategori) + '</p><h1>' + esc(y.baslik) +
        '</h1><p class="meta">Yazan: ' + esc(y.yazar) + ', ' + esc(y.sube) + ' · ' + tarih(y.tarih) + ' · Sayı ' + esc(y.sayi) + '</p>' + (y.foto ? foto(y) : '') +
        '<div class="body">' + paras(y.metin) + '</div></article>';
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
      { id: 'D1', kategori: 'Okuldan Haberler', baslik: 'Gazetemizin adı belli oldu: Yankı!', yazar: 'Proje Kulübü', sube: '', sayi: 1, tarih: '2026-12-04', foto: '',
        metin: 'Ortaokul öğrencilerimizin önerdiği isimler arasından yapılan oylamada gazetemizin adı Yankı oldu.\n\nOkulumuzda olan her şey artık sizin kaleminizle burada yankılanacak. İlk haberlerinizi bekliyoruz!' },
      { id: 'D2', kategori: 'Röportaj', baslik: 'Okul müdürümüzle bir gün', yazar: 'Örnek Öğrenci', sube: '6-A', sayi: 1, tarih: '2026-12-10', foto: '', metin: 'Bu bir örnek röportajdır. Gerçek haberler yayınlanınca burada görünecek.' },
      { id: 'D3', kategori: 'English Corner', baslik: 'Meet Our English Teachers', yazar: 'Örnek Öğrenci', sube: '6-B', sayi: 1, tarih: '2026-12-10', foto: '', metin: 'This is a sample English Corner article.' },
      { id: 'D4', kategori: 'Kitap Karınca', baslik: 'Kitabı tanıyalım: Küçük Prens', yazar: 'Örnek Öğrenci', sube: '6-B', sayi: 1, tarih: '2026-12-09', foto: '', metin: 'Bu bir örnek kitap tanıtımıdır.' }
    ];
    if (p.action === 'ayar') return { ok: true, gonderim: true, sayi: 1, donem: '2026–2027 1. Dönem', sinir: 2 };
    if (p.action === 'list') return { ok: true, sayi: 1, donem: '2026–2027 1. Dönem', yazilar: yazilar };
    return { ok: false, hata: 'Site deneme modunda: henüz okulun Google tablosuna bağlanmadı.' };
  }

  /* ---------- başlat ---------- */
  var sayfa = document.body.dataset.page;
  cerceve(sayfa);
  ({ ana: anaSayfa, haber: haberSayfasi, gonder: gonderSayfasi, yazilarim: yazilarimSayfasi, editor: editorSayfasi }[sayfa] || function () {})();
})();

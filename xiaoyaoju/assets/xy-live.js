// 逍遥居后台公开接口接入：新文稿列表 + 游客留言入口（留言在文稿详情页）
// 公开地址为 Tailscale Funnel HTTPS，只暴露公开只读+留言；后台登录不在此口。
(function () {
  var API_BASE = "https://aliyun-server.tail097f38.ts.net";
  var el = document.getElementById("xy-live");
  if (!el) return;
  var volume = el.getAttribute("data-volume") || "";
  fetch(API_BASE + "/api/public/posts?volume=" + encodeURIComponent(volume))
    .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then(function (d) {
      var posts = d.posts || [];
      if (!posts.length) { el.remove(); return; }
      var h = "<h2>新添文稿</h2>";
      posts.forEach(function (p) {
        var a = document.createElement("a");
        a.href = API_BASE + "/p/" + p.id;
        a.textContent = p.title;
        var card = document.createElement("div");
        card.className = "card";
        var meta = document.createElement("span");
        meta.className = "meta";
        meta.textContent = (p.created_text || "") + " · 可留言";
        card.appendChild(meta);
        card.appendChild(document.createElement("br"));
        var strong = document.createElement("strong");
        strong.appendChild(a);
        card.appendChild(strong);
        el.appendChild(card);
      });
      el.insertAdjacentHTML("afterbegin", h);
    })
    .catch(function () { el.remove(); }); // 后台未通时静默，不影响阅读
})();

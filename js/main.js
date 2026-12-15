{
  const $ = (s) => document.querySelector(s);
  /* 円形の温度記録紙：12時方向が画面の上に来る */
  const C = 500,
    R = (v) => 150 + v * 3.15,
    P = (v, h) => {
      const r = R(v),
        a = ((h * 15 - 90) * Math.PI) / 180;
      return [(C + r * Math.cos(a)).toFixed(1), (C + r * Math.sin(a)).toFixed(1)];
    };
  let s = `<circle cx="500" cy="500" r="494" fill="#fffdf9"/><circle cx="500" cy="500" r="494" fill="none" stroke="#fff" stroke-width="5"/>`;
  for (let v = 0; v <= 100; v += 5)
    s += `<circle cx="500" cy="500" r="${R(v)}" fill="none" stroke="#6b4226" stroke-opacity="${v % 20 ? 0.2 : 0.6}" stroke-width="${v % 20 ? 0.6 : 1.1}"/>`;
  for (let i = 0; i < 96; i++) {
    const h = i / 4,
      [a, b] = P(0, h),
      [c, d] = P(100, h + 0.35),
      [m, n] = P(52, h + 0.03);
    s += `<path d="M${a} ${b}Q${m} ${n} ${c} ${d}" fill="none" stroke="#6b4226" stroke-opacity="${i % 4 ? 0.16 : 0.5}" stroke-width="${i % 4 ? 0.5 : 0.9}"/>`;
  }
  for (let h = 0; h < 24; h++) {
    const [x, y] = P(105.5, h + 0.35);
    s += `<text x="${x}" y="${y}" transform="rotate(${(h + 0.35) * 15} ${x} ${y})" text-anchor="middle" dominant-baseline="middle" font-family="Barlow" font-size="14" fill="#2c1206">${(h + 12) % 24}</text>`;
  }
  for (const v of [20, 40, 60, 80])
    for (const h of [-3.75, 3.75]) {
      const [x, y] = P(v, h);
      s += `<text x="${x}" y="${y}" transform="rotate(${h * 15} ${x} ${y})" text-anchor="middle" dominant-baseline="middle" font-family="Barlow" font-size="11" fill="#2c1206" stroke="#fffdf9" stroke-width="5" paint-order="stroke">${v}℃</text>`;
    }
  const K = [
    [-7, 4],
    [-3.6, 4],
    [-3.2, 12],
    [-2.2, 60],
    [-1.5, 82],
    [-1, 88],
    [0.6, 88],
    [0.9, 80],
    [1.5, 42],
    [2.1, 20],
    [2.9, 9],
    [3.6, 4],
    [7, 4],
  ];
  let d = "";
  for (let h = -7; h <= 7; h += 0.04) {
    let i = 0;
    while (i < K.length - 2 && h > K[i + 1][0]) i++;
    const [a, b] = K[i],
      [c, e] = K[i + 1],
      u = Math.min(1, Math.max(0, (h - a) / (c - a))),
      k = u * u * (3 - 2 * u),
      w = Math.sin(h * 23) * 0.5 + Math.sin(h * 61) * 0.35;
    d += (d ? "L" : "M") + P(b + (e - b) * k + w, h + (0.35 * (b + (e - b) * k)) / 100).join(" ");
  }
  s += `<path class="t" pathLength="1" d="${d}" fill="none" stroke="#c8933a" stroke-width="6" stroke-linejoin="round"/><circle cx="500" cy="500" r="20" fill="#2f1206"/>`;
  $("#chart").innerHTML = s;

  /* HACCPの区分 */
  const small = [
      "手引書を読み、自分の業種で何が危害になるかを知る",
      "手引書のひな形で、衛生管理計画と必要な手順書をつくる",
      "内容を従業員に伝える",
      "手引書の様式で、実施したことを記録する",
      "すすめられた期間、記録を保存する",
      "記録を定期的に振り返り、計画や手順を見直す",
    ],
    large = [
      "工程ごとに危害の要因を分析する",
      "欠かせない工程を重要管理点に決める",
      "温度や時間などの管理基準を決める",
      "確認（モニタリング）の方法を決める",
      "基準を外れたときの改善措置を決める",
      "効果を確かめる検証の方法を決める",
      "書面と記録をつくる",
    ];
  const f = $("#f"),
    ask = () => {
      const k = f.k.value,
        big = k == "meat" || (k == "make" && f.n.value == "l");
      $("#n").hidden = k != "make";
      $("#a").innerHTML =
        `<p>あなたの場合</p><h3>${big ? "HACCPに基づく衛生管理" : "HACCPの考え方を取り入れた衛生管理"}</h3><p>${big ? "コーデックスの7原則に沿って、自社の原料と製法に合わせた計画をつくります。" : "業界団体の手引書を使う、簡略化された方法で進められます。"}</p><ol>${(big ? large : small).map((t, i) => `<li>${i + 1}. ${t}</li>`).join("")}</ol>${k == "pack" ? '<p class="x">常温で長く保存できる包装食品の販売だけ、または冷凍・冷蔵倉庫業を除く保管や運搬だけなら、計画と手順書の作成は不要です。</p>' : ""}${k == "meat" ? '<p class="x">認定小規模食鳥処理業者は、考え方を取り入れた衛生管理の対象です。</p>' : ""}${f.e.checked ? '<p class="x"><b>輸出には追加の対応が必要です。</b>輸入国が求める施設基準や、微生物検査などの要件にも合わせます。</p>' : ""}`;
    };
  f.addEventListener("change", ask);
  ask();

  /* 今日の衛生管理 */
  const I = [
    ["原材料の受入", "納入時に、外観、におい、包装、表示を確認", "返品し、交換する。"],
    [
      "庫内の温度",
      "始業前に、冷蔵10℃以下、冷凍−15℃以下を確認",
      "原因を調べ、設定温度を直す。故障なら修理を頼む。食材は状態に応じて、使わないか加熱して出す。",
    ],
    [
      "交差汚染・二次汚染の防止",
      "作業中に、保管の状態と、まな板や包丁の使い分けを確認",
      "生肉などで汚れた食材は、加熱して出すか使わない。汚れの残った器具は洗い直して消毒する。",
    ],
    ["器具の洗浄・消毒", "使用後に、洗浄、すすぎ、消毒", "洗剤でもう一度洗い、すすいで消毒する。"],
    [
      "トイレの洗浄・消毒",
      "始業前に、便座、レバー、手すり、ドアノブは念入りに",
      "洗剤でもう一度洗い、消毒する。",
    ],
    [
      "従業員の健康",
      "始業前と作業中に、体調、手の傷、服装を確認",
      "おなかの症状がある人は調理から外す。手の傷は絆創膏の上から手袋をつける。汚れた作業着は替える。",
    ],
    ["手洗い", "トイレの後、調理場に入る前、盛り付けの前など", "気づいたその場で、すぐに手を洗ってもらう。"],
  ];
  let v = [1, 1, 1, 1, 0, 1, 1],
    t = [13, -18];
  const ok = (i) => (i == 1 ? t[0] !== "" && t[1] !== "" && +t[0] <= 10 && +t[1] <= -15 : !!v[i]);
  $("#l").innerHTML = I.map(
    ([a, b, c], i) =>
      `<div class="it"><div><b>${a}</b><small>${b}</small></div>${i == 1 ? `<div class="tp"><label>冷蔵<input id="t0" type="number" value="13">℃</label><label>冷凍<input id="t1" type="number" value="-18">℃</label></div>` : `<div class="yn" data-i="${i}"><button type="button" aria-label="${a} 良">良</button><button type="button" aria-label="${a} 否">否</button></div>`}<p class="do">${c}</p></div>`,
  ).join("");
  const show = () => {
    const n = I.filter((_, i) => !ok(i)).length;
    document.querySelectorAll(".it").forEach((e, i) => {
      e.querySelector(".do").hidden = ok(i);
      e.querySelectorAll("button").forEach((b, j) => b.setAttribute("aria-pressed", j ? !v[i] : !!v[i]));
    });
    $("#t0").classList.toggle("bad", t[0] === "" || +t[0] > 10);
    $("#t1").classList.toggle("bad", t[1] === "" || +t[1] > -15);
    $("#sum").textContent = n ? `7項目のうち${n}項目で対応が必要です。` : "7項目すべて良好です。";
  };
  $("#l").addEventListener("click", (e) => {
    const b = e.target.closest(".yn button");
    if (b) {
      v[+b.parentNode.dataset.i] = b.textContent == "良" ? 1 : 0;
      show();
    }
  });
  $("#l").addEventListener("input", () => {
    t = [$("#t0").value, $("#t1").value];
    show();
  });
  show();
  $("#cp").addEventListener("click", async (e) => {
    const D = new Date(),
      x =
        `${D.getFullYear()}/${D.getMonth() + 1}/${D.getDate()} 衛生管理の記録\n` +
        I.map(
          (r, i) =>
            `${r[0]}：${i == 1 ? `冷蔵${t[0]}℃ 冷凍${t[1]}℃ ` : ""}${ok(i) ? "良" : "否（対応：" + r[2] + "）"}`,
        ).join("\n");
    try {
      await navigator.clipboard.writeText(x);
      e.target.textContent = "コピーしました";
    } catch {
      e.target.textContent = "コピーできませんでした";
    }
    setTimeout(() => (e.target.textContent = "記録をコピーする"), 2000);
  });
}

const sampleCards = [
  {
    customer: "小鹿",
    cardNo: "SVIP-0001",
    type: "会员卡",
    recharge: 3000,
    spent: 860,
    note: "常约王者荣耀，余额低于500提醒",
    updatedAt: "2026-05-13",
  },
  {
    customer: "阿澈",
    cardNo: "SVIP-0002",
    type: "月卡",
    recharge: 1888,
    spent: 420,
    note: "晚间档优先安排",
    updatedAt: "2026-05-12",
  },
  {
    customer: "Mint",
    cardNo: "SVIP-0003",
    type: "大客户卡",
    recharge: 8000,
    spent: 6200,
    note: "企业团单，可开票",
    updatedAt: "2026-05-10",
  },
  {
    customer: "青山",
    cardNo: "SVIP-0004",
    type: "普通卡",
    recharge: 600,
    spent: 520,
    note: "新客活动赠送60",
    updatedAt: "2026-05-09",
  },
];

const state = {
  cards: [...sampleCards],
  keyword: "",
};

const formatMoney = (value) =>
  new Intl.NumberFormat("zh-CN", {
    style: "currency",
    currency: "CNY",
    maximumFractionDigits: 0,
  }).format(value);

function getBalance(card) {
  return Number(card.recharge) - Number(card.spent);
}

function renderSummary(cards) {
  const totalRecharge = cards.reduce((sum, card) => sum + Number(card.recharge), 0);
  const totalBalance = cards.reduce((sum, card) => sum + getBalance(card), 0);
  const lowBalanceCount = cards.filter((card) => getBalance(card) < 300).length;

  document.querySelector("#totalRecharge").textContent = formatMoney(totalRecharge);
  document.querySelector("#totalBalance").textContent = formatMoney(totalBalance);
  document.querySelector("#cardCount").textContent = String(cards.length);
  document.querySelector("#lowBalanceCount").textContent = String(lowBalanceCount);
}

function getFilteredCards() {
  const keyword = state.keyword.trim().toLowerCase();
  if (!keyword) return state.cards;

  return state.cards.filter((card) =>
    [card.customer, card.cardNo, card.type, card.note].some((field) =>
      String(field).toLowerCase().includes(keyword)
    )
  );
}

function renderTable(cards) {
  const table = document.querySelector("#cardTable");

  if (cards.length === 0) {
    table.innerHTML = `<tr><td colspan="7"><div class="empty-state">没有找到匹配的储值卡</div></td></tr>`;
    return;
  }

  table.innerHTML = cards
    .map((card) => {
      const balance = getBalance(card);
      const isLow = balance < 300;

      return `
        <tr>
          <td class="customer-cell">
            <strong>${escapeHtml(card.customer)}</strong>
            <span>${escapeHtml(card.note || "无备注")}</span>
          </td>
          <td>${escapeHtml(card.cardNo)}</td>
          <td>${escapeHtml(card.type)}</td>
          <td>${formatMoney(Number(card.recharge))}</td>
          <td>${formatMoney(Number(card.spent))}</td>
          <td><strong>${formatMoney(balance)}</strong></td>
          <td><span class="status-pill ${isLow ? "low" : ""}">${isLow ? "需提醒" : "正常"}</span></td>
        </tr>
      `;
    })
    .join("");
}

function renderActivity(cards) {
  const list = document.querySelector("#activityList");
  const recentCards = [...cards]
    .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt))
    .slice(0, 5);

  list.innerHTML = recentCards
    .map(
      (card) => `
        <li>
          <strong>${escapeHtml(card.customer)} · ${escapeHtml(card.cardNo)}</strong>
          ${escapeHtml(card.updatedAt)} 更新，当前余额 ${formatMoney(getBalance(card))}
        </li>
      `
    )
    .join("");
}

function render() {
  const filteredCards = getFilteredCards();
  renderSummary(state.cards);
  renderTable(filteredCards);
  renderActivity(state.cards);
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

document.querySelector("#searchInput").addEventListener("input", (event) => {
  state.keyword = event.target.value;
  renderTable(getFilteredCards());
});

document.querySelector("#cardForm").addEventListener("submit", (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const formData = new FormData(form);

  state.cards.unshift({
    customer: formData.get("customer").trim(),
    cardNo: formData.get("cardNo").trim(),
    type: formData.get("type"),
    recharge: Number(formData.get("recharge")),
    spent: Number(formData.get("spent")),
    note: formData.get("note").trim(),
    updatedAt: new Date().toISOString().slice(0, 10),
  });

  form.reset();
  render();
});

document.querySelector("#resetButton").addEventListener("click", () => {
  state.cards = [...sampleCards];
  render();
});

document.querySelector("#exportButton").addEventListener("click", () => {
  const payload = JSON.stringify(state.cards, null, 2);
  const blob = new Blob([payload], { type: "application/json" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = `demo-account-cards-${new Date().toISOString().slice(0, 10)}.json`;
  link.click();
  URL.revokeObjectURL(link.href);
});

render();

const prices = [150, 0, 45, 320, 0, 85];
const banknotes = [500, 200, 100, 50, 20, 10, 5, 2, 1];

let receiptTotal = 0;
let amountToPay = 0;
let cashReceived = 0;

function resetAll() {
  location.reload();
}

// Етап 1: кошик, ПДВ 20% (for + continue)
function calculateCart() {
  receiptTotal = 0;
  let items = '';

  for (let i = 0; i < prices.length; i++) {
    if (prices[i] === 0) continue;

    receiptTotal += prices[i] * 1.2;
    items += '<p>Товар: ' + prices[i] + ' грн + ПДВ</p>';
  }

  receiptTotal = Math.round(receiptTotal * 100) / 100;
  document.getElementById('receiptItems').innerHTML = items;
  document.getElementById('receiptRawTotal').textContent = receiptTotal.toFixed(2) + ' грн';
  document.getElementById('couponInput').disabled = false;
  document.getElementById('btnValidateCoupon').disabled = false;
  console.log('Етап 1. Сума чека: ' + receiptTotal.toFixed(2) + ' грн');
}

// Етап 2: купон (for...of, без масивів)
function validateCoupon() {
  const coupon = document.getElementById('couponInput').value;
  let digits = 0;
  let letters = 0;
  let valid = coupon.length > 0;

  for (const symbol of coupon) {
    if (symbol === '-') continue;

    if (symbol >= '0' && symbol <= '9') {
      digits++;
    } else if (
      (symbol >= 'A' && symbol <= 'Z') ||
      (symbol >= 'a' && symbol <= 'z')
    ) {
      letters++;
    } else {
      valid = false;
      break;
    }
  }

  const message = document.getElementById('couponMsg');
  if (valid) {
    message.textContent = 'Купон коректний. Цифр: ' + digits + ', латинських літер: ' + letters + '.';
    console.log('Етап 2. Купон коректний.');
  } else {
    message.textContent = 'Помилка зчитування купона.';
    console.log('Етап 2. Помилка зчитування купона.');
  }

  document.getElementById('couponInput').disabled = true;
  document.getElementById('btnValidateCoupon').disabled = true;
  document.getElementById('btnApplyBonuses').disabled = false;
}

// Етап 3: бонуси (while)
function applyBonuses() {
  let balance = Number(document.getElementById('bonusBalanceInput').value);
  let discount = 0;
  const step = 50;

  while (balance >= step && discount + step <= receiptTotal * 0.5) {
    balance -= step;
    discount += step;
  }

  amountToPay = receiptTotal - discount;
  document.getElementById('bonusBalanceInput').value = balance;
  document.getElementById('receiptDiscount').textContent = '-' + discount.toFixed(2) + ' грн';
  document.getElementById('receiptToPay').textContent = amountToPay.toFixed(2) + ' грн';
  document.getElementById('bonusStepsContainer').textContent =
    'Списано ' + discount + ' бонусів. Залишок: ' + balance + '.';
  document.getElementById('bonusStepsContainer').classList.remove('hidden');
  document.getElementById('btnApplyBonuses').disabled = true;
  document.getElementById('cashInput').disabled = false;
  document.getElementById('btnValidateCash').disabled = false;
  console.log('Етап 3. До сплати: ' + amountToPay.toFixed(2) + ' грн');
}

// Етап 4: готівка (do...while)
function validateCashInput() {
  const input = document.getElementById('cashInput');
  let text = input.value;
  let cash;

  do {
    cash = Number(text);
    if (
      text.trim() === '' ||
      !Number.isFinite(cash) ||
      cash < 0 ||
      cash < amountToPay
    ) {
      text = prompt('Введіть суму не менше ' + amountToPay.toFixed(2) + ' грн:') || '';
    }
  } while (
    text.trim() === '' ||
    !Number.isFinite(Number(text)) ||
    Number(text) < 0 ||
    Number(text) < amountToPay
  );

  cashReceived = Number(text);
  input.value = cashReceived;
  input.disabled = true;
  document.getElementById('receiptCash').textContent = cashReceived.toFixed(2) + ' грн';
  document.getElementById('validationMsg').textContent = 'Готівку прийнято.';
  document.getElementById('btnValidateCash').disabled = true;
  document.getElementById('btnCalculateChange').disabled = false;
}

// Етап 5: решта банкнотами (while)
function calculateChange() {
  let change = Math.round((cashReceived - amountToPay) * 100) / 100;
  let i = 0;
  const result = document.getElementById('banknotesResult');
  result.innerHTML = '';

  while (i < banknotes.length) {
    const value = banknotes[i];
    const count = Math.floor(change / value);

    if (count > 0) {
      result.innerHTML += '<div>' + value + ' грн: ' + count + ' шт.</div>';
      change = Math.round((change % value) * 100) / 100;
    }

    i++;
  }

  document.getElementById('receiptChange').textContent =
    (cashReceived - amountToPay).toFixed(2) + ' грн';
  if (change > 0) {
    result.innerHTML += '<p>Залишок менше 1 грн: ' + change.toFixed(2) + ' грн</p>';
  }
  document.getElementById('btnCalculateChange').disabled = true;
}

document.getElementById('cartChips').innerHTML =
  prices.map(function (price) {
    return '<span class="px-3 py-1 rounded-full bg-slate-100 text-slate-700 text-xs font-semibold">' +
      price + ' грн</span>';
  }).join('');


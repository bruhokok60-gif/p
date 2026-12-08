const cartPrices = [150, 0, 45, 320, 0, 85];
const noteDenominations = [500, 200, 100, 50, 20, 10, 5, 2, 1];

let receiptTotal = null;
let bonusDiscount = 0;
let amountToPay = null;
let cashReceived = null;
let changeAmount = null;

const money = (amount) => `${amount.toFixed(2)} грн`;

function resetAll() {
  receiptTotal = null;
  bonusDiscount = 0;
  amountToPay = null;
  cashReceived = null;
  changeAmount = null;

  document.getElementById('cartChips').innerHTML = cartPrices
    .map((price) => `<span class="px-3 py-1 rounded-full bg-slate-100 text-slate-700 text-xs font-semibold">${price} грн</span>`)
    .join('');
  document.getElementById('receiptItems').innerHTML = '<p class="text-slate-400 italic">Натисніть "Розрахувати кошик"...</p>';
  document.getElementById('receiptRawTotal').textContent = '0.00 грн';
  document.getElementById('receiptDiscount').textContent = '-0.00 грн';
  document.getElementById('receiptToPay').textContent = '0.00 грн';
  document.getElementById('receiptCash').textContent = '0.00 грн';
  document.getElementById('receiptChange').textContent = '0.00 грн';

  document.getElementById('couponInput').value = '';
  document.getElementById('couponInput').disabled = true;
  document.getElementById('btnValidateCoupon').disabled = true;
  document.getElementById('couponMsg').textContent = '';
  document.getElementById('bonusBalanceInput').value = '380';
  document.getElementById('btnApplyBonuses').disabled = true;
  document.getElementById('bonusStepsContainer').innerHTML = '';
  document.getElementById('bonusStepsContainer').classList.add('hidden');
  document.getElementById('cashInput').value = '';
  document.getElementById('cashInput').disabled = true;
  document.getElementById('btnValidateCash').disabled = true;
  document.getElementById('validationMsg').textContent = '';
  document.getElementById('btnCalculateChange').disabled = true;
  document.getElementById('banknotesResult').innerHTML = '';
}

function calculateCart() {
  receiptTotal = 0;
  let receiptRows = '';

  for (let i = 0; i < cartPrices.length; i += 1) {
    const price = cartPrices[i];
    if (price === 0) continue;

    const priceWithVat = price * 1.2;
    receiptTotal += priceWithVat;
    receiptRows += `<div class="flex justify-between"><span>Товар ${i + 1} (${price} + ПДВ)</span><span>${priceWithVat.toFixed(2)} грн</span></div>`;
  }

  receiptTotal = Math.round((receiptTotal + Number.EPSILON) * 100) / 100;
  document.getElementById('receiptItems').innerHTML = receiptRows;
  document.getElementById('receiptRawTotal').textContent = money(receiptTotal);
  document.getElementById('couponInput').disabled = false;
  document.getElementById('btnValidateCoupon').disabled = false;
  console.log(`Етап 1 — загальна сума чека з ПДВ: ${money(receiptTotal)}`);
}

function validateCoupon() {
  const coupon = document.getElementById('couponInput').value;
  let digitCount = 0;
  let latinLetterCount = 0;
  let hasForbiddenSymbol = coupon.length === 0;

  for (const character of coupon) {
    if (character === '-') continue;

    if (character >= '0' && character <= '9') {
      digitCount += 1;
    } else if (
      (character >= 'A' && character <= 'Z') ||
      (character >= 'a' && character <= 'z')
    ) {
      latinLetterCount += 1;
    } else {
      hasForbiddenSymbol = true;
      break;
    }
  }

  const couponMessage = document.getElementById('couponMsg');
  if (hasForbiddenSymbol) {
    couponMessage.textContent = 'Помилка зчитування купона: порожній код або заборонений символ.';
    console.log('Етап 2 — помилка зчитування купона.');
  } else {
    couponMessage.textContent = `Купон зчитано: цифр — ${digitCount}, латинських літер — ${latinLetterCount}.`;
    console.log(`Етап 2 — цифр: ${digitCount}; латинських літер: ${latinLetterCount}.`);
  }

  document.getElementById('btnValidateCoupon').disabled = true;
  document.getElementById('couponInput').disabled = true;
  document.getElementById('btnApplyBonuses').disabled = false;
}

function applyBonuses() {
  const bonusBalanceInput = document.getElementById('bonusBalanceInput');
  let bonusBalance = Number(bonusBalanceInput.value);
  const bonusStep = 50;
  const stepsContainer = document.getElementById('bonusStepsContainer');

  if (!Number.isFinite(bonusBalance) || bonusBalance < 0) {
    stepsContainer.textContent = 'Введіть коректний невід’ємний баланс бонусів.';
    stepsContainer.classList.remove('hidden');
    return;
  }

  bonusDiscount = 0;
  stepsContainer.innerHTML = '';
  stepsContainer.classList.remove('hidden');

  while (
    bonusBalance >= bonusStep &&
    bonusDiscount + bonusStep <= receiptTotal * 0.5
  ) {
    bonusBalance -= bonusStep;
    bonusDiscount += bonusStep;
    const stepLine = document.createElement('p');
    stepLine.textContent = `Списано 50 балів: знижка ${bonusDiscount} грн, на картці ${bonusBalance} балів.`;
    stepsContainer.append(stepLine);
  }

  bonusBalanceInput.value = String(bonusBalance);
  amountToPay = Math.round((receiptTotal - bonusDiscount + Number.EPSILON) * 100) / 100;
  document.getElementById('receiptDiscount').textContent = `-${money(bonusDiscount)}`;
  document.getElementById('receiptToPay').textContent = money(amountToPay);
  document.getElementById('cashInput').disabled = false;
  document.getElementById('btnValidateCash').disabled = false;
  document.getElementById('btnApplyBonuses').disabled = true;
  console.log(`Етап 3 — бонусна знижка: ${money(bonusDiscount)}; до сплати: ${money(amountToPay)}.`);
}

function validateCashInput() {
  const cashInput = document.getElementById('cashInput');
  const validationMessage = document.getElementById('validationMsg');
  let cashText = cashInput.value;
  let parsedCash;

  do {
    parsedCash = Number(cashText);
    if (
      cashText.trim() === '' ||
      !Number.isFinite(parsedCash) ||
      parsedCash < 0 ||
      parsedCash < amountToPay
    ) {
      validationMessage.textContent = `Внесіть коректну суму не менше ${money(amountToPay)}.`;
      cashText = prompt(`Внесіть коректну суму готівки (не менше ${money(amountToPay)}):`) ?? '';
    }
  } while (
    cashText.trim() === '' ||
    !Number.isFinite(Number(cashText)) ||
    Number(cashText) < 0 ||
    Number(cashText) < amountToPay
  );

  cashReceived = Math.round((Number(cashText) + Number.EPSILON) * 100) / 100;
  cashInput.value = String(cashReceived);
  cashInput.disabled = true;
  validationMessage.textContent = `Прийнято ${money(cashReceived)}.`;
  document.getElementById('receiptCash').textContent = money(cashReceived);
  document.getElementById('btnValidateCash').disabled = true;
  document.getElementById('btnCalculateChange').disabled = false;
  console.log(`Етап 4 — прийнято готівку: ${money(cashReceived)}.`);
}

function calculateChange() {
  changeAmount = Math.round((cashReceived - amountToPay + Number.EPSILON) * 100) / 100;
  document.getElementById('receiptChange').textContent = money(changeAmount);
  const result = document.getElementById('banknotesResult');
  result.innerHTML = '';
  console.log(`Етап 5 — решта: ${money(changeAmount)}.`);

  let denominationIndex = 0;
  while (denominationIndex < noteDenominations.length) {
    const denomination = noteDenominations[denominationIndex];
    const noteCount = Math.floor(changeAmount / denomination);

    if (noteCount > 0) {
      const note = document.createElement('div');
      note.className = 'rounded-lg bg-purple-50 p-2 text-center text-xs';
      note.innerHTML = `<strong>${denomination} грн</strong><br>${noteCount} шт.`;
      result.append(note);
      console.log(`Банкнот ${denomination} грн: ${noteCount}.`);
      changeAmount = Math.round((changeAmount % denomination + Number.EPSILON) * 100) / 100;
    }

    denominationIndex += 1;
  }

  if (changeAmount > 0) {
    const remainder = document.createElement('p');
    remainder.className = 'col-span-full text-xs text-slate-500';
    remainder.textContent = `Залишок, який не покривають задані номінали: ${money(changeAmount)}.`;
    result.append(remainder);
    console.log(`Залишок менше 1 грн: ${money(changeAmount)}.`);
  }

  document.getElementById('btnCalculateChange').disabled = true;
}

resetAll();

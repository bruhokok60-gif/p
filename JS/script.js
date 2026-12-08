var prices = [150, 0, 45, 320, 0, 85];
var total = 0;

function calculateTotal() {
  for (var i = 0; i < prices.length; i++) {
    if (prices[i] === 0) {
      continue;
    }

    total = total + prices[i] * 1.2;
  }

  total = Math.round(total * 100) / 100;
  console.log('Этап 1. Сумма чека: ' + total.toFixed(2) + ' грн');
}

function checkCoupon() {
  var coupon = prompt('Введите купон, например SALE-2024-UA') || '';
  var digits = 0;
  var letters = 0;
  var valid = true;

  for (var symbol of coupon) {
    if (symbol === '-') {
      continue;
    }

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

  if (valid && coupon !== '') {
    console.log('Этап 2. Купон верный. Цифр: ' + digits + ', букв: ' + letters);
  } else {
    console.log('Этап 2. Ошибка чтения купона.');
  }
}

function useBonuses() {
  var balance = 380;
  var discount = 0;

  while (balance >= 50 && discount + 50 <= total * 0.5) {
    balance = balance - 50;
    discount = discount + 50;
  }

  total = total - discount;
  console.log('Этап 3. Скидка бонусами: ' + discount + ' грн');
  console.log('К оплате: ' + total.toFixed(2) + ' грн');
}

function getCash() {
  var input;
  var cash;

  do {
    input = prompt('Введите сумму не меньше ' + total.toFixed(2) + ' грн');
    cash = Number(input);
  } while (
    input === null ||
    input.trim() === '' ||
    isNaN(cash) ||
    !isFinite(cash) ||
    cash < 0 ||
    cash < total
  );

  console.log('Этап 4. Получено: ' + cash.toFixed(2) + ' грн');
  return cash;
}

function giveChange(cash) {
  var change = Math.round((cash - total) * 100) / 100;
  var banknotes = [500, 200, 100, 50, 20, 10, 5, 2, 1];
  var i = 0;

  console.log('Этап 5. Сдача: ' + change.toFixed(2) + ' грн');

  while (i < banknotes.length) {
    var note = banknotes[i];
    var count = Math.floor(change / note);

    if (count > 0) {
      console.log(note + ' грн: ' + count + ' шт.');
      change = Math.round((change % note) * 100) / 100;
    }

    i++;
  }

  if (change > 0) {
    console.log('Остаток меньше 1 грн: ' + change.toFixed(2) + ' грн');
  }
}

function startCheckout() {
  calculateTotal();
  checkCoupon();
  useBonuses();
  var cash = getCash();
  giveChange(cash);
}

startCheckout();


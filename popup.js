const API_BASE = 'https://v6.exchangerate-api.com/v6/a8f24924cf93c206475c6284/latest/';

const currencyNames = {
  CNY: '人民币',
  USD: '美元',
  EUR: '欧元',
  JPY: '日元',
  GBP: '英镑',
  HKD: '港币',
  KRW: '韩元',
  AUD: '澳元',
  CAD: '加元',
  SGD: '新加坡元',
  CHF: '瑞士法郎',
  THB: '泰铢',
  RUB: '俄罗斯卢布',
  INR: '印度卢比',
  NZD: '新西兰元',
  TWD: '新台币',
  VND: '越南盾',
  MYR: '马来西亚林吉特',
  PHP: '菲律宾比索',
  IDR: '印度尼西亚盾',
  AED: '阿联酋迪拉姆',
  SAR: '沙特里亚尔',
  ARS: '阿根廷比索',
  BDT: '孟加拉塔卡',
  BGN: '保加利亚列弗',
  BHD: '巴林第纳尔',
  BRL: '巴西雷亚尔',
  CLP: '智利比索',
  COP: '哥伦比亚比索',
  CRC: '哥斯达黎加科朗',
  CZK: '捷克克朗',
  DKK: '丹麦克朗',
  EGP: '埃及镑',
  GEL: '格鲁吉亚拉里',
  GHS: '加纳塞地',
  HUF: '匈牙利福林',
  ILS: '以色列新谢克尔',
  KES: '肯尼亚先令',
  LKR: '斯里兰卡卢比',
  MAD: '摩洛哥迪拉姆',
  MXN: '墨西哥比索',
  NGN: '尼日利亚奈拉',
  NOK: '挪威克朗',
  NPR: '尼泊尔卢比',
  OMR: '阿曼里亚尔',
  PEN: '秘鲁索尔',
  PKR: '巴基斯坦卢比',
  PLN: '波兰兹罗提',
  RON: '罗马尼亚列伊',
  SEK: '瑞典克朗',
  TRY: '土耳其里拉',
  TZS: '坦桑尼亚先令',
  UAH: '乌克兰格里夫纳',
  UGX: '乌干达先令',
  UYU: '乌拉圭比索',
  ZAR: '南非兰特',
  ZMW: '赞比亚克瓦查'
};

const preferredOrder = ['CNY', 'USD', 'EUR', 'JPY', 'GBP', 'HKD'];

const amountInput = document.getElementById('amount');
const fromSelect = document.getElementById('from-currency');
const toSelect = document.getElementById('to-currency');
const fromDisplay = document.getElementById('from-currency-display');
const toDisplay = document.getElementById('to-currency-display');
const fromOptions = document.getElementById('from-currency-options');
const toOptions = document.getElementById('to-currency-options');
const fromTrigger = document.getElementById('from-currency-trigger');
const toTrigger = document.getElementById('to-currency-trigger');
const fromWrapper = document.getElementById('from-currency-wrapper');
const toWrapper = document.getElementById('to-currency-wrapper');
const swapBtn = document.getElementById('swap-btn');
const convertBtn = document.getElementById('convert-btn');
const resultAmountEl = document.getElementById('result-amount');
const resultCurrencyEl = document.getElementById('result-currency');
const exchangeRateEl = document.getElementById('exchange-rate');
const inverseRateEl = document.getElementById('inverse-rate');
const lastUpdatedEl = document.getElementById('last-updated');
const errorMessageEl = document.getElementById('error-message');
const statusDot = document.getElementById('status-dot');

let ratesData = null;
let currencies = [];

function formatAmount(num) {
  // 兑换金额保留 2 位小数
  return new Intl.NumberFormat('zh-CN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(num);
}

function formatRate(num) {
  // 汇率保留 4 位小数
  return new Intl.NumberFormat('zh-CN', {
    minimumFractionDigits: 4,
    maximumFractionDigits: 4
  }).format(num);
}

function getCountryCode(currencyCode) {
  const exceptions = {
    EUR: 'EU',
    GBP: 'GB',
    CHF: 'CH'
  };
  return exceptions[currencyCode] || currencyCode.slice(0, 2);
}

function getFlagImg(currencyCode) {
  const countryCode = getCountryCode(currencyCode).toLowerCase();
  return `<img src="flags/${countryCode}.png" alt="" class="flag-icon">`;
}

function setStatus(state) {
  statusDot.className = 'status-dot';
  if (state === 'online') statusDot.classList.add('online');
  else if (state === 'offline') statusDot.classList.add('offline');
}

function showError(message) {
  errorMessageEl.textContent = message;
  errorMessageEl.classList.remove('hidden');
  setStatus('offline');
}

function hideError() {
  errorMessageEl.classList.add('hidden');
}

function populateSelect(select, optionsContainer, displayEl, selected) {
  select.innerHTML = '';
  optionsContainer.innerHTML = '';

  if (currencies.length === 0) return;
  if (!currencies.includes(selected)) selected = currencies[0];

  const sortedCurrencies = [...currencies].sort((a, b) => {
    const aIdx = preferredOrder.indexOf(a);
    const bIdx = preferredOrder.indexOf(b);
    if (aIdx !== -1 && bIdx !== -1) return aIdx - bIdx;
    if (aIdx !== -1) return -1;
    if (bIdx !== -1) return 1;
    return a.localeCompare(b);
  });

  sortedCurrencies.forEach(code => {
    const label = `${getFlagImg(code)} ${currencyNames[code] || code}`;

    const option = document.createElement('option');
    option.value = code;
    option.textContent = currencyNames[code] || code;
    if (code === selected) option.selected = true;
    select.appendChild(option);

    const item = document.createElement('div');
    item.className = 'custom-select-option';
    item.innerHTML = label;
    item.dataset.value = code;
    if (code === selected) item.classList.add('selected');
    item.addEventListener('click', () => {
      select.value = code;
      select.dispatchEvent(new Event('change', { bubbles: true }));
      closeAllSelects();
    });
    optionsContainer.appendChild(item);
  });

  displayEl.innerHTML = `${getFlagImg(selected)} ${currencyNames[selected] || selected}`;
}

function closeAllSelects() {
  document.querySelectorAll('.custom-select').forEach(wrapper => {
    wrapper.classList.remove('open');
    wrapper.querySelector('.custom-select-options').classList.add('hidden');
  });
}

function updateCustomSelect(select, optionsContainer, displayEl) {
  const value = select.value;
  displayEl.innerHTML = `${getFlagImg(value)} ${currencyNames[value] || value}`;
  optionsContainer.querySelectorAll('.custom-select-option').forEach(item => {
    item.classList.toggle('selected', item.dataset.value === value);
  });
}

function toggleSelect(wrapper, optionsContainer) {
  const isOpen = wrapper.classList.contains('open');
  closeAllSelects();
  if (!isOpen) {
    wrapper.classList.add('open');
    optionsContainer.classList.remove('hidden');
    const selected = optionsContainer.querySelector('.custom-select-option.selected');
    if (selected) selected.scrollIntoView({ block: 'nearest' });
  }
}

fromTrigger.addEventListener('click', (e) => {
  e.stopPropagation();
  toggleSelect(fromWrapper, fromOptions);
});

toTrigger.addEventListener('click', (e) => {
  e.stopPropagation();
  toggleSelect(toWrapper, toOptions);
});

fromOptions.addEventListener('click', (e) => e.stopPropagation());
toOptions.addEventListener('click', (e) => e.stopPropagation());

document.addEventListener('click', () => closeAllSelects());

async function fetchRates(base = 'USD') {
  setStatus('loading');
  hideError();

  try {
    const response = await fetch(`${API_BASE}${base}`);
    if (!response.ok) throw new Error(`网络错误：${response.status}`);
    const data = await response.json();

    if (data.result !== 'success' || !data.conversion_rates) {
      throw new Error(data['error-type'] || 'API 返回数据异常');
    }

    ratesData = data;
    currencies = Object.keys(data.conversion_rates).filter(code => currencyNames[code]);

    await chrome.storage.local.set({
      ratesData: data,
      lastUpdated: data.time_last_update_utc || new Date().toISOString()
    });

    setStatus('online');
    return data;
  } catch (error) {
    console.error('获取汇率失败：', error);

    const stored = await chrome.storage.local.get(['ratesData', 'lastUpdated']);
    if (stored.ratesData && stored.ratesData.conversion_rates) {
      ratesData = stored.ratesData;
      currencies = Object.keys(stored.ratesData.conversion_rates).filter(code => currencyNames[code]);
      showError('获取最新汇率失败，已显示缓存数据。请检查网络连接。');
      return stored.ratesData;
    }

    showError('获取汇率失败，请检查网络连接。');
    throw error;
  }
}

function getRate(from, to) {
  if (!ratesData || !ratesData.conversion_rates) return null;
  const baseRate = ratesData.conversion_rates[from];
  const targetRate = ratesData.conversion_rates[to];
  if (!baseRate || !targetRate) return null;
  // 汇率保留 4 位小数参与计算
  return parseFloat((targetRate / baseRate).toFixed(4));
}

function convert() {
  const amount = parseFloat(amountInput.value);
  const from = fromSelect.value;
  const to = toSelect.value;

  if (isNaN(amount) || amount < 0) {
    resultAmountEl.textContent = '--';
    resultCurrencyEl.textContent = '';
    exchangeRateEl.textContent = '1 -- = --';
    inverseRateEl.textContent = '1 -- = --';
    return;
  }

  const rate = getRate(from, to);
  if (!rate) {
    showError('无法计算该货币对的汇率。');
    return;
  }

  const result = amount * rate;
  resultAmountEl.textContent = formatAmount(result);
  resultCurrencyEl.innerHTML = `${getFlagImg(to)} ${currencyNames[to] || to}`;
  exchangeRateEl.innerHTML = `1 ${getFlagImg(from)} = ${formatRate(rate)} ${getFlagImg(to)}`;
  inverseRateEl.innerHTML = `1 ${getFlagImg(to)} = ${formatRate(1 / rate)} ${getFlagImg(from)}`;
}

async function initialize() {
  try {
    const stored = await chrome.storage.local.get(['ratesData', 'lastUpdated', 'fromCurrency', 'toCurrency', 'amount']);

    // 兼容旧版本缓存：只有包含 conversion_rates 的 v6 结构才使用
    if (stored.ratesData && stored.ratesData.conversion_rates) {
      ratesData = stored.ratesData;
      currencies = Object.keys(stored.ratesData.conversion_rates).filter(code => currencyNames[code]);
      lastUpdatedEl.textContent = `更新时间：${new Date(stored.lastUpdated).toLocaleString('zh-CN')}`;
      setStatus('online');
    }

    const savedFrom = currencies.includes(stored.fromCurrency) ? stored.fromCurrency : (currencies[0] || 'USD');
    const savedTo = currencies.includes(stored.toCurrency) ? stored.toCurrency : ((currencies[1] || currencies[0]) || 'CNY');
    const savedAmount = stored.amount || 100;

    if (currencies.length === 0) {
      await fetchRates('USD');
    }

    populateSelect(fromSelect, fromOptions, fromDisplay, savedFrom);
    populateSelect(toSelect, toOptions, toDisplay, savedTo);
    amountInput.value = savedAmount;

    convert();

    // 刷新汇率以获取最新数据
    await fetchRates(fromSelect.value);
    populateSelect(fromSelect, fromOptions, fromDisplay, fromSelect.value);
    populateSelect(toSelect, toOptions, toDisplay, toSelect.value);
    convert();
    const updateTime = ratesData.time_last_update_utc || ratesData.date || stored.lastUpdated;
    lastUpdatedEl.textContent = `更新时间：${new Date(updateTime).toLocaleString('zh-CN')}`;
  } catch (error) {
    console.error('初始化失败：', error);
    showError('初始化失败：' + error.message);
  }
}

function savePreferences() {
  chrome.storage.local.set({
    fromCurrency: fromSelect.value,
    toCurrency: toSelect.value,
    amount: amountInput.value
  });
}

amountInput.addEventListener('input', () => {
  convert();
  savePreferences();
});

fromSelect.addEventListener('change', () => {
  updateCustomSelect(fromSelect, fromOptions, fromDisplay);
  convert();
  savePreferences();
});

toSelect.addEventListener('change', () => {
  updateCustomSelect(toSelect, toOptions, toDisplay);
  convert();
  savePreferences();
});

swapBtn.addEventListener('click', () => {
  const temp = fromSelect.value;
  fromSelect.value = toSelect.value;
  toSelect.value = temp;
  updateCustomSelect(fromSelect, fromOptions, fromDisplay);
  updateCustomSelect(toSelect, toOptions, toDisplay);
  convert();
  savePreferences();
});

convertBtn.addEventListener('click', async () => {
  const originalText = convertBtn.textContent;
  convertBtn.disabled = true;
  convertBtn.innerHTML = '<span class="spinner"></span>更新中...';

  try {
    await fetchRates(fromSelect.value);
    convert();
    lastUpdatedEl.textContent = `更新时间：${new Date(ratesData.time_last_update_utc || ratesData.date).toLocaleString('zh-CN')}`;
  } catch (error) {
    // 错误已在 fetchRates 中处理
  } finally {
    convertBtn.disabled = false;
    convertBtn.textContent = originalText;
  }
});

initialize();

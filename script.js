// script.js - With Nigerian Naira (NGN) support
document.addEventListener('DOMContentLoaded', function() {
    // DOM Elements
    const amountInput = document.getElementById('amount');
    const fromCurrencySelect = document.getElementById('from-currency');
    const toCurrencySelect = document.getElementById('to-currency');
    const convertButton = document.getElementById('convert-btn');
    const swapButton = document.getElementById('swap-currencies');
    const convertedAmountElement = document.getElementById('converted-amount');
    const exchangeRateElement = document.getElementById('exchange-rate-display');
    const fromSymbolElement = document.getElementById('from-symbol');
    const toSymbolElement = document.getElementById('to-symbol');
    const rateUpdateTimeElement = document.getElementById('rate-update-time');
    const historyListElement = document.getElementById('history-list');
    const clearHistoryButton = document.getElementById('clear-history');
    
    // API Configuration - Using Frankfurter API (No API key needed)
    const BASE_URL = 'https://api.frankfurter.app';
    
    // Currency symbols mapping
    const currencySymbols = {
        'USD': '$',
        'EUR': '€',
        'GBP': '£',
        'JPY': '¥',
        'CAD': 'C$',
        'AUD': 'A$',
        'CHF': 'CHF',
        'CNY': '¥',
        'INR': '₹',
        'NGN': '₦',
        'NZD': 'NZ$',
        'KRW': '₩',
        'RUB': '₽',
        'BRL': 'R$',
        'ZAR': 'R',
        'MXN': '$',
        'SGD': 'S$',
        'HKD': 'HK$',
        'AED': 'د.إ'
    };
    
    // Currency full names for better display
    const currencyNames = {
        'USD': 'United States Dollar',
        'EUR': 'Euro',
        'GBP': 'British Pound',
        'JPY': 'Japanese Yen',
        'CAD': 'Canadian Dollar',
        'AUD': 'Australian Dollar',
        'CHF': 'Swiss Franc',
        'CNY': 'Chinese Yuan',
        'INR': 'Indian Rupee',
        'NGN': 'Nigerian Naira'
    };
    
    // Store exchange rates
    let exchangeRates = {};
    let lastUpdated = null;
    
    // Store conversion history
    let conversionHistory = JSON.parse(localStorage.getItem('conversionHistory')) || [];
    
    // Initialize the app
    function init() {
        populateCurrencyDropdowns();
        loadExchangeRates();
        updateCurrencySymbols();
        renderHistory();
        
        // Event listeners
        amountInput.addEventListener('input', convertCurrency);
        fromCurrencySelect.addEventListener('change', () => {
            updateCurrencySymbols();
            convertCurrency();
        });
        toCurrencySelect.addEventListener('change', () => {
            updateCurrencySymbols();
            convertCurrency();
        });
        convertButton.addEventListener('click', convertCurrency);
        swapButton.addEventListener('click', swapCurrencies);
        clearHistoryButton.addEventListener('click', clearHistory);
    }
    
    // Populate currency dropdowns with all supported currencies
    function populateCurrencyDropdowns() {
        const currencies = [
            'USD', 'EUR', 'GBP', 'JPY', 'CAD', 'AUD', 'CHF', 'CNY', 'INR', 'NGN'
        ];
        
        // Clear existing options
        fromCurrencySelect.innerHTML = '';
        toCurrencySelect.innerHTML = '';
        
        // Add options to both dropdowns
        currencies.forEach(currency => {
            const option1 = document.createElement('option');
            option1.value = currency;
            option1.textContent = `${currency} - ${currencyNames[currency] || currency}`;
            
            const option2 = document.createElement('option');
            option2.value = currency;
            option2.textContent = `${currency} - ${currencyNames[currency] || currency}`;
            
            // Set USD as default "from" currency
            if (currency === 'USD') {
                option1.selected = true;
            }
            
            // Set NGN as default "to" currency
            if (currency === 'NGN') {
                option2.selected = true;
            }
            
            fromCurrencySelect.appendChild(option1);
            toCurrencySelect.appendChild(option2);
        });
    }
    
    // Fetch exchange rates from Frankfurter API
    async function loadExchangeRates() {
        try {
            // Note: Frankfurter API doesn't support NGN directly
            // We'll use a workaround with USD as base
            const response = await fetch(`${BASE_URL}/latest?from=USD`);
            
            if (!response.ok) {
                throw new Error('Failed to fetch exchange rates');
            }
            
            const data = await response.json();
            
            // Frankfurter API doesn't include NGN, so we need to add it
            // Using approximate rate (you might want to get this from another source)
            exchangeRates = data.rates;
            exchangeRates['USD'] = 1;
            
            // Add NGN rate (approximate rate as of 2024)
            // Note: For accurate NGN rates, you might need another API
            exchangeRates['NGN'] = 1500; // Approximate rate
            
            lastUpdated = new Date();
            
            // Update the display with real data
            updateRateDisplay();
            convertCurrency();
            
        } catch (error) {
            console.error('Error fetching exchange rates:', error);
            // Use mock data as fallback
            useMockExchangeRates();
        }
    }
    
    // Get accurate NGN rates from alternative source
    async function fetchNGNRate() {
        try {
            // Alternative API for NGN rates (example using ExchangeRate-API if you have a key)
            // const response = await fetch(`https://v6.exchangerate-api.com/v6/YOUR_API_KEY/latest/NGN`);
            // Or use a free alternative API
            
            // For now, we'll use a fixed rate or get from another free source
            // You can implement this based on the API you choose
            
            return 1500; // Fallback rate
        } catch (error) {
            console.error('Error fetching NGN rate:', error);
            return 1500; // Fallback rate
        }
    }
    
    // Convert currency using API
    async function convertCurrencyWithAPI() {
        const amount = parseFloat(amountInput.value) || 0;
        const fromCurrency = fromCurrencySelect.value;
        const toCurrency = toCurrencySelect.value;
        
        // Don't convert if same currency or amount is 0
        if (fromCurrency === toCurrency || amount === 0) {
            const sameCurrencyAmount = fromCurrency === toCurrency ? amount : 0;
            convertedAmountElement.textContent = sameCurrencyAmount.toFixed(2);
            exchangeRateElement.textContent = `1 ${fromCurrency} = 1.0000 ${toCurrency}`;
            return;
        }
        
        // Special handling for NGN since Frankfurter doesn't support it
        if (fromCurrency === 'NGN' || toCurrency === 'NGN') {
            convertWithNGN(amount, fromCurrency, toCurrency);
            return;
        }
        
        try {
            // Use Frankfurter API for conversion (for non-NGN currencies)
            const response = await fetch(
                `${BASE_URL}/latest?amount=${amount}&from=${fromCurrency}&to=${toCurrency}`
            );
            
            if (!response.ok) {
                throw new Error('Conversion failed');
            }
            
            const data = await response.json();
            const convertedAmount = data.rates[toCurrency];
            
            // Display results
            displayConversionResult(amount, fromCurrency, toCurrency, convertedAmount);
            
        } catch (error) {
            console.error('Error converting currency:', error);
            // Fall back to client-side calculation if API fails
            convertCurrencyClientSide();
        }
    }
    
    // Handle conversions involving NGN
    function convertWithNGN(amount, fromCurrency, toCurrency) {
        // Since Frankfurter doesn't support NGN, we calculate manually
        // Using USD as intermediary currency
        
        if (fromCurrency === 'NGN' && toCurrency === 'NGN') {
            convertedAmountElement.textContent = amount.toFixed(2);
            exchangeRateElement.textContent = `1 NGN = 1.0000 NGN`;
            return;
        }
        
        // Get the NGN rate (from our stored rates or mock data)
        const ngnRate = exchangeRates['NGN'] || 1500;
        
        let convertedAmount, exchangeRate;
        
        if (fromCurrency === 'NGN') {
            // Convert from NGN to other currency
            const amountInUSD = amount / ngnRate;
            const targetRate = exchangeRates[toCurrency] || 1;
            convertedAmount = amountInUSD * targetRate;
            exchangeRate = targetRate / ngnRate;
        } else {
            // Convert from other currency to NGN
            const fromRate = exchangeRates[fromCurrency] || 1;
            const amountInUSD = amount / fromRate;
            convertedAmount = amountInUSD * ngnRate;
            exchangeRate = ngnRate / fromRate;
        }
        
        displayConversionResult(amount, fromCurrency, toCurrency, convertedAmount, exchangeRate);
    }
    
    // Display conversion result
    function displayConversionResult(amount, fromCurrency, toCurrency, convertedAmount, customRate = null) {
        // Display converted amount
        convertedAmountElement.textContent = convertedAmount.toFixed(2);
        
        // Calculate and display exchange rate
        const exchangeRate = customRate || (convertedAmount / amount);
        exchangeRateElement.textContent = `1 ${fromCurrency} = ${exchangeRate.toFixed(4)} ${toCurrency}`;
        
        // Add to history
        if (amount > 0 && fromCurrency !== toCurrency) {
            addToHistory(amount, fromCurrency, toCurrency, convertedAmount, exchangeRate);
        }
    }
    
    // Fallback: Convert using cached rates
    function convertCurrencyClientSide() {
        const amount = parseFloat(amountInput.value) || 0;
        const fromCurrency = fromCurrencySelect.value;
        const toCurrency = toCurrencySelect.value;
        
        // Don't convert if same currency
        if (fromCurrency === toCurrency) {
            convertedAmountElement.textContent = amount.toFixed(2);
            exchangeRateElement.textContent = `1 ${fromCurrency} = 1.0000 ${toCurrency}`;
            return;
        }
        
        // Check if we have exchange rates
        if (!exchangeRates[fromCurrency] || !exchangeRates[toCurrency]) {
            convertedAmountElement.textContent = '0.00';
            exchangeRateElement.textContent = 'Exchange rates not available';
            return;
        }
        
        // Calculate conversion using USD as base
        const fromRate = exchangeRates[fromCurrency];
        const toRate = exchangeRates[toCurrency];
        
        // Convert to USD first, then to target currency
        const amountInUSD = amount / fromRate;
        const convertedAmount = amountInUSD * toRate;
        
        // Display results
        displayConversionResult(amount, fromCurrency, toCurrency, convertedAmount);
    }
    
    // Choose which conversion method to use
    function convertCurrency() {
        // Use API for conversion for better accuracy
        convertCurrencyWithAPI();
    }
    
    // Fallback mock exchange rates - Added NGN
    function useMockExchangeRates() {
        exchangeRates = {
            'USD': 1,
            'EUR': 0.92,
            'GBP': 0.79,
            'JPY': 147.68,
            'CAD': 1.36,
            'AUD': 1.54,
            'CHF': 0.88,
            'CNY': 7.28,
            'INR': 83.12,
            'NGN': 1500  // Added Nigerian Naira
        };
        
        lastUpdated = new Date();
        lastUpdated.setMinutes(lastUpdated.getMinutes() - 30);
        
        updateRateDisplay();
        convertCurrencyClientSide();
        
        // Show a warning about using mock data
        rateUpdateTimeElement.innerHTML = 'Rates last updated: Using mock data (API unavailable)';
        rateUpdateTimeElement.style.color = '#e74c3c';
    }
    
    // Update the rate display information
    function updateRateDisplay() {
        if (lastUpdated) {
            const formattedTime = lastUpdated.toLocaleTimeString([], { 
                hour: '2-digit', 
                minute: '2-digit' 
            });
            const formattedDate = lastUpdated.toLocaleDateString();
            rateUpdateTimeElement.textContent = `Rates last updated: ${formattedDate} at ${formattedTime}`;
            rateUpdateTimeElement.style.color = '#27ae60';
        }
    }
    
    // Update currency symbols based on selected currencies
    function updateCurrencySymbols() {
        const fromCurrency = fromCurrencySelect.value;
        const toCurrency = toCurrencySelect.value;
        
        fromSymbolElement.textContent = currencySymbols[fromCurrency] || fromCurrency;
        toSymbolElement.textContent = currencySymbols[toCurrency] || toCurrency;
    }
    
    // Swap the selected currencies
    function swapCurrencies() {
        const fromCurrency = fromCurrencySelect.value;
        const toCurrency = toCurrencySelect.value;
        
        // Swap values
        fromCurrencySelect.value = toCurrency;
        toCurrencySelect.value = fromCurrency;
        
        // Update symbols and convert
        updateCurrencySymbols();
        convertCurrency();
        
        // Add animation effect
        swapButton.style.transform = 'rotate(180deg)';
        setTimeout(() => {
            swapButton.style.transform = 'rotate(0deg)';
        }, 300);
    }
    
    // Add conversion to history
    function addToHistory(amount, fromCurrency, toCurrency, convertedAmount, exchangeRate) {
        const historyItem = {
            id: Date.now(),
            amount,
            fromCurrency,
            toCurrency,
            convertedAmount,
            exchangeRate,
            timestamp: new Date().toISOString()
        };
        
        // Add to beginning of array
        conversionHistory.unshift(historyItem);
        
        // Keep only last 10 conversions
        if (conversionHistory.length > 10) {
            conversionHistory = conversionHistory.slice(0, 10);
        }
        
        // Save to localStorage
        localStorage.setItem('conversionHistory', JSON.stringify(conversionHistory));
        
        // Update history display
        renderHistory();
    }
    
    // Render conversion history
    function renderHistory() {
        historyListElement.innerHTML = '';
        
        if (conversionHistory.length === 0) {
            const emptyState = document.createElement('div');
            emptyState.className = 'empty-history';
            emptyState.innerHTML = `
                <i class="fas fa-clock"></i>
                <p>Your conversion history will appear here</p>
            `;
            historyListElement.appendChild(emptyState);
            return;
        }
        
        conversionHistory.forEach(item => {
            const historyItem = document.createElement('div');
            historyItem.className = 'history-item';
            
            const formattedDate = new Date(item.timestamp).toLocaleTimeString([], { 
                hour: '2-digit', 
                minute: '2-digit' 
            });
            
            historyItem.innerHTML = `
                <div>
                    <div class="history-amount">
                        ${currencySymbols[item.fromCurrency] || ''}${item.amount.toFixed(2)} ${item.fromCurrency} → 
                        ${currencySymbols[item.toCurrency] || ''}${item.convertedAmount.toFixed(2)} ${item.toCurrency}
                    </div>
                    <div class="history-conversion">
                        Rate: 1 ${item.fromCurrency} = ${item.exchangeRate.toFixed(4)} ${item.toCurrency}
                    </div>
                </div>
                <div class="history-date">${formattedDate}</div>
            `;
            
            historyListElement.appendChild(historyItem);
        });
    }
    
    // Clear conversion history
    function clearHistory() {
        if (conversionHistory.length > 0 && confirm('Are you sure you want to clear all conversion history?')) {
            conversionHistory = [];
            localStorage.removeItem('conversionHistory');
            renderHistory();
        }
    }
    
    // Initialize the app
    init();
});
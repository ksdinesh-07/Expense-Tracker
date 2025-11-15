// For browser access, keep localhost
const API_URL = 'http://localhost:5000';
// Load transactions on page load
document.addEventListener('DOMContentLoaded', function() {
    console.log('Frontend loaded');
    loadTransactions();
});

// Form submission
document.getElementById('transaction-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const description = document.getElementById('description').value;
    const amount = parseFloat(document.getElementById('amount').value);
    const type = document.getElementById('type').value;

    if (!description || !amount) {
        alert('Please fill in all fields');
        return;
    }

    const transaction = {
        description: description,
        amount: amount,
        type: type
    };

    console.log('Adding transaction:', transaction);
    await addTransaction(transaction);
    e.target.reset();
    loadTransactions();
});

// Load sample data
async function initSampleData() {
    try {
        const response = await fetch(`${API_URL}/api/init-sample-data`);
        const result = await response.json();
        console.log('Sample data:', result);
        loadTransactions();
        alert('Sample data loaded!');
    } catch (error) {
        console.error('Error loading sample data:', error);
        alert('Error loading sample data. Make sure backend is running.');
    }
}

// API Functions
async function loadTransactions() {
    try {
        console.log('Loading transactions from:', `${API_URL}/api/transactions`);
        const response = await fetch(`${API_URL}/api/transactions`);
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        const transactions = await response.json();
        console.log('Transactions loaded:', transactions);
        displayTransactions(transactions);
        updateSummary(transactions);
    } catch (error) {
        console.error('Error loading transactions:', error);
        document.getElementById('transaction-list').innerHTML = 
            '<li style="color: red;">Error loading transactions. Make sure backend is running on http://localhost:5000</li>';
    }
}

async function addTransaction(transaction) {
    try {
        const response = await fetch(`${API_URL}/api/transactions`, {
            method: 'POST',
            headers: { 
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(transaction)
        });
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const result = await response.json();
        console.log('Transaction added:', result);
        alert('Transaction added successfully!');
    } catch (error) {
        console.error('Error adding transaction:', error);
        alert('Error adding transaction. Check if backend is running.');
    }
}

// FIXED: Display functions
function displayTransactions(transactions) {
    const list = document.getElementById('transaction-list');
    
    if (!transactions || transactions.length === 0) {
        list.innerHTML = '<li>No transactions yet. Add your first transaction or load sample data!</li>';
        return;
    }
    
    list.innerHTML = transactions.map(transaction => `
        <li class="transaction-item">
            <strong>${transaction.description}</strong>
            <span class="${transaction.type}">${transaction.type === 'income' ? '+' : '-'}$${transaction.amount.toFixed(2)}</span>
        </li>
    `).join('');
}

function updateSummary(transactions) {
    if (!transactions || transactions.length === 0) {
        document.getElementById('balance').textContent = '$0.00';
        document.getElementById('income').textContent = '$0.00';
        document.getElementById('expenses').textContent = '$0.00';
        return;
    }

    const income = transactions
        .filter(t => t.type === 'income')
        .reduce((sum, t) => sum + t.amount, 0);
        
    const expenses = transactions
        .filter(t => t.type === 'expense')
        .reduce((sum, t) => sum + t.amount, 0);
        
    const balance = income - expenses;

    document.getElementById('balance').textContent = `$${balance.toFixed(2)}`;
    document.getElementById('income').textContent = `$${income.toFixed(2)}`;
    document.getElementById('expenses').textContent = `$${expenses.toFixed(2)}`;
}

// Add sample data button to the page
function addSampleDataButton() {
    const button = document.createElement('button');
    button.textContent = 'Load Sample Data';
    button.onclick = initSampleData;
    button.style.marginBottom = '20px';
    button.style.padding = '10px 20px';
    button.style.background = '#28a745';
    button.style.color = 'white';
    button.style.border = 'none';
    button.style.borderRadius = '5px';
    button.style.cursor = 'pointer';
    
    document.querySelector('.container').insertBefore(button, document.querySelector('#transaction-form'));
}

// Initialize the sample data button
addSampleDataButton();
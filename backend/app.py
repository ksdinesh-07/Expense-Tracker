from flask import Flask, jsonify, request
from flask_cors import CORS
import sqlite3
import os

app = Flask(__name__)
CORS(app)

def init_db():
    try:
        conn = sqlite3.connect('/app/expenses.db')
        c = conn.cursor()
        c.execute('''
            CREATE TABLE IF NOT EXISTS transactions
            (id INTEGER PRIMARY KEY AUTOINCREMENT,
             description TEXT NOT NULL,
             amount REAL NOT NULL,
             type TEXT NOT NULL)
        ''')
        conn.commit()
        conn.close()
        print("✅ Database initialized!")
    except Exception as e:
        print(f"❌ Database error: {e}")

@app.route('/')
def home():
    return jsonify({"message": "Expense Tracker API is running!", "status": "success"})

@app.route('/api/health')
def health():
    return jsonify({"status": "healthy"})

@app.route('/api/transactions', methods=['GET'])
def get_transactions():
    try:
        conn = sqlite3.connect('/app/expenses.db')
        c = conn.cursor()
        c.execute('SELECT * FROM transactions ORDER BY id DESC')
        transactions = [
            {"id": row[0], "description": row[1], "amount": row[2], "type": row[3]}
            for row in c.fetchall()
        ]
        conn.close()
        return jsonify(transactions)
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route('/api/transactions', methods=['POST'])
def add_transaction():
    try:
        data = request.get_json()
        conn = sqlite3.connect('/app/expenses.db')
        c = conn.cursor()
        c.execute(
            'INSERT INTO transactions (description, amount, type) VALUES (?, ?, ?)',
            (data['description'], data['amount'], data['type'])
        )
        conn.commit()
        conn.close()
        return jsonify({"message": "Transaction added successfully"})
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route('/api/init-sample-data', methods=['GET'])
def init_sample_data():
    try:
        conn = sqlite3.connect('/app/expenses.db')
        c = conn.cursor()
        c.execute('DELETE FROM transactions')
        sample_data = [
            ('Salary', 3000.00, 'income'),
            ('Rent', 1200.00, 'expense'),
            ('Groceries', 150.50, 'expense'),
            ('Freelance Work', 500.00, 'income')
        ]
        c.executemany(
            'INSERT INTO transactions (description, amount, type) VALUES (?, ?, ?)',
            sample_data
        )
        conn.commit()
        conn.close()
        return jsonify({"message": "Sample data loaded!"})
    except Exception as e:
        return jsonify({"error": str(e)}), 500

if __name__ == '__main__':
    print("🚀 Starting Expense Tracker Backend...")
    init_db()
    print("🌐 Server starting on http://0.0.0.0:5000")
    app.run(host='0.0.0.0', port=5000, debug=False, threaded=True)
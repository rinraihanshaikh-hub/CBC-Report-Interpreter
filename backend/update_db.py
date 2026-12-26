import sqlite3

def update_database():
    # Database se connect karna (agar file nahi hai toh ban jayegi, par tere paas pehle se hai)
    conn = sqlite3.connect('history.db')
    cursor = conn.cursor()

    # Nayi table create karne ka SQL command
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS compare_history (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            email TEXT NOT NULL,
            filename1 TEXT NOT NULL,
            filename2 TEXT NOT NULL,
            result_data TEXT NOT NULL,
            date TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    ''')

    conn.commit()
    conn.close()
    print("✅ 'compare_history' table successfully create ho gayi!")

if __name__ == "__main__":
    update_database()
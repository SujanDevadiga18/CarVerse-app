import sqlite3
import json
import os

db_path = r"c:\Users\Sujan\Desktop\Carverse\CarVerse\carverse_xp_project\carverse_xp\database\carverse.db"
out_dir = r"c:\Users\Sujan\Desktop\Demo\src\data"

os.makedirs(out_dir, exist_ok=True)

conn = sqlite3.connect(db_path)
conn.row_factory = sqlite3.Row
cur = conn.cursor()

# 1. Extract branches
cur.execute("SELECT * FROM branch")
branches = [dict(row) for row in cur.fetchall()]
with open(os.path.join(out_dir, "branches.json"), "w", encoding="utf-8") as f:
    json.dump(branches, f, indent=2)

# 2. Extract employees
cur.execute("SELECT * FROM employee")
employees = [dict(row) for row in cur.fetchall()]
with open(os.path.join(out_dir, "employees.json"), "w", encoding="utf-8") as f:
    json.dump(employees, f, indent=2)

# 3. Extract deals
cur.execute("SELECT * FROM deal")
deals = [dict(row) for row in cur.fetchall()]
with open(os.path.join(out_dir, "deals.json"), "w", encoding="utf-8") as f:
    json.dump(deals, f, indent=2)

# 4. Extract fraud flags
cur.execute("SELECT * FROM fraud_flag")
flags = [dict(row) for row in cur.fetchall()]
with open(os.path.join(out_dir, "fraud_flags.json"), "w", encoding="utf-8") as f:
    json.dump(flags, f, indent=2)

conn.close()
print("Data extracted successfully to src/data/")

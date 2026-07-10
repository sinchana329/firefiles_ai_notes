import sqlite3

conn = sqlite3.connect("fireflies.db")
cur = conn.cursor()

cur.execute("SELECT name FROM sqlite_master WHERE type='table' ORDER BY name")
print("TABLES:")
for row in cur.fetchall():
    print(f" - {row[0]}")

print()
for table in [
    "meetings",
    "participants",
    "meeting_participants",
    "transcript_segments",
    "summaries",
    "chapters",
    "action_items",
]:
    cur.execute(f"SELECT COUNT(*) FROM {table}")
    print(f"{table}: {cur.fetchone()[0]}")

conn.close()

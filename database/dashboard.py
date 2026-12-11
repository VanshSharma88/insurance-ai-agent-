from database.database import get_connection


def get_dashboard_data(user_id: str):
    conn = get_connection()
    cursor = conn.cursor()

    # Latest uploaded policy for this user
    cursor.execute("""
        SELECT filename, pages, chunks, uploaded_at
        FROM policies
        WHERE user_id = ?
        ORDER BY id DESC
        LIMIT 1
    """, (user_id,))
    latest_policy = cursor.fetchone()

    # Total claims
    cursor.execute("SELECT COUNT(*) FROM claims WHERE user_id = ?", (user_id,))
    total_claims = cursor.fetchone()[0]

    # Approved
    cursor.execute(
        "SELECT COUNT(*) FROM claims WHERE user_id = ? AND decision='APPROVE'",
        (user_id,)
    )
    approved = cursor.fetchone()[0]

    # Denied
    cursor.execute(
        "SELECT COUNT(*) FROM claims WHERE user_id = ? AND decision='DENY'",
        (user_id,)
    )
    denied = cursor.fetchone()[0]

    # Escalated
    cursor.execute(
        "SELECT COUNT(*) FROM claims WHERE user_id = ? AND decision='ESCALATE'",
        (user_id,)
    )
    escalated = cursor.fetchone()[0]

    # Recent claims (last 10)
    cursor.execute("""
        SELECT id, claim, decision, confidence, grounded, reasoning, created_at, approved_amount
        FROM claims
        WHERE user_id = ?
        ORDER BY id DESC
        LIMIT 10
    """, (user_id,))
    recent_claims = cursor.fetchall()

    conn.close()

    return {
        "policy": dict(latest_policy) if latest_policy else None,
        "stats": {
            "total_claims": total_claims,
            "approved": approved,
            "denied": denied,
            "escalated": escalated,
        },
        "recent_claims": [dict(row) for row in recent_claims],
    }


def get_claims_history(user_id: str):
    conn = get_connection()
    cursor = conn.cursor()

    cursor.execute("""
        SELECT id, claim, decision, confidence, grounded, reasoning, created_at, approved_amount
        FROM claims
        WHERE user_id = ?
        ORDER BY id DESC
    """, (user_id,))
    rows = cursor.fetchall()

    conn.close()
    return [dict(row) for row in rows]
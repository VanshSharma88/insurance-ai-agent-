from database.database import get_connection


def save_policy(filename: str, pages: int, chunks: int, user_id: str):
    conn = get_connection()
    cursor = conn.cursor()

    cursor.execute("""
        INSERT INTO policies(filename, pages, chunks, user_id)
        VALUES (?, ?, ?, ?)
    """, (filename, pages, chunks, user_id))

    conn.commit()
    conn.close()


def save_claim(
    claim: str,
    decision: str,
    confidence: int,
    grounded: bool,
    reasoning: str,
    user_id: str,
    approved_amount: int = 0,
):
    conn = get_connection()
    cursor = conn.cursor()

    cursor.execute("""
        INSERT INTO claims(
            claim,
            decision,
            confidence,
            grounded,
            reasoning,
            user_id,
            approved_amount
        )
        VALUES (?, ?, ?, ?, ?, ?, ?)
    """, (
        claim,
        decision,
        confidence,
        grounded,
        reasoning,
        user_id,
        approved_amount,
    ))

    conn.commit()
    conn.close()
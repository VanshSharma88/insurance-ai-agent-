import { useState } from "react";
import api from "../services/api";
import type { ClaimResponse } from "../types/dashboard";

function Claim() {
  const [claim, setClaim] = useState("");
  const [result, setResult] = useState<ClaimResponse | null>(null);
  const [loading, setLoading] = useState(false);

  const submitClaim = async () => {
    if (!claim.trim()) return;

    setLoading(true);

    try {
      const response = await api.post("/claim", {
        claim,
      });

      setResult(response.data);
    } catch (error) {
      console.error(error);
      alert("Failed to process claim.");
    }

    setLoading(false);
  };

  return (
    <div className="max-w-3xl space-y-6">

      <h1 className="text-3xl font-bold">
        Submit Claim
      </h1>

      <textarea
        rows={6}
        value={claim}
        onChange={(e) => setClaim(e.target.value)}
        placeholder="Enter insurance claim..."
        className="w-full rounded-lg border p-4"
      />

      <button
        onClick={submitClaim}
        className="rounded-lg bg-blue-600 px-6 py-3 text-white"
      >
        {loading ? "Analyzing..." : "Analyze Claim"}
      </button>

      {result && (
        <div className="rounded-lg border bg-white p-6 shadow">

          <h2 className="mb-4 text-2xl font-bold">
            Decision
          </h2>

          <p>
            <strong>Decision:</strong> {result.decision}
          </p>

          <p className="mt-3">
            <strong>Reason:</strong>
            <br />
            {result.reasoning}
          </p>

          <p className="mt-3">
            <strong>Grounded:</strong>{" "}
            {result.grounded ? "Yes" : "No"}
          </p>

          <p className="mt-3">
            <strong>Hallucination Check:</strong>
            <br />
            {result.hallucination_reason}
          </p>

        </div>
      )}

    </div>
  );
}

export default Claim;
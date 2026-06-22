import { useState } from "react";
import { useDropzone } from "react-dropzone";
import axios from "axios";

function App() {
  const [resumeText, setResumeText] = useState("");
  const [jobDescription, setJobDescription] = useState("");
  const [feedback, setFeedback] = useState("");
  const [loading, setLoading] = useState(false);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    accept: { "text/plain": [".txt"] },
    onDrop: (acceptedFiles) => {
      const file = acceptedFiles[0];
      const reader = new FileReader();
      reader.onload = () => setResumeText(reader.result);
      reader.readAsText(file);
    },
  });

  const analyzeResume = async () => {
    if (!resumeText) return alert("Please upload your resume first!");
    setLoading(true);
    setFeedback("");
    try {
      const response = await axios.post(
        "https://api.groq.com/openai/v1/chat/completions",
        {
          model: "llama-3.1-8b-instant",
          messages: [
            {
              role: "user",
              content: `You are a professional resume coach. Analyze this resume and give detailed feedback on:
1. Overall strength (score out of 10)
2. What's done well
3. What needs improvement
4. Specific suggestions to make it stronger
5. ATS (Applicant Tracking System) tips

${jobDescription ? `The candidate is applying for: ${jobDescription}` : ""}

Resume:
${resumeText}`,
            },
          ],
        },
        {
          headers: {
            Authorization: `Bearer ${process.env.REACT_APP_GROQ_API_KEY}`,
            "Content-Type": "application/json",
          },
        }
      );
      setFeedback(response.data.choices[0].message.content);
    } catch (error) {
      console.log(error);
      setFeedback("Error: " + (error.response ? JSON.stringify(error.response.data) : error.message));
    }
    setLoading(false);
  };

  return (
    <div style={{ backgroundColor: "#050510", color: "white", minHeight: "100vh", fontFamily: "'Segoe UI', sans-serif" }}>
      
      {/* Header */}
      <div style={{ background: "linear-gradient(90deg, #0a0a1a, #0d0d2b)", borderBottom: "1px solid #1a1a3e", padding: "20px 40px", display: "flex", alignItems: "center", gap: "12px" }}>
        <span style={{ fontSize: "1.8rem" }}>🤖</span>
        <h1 style={{ fontSize: "1.5rem", background: "linear-gradient(90deg, #00bfff, #7b61ff)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", fontWeight: "700" }}>AI Resume Analyzer</h1>
      </div>

      <div style={{ maxWidth: "900px", margin: "0 auto", padding: "40px 20px" }}>

        {/* Hero */}
        <div style={{ textAlign: "center", marginBottom: "40px" }}>
          <h2 style={{ fontSize: "2.5rem", fontWeight: "700", marginBottom: "12px" }}>Get <span style={{ background: "linear-gradient(90deg, #00bfff, #7b61ff)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>AI-Powered</span> Resume Feedback</h2>
          <p style={{ color: "#aaaaaa", fontSize: "1rem" }}>Upload your resume and get instant professional feedback powered by Groq AI</p>
        </div>

        {/* Drop Zone */}
        <div {...getRootProps()} style={{ background: isDragActive ? "linear-gradient(135deg, #0d1b2a, #1a2a3e)" : "linear-gradient(135deg, #0a0a1a, #0d0d2b)", border: `2px dashed ${isDragActive ? "#00bfff" : "#2a2a5e"}`, borderRadius: "16px", padding: "40px", textAlign: "center", cursor: "pointer", marginBottom: "24px", transition: "all 0.2s" }}>
          <input {...getInputProps()} />
          <div style={{ fontSize: "3rem", marginBottom: "12px" }}>📄</div>
          {resumeText ? (
            <p style={{ color: "#00ff88" }}>✅ Resume uploaded! Ready to analyze.</p>
          ) : (
            <>
              <p style={{ color: "#aaaaaa", marginBottom: "8px" }}>{isDragActive ? "Drop it here!" : "Drag & drop your resume here"}</p>
              <p style={{ color: "#555", fontSize: "0.85rem" }}>Supports .txt files</p>
            </>
          )}
        </div>

        {/* Job Description */}
        <div style={{ marginBottom: "24px" }}>
          <label style={{ color: "#aaaaaa", fontSize: "0.9rem", display: "block", marginBottom: "8px" }}>Job Description (optional — paste the job you're applying for)</label>
          <textarea
            value={jobDescription}
            onChange={e => setJobDescription(e.target.value)}
            placeholder="Paste the job description here for tailored feedback..."
            style={{ backgroundColor: "#0a0a1a", border: "1px solid #2a2a5e", color: "white", padding: "14px", borderRadius: "12px", width: "100%", height: "120px", resize: "vertical", fontSize: "0.9rem" }}
          />
        </div>

        {/* Analyze Button */}
        <button onClick={analyzeResume} disabled={loading}
          style={{ background: loading ? "#333" : "linear-gradient(135deg, #00bfff, #7b61ff)", color: loading ? "#888" : "white", padding: "16px 40px", borderRadius: "50px", fontWeight: "bold", border: "none", cursor: loading ? "not-allowed" : "pointer", fontSize: "1rem", width: "100%", marginBottom: "30px", transition: "all 0.2s" }}>
          {loading ? "🤖 Analyzing your resume..." : "✨ Analyze My Resume"}
        </button>

        {/* Feedback */}
        {feedback && (
          <div style={{ background: "linear-gradient(135deg, #0d1b2a, #1a2a3e)", border: "1px solid #1a3a5e", borderRadius: "16px", padding: "32px" }}>
            <h3 style={{ color: "#00bfff", marginBottom: "20px", fontSize: "1.2rem" }}>📋 AI Feedback</h3>
            <div style={{ color: "#dddddd", lineHeight: "1.8", whiteSpace: "pre-wrap", fontSize: "0.95rem" }}>{feedback}</div>
          </div>
        )}

      </div>
    </div>
  );
}

export default App;
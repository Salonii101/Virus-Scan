import React, { useState } from "react";
import axios from "axios";
import "./App.css"; // <-- make sure you imported the CSS

function App() {
  const [result, setResult] = useState(null);
  const [url, setUrl] = useState("");
  const [analysisId, setAnalysisId] = useState("");
  const [model, setModel] = useState("distilbert-base-uncased-finetuned-sst-2-english");
  const [input, setInput] = useState("");

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const formData = new FormData();cmd
    
    formData.append("file", file);

    const res = await axios.post("http://localhost:5000/api/scan/file", formData);
    setResult(res.data);
  };

  const handleUrlScan = async () => {
    const res = await axios.post("http://localhost:5000/api/scan/url", { url });
    setResult(res.data);
  };

  const handlePoll = async () => {
    const res = await axios.get(`http://localhost:5000/api/scan/analysis/${analysisId}`);
    setResult(res.data);
  };

  const handleAiCall = async () => {
    const res = await axios.post("http://localhost:5000/api/scan/ai", { model, input });
    setResult(res.data);
  };

  return (
    <div className="app-container">
  <h1>VirusTotal Test — Basic MERN app</h1>
  

      <h2>Upload file/image</h2>
      <input type="file" onChange={handleFileUpload} />

      <h2>Scan URL</h2>
      <input
        type="text"
        value={url}
        onChange={(e) => setUrl(e.target.value)}
        placeholder="Enter URL to scan"
      />
      <button onClick={handleUrlScan}>Submit URL</button>

      <h2>Poll analysis</h2>
      <input
        type="text"
        value={analysisId}
        onChange={(e) => setAnalysisId(e.target.value)}
        placeholder="analysis id"
      />
      <button onClick={handlePoll}>Get Analysis</button>

      <h2>Call AI model (example)</h2>
      <input
        type="text"
        value={model}
        onChange={(e) => setModel(e.target.value)}
        placeholder="Model name"
      />
      <textarea
        value={input}
        onChange={(e) => setInput(e.target.value)}
        placeholder="Input text or base64 image for model"
      />
      <button onClick={handleAiCall}>Call model</button>

      <h2>Result (raw)</h2>
      <pre>{result ? JSON.stringify(result, null, 2) : "No result yet"}</pre>
    </div>
  );
}

export default App;

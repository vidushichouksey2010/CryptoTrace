
import React, { useState, useEffect, useRef } from "react";
import cytoscape from "cytoscape";
import { jsPDF } from "jspdf";
import "./App.css";

// Creates a valid 40-character demo Ethereum-style address.
const makeWallet = (prefix) => "0x" + prefix.padEnd(40, "0");

const samples = [
  {
    id: "CT-001",
    name: "Anu Khare",
    ncrp: "12345678901234",
    wallet: makeWallet("71c92ab"),
    chain: "Ethereum",
    verdict: "Strong Lead",
    amount: "₹85,000",
    timeline: [
      ["10:15 AM", "Victim wallet received funds"],
      ["10:28 AM", "Funds moved to Wallet B"],
      ["10:42 AM", "Funds moved to Wallet C"]
    ]
  },
  {
    id: "CT-002",
    name: "Soumya Chaturvedi",
    ncrp: "23456789012345",
    wallet: makeWallet("82d45ef"),
    chain: "Ethereum",
    verdict: "Needs Checking",
    amount: "₹42,000",
    timeline: [
      ["11:10 AM", "Victim wallet received funds"],
      ["11:25 AM", "Funds moved to Wallet B"]
    ]
  },
  {
    id: "CT-003",
    name: "Karan Singh",
    ncrp: "34567890123456",
    wallet: makeWallet("19a77cd"),
    chain: "Polygon",
    verdict: "Not Enough Evidence",
    amount: "₹21,500",
    timeline: [
      ["12:05 PM", "Victim wallet received funds"]
    ]
  },
  {
    id: "CT-004",
    name: "Jay Sharma",
    ncrp: "45678901234567",
    wallet: makeWallet("55a11bc"),
    chain: "Ethereum",
    verdict: "Strong Lead",
    amount: "₹1,20,000",
    timeline: [
      ["01:00 PM", "Victim wallet received funds"],
      ["01:15 PM", "Funds moved to Wallet B"],
      ["01:30 PM", "Funds moved to Wallet C"]
    ]
  },
  {
    id: "CT-005",
    name: "Demo Case 5",
    ncrp: "56789012345678",
    wallet: makeWallet("a512345"),
    chain: "Ethereum",
    verdict: "Needs Checking",
    amount: "₹35,000",
    timeline: [
      ["09:10 AM", "Sample transaction received"],
      ["09:20 AM", "Sample transfer to Wallet B"]
    ]
  },
  {
    id: "CT-006",
    name: "Demo Case 6",
    ncrp: "67890123456789",
    wallet: makeWallet("b623456"),
    chain: "Polygon",
    verdict: "Strong Lead",
    amount: "₹65,000",
    timeline: [
      ["10:10 AM", "Sample transaction received"],
      ["10:25 AM", "Sample transfer to Wallet B"],
      ["10:40 AM", "Sample transfer to Wallet C"]
    ]
  },
  {
    id: "CT-007",
    name: "Demo Case 7",
    ncrp: "78901234567890",
    wallet: makeWallet("c734567"),
    chain: "Ethereum",
    verdict: "Not Enough Evidence",
    amount: "₹18,000",
    timeline: [
      ["11:10 AM", "Sample transaction received"]
    ]
  },
  {
    id: "CT-008",
    name: "Demo Case 8",
    ncrp: "89012345678901",
    wallet: makeWallet("d845678"),
    chain: "Polygon",
    verdict: "Needs Checking",
    amount: "₹50,000",
    timeline: [
      ["12:10 PM", "Sample transaction received"],
      ["12:25 PM", "Sample transfer to Wallet B"]
    ]
  },
  {
    id: "CT-009",
    name: "Demo Case 9",
    ncrp: "90123456789012",
    wallet: makeWallet("e956789"),
    chain: "Ethereum",
    verdict: "Strong Lead",
    amount: "₹95,000",
    timeline: [
      ["01:10 PM", "Sample transaction received"],
      ["01:25 PM", "Sample transfer to Wallet B"],
      ["01:40 PM", "Sample transfer to Wallet C"]
    ]
  },
  {
    id: "CT-010",
    name: "Demo Case 10",
    ncrp: "01234567890123",
    wallet: makeWallet("f067890"),
    chain: "Polygon",
    verdict: "Not Enough Evidence",
    amount: "₹12,000",
    timeline: [
      ["02:10 PM", "Sample transaction received"]
    ]
  }
];

const hindi = {
  newCase: "नया केस",
  trail: "ट्रांजैक्शन ट्रेल",
  verdict: "जांच परिणाम",
  file: "केस फाइल",
  logout: "लॉग आउट",
  title: "पुलिस जांच पोर्टल",
  ncrp: "14 अंकों का NCRP नंबर",
  wallet: "वॉलेट एड्रेस",
  chain: "ब्लॉकचेन",
  start: "ट्रेल देखें",
  download: "PDF डाउनलोड करें",  caseSummary: "केस का सारांश",
  assessment: "जांच मूल्यांकन",
  auditLog: "ऑडिट लॉग",
  sopChecklist: "SOP अनुरोध चेकलिस्ट",
  important: "महत्वपूर्ण",
  completedTasks: "पूरे किए गए कार्य",
  transactionTimeline: "लेन-देन की समयरेखा",
  evidenceChecklist: "साक्ष्य चेकलिस्ट",
  allocation: "फंड आवंटन तुलना",
  verdictTitle: "जांच परिणाम",
known: "ज्ञात",
unknown: "अज्ञात",
nextStep: "अगला कदम",
fifoMethod: "FIFO विधि",
proportionalMethod: "समानुपातिक विधि",
next24Hours: "अगले 24 घंटे",
lastKnownAddress: "अंतिम ज्ञात पता",
exchangeToContact: "संपर्क करने के लिए एक्सचेंज",
lastHopTimer: "अंतिम ट्रांजैक्शन टाइमर",
prepareFreeze: "फ्रीज अनुरोध ड्राफ्ट तैयार करें",
openCaseFile: "केस फाइल खोलें"
};

export default function App() {
  const [loggedIn, setLoggedIn] = useState(false);
  const [screen, setScreen] = useState("newcase");
  const [language, setLanguage] = useState("en");

  const [selected, setSelected] = useState(samples[0]);
  const [ncrp, setNcrp] = useState(samples[0].ncrp);
  const [wallet, setWallet] = useState(samples[0].wallet);
  const [chain, setChain] = useState("Ethereum");

  const [warning, setWarning] = useState("");
  const [freezeDraft, setFreezeDraft] = useState(false);
  const [auditLog, setAuditLog] = useState([
  `${new Date().toLocaleString("en-IN")} - Demo officer logged in`,
  `${new Date().toLocaleString("en-IN")} - CryptoTrace workspace opened`
]);
  const [sopTasks, setSopTasks] = useState([
  false,
  false,
  false,
  false,
  false
]);
  const graphRef = useRef(null);

  const t = (key) =>
    language === "hi" ? hindi[key] || key : key;

  // Load a sample case.
  function loadSample(value) {
    const item = samples[Number(value)];

    if (!item) return;

    setSelected(item);
    setAuditLog((previous) => [
  ...previous,
  `${new Date().toLocaleString("en-IN")} - Opened demo case: ${item.id} - ${item.name}`
]);
    setAuditLog((previous) => [
    ...previous,
    `Opened demo case: ${item.id} - ${item.name}`
    ]);
    setNcrp(item.ncrp);
    setWallet(item.wallet);
    setChain(item.chain);
    setWarning("");
    setFreezeDraft(false);
  }

  // Validate NCRP and wallet address.
  function validateCase() {
    const cleanNcrp = ncrp.trim();
    const cleanWallet = wallet.trim();

    if (!/^\d{14}$/.test(cleanNcrp)) {
      setWarning("Please enter a valid 14-digit NCRP number.");
      return;
    }

    let validWallet = false;

    if (chain === "Ethereum" || chain === "Polygon") {
      validWallet = /^0x[a-fA-F0-9]{40}$/.test(cleanWallet);
    }

    if (chain === "Bitcoin") {
      validWallet =
        /^[13][a-km-zA-HJ-NP-Z1-9]{25,34}$/.test(cleanWallet) ||
        /^bc1[a-zA-HJ-NP-Z0-9]{11,71}$/.test(cleanWallet);
    }

    if (!validWallet) {
      setWarning(
        "Invalid wallet format. Check the selected blockchain and wallet address."
      );
      return;
    }

    setWarning("");

    setSelected({
      ...selected,
      ncrp: cleanNcrp,
      wallet: cleanWallet,
      chain: chain
    });

    setScreen("trail");
  }

  
  // Create a different transaction graph for each selected case.
  useEffect(() => {
    if (screen !== "trail" || !graphRef.current) return;

    const walletNames = [
      "Victim Wallet",
      "Intermediate Wallet 1",
      "Intermediate Wallet 2",
      "Intermediate Wallet 3",
      "Exchange Wallet"
    ];

    // Change the number of intermediate wallets for each demo case.
    const caseNumber = Number(selected.id.split("-")[1]) || 1;
    const intermediateCount = 1 + ((caseNumber - 1) % 3);

    const nodes = [];

    nodes.push({
      data: { id: "A", label: walletNames[0] }
    });

    for (let i = 1; i <= intermediateCount; i++) {
      nodes.push({
        data: {
          id: `W${i}`,
          label: `Wallet ${i}`
        }
      });
    }

    nodes.push({
      data: { id: "EX", label: "Exchange" }
    });

    const edges = [];

    const nodeIds = [
      "A",
      ...Array.from(
        { length: intermediateCount },
        (_, i) => `W${i + 1}`
      ),
      "EX"
    ];

    for (let i = 0; i < nodeIds.length - 1; i++) {
      edges.push({
        data: {
          id: `edge${i}`,
          source: nodeIds[i],
          target: nodeIds[i + 1]
        }
      });
    }

    const cy = cytoscape({
      container: graphRef.current,

      elements: [...nodes, ...edges],

      style: [
        {
          selector: "node",
          style: {
            "background-color": "#1689D1",
            label: "data(label)",
            color: "#ffffff",
            "text-valign": "center",
            "text-halign": "center",
            width: 110,
            height: 60,
            "font-size": 11,
            shape: "round-rectangle"
          }
        },
        {
          selector: "edge",
          style: {
            width: 3,
            "line-color": "#A1A991",
            "target-arrow-color": "#501D2B",
            "target-arrow-shape": "triangle",
            "curve-style": "bezier"
          }
        }
      ],

      layout: {
        name: "breadthfirst",
        directed: true,
        padding: 40
      }
    });

    return () => cy.destroy();

  }, [screen, selected]);
  // Generate investigation report PDF.
  function downloadPDF() {
    const pdf = new jsPDF();

    const amount = Number(
      selected.amount.replace(/[₹,]/g, "")
    );

    const fifo = Math.round(amount * 0.75);
    const proportional = Math.round(amount * 0.60);

    // Header
    pdf.setFillColor(80, 29, 43);
    pdf.rect(0, 0, 210, 32, "F");

    pdf.setTextColor(255, 255, 255);
    pdf.setFontSize(20);
    pdf.text("CryptoTrace", 15, 15);

    pdf.setFontSize(10);
    pdf.text("INVESTIGATION CASE REPORT", 15, 24);

    // Case summary
    pdf.setTextColor(0, 0, 0);
    pdf.setFontSize(15);
    pdf.text("Case Summary", 15, 45);

    pdf.setFontSize(11);

    const details = [
      `Case ID: ${selected.id}`,
      `Complainant: ${selected.name}`,
      `NCRP Reference: ${selected.ncrp}`,
      `Wallet: ${selected.wallet}`,
      `Blockchain: ${selected.chain}`,
      `Reported Amount: ${selected.amount}`,
      `Assessment: ${selected.verdict}`
    ];

    let y = 57;

    details.forEach((line) => {
      const wrapped = pdf.splitTextToSize(line, 180);
      pdf.text(wrapped, 15, y);
      y += wrapped.length * 7;
    });

    // Allocation comparison
    y += 8;
    pdf.setFontSize(14);
    pdf.text("Fund Allocation Comparison", 15, y);

    y += 10;
    pdf.setFontSize(11);
    pdf.text(`FIFO illustrative estimate: Rs. ${fifo}`, 15, y);
    pdf.text(`Proportional estimate: Rs. ${proportional}`, 15, y + 9);

    // Evidence status
    y += 25;
    pdf.setFontSize(14);
    pdf.text("Evidence Status", 15, y);

    y += 10;
    pdf.setFontSize(11);
    pdf.text("Wallet ownership: Not verified", 15, y);
    pdf.text("Exchange records: Pending verification", 15, y + 8);
    pdf.text("Transaction trail: Illustrative demo data", 15, y + 16);

    // Disclaimer
    y += 32;
    pdf.setFontSize(14);
    pdf.text("Important Notice", 15, y);

    y += 9;
    pdf.setFontSize(10);

    const notice = pdf.splitTextToSize(
      "DEMO REPORT ONLY. All information is fictional. " +
      "Allocation percentages are illustrative assumptions, " +
      "not actual transaction calculations. This report does not " +
      "prove wallet ownership, guilt, or recovery of funds. " +
      "Freeze is not a refund.",
      180
    );

    pdf.text(notice, 15, y);
    // SOP Checklist Status
y += 25;

pdf.setFontSize(14);
pdf.text("SOP Checklist Status", 15, y);

y += 10;
pdf.setFontSize(10);

[
  "Verify transaction hash",
  "Attach supporting records",
  "Verify wallet ownership",
  "Confirm competent authority",
  "Legal review and approval"
].forEach((task, index) => {
  const status = sopTasks[index] ? "Completed" : "Pending";

  pdf.text(`${task}: ${status}`, 15, y);
  y += 7;
});

// Audit Log
y += 8;
pdf.setFontSize(14);
pdf.text("Audit Log", 15, y);

y += 9;
pdf.setFontSize(10);

auditLog.forEach((entry) => {
  const lines = pdf.splitTextToSize(entry, 180);

  if (y + lines.length * 6 > 275) {
    pdf.addPage();
    y = 20;
  }

  pdf.text(lines, 15, y);
  y += lines.length * 6;
});
    pdf.save(`CryptoTrace_${selected.id}.pdf`);
  }
  // Login screen.
  if (!loggedIn) {
    return (
      <div className="login-page">
        <div className="login-card">

          <img src="/images/logo.jpeg" alt="CryptoTrace Logo" />

          <h1>CryptoTrace</h1>
          <p>Police Investigation Portal</p>

          <label>Officer ID</label>
          <input defaultValue="CT-OFFICER-001" />

          <label>Password</label>
          <input type="password" defaultValue="Crypto@123" />

          <button onClick={() => setLoggedIn(true)}>
            Demo Login
          </button>

          <small>Demo login only. No real authentication.</small>

        </div>
      </div>
    );
  }

  // Main application.
  return (
    <div className="app">

      <aside className="sidebar">

        <img src="/images/logo.jpeg" alt="CryptoTrace" />

        <h2>CryptoTrace</h2>
        <p>Investigation System</p>

        {[
          ["newcase", "New Case"],
          ["trail", "Trail"],
          ["verdict", "Verdict"],
          ["file", "Case File"]
        ].map(([id, label]) => (

          <button
            key={id}
            className={screen === id ? "active" : ""}
            onClick={() => setScreen(id)}
          >
            {id === "newcase" ? t("newCase") :
             id === "trail" ? t("trail") :
             id === "verdict" ? t("verdict") :
             t("file")}
          </button>

        ))}

        <button onClick={() => setLoggedIn(false)}>
          {t("logout")}
        </button>

      </aside>

      <main className="main">

        <header>
          <div>
            <h2>{t("title")}</h2>
            <p>Demo investigation workspace</p>
          </div>

          <button
            className="language"
            onClick={() =>
              setLanguage(language === "en" ? "hi" : "en")
            }
          >
            {language === "en" ? "हिंदी" : "English"}
          </button>
        </header>

        {/* NEW CASE SCREEN */}

        {screen === "newcase" && (

          <section className="panel">

            <h1>{t("newCase")}</h1>

            <label>
  {language === "hi" ? "सैंपल केस लोड करें" : "Load Sample Case"}
</label>

            <select
              defaultValue=""
              onChange={(e) => loadSample(e.target.value)}
            >
              <option value="" disabled>
                {language === "hi" ? "सैंपल केस चुनें" : "Select a sample case"}
              </option>

              {samples.map((s, i) => (
                <option key={s.id} value={i}>
                  {s.name}
                </option>
              ))}

            </select>

            <label>
  {language === "hi" ? "केस का नाम" : "Case Name"}
</label>
            <input value={selected.name} readOnly />

            <label>{t("ncrp")}</label>

            <input
              value={ncrp}
              onChange={(e) => setNcrp(e.target.value)}
              maxLength={14}
            />

            <label>{t("wallet")}</label>

            <input
              value={wallet}
              onChange={(e) => setWallet(e.target.value)}
            />

            <label>{t("chain")}</label>

            <select
              value={chain}
              onChange={(e) => {
                setChain(e.target.value);
                setWarning("");
              }}
            >
              <option>Ethereum</option>
              <option>Polygon</option>
              <option>Bitcoin</option>
            </select>

            {warning && (
              <p className="warning">{warning}</p>
            )}

            <button onClick={validateCase}>
              {t("start")}
            </button>

            <p className="disclaimer">
              All sample records are fictional. Wallet trails are
              illustrative and are not live blockchain evidence.
            </p>

          </section>
        )}

        {/* TRAIL SCREEN */}

        {screen === "trail" && (

          <section className="panel">

            <h1>
  {language === "hi" ? "ट्रांजैक्शन ट्रेल" : "Transaction Trail"}
</h1>

            <h3>{selected.name} · {selected.id}</h3>

            <div className="graph" ref={graphRef}></div>

            <h3>
  {language === "hi" ? "लेन-देन की समयरेखा" : "Transaction Timeline"}
</h3>

            {selected.timeline.map((event, i) => (

              <div className="timeline" key={i}>

                <b>{event[0]}</b>
                <span>{event[1]}</span>

                {i === 1 && (
                  <small className="demo-flag">
                    Repeat-activity flag (demo)
                  </small>
                )}

              </div>

            ))}

            <button onClick={() => setScreen("verdict")}>
              {language === "hi" ? "जांच परिणाम देखें" : "View Verdict"}
            </button>

          </section>
        )}

        {/* VERDICT SCREEN */}

        {screen === "verdict" && (
          <section className="panel">

            <h1>{language === "hi" ? hindi.verdictTitle : "Investigation Verdict"}</h1>

            <h2 className="verdict">{selected.verdict}</h2>

            <p>Illustrative assessment for {selected.name}</p>

            <div className="checklist">
              <h3>
  {language === "hi" ? "साक्ष्य चेकलिस्ट" : "Evidence Checklist"}
</h3>

              <p>✓ <b>Known:</b> Sample wallet format entered</p>
              <p>✓ <b>Known:</b> Sample transaction trail available</p>
              <p>? <b>Unknown:</b> Wallet ownership not verified</p>
              <p>? <b>Unknown:</b> Exchange records not verified</p>
              <p>→ <b>Next Step:</b> Obtain independent evidence</p>
              <p>→ <b>Next Step:</b> Verify records with competent authorities</p>
            </div>

            <h3><h3>
  {language === "hi" ? "फंड आवंटन तुलना" : "Fund Allocation Comparison"}
</h3></h3>

            <div className="money-grid">
              <div>
                <h3>FIFO Method</h3>
                <h2>
                  ₹{Math.round(
                    Number(selected.amount.replace(/[₹,]/g, "")) * 0.75
                  ).toLocaleString("en-IN")}
                </h2>
                <p>Illustrative estimate (75%)</p>
              </div>

              <div>
                <h3>Proportional Method</h3>
                <h2>
                  ₹{Math.round(
                    Number(selected.amount.replace(/[₹,]/g, "")) * 0.60
                  ).toLocaleString("en-IN")}
                </h2>
                <p>Illustrative estimate (60%)</p>
              </div>
            </div>

            <p className="disclaimer">
              Demo assumptions only. These are not actual transaction-level
              FIFO or proportional calculations.
            </p>

            <h3>
  {language === "hi" ? "अगले 24 घंटे" : "Next 24 Hours"}
</h3>

            <p><b>Last known address:</b> Not provided</p>

            <p>
              <b>First exchange to contact:</b>
              To be identified from verified records
            </p>

            <p><b>Last-hop timer:</b> Demo data only</p>

            <button
              onClick={() => {
                const nextState = !freezeDraft;
                setFreezeDraft(nextState);

                setAuditLog((previous) => [
                  ...previous,
                  nextState
                    ? "Freeze request draft prepared - not submitted"
                    : "Freeze request draft closed"
                ]);
              }}
            >
              {language === "hi" ? hindi.prepareFreeze : "Prepare Freeze Request Draft"}
            </button>

            {freezeDraft && (
              <div className="draft">
                <h3>Draft Prepared - Not Submitted</h3>

                <p>
                  Request for competent authority review
                  of identified transaction records.
                </p>

                <p>
                  Verify jurisdiction, ownership, evidence
                  and legal authorization before any action.
                </p>

                <b>Preparing this draft does not freeze assets.</b>
              </div>
            )}

            <button onClick={() => setScreen("file")}>
              {language === "hi" ? hindi.openCaseFile : "Open Case File"}
            </button>

          </section>
        )}

        {/* CASE FILE SCREEN */}

        {screen === "file" && (
          <section className="panel">

            <h1>Investigation Case File</h1>

            <h3>{t("caseSummary")}</h3>

            <p><b>Case ID:</b> {selected.id}</p>
            <p><b>Complainant:</b> {selected.name}</p>
            <p><b>NCRP Reference:</b> {selected.ncrp}</p>
            <p><b>Blockchain:</b> {selected.chain}</p>
            <p><b>Reported Amount:</b> {selected.amount}</p>

            <hr />

            <h3>Investigation Assessment</h3>

            <p><b>Current Assessment:</b> {selected.verdict}</p>
            <p><b>Wallet Ownership:</b> Not verified</p>
            <p><b>Exchange Records:</b> Pending verification</p>
            <p><b>Transaction Trail:</b> Illustrative demo data</p>

            <hr />

            <h3>Audit Log</h3>

          

            <div className="audit">

              {auditLog.map((entry, index) => (
                <p key={index}>
                  {index + 1}. {entry}
                </p>
              ))}

            </div>
            <hr />

            <h3>SOP Request Checklist</h3>
            

            <div className="checklist">

              {[
                "Verify transaction hash",
                "Attach supporting records",
                "Verify wallet ownership",
                "Confirm competent authority",
                "Legal review and approval"
              ].map((task, index) => (

                <label
                  key={index}
                  className="sop-task"
                >
                  <input
                    type="checkbox"
                    checked={sopTasks[index]}
                    onChange={(e) => {
                    const checked = e.target.checked;

                    const updated = [...sopTasks];
                    updated[index] = checked;
                    setSopTasks(updated);

                    setAuditLog((previous) => [
                      ...previous,
                      `${new Date().toLocaleString("en-IN")} - ${checked ? "Completed" : "Reopened"} SOP task: ${task}`
                    ]);
                  }}
                  />

                  {task}
                </label>

              ))}

            </div>

            <p>
              **Completed tasks:**{" "}
              {sopTasks.filter(Boolean).length} / 5
            </p>
            
            <hr />

            <h3>Important</h3>

            <p>
              <b>Freeze is not a refund.</b> A freeze does not
              automatically return money to a victim.
            </p>

            <button onClick={downloadPDF}>
              Download Case Report PDF
            </button>

            <p className="disclaimer">
              DEMO REPORT ONLY. All case information is fictional.
              Do not use sample information as real evidence.
            </p>

          </section>
        )}

        

      </main>
    </div>
  );
}

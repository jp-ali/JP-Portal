import { usePortalContext } from "../../context/PortalContext.jsx";
import React from "react";

export default function MarketerActionPlanPanel() {
  const { actionPlanAreaText, actionPlanDate, actionPlanPurpose, actionPlanSubmitting, actionPlanSuccess, btnPrimary, buildActionPlanMessage, cardStyle, handleSendActionPlan, inputStyle, setActionPlanAreaText, setActionPlanDate, setActionPlanPurpose, setMarketerview, user } = usePortalContext();
  return (<div>
            <button onClick={() => setMarketerview("home")} style={{ marginBottom: "14px", padding: "8px 14px", background: "linear-gradient(135deg,var(--company-color-6f0b24,#6f0b24),var(--company-color-86132f,#86132f))", color: "white", border: "none", borderRadius: "10px", fontWeight: "600", cursor: "pointer", fontSize: "13px" }}>← Back to Menu</button>
            <div style={cardStyle}>
              <h3 style={{ marginTop: 0, color: "var(--company-color-8a253b,#8a253b)", fontSize: "18px", marginBottom: "6px" }}>🗓️ Daily Action Plan</h3>
              <p style={{ color: "var(--company-color-78686d,#78686d)", fontSize: "12px", marginTop: 0, marginBottom: "16px" }}>Enter today's area and purpose, then send the prepared Action Plan to WhatsApp.</p>
              {actionPlanSuccess && <div style={{ marginBottom: "14px", padding: "10px 12px", borderRadius: "10px", background: "var(--company-color-8f15321a,rgba(143,21,50,.10))", border: "1px solid var(--company-color-8f153238,rgba(143,21,50,.22))", color: "var(--company-color-8a253b,#8a253b)", fontSize: "12px", lineHeight: 1.55 }}>{actionPlanSuccess}</div>}
              <form onSubmit={handleSendActionPlan} style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
                <div className="action-row" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "12px" }}>
                  <div>
                    <label style={{ display: "block", fontSize: "12px", fontWeight: 700, color: "var(--company-color-5c484e,#5c484e)", marginBottom: "6px" }}>Date</label>
                    <input type="date" lang="en-GB" value={actionPlanDate} onChange={(e) => setActionPlanDate(e.target.value)} required style={{ ...inputStyle, height: "49px" }} />
                  </div>
                  <div>
                    <label style={{ display: "block", fontSize: "12px", fontWeight: 700, color: "var(--company-color-5c484e,#5c484e)", marginBottom: "6px" }}>Marketer Name</label>
                    <input type="text" value={user?.name || ""} readOnly style={{ ...inputStyle, height: "49px", opacity: .9, cursor: "not-allowed" }} />
                  </div>
                </div>
                <div>
                  <label style={{ display: "block", fontSize: "12px", fontWeight: 700, color: "var(--company-color-5c484e,#5c484e)", marginBottom: "6px" }}>Area</label>
                  <input
type="text"
value={actionPlanAreaText}
onChange={(e) => setActionPlanAreaText(e.target.value)}
placeholder="Type area, e.g. Gulistan Colony"
required
style={{ ...inputStyle, height: "49px" }}
/>
                </div>
                <div>
                  <label style={{ display: "block", fontSize: "12px", fontWeight: 700, color: "var(--company-color-5c484e,#5c484e)", marginBottom: "6px" }}>Purpose</label>
                  <input
type="text"
value={actionPlanPurpose}
onChange={(e) => setActionPlanPurpose(e.target.value)}
placeholder="Type purpose"
required
style={{ ...inputStyle, height: "49px" }}
/>
                </div>
                {actionPlanAreaText.trim() && actionPlanPurpose.trim() && (
<div style={{ padding: "14px", borderRadius: "12px", background: "rgba(2,6,23,.45)", border: "1px solid var(--company-color-7b102b24,rgba(123,16,43,.14))" }}>
                    <div style={{ color: "var(--company-color-78686d,#78686d)", fontSize: "10.5px", marginBottom: "7px" }}>Message Preview</div>
                    <pre style={{ margin: 0, whiteSpace: "pre-wrap", color: "var(--company-color-49343a,#49343a)", fontFamily: "inherit", fontSize: "12px", lineHeight: 1.6 }}>{buildActionPlanMessage({
date: actionPlanDate,
areaName: actionPlanAreaText.trim(),
purposeValue: actionPlanPurpose,
marketerNameValue: user?.name || user?.email || "Marketer",
designationValue: user?.designation || "Regional Manager"
})}</pre>
                  </div>
)}
                <button type="submit" disabled={actionPlanSubmitting || !actionPlanAreaText.trim() || !actionPlanPurpose.trim()} style={{ ...btnPrimary, background: actionPlanSubmitting ? "var(--company-color-68575c,#68575c)" : "linear-gradient(135deg, var(--company-color-6f0b24,#6f0b24) 0%, var(--company-color-86132f,#86132f) 100%)", cursor: actionPlanSubmitting ? "wait" : "pointer" }}>
                  {actionPlanSubmitting ? "Saving..." : "💬 Send to WhatsApp"}
                </button>
              </form>
            </div>
          </div>);
}

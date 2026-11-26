import { usePortalContext } from "../../context/PortalContext.jsx";
import React from "react";
import { prefersPhoneCamera } from "../../services/visitCameraMode.js";

const cameraButtonStyle = (photo, height = 49, fontSize = 20) => ({
  width: 48, height, boxSizing: "border-box", padding: 0, display: "block", position: "relative",
  lineHeight: 0, border: "1px solid var(--company-color-8f153247,rgba(143,21,50,.28))", borderRadius: 11,
  background: photo ? "var(--company-color-6f0b24,#6f0b24)" : "var(--company-color-741027,#741027)", color: "white", fontSize, cursor: "pointer"
});
const CameraIcon = () => <svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ position: "absolute", left: "50%", top: "50%", transform: "translate(-50%, -50%)", display: "block", pointerEvents: "none" }}><path d="M3 7h4l2-3h6l2 3h4v13H3V7Z" /><circle cx="12" cy="13" r="3.5" /></svg>;
const PhotoActions = ({ label, onView, onRetake, btnPrimary, disabled }) => <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: "8px", marginTop: "6px" }}>
  <button type="button" onClick={onView} aria-label={`View ${label} picture`} style={{ ...btnPrimary, minWidth: 0, minHeight: "39px", padding: "8px 10px", borderRadius: "10px", fontSize: "12px", fontWeight: 700 }}>◉ View Photo</button>
  <button type="button" onClick={onRetake} disabled={disabled} aria-label={`Retake ${label} picture`} style={{ ...btnPrimary, minWidth: 0, minHeight: "39px", padding: "8px 10px", borderRadius: "10px", fontSize: "12px", fontWeight: 700 }}>↻ Retake</button>
</div>;

export default function MarketerAttendancePanel() {
  const { attendanceCameraActive, attendanceCameraTarget, attendanceEndPhoto, attendanceEndReading, attendanceFoodExpense, attendanceFoodExpensePhoto, attendanceLeaveReason, attendanceNightStayExpense, attendanceNightStayExpensePhoto, attendanceOtherExpense, attendanceOtherExpensePhoto, attendanceStartPhoto, attendanceStartReading, attendanceSubmitting, attendanceTransportExpense, attendanceTransportExpensePhoto, attendanceType, attendanceVideoRef, btnPrimary, captureAttendancePhoto, captureAttendancePhotoFromFile, cardStyle, formatActionPlanDate, formatTime12, getTodayInputDate, inputStyle, renderExpandedReportChrome, renderReportExpandButton, reportViewClass, setAttendanceEndReading, setAttendanceFoodExpense, setAttendanceLeaveReason, setAttendanceNightStayExpense, setAttendanceOtherExpense, setAttendanceStartReading, setAttendanceTransportExpense, setAttendanceType, setFullScreenImage, setMarketerview, startAttendanceCamera, stopAttendanceCamera, submitAttendanceEnd, submitAttendanceLeave, submitAttendanceStart, todayAttendance, user } = usePortalContext();
  const cameraInputs = React.useRef({});
  const { attendancePhotoBusy } = usePortalContext();
  const photoDisabled = attendancePhotoBusy || attendanceSubmitting;
  const previewAvailable = !prefersPhoneCamera() && Boolean(navigator.mediaDevices?.getUserMedia);
  const cameraButton = (target, photo, title, height = 49, fontSize = 20) => previewAvailable
    ? <button type="button" title={title} disabled={photoDisabled} onClick={() => startAttendanceCamera(target)} style={cameraButtonStyle(photo, height, fontSize)}><CameraIcon /></button>
    : <label title={title} style={cameraButtonStyle(photo, height, fontSize)}>
        <CameraIcon />
        <input ref={(input) => { cameraInputs.current[target] = input; }} type="file" accept="image/*" capture="environment"
          onClick={stopAttendanceCamera} onChange={(event) => captureAttendancePhotoFromFile(target, event)} aria-label={title} disabled={photoDisabled}
          style={{ position: "absolute", inset: 0, width: "100%", height: "100%", opacity: 0, cursor: "pointer" }} />
      </label>;
  const retakePhoto = (target) => {
    if (photoDisabled) return;
    if (previewAvailable) startAttendanceCamera(target);
    else cameraInputs.current[target]?.click();
  };
  return (<div className={reportViewClass("marketer-attendance")}>
            {renderExpandedReportChrome("marketer-attendance")}
            <div className="report-normal-toolbar" style={{ display:"flex", justifyContent:"space-between", alignItems:"center", gap:"8px", marginBottom:"14px" }}>
              <button onClick={() => { stopAttendanceCamera(); setMarketerview("home"); }} style={{ padding: "8px 14px", background: "linear-gradient(135deg,var(--company-color-6f0b24,#6f0b24),var(--company-color-86132f,#86132f))", color: "white", border: "none", borderRadius: "10px", fontWeight: "600", cursor: "pointer", fontSize: "13px" }}>← Back to Menu</button>
              {renderReportExpandButton("marketer-attendance", "Expand attendance")}
            </div>
            <div style={cardStyle}>
              <div style={{ marginBottom:"14px" }}>
                <h3 style={{ margin:"0 0 5px", color:"var(--company-color-3b2329,#3b2329)", fontSize:"18px" }}>🕘 Mark Attendance</h3>
                <p style={{ margin:0, color:"var(--company-color-78686d,#78686d)", fontSize:"11.5px" }}>{formatActionPlanDate(getTodayInputDate())} • {user?.name || "Marketer"}</p>
              </div>
              {todayAttendance && (
<div style={{ marginBottom:"14px", padding:"10px 12px", background:"var(--company-color-8f153212,rgba(143,21,50,.07))", border:"1px solid var(--company-color-8f15322e,rgba(143,21,50,.18))", borderRadius:"11px", display:"grid", gridTemplateColumns:"repeat(auto-fit,minmax(120px,1fr))", gap:"8px" }}>
                  <div><div style={{fontSize:"9.5px",color:"var(--company-color-756369,#756369)"}}>Start</div><div style={{fontSize:"11px",color:"var(--company-color-49343a,#49343a)",fontWeight:700}}>{todayAttendance.startTime ? formatTime12(todayAttendance.startTime) : "Not marked"}</div></div>
                  <div><div style={{fontSize:"9.5px",color:"var(--company-color-756369,#756369)"}}>End</div><div style={{fontSize:"11px",color:"var(--company-color-49343a,#49343a)",fontWeight:700}}>{todayAttendance.endTime ? formatTime12(todayAttendance.endTime) : "Not marked"}</div></div>
                  <div><div style={{fontSize:"9.5px",color:"var(--company-color-756369,#756369)"}}>Status</div><div style={{fontSize:"11px",color:"var(--company-color-b75a70,#b75a70)",fontWeight:700}}>{String(todayAttendance.status || "started").toUpperCase()}</div></div>
                </div>
)}
              <label style={{ display:"block", color:"var(--company-color-5c484e,#5c484e)", fontWeight:700, fontSize:"12px", marginBottom:"6px" }}>Select Attendance Type</label>
              <select value={attendanceType} onChange={(e)=>{ stopAttendanceCamera(); setAttendanceType(e.target.value); }} style={{ ...inputStyle, height:"49px", marginBottom:"14px" }}>
                <option value="">Select Attendance Type</option>
                <option value="start" disabled={Boolean(todayAttendance?.startMarked || todayAttendance?.status === "leave")}>Start Time</option>
                <option value="end" disabled={!todayAttendance?.startMarked || Boolean(todayAttendance?.endMarked)}>End Time</option>
                <option value="leave" disabled={Boolean(todayAttendance?.startMarked || todayAttendance?.endMarked)}>Leave</option>
              </select>
              {attendanceType === "leave" && (
<div style={{ display:"grid", gap:"10px" }}>
                  <label style={{ color:"var(--company-color-5c484e,#5c484e)", fontSize:"12px", fontWeight:700 }}>Leave Reason</label>
                  <textarea value={attendanceLeaveReason} onChange={(e)=>setAttendanceLeaveReason(e.target.value)} placeholder="Type leave reason..." rows={4} style={{...inputStyle,resize:"vertical"}} />
                  <button type="button" disabled={attendanceSubmitting} onClick={submitAttendanceLeave} style={{...btnPrimary,background:"linear-gradient(135deg,var(--company-color-6f0b24,#6f0b24),var(--company-color-941a39,#941a39))"}}>{attendanceSubmitting?"Submitting...":"Submit Leave"}</button>
                </div>
)}
              {attendanceType === "start" && (
<div style={{ display:"grid", gap:"10px" }}>
                  <label style={{ color:"var(--company-color-5c484e,#5c484e)", fontSize:"12px", fontWeight:700 }}>Day In / Start Reading</label>
                  <div style={{ display:"grid", gridTemplateColumns:"1fr 48px", gap:"8px" }}>
                    <input type="number" min="0" step="0.1" value={attendanceStartReading} onChange={(e)=>setAttendanceStartReading(e.target.value)} placeholder="Type start reading" style={{...inputStyle,height:"49px"}} />
                    {cameraButton("start", attendanceStartPhoto, "Capture start picture")}
                  </div>
                  {attendanceStartPhoto && <PhotoActions label="start" onView={()=>setFullScreenImage(attendanceStartPhoto)} onRetake={()=>retakePhoto("start")} btnPrimary={btnPrimary} disabled={photoDisabled} />}
                  <button type="button" disabled={photoDisabled} onClick={submitAttendanceStart} style={{...btnPrimary,background:"linear-gradient(135deg,var(--company-color-77102a,#77102a),var(--company-color-941a39,#941a39))",boxShadow:"0 6px 18px var(--company-color-8f153233,rgba(143,21,50,.20))"}}>{attendanceSubmitting?"Saving...":"Mark"}</button>
                </div>
)}
              {attendanceType === "end" && (
<div style={{ display:"grid", gap:"12px" }}>
                  <div>
                    <label style={{ display:"block", color:"var(--company-color-5c484e,#5c484e)", fontSize:"12px", fontWeight:700, marginBottom:"6px" }}>Day Out / End Reading</label>
                    <div style={{ display:"grid", gridTemplateColumns:"1fr 48px", gap:"8px" }}>
                      <input type="number" min="0" step="0.1" value={attendanceEndReading} onChange={(e)=>setAttendanceEndReading(e.target.value)} placeholder="Type end reading" style={{...inputStyle,height:"49px"}} />
                      {cameraButton("end", attendanceEndPhoto, "Capture end picture")}
                    </div>
                    {attendanceEndPhoto && <PhotoActions label="end" onView={()=>setFullScreenImage(attendanceEndPhoto)} onRetake={()=>retakePhoto("end")} btnPrimary={btnPrimary} disabled={photoDisabled} />}
                    {todayAttendance?.startReading !== undefined && attendanceEndReading && Number(attendanceEndReading) >= Number(todayAttendance.startReading) && <div style={{marginTop:"5px",color:"var(--company-color-b75a70,#b75a70)",fontSize:"10.5px"}}>Calculated Total KMs: {(Number(attendanceEndReading)-Number(todayAttendance.startReading)).toFixed(1).replace(/\.0$/,"")}</div>}
                  </div>
                  <div style={{ display:"grid", gap:"9px" }}>
                    {[
["Other Expense", attendanceOtherExpense, setAttendanceOtherExpense, "other", attendanceOtherExpensePhoto],
["Transport Expense", attendanceTransportExpense, setAttendanceTransportExpense, "transport", attendanceTransportExpensePhoto],
["Food Expense", attendanceFoodExpense, setAttendanceFoodExpense, "food", attendanceFoodExpensePhoto],
["Night Stay Expense", attendanceNightStayExpense, setAttendanceNightStayExpense, "night", attendanceNightStayExpensePhoto]
].map(([label,value,setter,target,photo]) => (
<div key={target}>
                        <label style={{ display:"block", color:"var(--company-color-5c484e,#5c484e)", fontSize:"11px", fontWeight:700, marginBottom:"5px" }}>{label}</label>
                        <div style={{ display:"grid", gridTemplateColumns:"1fr 48px", gap:"8px" }}>
                          <input type="number" min="0" step="1" value={value} onChange={(e)=>setter(e.target.value)} placeholder="0" style={{...inputStyle,height:"46px"}} />
                          {cameraButton(target, photo, `Capture ${label} picture`, 46, 19)}
                        </div>
                        {photo && <PhotoActions label={label.toLowerCase()} onView={()=>setFullScreenImage(photo)} onRetake={()=>retakePhoto(target)} btnPrimary={btnPrimary} disabled={photoDisabled} />}
                      </div>
))}
                  </div>
                  <button type="button" disabled={photoDisabled} onClick={submitAttendanceEnd} style={{...btnPrimary,background:"linear-gradient(135deg,var(--company-color-77102a,#77102a),var(--company-color-941a39,#941a39))",boxShadow:"0 6px 18px var(--company-color-8f153233,rgba(143,21,50,.20))"}}>{attendanceSubmitting?"Saving...":"Mark End Time"}</button>
                </div>
)}
              {attendancePhotoBusy && <p role="status" style={{ color: "var(--company-color-86132f,#86132f)", fontSize: "13px" }}>Preparing photo...</p>}
              {attendanceCameraActive && (
<div style={{ marginTop:"14px", padding:"12px", borderRadius:"12px", border:"1px solid var(--company-color-8f153238,rgba(143,21,50,.22))", background:"rgba(2,6,23,.7)" }}>
                  <div style={{ color:"var(--company-color-8a253b,#8a253b)", fontSize:"11px", fontWeight:700, marginBottom:"8px" }}>Camera • {attendanceCameraTarget === "start" ? "Start Time" : attendanceCameraTarget === "end" ? "End Time" : "Expense Proof"}</div>
                  <video ref={attendanceVideoRef} autoPlay playsInline muted style={{ width:"100%", maxHeight:"360px", objectFit:"cover", borderRadius:"10px", background:"#000" }} />
                  <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:"8px", marginTop:"9px" }}>
                    <button type="button" onClick={captureAttendancePhoto} style={{padding:"10px",background:"var(--company-color-86132f,#86132f)",color:"white",border:"none",borderRadius:"9px",fontWeight:700,cursor:"pointer"}}>📸 Capture</button>
                    <button type="button" onClick={stopAttendanceCamera} style={{padding:"10px",background:"linear-gradient(135deg,var(--company-color-6f0b24,#6f0b24),var(--company-color-86132f,#86132f))",color:"white",border:"none",borderRadius:"9px",fontWeight:700,cursor:"pointer"}}>Cancel</button>
                  </div>
                </div>
)}
            </div>
          </div>);
}

// ParichatLink - Google Apps Script API
const ADMIN_PASSWORD = "4028";
const DEFAULT_CATEGORIES = ["ตรวจสอบความพร้อมใช้","งานพยาบาล","ผู้ช่วยเหลือคนไข้","อื่นๆ ทั่วไป"];

function setupSheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName("AppData");
  if (!sheet) {
    sheet = ss.insertSheet("AppData");
    sheet.appendRow(["ชื่อแอป", "Linkไอคอน", "Link App", "หมวดหมู่"]);
    sheet.getRange("A1:D1").setFontWeight("bold").setBackground("#ccfbf1");
    sheet.setFrozenRows(1);
  }
  return sheet;
}

function doGet(e) {
  setupSheet_();
  const p = (e && e.parameter) || {};
  let result;
  try {
    if (p.action === "auth") {
      result = { status: "success", isAdmin: p.password === ADMIN_PASSWORD };
    } else if (p.action === "post") {
      const payload = JSON.parse(p.payload || "{}");
      result = handleAction_(payload);
    } else {
      result = { status: "success", data: getApps_(), categories: getCategories_() };
    }
  } catch (err) {
    result = { status: "error", message: String(err && err.message || err) };
  }
  return outputResponse_(result, p.callback);
}

function doPost(e) {
  setupSheet_();
  let result;
  try {
    const payload = JSON.parse((e.postData && e.postData.contents) || "{}");
    result = handleAction_(payload);
  } catch (err) {
    result = { status: "error", message: String(err && err.message || err) };
  }
  return ContentService.createTextOutput(JSON.stringify(result)).setMimeType(ContentService.MimeType.JSON);
}

function outputResponse_(data, callback) {
  const json = JSON.stringify(data);
  if (callback && /^[a-zA-Z_$][0-9a-zA-Z_$]*$/.test(callback)) {
    return ContentService.createTextOutput(callback + "(" + json + ");").setMimeType(ContentService.MimeType.JAVASCRIPT);
  }
  return ContentService.createTextOutput(json).setMimeType(ContentService.MimeType.JSON);
}

function handleAction_(payload) {
  if (payload.password !== ADMIN_PASSWORD) throw new Error("ไม่มีสิทธิ์ดำเนินการ กรุณาเข้าสู่ระบบใหม่");
  const sheet = setupSheet_();
  const action = payload.action;
  if (action === "add") {
    const d = validateApp_(payload.data);
    sheet.appendRow([d.name, d.icon, d.link, d.category]);
  } else if (action === "update") {
    const row = Number(payload.row);
    if (!Number.isInteger(row) || row < 2 || row > sheet.getLastRow()) throw new Error("ไม่พบรายการที่ต้องการแก้ไข");
    const d = validateApp_(payload.data);
    sheet.getRange(row, 1, 1, 4).setValues([[d.name, d.icon, d.link, d.category]]);
  } else if (action === "delete") {
    const row = Number(payload.row);
    if (!Number.isInteger(row) || row < 2 || row > sheet.getLastRow()) throw new Error("ไม่พบรายการที่ต้องการลบ");
    sheet.deleteRow(row);
  } else {
    throw new Error("ไม่รองรับคำสั่งนี้");
  }
  return { status: "success", data: getApps_(), categories: getCategories_() };
}

function validateApp_(data) {
  if (!data || !String(data.name || "").trim()) throw new Error("กรุณาระบุชื่อแอป");
  const validUrl = value => {
    try { const u = new URL(String(value)); return u.protocol === "https:" || u.protocol === "http:"; }
    catch (_) { return false; }
  };
  if (!validUrl(data.icon) || !validUrl(data.link)) throw new Error("ลิงก์ไอคอนหรือ URL แอปไม่ถูกต้อง");
  return {
    name: String(data.name).trim(),
    icon: String(data.icon).trim(),
    link: String(data.link).trim(),
    category: String(data.category || DEFAULT_CATEGORIES[0]).trim()
  };
}

function getApps_() {
  const sheet = setupSheet_();
  const data = sheet.getDataRange().getDisplayValues();
  const apps = [];
  for (let i = 1; i < data.length; i++) {
    if (!data[i][0] && !data[i][1] && !data[i][2]) continue;
    apps.push({ row: i + 1, name: data[i][0], icon: data[i][1], link: data[i][2], category: data[i][3] });
  }
  return apps;
}

function getCategories_() { return DEFAULT_CATEGORIES.slice(); }

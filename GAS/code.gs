// Code.gs (Backend API)

function setupSheet() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName("AppData");
  
  if (!sheet) {
    sheet = ss.insertSheet("AppData");
    sheet.appendRow(["ชื่อแอป", "Linkไอคอน", "Link App", "หมวดหมู่"]);
    sheet.getRange("A1:D1").setFontWeight("bold").setBackground("#e2e8f0");
    sheet.setFrozenRows(1);
  }
}

function doGet(e) {
  setupSheet();
  const apps = getApps();
  return ContentService.createTextOutput(JSON.stringify({ status: "success", data: apps }))
    .setMimeType(ContentService.MimeType.JSON);
}

function doPost(e) {
  setupSheet();
  try {
    const body = JSON.parse(e.postData.contents);
    
    if (body.action === 'add') {
      const newData = addApp(body.data);
      return ContentService.createTextOutput(JSON.stringify({ status: "success", data: newData }))
        .setMimeType(ContentService.MimeType.JSON);
    } 
    
    if (body.action === 'delete') {
      const newData = deleteApp(body.row);
      return ContentService.createTextOutput(JSON.stringify({ status: "success", data: newData }))
        .setMimeType(ContentService.MimeType.JSON);
    }
  } catch (error) {
    return ContentService.createTextOutput(JSON.stringify({ status: "error", message: error.toString() }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

function getApps() {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName("AppData");
  const data = sheet.getDataRange().getDisplayValues();
  const apps = [];
  
  for (let i = 1; i < data.length; i++) {
    apps.push({
      row: i + 1,
      name: data[i][0],
      icon: data[i][1],
      link: data[i][2],
      category: data[i][3]
    });
  }
  return apps;
}

function addApp(appData) {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName("AppData");
  sheet.appendRow([appData.name, appData.icon, appData.link, appData.category]);
  return getApps();
}

function deleteApp(rowNumber) {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName("AppData");
  sheet.deleteRow(rowNumber);
  return getApps();
}

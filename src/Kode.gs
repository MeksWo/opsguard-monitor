// =========================================================================
// KONFIGURASI SPREADSHEET (DISIMPAN DI SCRIPT PROPERTIES AGAR AMAN)
// =========================================================================
function getAppConfig() {
  var props = PropertiesService.getScriptProperties();
  return {
    spreadsheetUrl : (props.getProperty("SPREADSHEET_URL") || "YOUR_SPREADSHEET_URL_HERE").trim(),
    spreadsheetId  : (props.getProperty("SPREADSHEET_ID") || "").trim(),
    photoFolderName: (props.getProperty("PHOTO_FOLDER_NAME") || "FOTO_INSIDEN").trim()
  };
}

function getMySpreadsheet() {
  var cfg = getAppConfig();
  if (cfg.spreadsheetUrl && cfg.spreadsheetUrl.indexOf("docs.google.com/spreadsheets") !== -1) {
    return SpreadsheetApp.openByUrl(cfg.spreadsheetUrl);
  }
  if (cfg.spreadsheetId && cfg.spreadsheetId !== "YOUR_SPREADSHEET_ID_HERE") {
    return SpreadsheetApp.openById(cfg.spreadsheetId);
  }
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  if (!ss) {
    throw new Error("Spreadsheet belum dikonfigurasi! Isi SPREADSHEET_URL atau SPREADSHEET_ID pada Script Properties.");
  }
  return ss;
}

function doGet() {
  return HtmlService.createHtmlOutputFromFile('Index')
    .setTitle('OpsGuard Monitor • Incident & Downtime Dashboard')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL)
    .addMetaTag('viewport', 'width=device-width, initial-scale=1');
}

function getSheetLaporan() {
  var ss = getMySpreadsheet();
  var year = new Date().getFullYear();
  var sheetName = "DATA_INSIDEN_" + year;
  var sheet = ss.getSheetByName(sheetName);
  if (!sheet) {
    sheet = ss.insertSheet(sheetName);
    var headers = ["ID_ROW", "TIMESTAMP", "ZONA_LAYANAN", "TIPE_ASET", "KODE_ASET", "TANGGAL_MULAI", "JAM_MULAI", "TANGGAL_SELESAI", "JAM_SELESAI", "DURASI_DOWNTIME", "TINGKAT_DAMPAK", "LOKASI_DETAIL", "KETERANGAN", "INFORMASI_TAMBAHAN", "KATEGORI_PENYEBAB", "UNIT_TIM", "TINDAK_LANJUT", "KOORDINAT", "FOTO"];
    sheet.getRange(1, 1, 1, headers.length).setValues([headers]).setFontWeight("bold").setBackground("#0D9488").setFontColor("white");
    sheet.setFrozenRows(1);
  }
  return sheet;
}

function getFolderFoto() {
  var folderName = getAppConfig().photoFolderName;
  var folders = DriveApp.getFoldersByName(folderName);
  if (folders.hasNext()) return folders.next();
  return DriveApp.createFolder(folderName);
}

function getData() {
  try {
    var ss = getMySpreadsheet();
    var currentYear = new Date().getFullYear();
    var sheetNamesToFetch = ["DATA_INSIDEN_" + currentYear, "DATA_INSIDEN_" + (currentYear - 1), "DATA_INSIDEN"];
    var tz = ss.getSpreadsheetTimeZone();
    
    var allData = [];
    for (var s = 0; s < sheetNamesToFetch.length; s++) {
      var sheet = ss.getSheetByName(sheetNamesToFetch[s]);
      if (!sheet) continue;
      
      var data = sheet.getDataRange().getValues();
      if (data.length > 1) {
        var headers = data[0];
        for (var i = data.length - 1; i > 0; i--) {
          var row = data[i];
          var obj = {};
          for (var j = 0; j < headers.length; j++) {
            var val = row[j];
            if (val instanceof Date) {
              if (headers[j].indexOf("TANGGAL") !== -1) {
                val = Utilities.formatDate(val, tz, "yyyy-MM-dd");
              } else if (headers[j].indexOf("JAM") !== -1) {
                val = Utilities.formatDate(val, tz, "HH:mm");
              } else {
                val = Utilities.formatDate(val, tz, "yyyy-MM-dd HH:mm:ss");
              }
            } else if (val === null || val === undefined) {
              val = "";
            } else {
              val = val.toString();
            }
            obj[headers[j]] = val;
          }
          allData.push(obj);
        }
      }
    }
    return JSON.stringify({ success: true, data: allData });
  } catch (e) {
    return JSON.stringify({ success: false, message: e.toString() });
  }
}

function saveData(formData) {
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(15000);
    var sheet = getSheetLaporan();
    var ss = getMySpreadsheet();
    var headers = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0];
    var tz = ss.getSpreadsheetTimeZone();
    
    var fotoUrls = [];
    if (formData.FOTO) {
      var existing = formData.FOTO.split(',');
      for (var k = 0; k < existing.length; k++) {
        if (existing[k].trim()) fotoUrls.push(existing[k].trim());
      }
    }
    
    if (formData.FOTO_ARRAY) {
      var newPhotos = JSON.parse(formData.FOTO_ARRAY);
      var folder = getFolderFoto();
      for (var i = 0; i < newPhotos.length; i++) {
        var blob = Utilities.newBlob(Utilities.base64Decode(newPhotos[i].base64.split(',')[1]), 'image/jpeg', newPhotos[i].name || ('Foto_' + new Date().getTime() + '.jpg'));
        var file = folder.createFile(blob);
        file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
        fotoUrls.push(file.getUrl());
      }
    }
    
    var finalFotoStr = fotoUrls.join(',');
    
    if (formData.ID_ROW && formData.ID_ROW !== "") {
      var textFinder = ss.createTextFinder(formData.ID_ROW).matchEntireCell(true);
      var cell = textFinder.findNext();
      
      if (cell) {
        var targetSheet = cell.getSheet();
        var rowIndex = cell.getRow();
        var rowData = [];
        for (var j = 0; j < headers.length; j++) {
          var header = headers[j];
          if (header === "FOTO") rowData.push(finalFotoStr);
          else if (header === "TIMESTAMP") rowData.push(formData.TIMESTAMP || new Date());
          else rowData.push(formData[header] || "");
        }
        targetSheet.getRange(rowIndex, 1, 1, rowData.length).setValues([rowData]);
        return JSON.stringify({ success: true, message: "Data berhasil diupdate." });
      }
    }
    
    var newId = "ID-" + new Date().getTime() + "-" + Math.floor(Math.random() * 1000);
    var ts = new Date();
    var newRow = [];
    for (var j = 0; j < headers.length; j++) {
      var header = headers[j];
      if (header === "ID_ROW") newRow.push(newId);
      else if (header === "TIMESTAMP") newRow.push(ts);
      else if (header === "FOTO") newRow.push(finalFotoStr);
      else newRow.push(formData[header] || "");
    }
    sheet.appendRow(newRow);
    
    return JSON.stringify({ success: true, id: newId, timestamp: Utilities.formatDate(ts, tz, "yyyy-MM-dd HH:mm:ss"), message: "Data baru berhasil disimpan." });
  } catch (e) {
    return JSON.stringify({ success: false, message: e.toString() });
  } finally {
    lock.releaseLock();
  }
}

function saveBulkData(dataArray) {
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(30000); 
    var dataByYear = {};
    for (var i = 0; i < dataArray.length; i++) {
      var fd = dataArray[i];
      var year = new Date().getFullYear();
      if (fd.TANGGAL_MULAI && fd.TANGGAL_MULAI.length >= 4) {
        var parsedYear = parseInt(fd.TANGGAL_MULAI.substring(0, 4));
        if (!isNaN(parsedYear)) year = parsedYear;
      }
      if (!dataByYear[year]) dataByYear[year] = [];
      dataByYear[year].push(fd);
    }
    
    var ss = getMySpreadsheet();
    var totalSaved = 0;
    
    for (var y in dataByYear) {
      var sheetName = "DATA_INSIDEN_" + y;
      var sheet = ss.getSheetByName(sheetName);
      var headers;
      if (!sheet) {
        sheet = ss.insertSheet(sheetName);
        headers = ["ID_ROW", "TIMESTAMP", "ZONA_LAYANAN", "TIPE_ASET", "KODE_ASET", "TANGGAL_MULAI", "JAM_MULAI", "TANGGAL_SELESAI", "JAM_SELESAI", "DURASI_DOWNTIME", "TINGKAT_DAMPAK", "LOKASI_DETAIL", "KETERANGAN", "INFORMASI_TAMBAHAN", "KATEGORI_PENYEBAB", "UNIT_TIM", "TINDAK_LANJUT", "KOORDINAT", "FOTO"];
        sheet.getRange(1, 1, 1, headers.length).setValues([headers]).setFontWeight("bold").setBackground("#0D9488").setFontColor("white");
        sheet.setFrozenRows(1);
      } else {
        headers = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0];
      }
      
      var rowsToInsert = [];
      var items = dataByYear[y];
      for (var j = 0; j < items.length; j++) {
        var formData = items[j];
        var newId = "ID-" + new Date().getTime() + "-" + Math.floor(Math.random() * 10000) + j;
        var newRow = [];
        for (var h = 0; h < headers.length; h++) {
          var header = headers[h];
          if (header === "ID_ROW") newRow.push(newId);
          else if (header === "TIMESTAMP") newRow.push(new Date());
          else newRow.push(formData[header] || "");
        }
        rowsToInsert.push(newRow);
        totalSaved++;
      }
      if (rowsToInsert.length > 0) {
        var startRow = sheet.getLastRow() + 1;
        sheet.getRange(startRow, 1, rowsToInsert.length, headers.length).setValues(rowsToInsert);
      }
    }
    return JSON.stringify({ success: true, message: totalSaved + " data massal berhasil disimpan." });
  } catch (e) {
    return JSON.stringify({ success: false, message: e.toString() });
  } finally {
    lock.releaseLock();
  }
}

function deleteData(idRow) {
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
    var ss = getMySpreadsheet();
    var textFinder = ss.createTextFinder(idRow).matchEntireCell(true);
    var cell = textFinder.findNext();
    if (!cell) return JSON.stringify({ success: false, message: "Data tidak ditemukan." });
    
    cell.getSheet().deleteRow(cell.getRow());
    return JSON.stringify({ success: true, message: "Data dihapus." });
  } catch(e) {
    return JSON.stringify({ success: false, message: e.toString() });
  } finally {
    lock.releaseLock();
  }
}

function deleteBulkData(idRows) {
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(20000);
    var ss = getMySpreadsheet();
    var count = 0;
    for (var i = 0; i < idRows.length; i++) {
      var cell = ss.createTextFinder(idRows[i]).matchEntireCell(true).findNext();
      if (cell) {
        cell.getSheet().deleteRow(cell.getRow());
        count++;
      }
    }
    return JSON.stringify({ success: true, message: count + " data berhasil dihapus." });
  } catch(e) {
    return JSON.stringify({ success: false, message: e.toString() });
  } finally {
    lock.releaseLock();
  }
}
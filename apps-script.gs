// Dán vào script.google.com (project mới) đăng nhập bằng tài khoản Google chứa Drive của bạn.
// Mỗi câu trả lời được thêm vào file responses.json ở thư mục gốc của Drive.
function doPost(e) {
  var d = JSON.parse(e.postData.contents);
  function cut(v) { return String(v == null ? "" : v).slice(0, 500); }
  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    var name = "responses.json", files = DriveApp.getFilesByName(name), f = null, list = [];
    if (files.hasNext()) {
      f = files.next();
      try { list = JSON.parse(f.getBlob().getDataAsString()); } catch (x) { list = []; }
    }
    list.push({ thoiGian: new Date().toISOString(), ngayRanh: cut(d.days), buoi: cut(d.time), nhanThem: cut(d.note) });
    var json = JSON.stringify(list, null, 2);
    if (f) f.setContent(json); else DriveApp.createFile(name, json, MimeType.PLAIN_TEXT);
  } finally {
    lock.releaseLock();
  }
  // Muốn nhận thêm email thì giữ đoạn dưới, không muốn thì xóa đi
  try {
    MailApp.sendEmail({
      to: "daotrongkhanh5@gmail.com",
      subject: "Tuần sau rảnh nè 💌",
      body: "Ngày rảnh: " + d.days + "\nBuổi: " + d.time + "\nNhắn thêm: " + d.note
    });
  } catch (err) {}
  return ContentService.createTextOutput("ok");
}

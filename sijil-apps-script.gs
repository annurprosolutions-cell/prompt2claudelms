/**
 * Sijil Prompt2Claude : LMS, hantar sijil PDF ke emel peserta.
 * Run setupSistem() SEKALI sebelum deploy.
 */

var NAMA_TAB  = 'LogSijil';
var SUBJEK    = 'Sijil Penyertaan - Webinar Prompt2Claude : LMS';
var MAKS_SEHARI = 90;   // simpan baki kuota; Gmail percuma had 100 emel/hari

/** Jalankan sekali. Cipta tab log dan header. Selamat dijalankan berulang kali. */
function setupSistem(){
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  if(!ss) throw new Error('Buka script ini dari dalam satu Google Sheet.');

  var sh = ss.getSheetByName(NAMA_TAB);
  if(!sh) sh = ss.insertSheet(NAMA_TAB);

  var header = ['Masa','NoSijil','Nama','Emel','Status','Catatan'];
  var sedia  = sh.getLastColumn() > 0
    ? sh.getRange(1,1,1,sh.getLastColumn()).getValues()[0] : [];

  for(var i=0;i<header.length;i++){
    if(sedia[i] !== header[i]) sh.getRange(1,i+1).setValue(header[i]);
  }
  sh.getRange(1,1,1,header.length).setFontWeight('bold');
  sh.setFrozenRows(1);

  Logger.log('Siap. Tab "' + NAMA_TAB + '" sedia digunakan.');
  return 'Siap';
}

function doPost(e){
  try{
    if(!e || !e.postData || !e.postData.contents) return jawab(false,'Tiada data diterima.');

    var d = JSON.parse(e.postData.contents);
    if(d.action !== 'HANTAR_SIJIL') return jawab(false,'Tindakan tidak dikenali.');

    var nama  = String(d.nama  || '').trim();
    var emel  = String(d.emel  || '').trim();
    var noSjl = String(d.certId|| '').trim();
    var pdf   = String(d.pdf   || '');

    if(!nama || !emel || !pdf)      return jawab(false,'Maklumat tidak lengkap.');
    if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(emel)) return jawab(false,'Format emel tidak sah.');
    if(pdf.length > 6000000)        return jawab(false,'Fail sijil terlalu besar.');

    if(MailApp.getRemainingDailyQuota() < (100 - MAKS_SEHARI)){
      return jawab(false,'Kuota emel harian dah habis. Sila muat turun sijil terus.');
    }

    var lock = LockService.getScriptLock();
    try{ lock.waitLock(10000); }catch(err){ return jawab(false,'Sistem sibuk. Cuba lagi.'); }

    try{
      var fail = Utilities.newBlob(
        Utilities.base64Decode(pdf),
        'application/pdf',
        'Sijil-Prompt2Claude-LMS-' + nama.replace(/[^a-zA-Z0-9]+/g,'-') + '.pdf'
      );

      MailApp.sendEmail({
        to: emel,
        subject: SUBJEK,
        htmlBody:
          '<p>Assalamualaikum dan salam sejahtera, <b>' + lindung(nama) + '</b>.</p>' +
          '<p>Terima kasih kerana menyertai <b>Webinar Prompt2Claude : LMS</b> pada 6 Disember 2026. ' +
          'Sijil penyertaan anda disertakan sebagai lampiran PDF.</p>' +
          '<p>No. Sijil: <b>' + lindung(noSjl) + '</b></p>' +
          '<p>Ts. Ruzbihan Bakhtiar<br>AnnurPro Solutions</p>',
        attachments:[fail],
        name: 'AnnurPro Solutions'
      });

      log(noSjl, nama, emel, 'BERJAYA', '');
      return jawab(true,'Sijil dihantar.');
    } finally {
      lock.releaseLock();
    }

  }catch(err){
    try{ log('', '', '', 'GAGAL', String(err)); }catch(e2){}
    return jawab(false,'Ralat sistem. Sila muat turun sijil terus.');
  }
}

function doGet(){ return jawab(true,'Perkhidmatan sijil aktif.'); }

function log(no,nama,emel,status,catatan){
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  if(!ss) return;
  var sh = ss.getSheetByName(NAMA_TAB);
  if(!sh) return;
  sh.appendRow([new Date(), no, nama, emel, status, catatan]);
}

function lindung(t){
  return String(t).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
}

function jawab(ok,mesej){
  return ContentService
    .createTextOutput(JSON.stringify({ ok: ok, mesej: mesej, error: ok ? '' : mesej }))
    .setMimeType(ContentService.MimeType.JSON);
}
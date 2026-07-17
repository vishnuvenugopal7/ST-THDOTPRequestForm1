function doGet() {
  return HtmlService.createHtmlOutputFromFile('Index')
    .setTitle('Technician Validation Portal')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}

function processForm(data) {
  try {
    // Your specific Google Drive Folder and Google Sheet IDs
    var folderId = '1ZiLJoTqRbFAkmCIuRV9BTf9uwLD0i7eu';
    var sheetId = '1Oy-JxwmhMPfMcEo6FxiUUQJmmbPWBGB4DTBpwH65128';

    var folder = DriveApp.getFolderById(folderId);
    var sheet = SpreadsheetApp.openById(sheetId).getActiveSheet();

    // Decode and save Serial Number Image
    var serialBlob = Utilities.newBlob(Utilities.base64Decode(data.serialImageBase64), data.serialImageType, data.serialImageName);
    var serialFile = folder.createFile(serialBlob);
    var serialFileUrl = serialFile.getUrl();

    // Decode and save Selfie Image
    var selfieBlob = Utilities.newBlob(Utilities.base64Decode(data.selfieImageBase64), data.selfieImageType, data.selfieImageName);
    var selfieFile = folder.createFile(selfieBlob);
    var selfieFileUrl = selfieFile.getUrl();

    // Reverse Geocode the Lat/Long
    var address = "Location not found";
    var pincode = "N/A";
    
    if (data.lat && data.lng) {
      var response = Maps.newGeocoder().reverseGeocode(data.lat, data.lng);
      if (response.status === 'OK' && response.results.length > 0) {
        address = response.results[0].formatted_address;
        
        // Extract Pincode from Google Maps response
        var addressComponents = response.results[0].address_components;
        for (var i = 0; i < addressComponents.length; i++) {
          if (addressComponents[i].types.indexOf('postal_code') > -1) {
            pincode = addressComponents[i].long_name;
            break;
          }
        }
      }
    }

    // Append all data to the Sheet
    sheet.appendRow([
      new Date(),
      data.category,
      data.visitType,
      data.serialNo,
      serialFileUrl,
      selfieFileUrl,
      data.lat,
      data.lng,
      address,
      pincode
    ]);

    return { success: true, message: 'Data submitted successfully!' };
  } catch (error) {
    return { success: false, message: error.toString() };
  }
}
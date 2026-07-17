function doPost(e) {
  try {
    // Parse the JSON data sent from GitHub
    var data = JSON.parse(e.postData.contents);
    
    // Your IDs
    var folderId = '1ZiLJoTqRbFAkmCIuRV9BTf9uwLD0i7eu';
    var sheetId = '1Oy-JxwmhMPfMcEo6FxiUUQJmmbPWBGB4DTBpwH65128';

    var folder = DriveApp.getFolderById(folderId);
    var sheet = SpreadsheetApp.openById(sheetId).getActiveSheet();

    // Decode and save Serial Number Image
    var serialBlob = Utilities.newBlob(Utilities.base64Decode(data.serialImageBase64), data.serialImageType, data.serialImageName);
    var serialFileUrl = folder.createFile(serialBlob).getUrl();

    // Decode and save Selfie Image
    var selfieBlob = Utilities.newBlob(Utilities.base64Decode(data.selfieImageBase64), data.selfieImageType, data.selfieImageName);
    var selfieFileUrl = folder.createFile(selfieBlob).getUrl();

    // Reverse Geocode the Lat/Long
    var address = "Location not found";
    var pincode = "N/A";
    
    if (data.lat && data.lng) {
      var response = Maps.newGeocoder().reverseGeocode(data.lat, data.lng);
      if (response.status === 'OK' && response.results.length > 0) {
        address = response.results[0].formatted_address;
        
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
      new Date(), data.category, data.visitType, data.serialNo,
      serialFileUrl, selfieFileUrl, data.lat, data.lng, address, pincode
    ]);

    // Return success message to GitHub
    return ContentService.createTextOutput(JSON.stringify({ success: true, message: 'Data saved successfully!' }))
      .setMimeType(ContentService.MimeType.JSON);

  } catch (error) {
    return ContentService.createTextOutput(JSON.stringify({ success: false, message: error.toString() }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

// Keep this just so you can verify the URL is working if clicked directly
function doGet(e) {
  return ContentService.createTextOutput("API is running and ready to receive data.");
}

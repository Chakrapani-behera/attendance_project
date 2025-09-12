// faceAuthHelper.js
export const face_authentication = async (face_image_path,class_location) => {
 // placeholder
// Check if browser supports geolocation
if (navigator.geolocation) {
  navigator.geolocation.getCurrentPosition(
    (position) => {
      const user_lat = position.coords.latitude;
      const user_lon = position.coords.longitude;

      console.log("User latitude:", user_lat);
      console.log("User longitude:", user_lon);
      const class_latitude=class_location["lat"];
      const class_longitude=class_location["long"]
      // Now you can call your function
      const hasAttendedClass = face_authenticationUsingPython(face_image_path, {
        lat: class_latitude,
        lon: class_longitude,
        user_lat: user_lat,
        user_lon: user_lon,
      });
    },
    (error) => {
      console.error("Error getting location:", error);
    }
  );
} else {
  console.error("Geolocation is not supported by this browser.");
}
}

const fs = require("fs");
const https = require("https");

// https.get("https://api.example.com/theme", (res) => {
//   let data = "";
//   res.on("data", (chunk) => (data += chunk));
//   res.on("end", () => {
//     fs.writeFileSync("theme.json", data);
//     console.log("✅ Theme saved to theme.json");
//   });
// }); // blue #0a84ff

const theme = {
  colors: {
    primary: {
      light: "#6e8ef5",  // Light Blue
      medium: "#4a74ff", // Medium Blue
      dark: "#042fbd"    // Dark Blue
    },
    secondary: {
      light: "#A5B4FC",  // Light Indigo-Blue
      medium: "#6366F1", // Medium Indigo
      dark: "#3730A3"    // Deep Indigo
    },
    background: {
      light: "#EFF6FF",  // Very Light Blue
      medium: "#DBEAFE", // Soft Blue
      dark: "#1E40AF"    // Dark Blue Background
    },
    text: {
      light: "#93C5FD",  // Light Blue Text
      medium: "#2563EB", // Medium Blue Text
      dark: "#1E3A8A"    // Dark/Navy Blue Text
    },
    success: "#10B981",
    warning: "#F59E0B",
    error: "#EF4444"
  },
  font: {
    base: "Inter, sans-serif",
    heading: "Poppins, sans-serif"
  },
  radius: {
    sm: "4px",
    md: "8px",
    lg: "16px"
  }
};

fs.writeFileSync("theme.json", JSON.stringify(theme, null, 2));
console.log("✅ Theme saved to theme.json with blue shades");
